/* --- sesler (dosya yok, telefonda üretilir) --- */
let sesC=null;
const sesUyan=()=>{if(!K.ses)return;try{sesC=sesC||new (window.AudioContext||window.webkitAudioContext)();if(sesC.state==='suspended')sesC.resume()}catch(e){}};
addEventListener('pointerdown',sesUyan,true);addEventListener('keydown',sesUyan,true);
function nota(f,ne=0,sure=.1,tur='sine',guc=.2,f2=f){
  if(!K.ses||!sesC||sesC.state!=='running')return;
  const t=sesC.currentTime+ne,o=sesC.createOscillator(),g=sesC.createGain();
  o.type=tur;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+sure);
  g.gain.setValueAtTime(guc,t);g.gain.exponentialRampToValueAtTime(.001,t+sure);o.connect(g).connect(sesC.destination);o.start(t);o.stop(t+sure);
}
const tok=ne=>{nota(210,ne,.13,'sine',.6,70);nota(900,ne,.03,'square',.12,300)};
const SES={say:n=>nota(n===1?620:470,0,.16,'triangle',.24),teklif:f=>nota(420+f*28,0,.09,'triangle',.16),saniye:()=>nota(1050,0,.045,'square',.05),cekic:()=>{tok(0);tok(.17)},yok:()=>nota(190,0,.28,'triangle',.18,110),kazan:()=>[523,659,784,1047].forEach((f,i)=>nota(f,i*.11,.24,'triangle',.2))};
const HOP=a=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${a?'<path d="M15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
