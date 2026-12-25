/* --- gerçek odalar: oyunun kendisi sunucuda döner, telefon yalnızca gösterir ve düğmeye basılanı söyler --- */
const AG={c:null,yol:null,id:null,sir:null,s:-1,d:null,canli:false,is:0,no:0,hata:0,z:0,cekiyor:false,yine:false};
const ODA_HATA={ad:'Takma adını yaz.',kod:'Bu kodla açık bir oda yok. Kodu kontrol et.',basladi:'Bu odada oyun başlamış. El bitince tekrar dene.',isim:'Bu isim odada var. Başka bir isim yaz.',doldu:'Oda dolu, en çok 6 kişi oynar.',dolu:'Şu an çok fazla oda açık. Biraz sonra tekrar dene.',tema:'Bu liste odaya yüklenemedi. Başka bir liste seç.',baglanti:'Odaya ulaşılamadı. İnternetini kontrol edip tekrar dene.',yok:'Bu oda kapanmış ya da odadan çıkarılmışsın.',kurulmadi:'Odalar henüz kurulmadı. Şimdilik tek telefonda oynayabilirsin.'};
const agTema=t=>({id:t.id,tur:t.tur,ad:t.ad,soru:t.soru,p:t.p});
let agYuk=null;
const agHazir=()=>agYuk=agYuk||new Promise((ok,no)=>{
  if(!AYAR.url||!AYAR.anahtar)return no('kurulmadi');
  const y=()=>{AG.c=window.supabase.createClient(AYAR.url,AYAR.anahtar,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});ok()};
  if(window.supabase)return y();
  const s=document.createElement('script');s.src='/supabase.js';s.onload=y;s.onerror=()=>no('baglanti');document.head.append(s);
}).catch(e=>{agYuk=null;throw e});
async function agCagir(f,a){
  await agHazir();
  const c=new AbortController(), z=setTimeout(()=>c.abort(),7000);
  try{const {data,error}=await AG.c.rpc(f,a).abortSignal(c.signal);if(error||!data)throw 'baglanti';return data}
  catch(e){throw typeof e==='string'?e:'baglanti'}finally{clearTimeout(z)}
}
/* odaya bağlan / ayrıl */
function agBagla(id,sir,d,rtt){
  agKapat();Object.assign(AG,{id,sir,s:-1,d:null,hata:0});K.oda={id,sir};saklaK();
  S.ag=true;S.mod='oda';
  AG.yol=AG.c.channel('vma:'+id).on('broadcast',{event:'vma'},()=>agCek()).subscribe(st=>{const v=st==='SUBSCRIBED';if(v&&!AG.canli)agCek();AG.canli=v});
  agUygula(d,rtt||0);agSaat();
}
function agKapat(){clearTimeout(AG.z);clearTimeout(AG.v);if(AG.yol){try{AG.c.removeChannel(AG.yol)}catch(e){}}Object.assign(AG,{id:null,sir:null,yol:null,d:null,s:-1,canli:false,cekiyor:false,yine:false,is:0});AG.no++;kopukYaz(false);uyanik(false)}
function agUnut(){K.oda=null;saklaK();agKapat()}
const kopukYaz=v=>{$('#kopuk').hidden=!v};
function agSaat(){clearTimeout(AG.z);if(!AG.id)return;const f=AG.d?AG.d.faz:'lobi';AG.z=setTimeout(()=>{agCek();agSaat()},AG.hata?1500:AG.canli?2500:['lobi','sonuc'].includes(f)?2000:800)}
async function agCek(){
  if(!AG.id)return;
  if(AG.cekiyor||AG.is){AG.yine=true;return}
  AG.cekiyor=true;AG.yine=false;const no=AG.no, t=performance.now();
  try{const d=await agCagir('vma_durum',{p_oda:AG.id,p_sir:AG.sir});if(no===AG.no&&!AG.is){AG.hata=0;kopukYaz(false);agUygula(d,performance.now()-t)}}
  catch(e){if(no===AG.no&&++AG.hata>1)kopukYaz(true)}
  if(no===AG.no){AG.cekiyor=false;if(AG.yine)agCek()}
}
async function agHamle(is,v={}){
  if(!AG.id)return null;
  AG.is++;const no=AG.no, t=performance.now();let d=null;
  try{d=await agCagir('vma_hamle',{p_oda:AG.id,p_sir:AG.sir,p_is:is,p_veri:v});if(no===AG.no){AG.hata=0;kopukYaz(false)}}
  catch(e){if(no===AG.no){AG.hata=Math.max(2,AG.hata);kopukYaz(true)}}
  if(no!==AG.no)return null;
  AG.is--;if(d)agUygula(d,performance.now()-t);else AG.yine=true;
  if(AG.yine&&!AG.is)agCek();
  return d;
}
function agCik(){
  pencere(`<h2>Odadan çıkılsın mı?</h2><p>${AG.d&&!['lobi','sonuc'].includes(AG.d.faz)?'Oyun sensiz devam eder, bu ele geri dönemezsin.':'Oda kodunla sonra yine girebilirsin.'}</p><button class="btn" id="ck">Odadan çık</button><button class="link" data-kapat>Vazgeç</button>`,
    {'#ck':()=>{if(AG.id)agCagir('vma_hamle',{p_oda:AG.id,p_sir:AG.sir,p_is:'ayril',p_veri:{}}).catch(()=>{});agUnut();giris()}});
}
const cikis=()=>S.ag?agCik():giris();
async function agGir(ad,kd){ // kod varsa katıl, yoksa kur
  const b=$('form .btn',app);if(b){b.disabled=true;b.textContent=kd?'Giriliyor…':'Oda kuruluyor…'}
  const tema=S.tema||rastgele(), no=AG.no;
  try{
    const d=kd?await agCagir('vma_katil',{p_kod:kd,p_ad:ad}):await agCagir('vma_kur',{p_ad:ad,p_tema:agTema(tema),p_karar:S.karar});
    if(no!==AG.no)return;
    if(d.hata)throw d.hata;
    history.replaceState(null,'',location.pathname);agBagla(d.id,d.sir,d.durum);
  }catch(e){if(no!==AG.no)return;if(b){b.disabled=false;b.textContent=kd?'Odaya katıl':'Oda kur'}
    if(S.yer!=='adSor'){adSor(!kd,kd)}uyar(ODA_HATA[e]||ODA_HATA.baglanti)}
}
async function agDon(){ // sayfa yenilenince ya da kapanıp açılınca odaya geri dön
  const o=K.oda;if(!o)return false;
  ekran('donus',`<div class="stack" style="margin:auto 0">${sunan('hazir','Yerin duruyor, seni odana alıyorum.')}<button class="link" id="vz">Ana sayfaya dön</button></div>`);
  const no=AG.no;on('#vz',()=>{agUnut();giris()});
  for(let i=0;i<20;i++){
    try{const t=performance.now(), d=await agCagir('vma_durum',{p_oda:o.id,p_sir:o.sir});if(no!==AG.no)return;
      if(d.hata){agUnut();giris();return}kopukYaz(false);reset();agBagla(o.id,o.sir,d,performance.now()-t);return}
    catch(e){if(no!==AG.no)return;if(e==='kurulmadi'){giris();return}kopukYaz(true);await new Promise(r=>setTimeout(r,2000));if(no!==AG.no)return}
  }
  giris();
}
/* ekran telefonda açık kalsın */
let kilit=null;
const uyanik=async v=>{try{if(v&&!kilit&&navigator.wakeLock){kilit=await navigator.wakeLock.request('screen');kilit.onrelease=()=>kilit=null}else if(!v&&kilit){kilit.release();kilit=null}}catch(e){kilit=null}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AG.id){agCek();if(AG.d&&!['lobi','sonuc'].includes(AG.d.faz))uyanik(true)}});
addEventListener('online',()=>agCek());

/* sunucudan gelen durumu ekrana dök */
function agUygula(d,rtt=0){
  if(!S.ag||!AG.id)return;
  if(d.hata){agUnut();giris();pencere(`<h2>Odada değilsin</h2><p>${ODA_HATA[d.hata]||ODA_HATA.yok}</p><button class="btn" data-kapat>Tamam</button>`);return}
  if(d.id!==AG.id||d.s<AG.s)return;
  const e=AG.d, yeni=!e||e.faz!==d.faz||e.el!==d.el;AG.d=d;AG.s=d.s;
  S.kod=d.kod;S.karar=d.karar;S.ev=d.ben===d.sahip;
  S.oyuncu=d.oyuncular.map(p=>({...p,renk:RENK[p.no],bot:p.no!==d.ben}));
  S.tema=(d.tema.tur==='hazir'&&THEMES.find(t=>t.id===d.tema.id))||{...d.tema,p:d.tema.p||[]};
  d.bit=d.ms==null?null:performance.now()+Math.max(0,d.ms-rtt/2);
  uyanik(!['lobi','sonuc'].includes(d.faz));
  AGF[d.faz](d,e,yeni);
}
const agKisi=no=>S.oyuncu.find(p=>p.no===no);
const sahipAdi=()=>{const p=agKisi(AG.d.sahip);return p?p.ad:'Oda sahibi'};
/* bir sonraki adımın vakti gelince sunucuya sor; telefonlar üst üste binmesin diye biraz dağıt */
function agVakit(ek=0){clearTimeout(AG.v);if(AG.d&&AG.d.bit!=null){const k=AG.d.bit-performance.now();AG.v=setTimeout(agCek,(k>0?k:120)+ek+40+Math.random()*120)}}

async function davet(){
  const url=`${location.origin}/?oda=${S.kod}`, text=`“Var mı Artıran?” oynuyoruz, odaya gel. Kod: ${S.kod}`;
  if(navigator.share){try{await navigator.share({text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  let ok=false;try{await navigator.clipboard.writeText(`${text} ${url}`);ok=true}catch(e){}
  pencere(`<h2>${ok?'Davet kopyalandı':'Davet linki'}</h2><p>${ok?'WhatsApp’ta arkadaşlarına yapıştır.':'Bu linki arkadaşlarına gönder.'}</p><p class="linkim">${esc(url)}</p><button class="btn" data-kapat>Tamam</button>`);
}
const AG_SECIM=['temalar','listeYaz','yapay','yeniListe'];
function agLobi(d,e,yeni){
  if(AG_SECIM.includes(S.yer)&&S.ev&&d)return; // sahip tema seçerken ekranını değiştirme
  d=AG.d;const n=S.oyuncu.length, ev=S.ev, gerek=n*PARCA, adet=d.tema.adet, dar=gerek>adet;
  const iz=JSON.stringify([n,ev,d.sahip,d.tema.id,d.tema.ad,adet,d.karar,S.oyuncu.map(p=>[p.no,p.ad,p.kopuk])]);
  if(S.yer==='lobi'&&AG.iz===iz)return;AG.iz=iz;stop();
  if(e&&!yeni&&n>e.oyuncular.length)SES.teklif(4);
  ekran('lobi',`${ust('Çık')}<h1 class="kod"><span>Oda</span> <b>${esc(S.kod)}</b></h1><p class="not">Arkadaşların bu kodla ya da davet linkiyle girer.</p>
  <button class="btn beyaz" id="davet">Arkadaş çağır</button>
  <div class="koltuk">${Array.from({length:6},(_,i)=>{const p=S.oyuncu[i];return p?`<button class="dolu" style="background:${p.renk}" data-cik="${p.no}" ${p.bot&&ev?`aria-label="${esc(p.ad)}, odadan çıkar"`:'disabled'}>${esc(p.ad)}<small>${!p.bot?(p.no===d.sahip?'sen, oda sahibi':'sen'):p.kopuk?'bağlantısı koptu':p.no===d.sahip?'oda sahibi':'geldi'}</small></button>`:'<button class="bos" disabled>Boş yer</button>'}).join('')}</div>
  <button class="satir" id="tema" ${ev?'':'disabled'}><span>Tema<b>${esc(S.tema.ad)}</b></span>${ev?'<em>Değiştir</em>':''}</button>
  ${secimHtml(3,ev)}
  <div class="stack push">${dar?`<p class="hata" role="alert">Bu liste ${n} kişiye yetmiyor. ${gerek} parça lazım, ${adet} parça var.</p>${YAPAY&&ev&&S.tema.tur==='ai'&&S.tema.p.length?`<button class="btn beyaz" id="tam">${gerek-adet} parça daha yazdır</button>`:''}`:''}
  ${ev?`<button class="btn" id="bas" ${n<2||dar?'disabled':''}>${n<2?'Arkadaşını bekliyoruz':'Oyunu başlat'}</button>`:`<p class="bekle">${esc(sahipAdi())} oyunu başlatacak…</p>`}</div>`);
  on('#g',agCik);on('#davet',davet);on('#tema',temalar);on('#tam',tamamla);
  hepsi('[data-k]',b=>agHamle('karar',{k:b.dataset.k}));
  hepsi('[data-cik]',b=>{const p=agKisi(+b.dataset.cik);pencere(`<h2>${esc(p.ad)} çıkarılsın mı?</h2><button class="btn" id="ck">Odadan çıkar</button><button class="link" data-kapat>Vazgeç</button>`,{'#ck':()=>agHamle('cikar',{x:p.no})})});
  on('#bas',()=>{$('#bas').disabled=true;agHamle('basla').then(r=>{if(!r||r.uyari){const b=$('#bas');if(b)b.disabled=false}})});
}
const agTemaSec=()=>{const t=S.tema;S.yer='lobiye';AG.iz='';agHamle('tema',{tema:agTema(t)}).then(d=>{if(S.yer==='lobiye'){AG.iz='';agLobi(AG.d,null,true)}if(d&&d.uyari==='tema')pencere(`<h2>Liste yüklenemedi</h2><p>${ODA_HATA.tema}</p><button class="btn" data-kapat>Tamam</button>`)})};

const kapaPencere=()=>{if(dlg.open)dlg.close()};
function agSayim(d,e,yeni){
  agVakit();if(S.yer==='sayim')return;stop();kapaPencere();G=null;
  sayimEkrani();const kalan=()=>d.bit-performance.now();
  const goster=(n,ms)=>{const g=kalan()-ms;if(g>-700)later(()=>sayimYaz(n),Math.max(0,g))};
  goster(3,3300);goster(2,2450);goster(1,1600);goster(0,750);
}
function agG(d){ // sunucu durumundan oyun nesnesi
  const y=!G||G.i!==d.i||!G.ag, f=y||G.fiyat!==d.fiyat;
  const g={ag:true,d:Array(d.n),i:d.i,fiyat:d.fiyat,lider:d.lider==null?null:agKisi(d.lider),pas:new Set(d.pas.map(agKisi)),faz:d.faz,sure:Math.max(d.sure||0,1),son:d.bit||0,sn:f?9:G.sn,asama:f?0:G.asama};
  g.d[d.i]=[d.parca,0];G=g;return {parcaYeni:y,fiyatYeni:f};
}
function agOyun(d,e){
  const taze=S.yer!=='oyun';if(taze){stop();kapaPencere();oyunEkrani()}
  const once=!taze&&G?G.faz:'', {parcaYeni,fiyatYeni}=agG(d);
  if(parcaYeni||taze){kartYaz(!taze);if(d.faz==='satis'&&!d.lider&&d.lider!==0)konus(soz('ac'),'sor')}
  else if(fiyatYeni){fiyatYaz();if(G.lider){SES.teklif(G.fiyat);teklifSoz(G.lider)}else konus(soz('ac'),'sor')}
  else if(d.faz==='satis'&&once==='satis'&&e&&e.lider!==d.lider)fiyatYaz();
  timers.forEach(clearTimeout);timers=[];
  if(d.faz==='satis'){durum();cancelAnimationFrame(raf);tik()}
  else{cancelAnimationFrame(raf);if(once!=='satildi')satildiYaz(G.lider);durum();agVakit()}
}
function agKalan(d,e,yeni){
  const taze=S.yer!=='kalan', bos=d.havuz.filter(x=>x.alan==null).length;
  if(taze){stop();kapaPencere();G={faz:'kalan',lider:null,pas:new Set()};
    ekran('kalan',`${ust('Çık')}<h1>Kalan parçalar</h1>${sunan('hazir',soz('kalan'))}${etiketHtml()}<div class="cubuk"><i></i></div>
    <div class="havuz">${d.havuz.map((x,i)=>`<button class="kucuk" data-q="${i}" disabled><b>${esc(x.ad)}</b><span></span></button>`).join('')}</div>`,'oyun kalan');
    on('#g',cikis);etiketYaz();etiketBagla();AG.alan=d.havuz.map(()=>null)}
  timers.forEach(clearTimeout);timers=[];
  const kart=i=>$(`[data-q="${i}"]`,app), et=p=>$(`[data-p="${S.oyuncu.indexOf(p)}"]`,app), bar=$('.cubuk i',app);
  bar.getAnimations().forEach(a=>a.cancel());bar.style.transform='scaleX(0)';
  d.havuz.forEach((x,i)=>{if(x.alan==null||AG.alan[i]!=null)return;AG.alan[i]=x.alan;const p=agKisi(x.alan);if(!p)return;
    const k=kart(i);k.disabled=true;k.classList.remove('acik');
    if(taze)return alindi(k,p);
    konus(senMi(p)?`${x.ad} senin oldu.`:`${p.ad} bunu seçti: ${x.ad}`,'gul');SES.teklif(6);ucur(k,et(p),p,()=>{if(S.yer==='kalan')etiketYaz()})});
  if(!document.querySelector('.ucan'))etiketYaz();
  S.oyuncu.forEach(p=>et(p).classList.toggle('sirada',p.no===d.secen));
  const p=d.secen==null?null:agKisi(d.secen), benim=p&&senMi(p)&&bos>1&&d.sure>5000;
  d.havuz.forEach((x,i)=>{const k=kart(i), a=!!benim&&x.alan==null;k.disabled=!a;k.classList.toggle('acik',a);k.onclick=a?()=>{app.querySelectorAll('.kucuk').forEach(b=>b.disabled=true);agHamle('sec',{x:i})}:null});
  if(p&&(!e||e.secen!==d.secen||taze)){konus(bos===1?(senMi(p)?'Son parça sana kaldı.':`Son parça ${p.ad} için.`):senMi(p)?(benim?'Sıra sende, bir parça seç.':'Bunu sana veriyorum.'):`Sıra: ${p.ad}.`,'sor');if(benim){SES.say(1);try{navigator.vibrate&&navigator.vibrate(60)}catch(x){}}}
  if(p&&d.sure>5000){const k=Math.max(0,d.bit-performance.now());bar.animate([{transform:`scaleX(${Math.min(1,k/d.sure)})`},{transform:'scaleX(0)'}],{duration:k||1,fill:'both'});if(benim)[3000,2000,1000].forEach(m=>k>m&&later(SES.saniye,k-m))}
  if(d.faz==='tamam'&&(taze||!e||e.faz!=='tamam')){konus(soz('tamam'),'vur');SES.cekic()}
  agVakit();
}
function agOyla(d,e,yeni){
  if(S.yer!=='oyla'){stop();kapaPencere();
    ekran('oyla',`${ust('Çık')}<h1>Hangi takım daha iyi?</h1><p>${esc(S.tema.soru)} Bir takıma dokun, oyunu ver. Kendi takımına da verebilirsin.</p><div class="cubuk"><i></i></div><p class="not" id="kac" role="status"></p>
    ${S.oyuncu.filter(p=>!p.gitti||p.parca.length).map(p=>`<button class="takim" data-o="${p.no}" style="background:${p.renk}"><span class="u"><span>${esc(adi(p))}</span></span><ul>${liste(p)}</ul><span class="sec"></span></button>`).join('')}`);
    on('#g',cikis);const k=Math.max(0,d.bit-performance.now());$('.cubuk i',app).animate([{transform:`scaleX(${Math.min(1,k/d.sure)})`},{transform:'scaleX(0)'}],{duration:k||1,fill:'both'});
    AG.oyum=null}
  const oyum=agKisi(d.ben).oyum;if(oyum!=null&&!AG.is)AG.oyum=oyum;
  const v=S.oyuncu.filter(p=>!p.gitti);$('#kac').textContent=`${v.length} kişiden ${v.filter(p=>p.oyladi).length} kişi oy verdi.`;
  const oyYaz=()=>app.querySelectorAll('[data-o]').forEach(b=>{const s=+b.dataset.o===AG.oyum;b.setAttribute('aria-pressed',s);$('.sec',b).textContent=s?'Oyun bu takıma':AG.oyum!=null?'Oyumu buna çevir':+b.dataset.o===d.ben?'Kendine oy ver':'Oy ver'});
  oyYaz();hepsi('[data-o]',b=>{AG.oyum=+b.dataset.o;oyYaz();SES.teklif(5);agHamle('oy',{x:AG.oyum})});
  timers.forEach(clearTimeout);timers=[];agVakit();
}
/* mezatçı düşünüyor: oda sahibi sorar, ondan ses çıkmazsa sıradaki sorar */
async function yargila(){
  const no=AG.no, el=AG.d&&AG.d.el;
  try{await fetch('/api/mezatci',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({is:'karar',oda:AG.id,sir:AG.sir,eski:K.neden})})}catch(e){}
  if(no===AG.no&&AG.d&&AG.d.faz==='yargi'&&AG.d.el===el)agCek();
}
function agYargi(d){
  agVakit();if(S.yer==='yzKarar')return;stop();kapaPencere();
  ekran('yzKarar',`${ust('Çık')}<h1>Mezatçı karar veriyor</h1>${sunan('dusun',soz('bak'))}<div class="stack">${S.oyuncu.filter(p=>p.parca.length).map(p=>`<div class="acilan" style="background:${p.renk}"><span><b>${esc(adi(p))}</b><i>${p.parca.map(x=>esc(x.ad)).join(', ')}</i></span></div>`).join('')}</div><p class="not">Birkaç saniye sürer. Karar veremezse ${S.ag&&d.tema.pv?'gizli puanlara bakılır':'oylama yaparsınız'}.</p>`);
  on('#g',cikis);
  const s=S.oyuncu.filter(p=>!p.gitti&&!p.kopuk||p.no===d.ben).map(p=>p.no), i=S.ev?0:1+s.filter(n=>n!==d.sahip).indexOf(d.ben);
  const gecen=32000-Math.max(0,d.bit-performance.now());
  if(i===0)yargila();else later(yargila,Math.max(0,(s.includes(d.sahip)?20500:0)+i*400-gecen));
}
function agPuan(d){agVakit();if(S.yer==='puanAc')return;stop();kapaPencere();S.oyuncu=S.oyuncu.filter(p=>!p.gitti||p.parca.length);puanAc()}
function agSonuc(d,e,yeni){
  const iz=`${d.id}-${d.el}-${S.ev}-${d.sahip}`;
  if(S.yer==='sonuc'&&AG.sz===iz)return;AG.sz=iz;
  const ilk=S.yer!=='sonuc'||yeni;if(ilk)kapaPencere();
  S.oyuncu=S.oyuncu.filter(p=>!p.gitti||p.parca.length);
  S.karar=d.olcu||d.karar;S.neden=adKoy(d.neden,Array.from({length:6},(_,i)=>agKisi(i)));if(ilk)nedenSakla(d.neden);
  G={faz:'bitti',d:d.deste,lider:null,pas:new Set()};S.kayit=`${d.id}-${d.el}`;sonuc(!ilk);
}
const agYeniEl=tema=>agHamle('lobi',tema?{tema:agTema(tema)}:{});
const AGF={lobi:agLobi,sayim:agSayim,satis:agOyun,satildi:agOyun,kalan:agKalan,tamam:agKalan,yargi:agYargi,oyla:agOyla,puan:agPuan,sonuc:agSonuc};
