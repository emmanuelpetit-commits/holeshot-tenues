/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Films avancés par le défilement, partagés par l'accueil et la page adulte.
   Un film = un fichier par format (l écrans larges, p téléphones) où les images webp se suivent, une sur 8 d'abord, puis les autres.
   On le lit au fil de l'eau : le film avance dès les premières images, puis gagne en finesse. */
window.MaaxFilm=(cv,nom,nb,ask)=>{const tall=matchMedia('(max-aspect-ratio:4/5)'),cx=cv.getContext('2d'),sets={};let shown='';
  const load=k=>{if(sets[k])return sets[k];const a=sets[k]=Array(nb).fill(null),order=[];
    for(const s of[8,4,2,1])for(let i=0;i<nb;i+=s)if(!order.includes(i))order.push(i);
    const pose=(o,i)=>{const im=new Image();im.onload=()=>{a[i]=im;shown='';ask()};im.src=URL.createObjectURL(new Blob([o],{type:'image/webp'}))};
    (async()=>{try{const r=await fetch(`${nom}-${k}.webp?v=2`);if(!r.ok)return;const rd=r.body.getReader();let buf=new Uint8Array(0),n=0;
      for(;;){const{done,value}=await rd.read();if(done)break;const t=new Uint8Array(buf.length+value.length);t.set(buf);t.set(value,buf.length);buf=t;
        for(;buf.length>8;){const len=new DataView(buf.buffer,buf.byteOffset).getUint32(4,true)+8;if(buf.length<len)break;pose(buf.slice(0,len),order[n++]);buf=buf.slice(len)}}}catch(e){}})();
    return a};
  return p=>{const k=tall.matches?'p':'l',a=load(k),want=Math.round(p*(nb-1));let i=-1;
    for(let d=0;d<nb&&i<0;d++){if(a[want-d])i=want-d;else if(a[want+d])i=want+d}if(i<0)return;
    const w=cv.clientWidth,h=cv.clientHeight,key=[k,i,w,h].join();if(key===shown)return;shown=key;
    const q=Math.min(devicePixelRatio||1,w<800?2:1.5),W=Math.round(w*q),H=Math.round(h*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const im=a[i],r=Math.max(W/im.width,H/im.height);cx.drawImage(im,(W-im.width*r)/2,(H-im.height*r)/2,im.width*r,im.height*r)}};
