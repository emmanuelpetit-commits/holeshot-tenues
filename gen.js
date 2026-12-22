/* =========================================================
   Générateur d'images IA (Google Gemini « Nano Banana »).
   Trois modes, choisis automatiquement :
   1. PROXY  : HK_CONFIG.AI_PROXY_URL est renseigné (Cloudflare Worker,
               clé cachée côté serveur) → mode production.
   2. CLÉ    : une clé Gemini est enregistrée dans ce navigateur
               (Réglages IA) → mode démo réelle, pour le propriétaire.
   3. DÉMO   : rien de configuré → visuels pré-générés.
   ========================================================= */
window.HKGen=(()=>{
  const C=window.HK_CONFIG,KEY='hk1_gemini_key';
  const API='https://generativelanguage.googleapis.com/v1beta/models/';
  let goodModel=null;
  /* essai d'un autre moteur sur un seul appareil, sans toucher au site : ?moteur=2.1 */
  const TRY=(C.AI_MODELS_TRY||{})[new URLSearchParams(location.search).get('moteur')];
  const MODELS=TRY?[TRY].concat(C.AI_MODELS):C.AI_MODELS;
  const getKey=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}};
  const setKey=k=>{try{k?localStorage.setItem(KEY,k.trim()):localStorage.removeItem(KEY)}catch(e){}};
  const mode=()=>C.AI_PROXY_URL?'proxy':getKey()?'key':'demo';
  const isReal=()=>mode()!=='demo';

  /* une image (chemin, URL ou dataURL) → {mime, data base64}, réduite à max px */
  async function toPart(src,max=1024){
    const im=await new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>rej(new Error('Image illisible'));i.src=src});
    const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const x=c.getContext('2d');const png=/^data:image\/(png|svg)/.test(src)||/\.png$|\.svg$/.test(src);
    if(!png){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);
    const url=png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.9);
    return{inline_data:{mime_type:png?'image/png':'image/jpeg',data:url.split(',')[1]}};
  }
  /* réduit une image générée pour la garder dans le navigateur */
  async function shrink(src,max=1024,q=.86){const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
    const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}

  /* une génération peut être arrêtée par le parent, et aucune demande n'attend plus de 2 minutes */
  const live=new Set();let stopped=false,made=0;const LIMIT=120000;
  const stopErr=()=>{const e=new Error('Arrêté');e.name='AbortError';return e};
  const begin=()=>{stopped=false;made=0},cancel=()=>{stopped=true;live.forEach(c=>c.abort())},done=()=>made;
  async function call(model,body,signal){
    if(stopped)throw stopErr();
    const ctl=new AbortController();let late=false;const tm=setTimeout(()=>{late=true;ctl.abort()},LIMIT);live.add(ctl);
    if(signal)signal.addEventListener('abort',()=>ctl.abort(),{once:true});
    try{return await send(model,body,ctl.signal)}
    catch(e){if(late){const x=new Error('Délai dépassé');x.name='TimeoutError';throw x}throw e}
    finally{clearTimeout(tm);live.delete(ctl)}}
  async function send(model,body,signal){
    const m=mode();let url,headers={'Content-Type':'application/json'};
    if(m==='proxy'){url=C.AI_PROXY_URL;body=Object.assign({model},body)}
    else{url=API+encodeURIComponent(model)+':generateContent';headers['x-goog-api-key']=getKey()}
    const r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal});
    let j=null;try{j=await r.json()}catch(e){}
    if(!r.ok){const msg=(j&&j.error&&j.error.message)||('Erreur '+r.status);const e=new Error(msg);e.status=r.status;e.code=j&&j.error&&j.error.code;throw e}
    return j;
  }
  /* prompt + images de référence → dataURL de l'image générée */
  async function generate({prompt,images=[],aspect='1:1',signal}){
    if(!isReal())throw new Error('Générateur non configuré');
    const parts=[{text:prompt}];for(const s of images.filter(Boolean))parts.push(await toPart(s));
    const body={contents:[{role:'user',parts}],generationConfig:{responseModalities:['TEXT','IMAGE'],imageConfig:{aspectRatio:aspect}}};
    const models=goodModel?[goodModel]:MODELS;let last;
    for(const model of models){
      try{const j=await call(model,body,signal);
        const ps=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
        const img=ps.find(p=>p.inlineData||p.inline_data);
        if(!img){const why=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].finishReason)||(j&&j.promptFeedback&&j.promptFeedback.blockReason)||'';
          const txt=ps.map(p=>p.text).filter(Boolean).join(' ').slice(0,160);throw new Error('Pas d’image renvoyée'+(why?' ('+why+')':'')+(txt?' : '+txt:''))}
        goodModel=model;made++;const d=img.inlineData||img.inline_data;
        return await shrink(`data:${d.mimeType||d.mime_type||'image/png'};base64,${d.data}`);
      }catch(e){last=e;if(e.name==='AbortError'||e.name==='TimeoutError')throw e;if(e.status===404||e.status===400&&/model/i.test(e.message))continue;throw e}
    }
    throw last||new Error('Aucun modèle disponible');
  }
  /* question avec réponse texte seulement (contrôle qualité) */
  async function ask({prompt,images=[],signal}){
    if(!isReal())throw new Error('Générateur non configuré');
    const parts=[{text:prompt}];for(const s of images.filter(Boolean))parts.push(await toPart(s));
    const body={contents:[{role:'user',parts}],generationConfig:{responseModalities:['TEXT']}};
    const models=goodModel?[goodModel].concat(MODELS.filter(m=>m!==goodModel)):MODELS;let last;
    for(const model of models){try{const j=await call(model,body,signal);
      const ps=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
      const t=ps.map(p=>p.text).filter(Boolean).join(' ').trim();if(t)return t;throw new Error('Pas de réponse')}catch(e){last=e;if(e.name==='AbortError'||e.name==='TimeoutError')throw e}}
    throw last||new Error('Aucun modèle disponible')}
  /* inutile d'insister : clé refusée, crédit épuisé ou plafond du jour (voir worker/limits.js) */
  const final=e=>!!e&&(e.name==='AbortError'||e.name==='TimeoutError'||[401,402,403].includes(e.status)||/_DAY_LIMIT$/.test(e.code||'')||/prepay|billing|credit|depleted|spending cap/i.test(e.message||''));
  /* jamais de message technique (ni anglais) affiché au client : un texte clair en français, le détail reste dans la console */
  const explain=e=>{const m=String(e&&e.message||e),st=e&&e.status;try{console.warn('Studio :',st||'',m)}catch(_){}
    if(e&&e.name==='TimeoutError')return 'Le studio met trop de temps à répondre. Réessaie dans un instant.';
    if(C.AI_PROXY_URL){
      if(e&&e.code==='VISITOR_DAY_LIMIT')return 'Tu as beaucoup créé aujourd’hui ! Le studio te retrouve demain. Tes créations sont gardées dans ta galerie.';
      if(e&&e.code==='TOTAL_DAY_LIMIT')return 'Le studio a fait le plein pour aujourd’hui : reviens demain. Ta tenue est bien gardée.';
      if(st===402||/prepay|billing|credit|depleted/i.test(m))return 'Le studio fait une courte pause : réessaie dans quelques minutes. Ta tenue est bien gardée.';
      if(st===429||/quota|rate|exhausted/i.test(m))return 'Le studio est très demandé : réessaie dans une minute. Ta tenue est bien gardée.';
      if(/SAFETY|PROHIBITED|blocked/i.test(m))return 'Le studio n’a pas pu dessiner cette demande : reformule-la un peu et réessaie.';
      if(e&&e.name==='TypeError'||/fetch|network|Failed/i.test(m))return 'Connexion perdue : vérifie ton réseau et réessaie.';
      return 'Petit raté du studio : réessaie, ça passe en général du premier coup.'}
    if(e&&(st===400&&/api key/i.test(m)||st===401||st===403))return 'Clé refusée par Google : vérifie-la dans Réglages.';
    if(st===402||st===429)return 'Crédit ou quota Google atteint sur cette clé.';
    return 'Le dessin a échoué : '+m};
  return{begin,cancel,done,mode,isReal,getKey,setKey,generate,ask,explain,final,shrink};
})();
