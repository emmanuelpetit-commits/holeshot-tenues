/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Après la création : partager, compléter l'équipement, comparer l'idée et la tenue.
   Chargé après app.js, shop.js et viewer.js : utilise S, C, curImg, pImg, propList, eur, renderStudio… */
(()=>{
/* ---------- partager : formats prêts pour chaque réseau, signature discrète ---------- */
const FMT={story:['Story',1080,1920],post:['Post',1080,1350],carre:['Square',1080,1080],wa:['WhatsApp',1200,1200]};
const HOME=()=>location.origin+location.pathname;
let sh=null;/* {what, fmt, k, blob, url} */
const load=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
const sources=()=>{const L=propList();return[S.gen.prop&&['kit','My gear'],S.gen.prop&&L.length>1&&['vote','Ask for opinions'],S.gen.kid&&S.img.kids&&S.img.kids.length&&['worn','On the rider']].filter(Boolean)};
const who=()=>S.wantName&&S.name.trim()?' for '+S.name.trim():'';
const TXT={kit:()=>`Check out the motocross gear${who()} we created! What do you think?`,vote:()=>`Help me pick my next motocross gear! Reply ${propList().map((_,i)=>i+1).join(', ').replace(/, (\d)$/,' or $1')}.`,worn:()=>`Here's my next motocross gear!`,
  sponsor:()=>`Hello,

Here is the motocross gear${who()} for the season. Your logo could be on it, on the jersey or the pants.

The picture is attached to this message. Let us know if you'd like to talk about it.

Best regards`};
function fit(x,im,bx,by,bw,bh,cover){const f=cover?Math.max:Math.min,k=f(bw/im.width,bh/im.height),w=im.width*k,h=im.height*k;x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();x.drawImage(im,bx+(bw-w)/2,by+(bh-h)/2,w,h);x.restore()}
/* une vue de la planche : [x,y,l,h] en fractions */
function crop(x,im,v,bx,by,bw,bh){const sw=im.width*v[2],sH=im.height*v[3],k=Math.min(bw/sw,bh/sH),w=sw*k,h=sH*k;x.drawImage(im,im.width*v[0],im.height*v[1],sw,sH,bx+(bw-w)/2,by+(bh-h)/2,w,h)}
/* image finie, textes et logos compris (layers.js les pose en différé) */
const full=async i=>{if(typeof LAY!=='undefined'){const r=await LAY.paint(i);if(r)return r.url}return i===S.choice?curImg(3)||S.img.base:pImg(i)};
async function draw(){const [,W,H]=FMT[sh.fmt],c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  try{await document.fonts.load('800 expanded 60px Archivo')}catch(e){}
  x.fillStyle='#15110d';x.fillRect(0,0,W,H);x.fillStyle='#ff7a26';x.fillRect(0,0,W,12);
  /* les stories Instagram cachent le haut et le bas : on garde ces zones vides */
  const top=sh.fmt==='story'?250:70,bot=sh.fmt==='story'?300:60,foot=110,T={kit:'My custom gear',vote:'Which one should I pick?',worn:'My next gear'}[sh.what];
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';x.font='800 expanded 58px Archivo,Arial';x.fillText(T,W/2,top+70);
  const y=top+110,h=H-y-bot-foot;
  if(sh.what==='vote'){const L=propList(),ims=await Promise.all(L.map(async i=>load(await full(i)))),n=L.length,col=H/W>1.3?1:n,row=n/col,cw=(W-60)/col,ch=h/row;
    ims.forEach((im,i)=>{const bx=30+(i%col)*cw,by=y+Math.floor(i/col)*ch;x.fillStyle='#1f1914';x.fillRect(bx+6,by+6,cw-12,ch-12);
      col===1?crop(x,im,[0,0,1,.5],bx+100,by+12,cw-116,ch-24):crop(x,im,[0,0,.5,1],bx+10,by+96,cw-20,ch-106);
      x.fillStyle='#ff7a26';x.beginPath();x.arc(bx+(col===1?54:cw/2),by+(col===1?ch/2:50),36,0,7);x.fill();x.fillStyle='#15110d';x.font='800 44px Archivo,Arial';x.fillText(String(i+1),bx+(col===1?51:cw/2-3),by+(col===1?ch/2:50)+18)})}
  else{const im=await load(sh.what==='worn'?S.img.kids[sh.k]:await full(S.choice));fit(x,im,sh.what==='worn'?0:20,y,sh.what==='worn'?W:W-40,h,sh.what==='worn')}
  const ly=H-bot-foot+22;try{const l=await load('../img/logo-maaxracing-blanc.svg'),lh=70,lw=lh*997/470;x.drawImage(l,W/2-lw-14,ly,lw,lh)}catch(e){}
  x.textAlign='left';x.fillStyle='#d8cdbf';x.font='600 32px Archivo,Arial';x.fillText((C.SITE||'').toLowerCase(),W/2+10,ly+47);
  return new Promise(ok=>c.toBlob(ok,'image/jpeg',.9))}
const m=document.createElement('div');m.id='shModal';m.className='gmodal';document.body.appendChild(m);
const file=()=>new File([sh.blob],`maax-${sh.what==='vote'?'avis':'tenue'}-${sh.fmt}.jpg`,{type:'image/jpeg'});
const canFile=()=>{try{return !!(sh.blob&&navigator.canShare&&navigator.canShare({files:[file()]}))}catch(e){return false}};
const kidPhoto=()=>sh.what==='worn'&&S.img.kidMode!=='man';
function paint(){const src=sources(),ok=!!sh.blob,lock=kidPhoto()&&!sh.agree,K=S.img.kids||[],dis=ok&&!lock?'':' disabled';
  m.innerHTML=`<div class="gbox shb" role="dialog" aria-modal="true" aria-label="Share my gear"><div class="ghead"><b>Share</b><button type="button" class="lnk" data-shx="1">Close</button></div>
  ${src.length>1?`<div class="chips">${src.map(a=>`<button type="button" class="chip${a[0]===sh.what?' on':''}" data-shw="${a[0]}" aria-pressed="${a[0]===sh.what}">${a[1]}</button>`).join('')}</div>`:''}
  <div class="shg"><div class="shp" style="aspect-ratio:${FMT[sh.fmt][1]}/${FMT[sh.fmt][2]}">${sh.err?'<p class="note">Preview not available: try again.</p>':ok?`<img src="${sh.url}" alt="Preview of the picture to share">`:'<span class="spin"></span>'}</div>
  <div class="shc">${sh.what==='worn'&&K.length>1?`<div class="chips">${K.map((_,i)=>`<button type="button" class="chip${i===sh.k?' on':''}" data-shk="${i}">${['Paddock','From behind','On the track'][i]||i+1}</button>`).join('')}</div>`:''}
    <div class="chips" role="group" aria-label="Format">${Object.entries(FMT).map(([k,f])=>`<button type="button" class="chip${k===sh.fmt?' on':''}" data-shf="${k}" aria-pressed="${k===sh.fmt}">${f[0]}</button>`).join('')}</div>
    ${sh.what==='vote'?voteHTML()||'<p class="note">Friends and family see the numbered designs and reply by message.</p>':''}
    ${kidPhoto()?`<label class="consent"><input type="checkbox" id="shAgree"${sh.agree?' checked':''}> <span>My rider can be recognized in this picture. I agree to share it myself.</span></label>`:who()||S.wantNum&&S.num?'<p class="note">Your rider\'s name and number may be readable in the picture.</p>':''}
    ${canFile()?`<button type="button" class="btn full" data-sho="native"${dis}>Share the picture</button><p class="note">WhatsApp, Instagram, Messenger…: choose the app on your phone.</p>`:''}
    <button type="button" class="btn full${canFile()?' g':''}" data-sho="dl"${dis}>Download the picture</button>
    <div class="sho"><button type="button" data-sho="wa">WhatsApp</button><button type="button" data-sho="fb">Facebook</button><button type="button" data-sho="mail">Email</button><button type="button" data-sho="sp">My sponsors</button><button type="button" data-sho="copy">Copy the text</button></div>
    <p class="note">These buttons prepare the message. Download the picture to attach it. The link goes to the site, not to your gear: your design stays on your device.</p></div></div></div>`}
async function make(){const me=sh;me.blob=null;me.err=false;if(me.url)URL.revokeObjectURL(me.url);me.url=null;const tk=me.tk=(me.tk||0)+1;paint();let b=null;try{b=await draw()}catch(e){}if(sh!==me||me.tk!==tk)return;if(b){me.blob=b;me.url=URL.createObjectURL(b)}else me.err=true;paint()}
let back=null;
function open(what){const src=sources();if(!src.length){toast('Create your gear first');return}back=document.activeElement;sh={what:src.some(a=>a[0]===what)?what:src[0][0],fmt:'story',k:0,agree:false};if(sh.what==='worn'){const w=$('#kswipe');sh.k=w?Math.min(S.img.kids.length-1,Math.round(w.scrollLeft/Math.max(1,w.clientWidth))):0}m.classList.add('on');make();const c=m.querySelector('[data-shx]');if(c)c.focus()}
function close(){if(!sh)return;if(sh.url)URL.revokeObjectURL(sh.url);sh=null;m.classList.remove('on');m.innerHTML='';if(back&&back.isConnected)back.focus({preventScroll:true})}
/* ---------- lien de vote privé (worker/vote.js) : images seules, effacé après 30 jours ou à la demande ---------- */
const VU=C.VOTE_URL||'';let vBusy=false,vRes={};
const vAll=()=>store.get('hk1_votes',[]).filter(v=>v.exp>Date.now()),vSet=l=>store.set('hk1_votes',l);
const vSig=()=>propList().map(i=>{const s=S.img.props[i]||'';return s.length+s.slice(-24)}).join('|');
const vLink=v=>new URL('vote.html',HOME()).href+'#'+v.id;
const vDay=t=>new Date(t).toLocaleDateString('en-US',{day:'numeric',month:'long'});
const vTxt=()=>'Help me pick my next motocross gear! Vote here, no account needed:';
async function vCall(path,body){const r=await fetch(VU+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error('vote');e.code=j.error&&j.error.code;e.status=r.status;throw e}return j}
function voteHTML(){if(!VU||!S.img.props.some(Boolean))return '';const L=vAll(),v=L.find(x=>x.sig===vSig()),o=L.filter(x=>x!==v),d=vBusy?' disabled':'';
  const row=x=>{const r=vRes[x.id],t=r?r.reduce((a,b)=>a+b,0):0;return r?(t?`<ul class="vr">${r.map((n,i)=>`<li><span>No. ${i+1}</span><i><b style="width:${Math.round(n/t*100)}%"></b></i><span>${n} vote${n>1?'s':''}</span></li>`).join('')}</ul>`:'<p class="note">No votes yet.</p>'):''};
  return `<div class="vbox">${v?`<b>Your vote link</b><input type="text" readonly value="${esc(vLink(v))}" aria-label="Vote link" id="vUrl">${row(v)}
    <div class="sho"><button type="button" data-vo="wa">WhatsApp</button><button type="button" data-vo="copy">Copy the link</button><button type="button" data-vo="see"${d}>See the votes</button><button type="button" data-vo="del" data-id="${v.id}"${d}>Delete the link</button></div><p class="note">Deletes itself on ${vDay(v.exp)}.</p>`
   :`<button type="button" class="btn full" data-vo="new"${d}>${vBusy?'Creating the link…':'Create a vote link'}</button><p class="note">Only the pictures of your designs are sent, to a server in Europe${typeof LAY!=='undefined'?', without name or number':'. If you already had a name drawn on it, it can be read'}. Anyone who has the link can see them. Delete it whenever you like, otherwise it disappears after 30 days.</p>`}
   ${o.length?`<details class="fold"><summary>Your other active links (${o.length})</summary>${o.map(x=>`<div class="vo"><span>Created on ${vDay(x.at)}</span><button type="button" class="lnk" data-vo="del" data-id="${x.id}"${d}>Delete</button></div>`).join('')}</details>`:''}</div>`}
async function vote(o,id){const v=vAll().find(x=>x.sig===vSig());
  if(o==='wa'){pop('https://wa.me/?text='+encodeURIComponent(vTxt()+' '+vLink(v)));return}
  if(o==='copy'){try{await navigator.clipboard.writeText(vTxt()+' '+vLink(v));toast('Link copied, paste it anywhere')}catch(e){const i=$('#vUrl');i.focus();i.select();toast('Copy the selected link')}return}
  if(vBusy)return;if(o==='del'&&!await ask('Delete this link?','Its images and votes will be deleted too. Your family and friends will no longer be able to open it.','Delete the link','Keep the link'))return;vBusy=true;paint();
  try{if(o==='new'){const sig=vSig(),im=await Promise.all(propList().map(i=>HKGen.shrink(S.img.props[i],900,.8))),r=await vCall('',{images:im});vSet(vAll().concat({id:r.id,key:r.key,exp:r.exp,at:Date.now(),sig}));toast('Link ready: send it to friends and family')}
    else if(o==='see')vRes[v.id]=(await vCall('/'+v.id)).counts;
    else if(o==='del'){const x=vAll().find(q=>q.id===id);if(x)await vCall('/'+x.id+'/delete',{key:x.key});vSet(vAll().filter(q=>q.id!==id));toast('Link deleted, pictures included')}}
  catch(e){if(e.code==='GONE'){vSet(vAll().filter(q=>q!==v&&q.id!==(v&&v.id)));toast('This link no longer exists')}else toast(e.code==='DAY_LIMIT'?'Too many links created today: try again tomorrow':o==='del'?'Can\'t delete it right now: try again, the link is still active':'Can\'t connect: try again in a moment')}
  vBusy=false;if(sh)paint()}
const pop=u=>window.open(u,'_blank','noopener');
async function out(o){const t=TXT[sh.what](),u=HOME();
  if(o==='native'){try{await navigator.share({files:[file()],text:t+' '+u})}catch(e){if(e.name!=='AbortError')toast('Sharing isn\'t possible here: download the picture')}}
  else if(o==='dl'){const a=document.createElement('a');a.href=sh.url;a.download=file().name;document.body.appendChild(a);a.click();a.remove();toast('Picture downloaded')}
  else if(o==='wa')pop('https://wa.me/?text='+encodeURIComponent(t+' '+u));
  else if(o==='fb')pop('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u));
  else if(o==='mail')location.href=`mailto:?subject=${encodeURIComponent('My motocross gear')}&body=${encodeURIComponent(t+'\n\n'+u)}`;
  else if(o==='sp')location.href=`mailto:?subject=${encodeURIComponent('Our motocross gear'+who())}&body=${encodeURIComponent(TXT.sponsor())}`;
  else{try{await navigator.clipboard.writeText(t+' '+u);toast('Text copied, paste it anywhere')}catch(e){toast('Can\'t copy here')}}}
m.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target===m){close();return}if(!t||!sh)return;const d=t.dataset;
  if(d.shx)close();else if(d.shw){sh.what=d.shw;make()}else if(d.shf){sh.fmt=d.shf;make()}else if(d.shk){sh.k=+d.shk;make()}else if(d.vo)vote(d.vo,d.id);else if(d.sho)out(d.sho)});
m.addEventListener('change',e=>{if(e.target.id==='shAgree'){sh.agree=e.target.checked;paint()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sh)close()});addEventListener('hashchange',close);
window.HKShare={open,close};

/* ---------- complète ton équipement : au récapitulatif, seulement ce que l'atelier fabrique ---------- */
window.HKEquip=()=>{const L=PIECES.filter(p=>!S.pieces.includes(p[0])),img=curImg(3),R=L.filter(p=>!HKVeste.on()||!HKVeste.is(p[0]));if(!L.length||!img)return '';
  return `<div class="box equip"><b>Complete your kit</b><p class="note" style="margin:0">In the same style as your gear. The proof shows you each piece before production.</p>
  <div class="eq">${HKVeste.on()?L.filter(p=>HKVeste.is(p[0])).map(p=>`<div class="eq-c"><img data-vst="${p[0]}" src="../img/${p[0]}-blank.jpg" alt="${esc(p[1])}, matching your gear"><b>${esc(p[1])}</b><span>+${eur(p[2])}</span><button type="button" class="btn sm nx" data-vsee="${p[0]}">View</button></div>`).join(''):''}${R.map(p=>`<div class="eq-c"><i style="background-image:url('${img}');${p[0]==='pantalon'?'background-position:0 97%':p[0]==='gants'?'background-size:370%;background-position:50% 66%':''}" role="img" aria-label="Preview of your graphics"></i><b>${esc(p[1])}</b><span>+${eur(p[2])}</span><button type="button" class="btn sm nx" data-eq="${p[0]}">Add</button></div>`).join('')}
  <div class="eq-c"><i style="background-image:url('${img}')" role="img" aria-label="Preview of your graphics"></i><b>Gear for a brother or sister</b><span>Same design, their own name</span><button type="button" class="btn g sm nx" data-eqsib="1">Choose</button></div></div>
  ${HKVeste.peek()}${R.length?'<p class="note" style="margin:0">Preview of your jersey\'s graphics, not of the piece itself.</p>':''}</div>`};
document.addEventListener('click',e=>{const t=e.target.closest('[data-eq],[data-eqsib]');if(!t||!studioOn())return;
  if(t.dataset.eqsib){go(5);const a=$('#sibAdd');if(a){a.click();const b=$('#sibBox');if(b)b.scrollIntoView({block:'center'})}return}
  add(t.dataset.eq)});
const add=window.HKAddPiece=k=>{if(S.pieces.includes(k))return;S.pieces=PIECES.map(p=>p[0]).filter(x=>x===k||S.pieces.includes(x));
  /* même taille que le maillot par défaut, modifiable à l'étape précédente ; si rien ne peut être déduit, on y retourne */
  if(!PACK.includes(k)&&!noSize(k)&&!S.vSize)S.vSize=S.size||S.pSize;if(k==='maillot'&&!S.size)S.size=S.pSize||S.vSize;if(k==='pantalon'&&!S.pSize)S.pSize=S.size||S.vSize;if(k==='gants'&&!S.glove&&S.size)S.glove=gloveFor(S.size);
  save();const no=sizeIssue();if(no){go(5);toast(no.msg);return}
  const y=scrollY;renderStudio();scrollTo(0,y);toast(`${piece(k)[1]} added${noSize(k)?'':', size '+szOf(S,k).split(' (')[0]}: total ${eur(total().tot)}`)};

/* ---------- accueil : comparateur idée / tenue, puis projets réels dès qu'il y en a ---------- */
const ba=$('#ba');if(ba){const r=ba.querySelector('input'),f=()=>ba.style.setProperty('--x',r.value+'%');r.addEventListener('input',f);f()}
const re=$('#reality'),RE=C.REALITY||[],RS=[['inspo','The idea'],['design','The design'],['bat','The proof'],['made','The finished gear'],['worn','On the rider']];
if(re&&RE.length)re.innerHTML=RE.map(p=>`<h3 style="margin:24px 0 10px">${esc(p.title||'')}</h3><div class="rea">${RS.filter(([k])=>p[k]).map(([k,l])=>`<figure><img src="${esc(p[k])}" alt="${esc(l)}" loading="lazy"><figcaption>${l}</figcaption></figure>`).join('')}</div>`).join('');
})();
