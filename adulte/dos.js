/* Le nom et le numéro du visiteur imprimés sur la photo de dos (page /adulte/).
   Placés comme sur un vrai maillot de cross : logo sous le col, nom entre les épaules, gros numéro au milieu du dos.
   Le texte suit les plis (décalé selon la lumière du tissu) et en garde les ombres, pour avoir l'air imprimé et non collé. */
window.MaaxDos=(cv,src,logo)=>{
const W=1200,H=1500,X=300,Y=390,w=620,h=760,CX=.507*W-X;               // zone du dos dans la photo, et la colonne vertébrale
const INK=[34,22,14],cx=cv.getContext('2d',{willReadFrequently:true}),off=document.createElement('canvas');off.width=w;off.height=h;
const ox=off.getContext('2d',{willReadFrequently:true});let base,lum,dx,dy,mark,cur=['',''];
const img=s=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=s});
/* moyenne glissante, 3 passages : presque un flou gaussien */
const blur=(a,r)=>{for(let k=0;k<3;k++)for(const[n,m,s,t]of[[h,w,1,w],[w,h,w,1]])for(let j=0;j<n;j++){const o=j*t,c=new Float32Array(m);let q=0;
  for(let i=-r;i<m+r;i++){const e=Math.min(m-1,i+r),b=Math.max(0,i-r-1);if(i+r<m||i>=0)q+=a[o+Math.max(0,e)*s];if(i-r-1>=-r)q-=a[o+b*s];if(i>=0&&i<m)c[i]=q/(2*r+1)}
  for(let i=0;i<m;i++)a[o+i*s]=c[i]}return a};
const fit=(t,font,size,max)=>{ox.font=font(size);const m=ox.measureText(t).width;return m>max?size*max/m:size};
function ecrire(nom,num){cur=[nom,num];if(!base)return;
  ox.clearRect(0,0,w,h);ox.fillStyle='#000';ox.textAlign='center';ox.textBaseline='alphabetic';
  const F=s=>`800 expanded ${s}px Archivo,Arial,sans-serif`,N=s=>`italic 900 ${s}px "Barlow Condensed",Archivo,Arial,sans-serif`;
  if(mark){const lw=118,lh=lw*mark.height/mark.width;ox.drawImage(mark,CX-lw/2,18,lw,lh)}
  const t=nom.toUpperCase();if(t){const s=fit(t,F,92,440);ox.font=F(s);const L=[...t],tw=ox.measureText(t).width;let x=-tw/2;
    /* léger arrondi : le nom suit les épaules */
    for(const c of L){const cw=ox.measureText(c).width,p=(x+cw/2)/210;ox.save();ox.translate(CX+x+cw/2,168+p*p*13);ox.rotate(p*.115);ox.fillText(c,0,0);ox.restore();x+=cw}}
  if(num){const s=fit(num,N,440,390);ox.font=N(s);ox.fillText(num,CX-6,232+s*.72)}
  const T=ox.getImageData(0,0,w,h).data,out=new ImageData(new Uint8ClampedArray(base.data),w,h),o=out.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,fx=x+dx[i],fy=y+dy[i],x0=fx|0,y0=fy|0;if(x0<0||y0<0||x0>w-2||y0>h-2)continue;
    const a=fx-x0,b=fy-y0,j=(y0*w+x0)*4+3,al=(T[j]*(1-a)*(1-b)+T[j+4]*a*(1-b)+T[j+w*4]*(1-a)*b+T[j+w*4+4]*a*b)/255*.93;if(al<.004)continue;
    const g=lum[i];for(let k=0;k<3;k++){const q=i*4+k;o[q]=o[q]*(1-al)+(INK[k]*(.45+g*.9)+o[q]*.07)*al}}
  cx.putImageData(out,X,Y)}
(async()=>{const[ph,lg]=await Promise.all([img(src),logo?img(logo).catch(()=>null):null]);mark=lg;try{await Promise.all([document.fonts.load('800 expanded 80px Archivo','A'),document.fonts.load('italic 900 80px "Barlow Condensed"','2')])}catch(e){}
  cv.width=W;cv.height=H;cx.drawImage(ph,0,0,W,H);base=cx.getImageData(X,Y,w,h);const n=w*h,g=new Float32Array(n);for(let i=0;i<n;i++)g[i]=(base.data[i*4]*.3+base.data[i*4+1]*.59+base.data[i*4+2]*.11)/255;
  lum=g.slice();const m=blur(g.slice(),13);dx=new Float32Array(n);dy=new Float32Array(n);
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x;dx[i]=Math.max(-4,Math.min(4,(m[i+2]-m[i-2])*190));dy[i]=Math.max(-4,Math.min(4,(m[i+2*w]-m[i-2*w])*190))}
  ecrire(...cur);cv.classList.add('ok')})().catch(()=>{});
return ecrire};
