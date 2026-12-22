/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Dictée vocale : un bouton micro sur les zones de texte (idée, retouche, correction du BAT).
   Utilise la reconnaissance vocale du navigateur (Safari iPhone, Chrome). Masqué si le navigateur ne la propose pas. */
(function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)return;
  const IDS=['inText','retouch','req','qzIdea'];
  let rec=null,cur=null,base='';
  const ico='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12z"/></svg>';
  function stop(){if(rec){try{rec.stop()}catch(e){}}}
  function setBtn(b,on){b.classList.toggle('on',on);b.innerHTML=ico+'<span>'+(on?'Listening… tap to finish':'Speak')+'</span>';b.setAttribute('aria-pressed',on)}
  function start(ta,btn){
    if(cur===ta){stop();return}
    stop();
    rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=true;
    cur=ta;base=ta.value.trim()?ta.value.trim()+' ':'';setBtn(btn,true);
    rec.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;
      ta.value=base+t.trim();ta.dispatchEvent(new Event('input',{bubbles:true}))};
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')alert('Allow the microphone for this site in your browser settings.')};
    rec.onend=()=>{const b=document.querySelector('.mic.on');if(b)setBtn(b,false);cur=null;rec=null};
    try{rec.start()}catch(e){setBtn(btn,false);cur=null}
  }
  function add(){
    IDS.forEach(id=>{const ta=document.getElementById(id);if(!ta||ta.dataset.mic)return;ta.dataset.mic='1';
      const b=document.createElement('button');b.type='button';b.className='mic';setBtn(b,false);
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();start(ta,b)});
      ta.insertAdjacentElement('afterend',b)})
  }
  new MutationObserver(()=>{add();if(cur&&!document.body.contains(cur))stop()}).observe(document.body,{childList:true,subtree:true});
  add();
})();
