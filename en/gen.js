/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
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
  const gone=new Set();/* moteurs que Google ne connaît pas : inutile de les redemander */
  /* jeton au hasard, un par appareil : le studio s'en sert pour compter les images de chaque personne et les packs payés */
  const token=(()=>{let t='';try{t=localStorage.getItem('hk1_pack')||''}catch(e){}
    if(!/^[0-9a-f]{32}$/.test(t)){t=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('hk1_pack',t)}catch(e){}}
    return()=>t})();
  /* essai d'un autre moteur sur un seul appareil, sans toucher au site : ?moteur=ancien ou ?moteur=2.1 */
  const TRY=(C.AI_MODELS_TRY||{})[new URLSearchParams(location.search).get('moteur')];
  const MODELS=TRY?[TRY].concat(C.AI_MODELS):C.AI_MODELS;
  const getKey=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}};
  const setKey=k=>{try{k?localStorage.setItem(KEY,k.trim()):localStorage.removeItem(KEY)}catch(e){}};
  const mode=()=>C.AI_PROXY_URL?'proxy':getKey()?'key':'demo';
  const isReal=()=>mode()!=='demo';

  /* une image (chemin, URL ou dataURL) → {mime, data base64}, réduite à max px */
  async function toPart(src,max=1024){
    const im=await new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>rej(new Error('Unreadable picture'));i.src=src});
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
  const live=new Set();let stopped=false;const LIMIT=120000;
  const stopErr=()=>{const e=new Error('Stopped');e.name='AbortError';return e};
  const begin=()=>{stopped=false},cancel=()=>{stopped=true;live.forEach(c=>c.abort())};
  async function call(model,body,signal,solo){
    if(stopped&&!solo)throw stopErr();
    const ctl=new AbortController();let late=false;const tm=setTimeout(()=>{late=true;ctl.abort()},LIMIT);live.add(ctl);
    if(signal)signal.addEventListener('abort',()=>ctl.abort(),{once:true});
    try{return await send(model,body,ctl.signal)}
    catch(e){if(late){const x=new Error('Timed out');x.name='TimeoutError';throw x}throw e}
    finally{clearTimeout(tm);live.delete(ctl)}}
  async function send(model,body,signal){
    const m=mode();let url,headers={'Content-Type':'application/json'};
    if(m==='proxy'){url=C.AI_PROXY_URL;headers['X-Maax-Pack']=token();body=Object.assign({model},body)}
    else{url=API+encodeURIComponent(model)+':generateContent';headers['x-goog-api-key']=getKey()}
    const r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal});
    let j=null;try{j=await r.json()}catch(e){}
    if(!r.ok){const msg=(j&&j.error&&j.error.message)||('Error '+r.status);const e=new Error(msg);e.status=r.status;e.code=j&&j.error&&j.error.code;throw e}
    /* image dessinée : le compte du studio fait foi, sinon on compte ici */
    if(HKGen.onImage&&body.generationConfig.responseModalities.includes('IMAGE')){const u=r.headers.get('X-Maax-Used');HKGen.onImage(u==null?null:+u,+r.headers.get('X-Maax-Paid')||0)}
    return j;
  }
  /* moteur retiré, saturé ou en panne chez Google : on dessine avec le suivant. Pas pour un refus de notre studio (code en lettres) ni un crédit épuisé */
  const away=e=>!final(e)&&(e.status===404||e.status===400&&/model/i.test(e.message)||[429,500,503].includes(e.status)&&!/^[A-Z_]+$/.test(e.code||''));
  /* prompt + images de référence → dataURL de l'image générée */
  async function generate({prompt,images=[],aspect='1:1',signal,max}){
    if(!isReal())throw new Error('Generator not set up');
    const parts=[{text:prompt}];for(const s of images.filter(Boolean))parts.push(await toPart(s,max));
    const body={contents:[{role:'user',parts}],generationConfig:{responseModalities:['TEXT','IMAGE'],imageConfig:{aspectRatio:aspect}}};
    const models=MODELS.filter(m=>!gone.has(m));let last;
    for(const model of models){
      try{const j=await call(model,body,signal);
        const ps=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
        const img=ps.find(p=>p.inlineData||p.inline_data);
        if(!img){const why=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].finishReason)||(j&&j.promptFeedback&&j.promptFeedback.blockReason)||'';
          const txt=ps.map(p=>p.text).filter(Boolean).join(' ').slice(0,160);throw new Error('No picture returned'+(why?' ('+why+')':'')+(txt?': '+txt:''))}
        const d=img.inlineData||img.inline_data;
        return await shrink(`data:${d.mimeType||d.mime_type||'image/png'};base64,${d.data}`);
      }catch(e){last=e;if(e.name==='AbortError'||e.name==='TimeoutError')throw e;if(!away(e))throw e;if(e.status===404)gone.add(model);console.info('HKGen',model,e.status)}
    }
    throw last||new Error('No model available');
  }
  /* question avec réponse texte seulement (contrôle qualité) */
  /* solo : demande hors d'une création (logo ajouté…), un arrêt précédent ne la bloque pas */
  async function ask({prompt,images=[],signal,solo,max}){
    if(!isReal())throw new Error('Generator not set up');
    const parts=[{text:prompt}];for(const s of images.filter(Boolean))parts.push(await toPart(s,max));
    const body={contents:[{role:'user',parts}],generationConfig:{responseModalities:['TEXT']}};
    let last;
    for(const model of C.AI_CHECK_MODELS){try{const j=await call(model,body,signal,solo);
      const ps=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
      const t=ps.map(p=>p.text).filter(Boolean).join(' ').trim();if(t)return t;throw new Error('No answer')}catch(e){last=e;if(e.name==='AbortError'||e.name==='TimeoutError')throw e}}
    throw last||new Error('No model available')}
  /* inutile d'insister : clé refusée, crédit épuisé, paywall ou sécurité du jour (voir worker/limits.js) */
  const final=e=>!!e&&(e.name==='AbortError'||e.name==='TimeoutError'||[401,402,403].includes(e.status)||/DAY_LIMIT$/.test(e.code||'')||/prepay|billing|credit|depleted|spending cap/i.test(e.message||''));
  /* jamais de message technique (ni anglais) affiché au client : un texte clair en français, le détail reste dans la console */
  const explain=e=>{const m=String(e&&e.message||e),st=e&&e.status;try{console.warn('Studio :',st||'',m)}catch(_){}
    if(e&&e.name==='TimeoutError')return 'The studio is taking too long to answer. Try again in a moment.';
    if(C.AI_PROXY_URL){
      /* crédit Google, quota ou sécurité du jour : le client voit une simple indisponibilité, sans la cause */
      if([402,429,503].includes(st)||/prepay|billing|credit|depleted|quota|rate limit|exhausted/i.test(m))return 'The studio is not available right now. Your gear is safe, try again a bit later.';
      if(/SAFETY|PROHIBITED|blocked/i.test(m))return 'The studio couldn\'t draw that request: rephrase it a little and try again.';
      if(e&&e.name==='TypeError'||/fetch|network|Failed/i.test(m))return 'Connection lost: check your network and try again.';
      return 'The studio had a hiccup: try again, it usually works right away.'}
    if(e&&(st===400&&/api key/i.test(m)||st===401||st===403))return 'Key refused by Google: check it in Settings.';
    if(st===402||st===429)return 'Google credit or quota reached on this key.';
    return 'The drawing failed: '+m};
  return{begin,cancel,mode,isReal,getKey,setKey,generate,ask,explain,final,shrink,token,onImage:null};
})();
