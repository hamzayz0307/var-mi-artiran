THEMES.forEach(t=>t.tur='hazir');
const RENK=['#f7c948','#f58fb0','#7fd18b','#f2894a','#7cc4ee','#c3a6ee'];
const PARCA=5, PARA=20;
const $=(q,r=document)=>r.querySelector(q);
const app=$('#app'), dlg=$('#dlg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kucuk=s=>s.toLocaleLowerCase('tr');
const rnd=(a,b)=>a+Math.random()*(b-a);
const kar=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const kimlik=()=>Date.now().toString(36)+(Math.random()*1e6|0).toString(36);
const YAPAY=!!AYAR.yz; // mezatçının listeleri ve kararları; Vercel'de anahtar yoksa hiç görünmez
/*GORUNUM*/

/* --- telefonda saklananlar --- */
// Google'ın yapay zekâsı yalnızca yetişkinlere açık uygulamada kullanılabilir: o bağlıyken okul teması gösterilmez
const HAZIR=AYAR.yz==='gemini'?THEMES.filter(t=>t.id!=='okul'):THEMES;
const KEY='var-mi-artiran.v1';
let K={ad:'',listeler:[],oyunlar:[],ses:true,neden:[],oda:null}, kalici=true;
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d)K={ad:d.ad||'',listeler:d.listeler||[],oyunlar:d.oyunlar||[],ses:d.ses!==false,neden:d.neden||[],oda:d.oda||null};localStorage.setItem(KEY,JSON.stringify(K))}catch(e){kalici=false}
const saklaK=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch(e){kalici=false}};
const paket=t=>t.tur==='hazir'?{id:t.id,tur:'hazir',ad:t.ad}:{id:t.id,tur:t.tur,ad:t.ad,konu:t.konu,soru:t.soru,p:t.p};
const ac=r=>r.tur==='hazir'?THEMES.find(t=>t.id===r.id):r;
const sakli=t=>K.listeler.some(l=>l.id===t.id);
const listeSakla=t=>{const i=K.listeler.findIndex(l=>l.id===t.id);if(i<0)K.listeler.unshift(paket(t));else K.listeler[i]=paket(t);saklaK()};
const puanli=t=>t.p.every(x=>x[1]>0);

/* --- yapay zekâ: istek sunucudaki api/mezatci.js'e gider --- */
const HATA={sinir:'Mezatçı bugünlük yoruldu, yarın yine burada.',yogun:'Mezatçının başı kalabalık. Bir dakika sonra tekrar dene.',uygunsuz:'Bu konu oyuna uygun değil. Başka bir konu dene.',cevap:'Cevap eksik geldi. Tekrar dene.'};
async function sor(istek,signal){
  let r;
  try{const c=new AbortController(), z=setTimeout(()=>c.abort(),32000);signal.addEventListener('abort',()=>c.abort());
    try{r=await (await fetch('/api/mezatci',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(istek),signal:c.signal})).json()}finally{clearTimeout(z)}
  }catch(e){throw{code:signal.aborted?'cancelled':'baglanti'}}
  if(!r||r.hata)throw{code:r&&r.hata||'cevap'};
  return r;
}
const hataYaz=e=>HATA[e.code]||'Mezatçıya ulaşılamadı. Tekrar dene.';
/* mezatçı takımları {1}, {2} diye anar: oyuncu adları yapay zekâya hiç gitmez, burada yerine konur */
const adKoy=(y,l)=>String(y||'').replace(/\{(\d+)\}/g,(m,n)=>{const p=l[n-1];return p?p.ad:'öbür takım'}).trim().slice(0,300);
const nedenSakla=y=>{if(y)K.neden=[y,...K.neden].slice(0,5)};
/*JURI*/
/*ODA*/
let S,G=null,timers=[],raf=0,is=null;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const stop=()=>{timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);document.querySelectorAll('.ucan').forEach(e=>e.remove());if(is){is.abort();is=null}};
function reset(){S={yer:'giris',mod:'oda',ev:true,kod:'',oyuncu:[],tema:null,karar:'oy',konu:'',kac:0,yeni:null,neden:'',hedef:null,desteM:null,kayit:null,ag:false}}
reset();

function ekran(yer,html,cls=''){const y=S.yer===yer?scrollY:0;S.yer=yer;document.body.dataset.yer=['giris','oyun','sayim','kalan','nasil'].includes(yer)?'sahne':'kulis';app.className=cls;app.innerHTML=html;scrollTo(0,y);const h=$('h1',app);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
const on=(q,f)=>{const e=$(q,app);if(e)e.onclick=f};
const hepsi=(q,f)=>app.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b));
function pencere(html,bag={}){dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;for(const q in bag)$(q,dlg).onclick=()=>{dlg.close();bag[q]()};dlg.querySelectorAll('[data-kapat]').forEach(k=>k.onclick=()=>dlg.close())}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const kisi=(ad,i,bot)=>({ad,renk:RENK[i],bot:!!bot,para:PARA,parca:[]});
const rastgele=()=>{let t;do t=HAZIR[Math.random()*HAZIR.length|0];while(S.tema&&t.id===S.tema.id);return t};
const uyar=m=>{$('#h',app).innerHTML=m?`<p class="hata" role="alert">${esc(m)}</p>`:''};
const ust=(yazi='Geri')=>`<div class="ust"><button class="geri" id="g">${IKON(yazi==='Geri'||yazi==='Ana sayfa'?'geri':'kapat',18)}${yazi}</button></div>`;

/* --- giriş --- */
function giris(){
  stop();if(S.ag)agUnut();reset();G=null;
  ekran('giris',`<div class="vitrin">${VITRIN()}</div><h1 class="gizli">Var mı Artıran?</h1>
  <div class="menu">${bilet('kur','Oda kur','Arkadaşlarını çağır','arti')}<div class="iki">${bilet('kat','Odaya katıl','Kodla gir','gir','ufak')}${bilet('tek','Tek telefon','Yan yana 2 kişi','tel','ufak')}</div>
  <div class="turlar">${tur('kay','kayit','Kayıtlarım')}${tur('nasil','soru','Nasıl oynanır?')}</div><p class="dipnot">${AYAR.yz==='gemini'?'<span>Deneme sürümü, 18 yaş ve üzeri içindir.</span>':''}<a href="/gizlilik">Gizlilik</a><button id="bil">Sorun bildir</button></p></div>`,'giris');
  on('#kur',()=>adSor(true));on('#kat',()=>adSor(false));on('#tek',tekKur);on('#kay',()=>kayitlar());on('#bil',()=>bildir());
  on('#nasil',()=>nasil(0));
}
function nasil(n){
  ekran('nasil',`<div class="ust"><button class="geri" id="g">${IKON('kapat',18)}Kapat</button><h1 class="orta">Nasıl oynanır?</h1><span class="sag" id="kacinci"></span></div>
  <div class="slayt" tabindex="0" aria-label="6 adımda oyun">${SLAYT.map((x,i)=>`<section aria-label="${i+1}. adım"><div class="kart"><svg viewBox="0 0 320 190" aria-hidden="true">${x.c}</svg></div><h2>${x.b}</h2>${sunan(x.h,x.s).replace(' aria-live="polite"','')}</section>`).join('')}</div>
  <div class="noktacik" aria-hidden="true">${SLAYT.map(()=>'<i></i>').join('')}</div>
  <div class="iki gecis"><button class="btn beyaz" id="once">Geri</button><button class="btn" id="sonra"></button></div>`,'nasil');
  const k=$('.slayt'), b=[...k.children];let i=-1;
  const yaz=()=>{const y=Math.max(0,Math.min(5,Math.round(k.scrollLeft/k.clientWidth)));if(y===i)return;i=y;
    b.forEach((e,j)=>e.classList.toggle('aktif',j===i));[...$('.noktacik').children].forEach((e,j)=>e.classList.toggle('d',j===i));
    $('#kacinci').textContent=`${i+1}/6`;$('#once').disabled=i===0;$('#sonra').textContent=i===5?'Oda kur':'İleri';if(i===3)later(SES.cekic,180)};
  const git=j=>k.scrollTo({left:j*k.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  k.onscroll=yaz;k.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();git(Math.min(5,i+1))}if(e.key==='ArrowLeft'){e.preventDefault();git(Math.max(0,i-1))}};
  on('#g',giris);on('#once',()=>git(Math.max(0,i-1)));on('#sonra',()=>i===5?adSor(true):git(i+1));
  k.scrollLeft=n*k.clientWidth;yaz();
}
function tekKur(){S.mod='tek';S.ev=true;S.oyuncu=[kisi(K.ad,0),kisi('',1)];S.tema=S.tema||rastgele();lobi()}

function adSor(ev,kod=''){
  S.mod='oda';S.ev=ev;
  ekran('adSor',`${ust()}<h1>${ev?'Oda kur':'Odaya katıl'}</h1>
  <form class="stack" style="flex:1"><div><label for="ad">Takma adın</label><input id="ad" maxlength="12" autocomplete="off" value="${esc(K.ad)}"></div>
  ${ev?'':`<div><label for="kd">Oda kodu</label><input id="kd" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(kod)}"></div>`}
  <div id="h"></div><button class="btn push">${ev?'Oda kur':'Odaya katıl'}</button></form>`);
  on('#g',giris);
  $('form').onsubmit=e=>{e.preventDefault();
    const ad=$('#ad').value.trim(), kd=ev?null:$('#kd').value.trim().toLocaleUpperCase('tr');
    if(!ad){uyar('Takma adını yaz.');$('#ad').focus();return}
    if(!ev&&kd.length<4){uyar('Oda kodu 4 harf olmalı.');$('#kd').focus();return}
    K.ad=ad;saklaK();uyar('');agGir(ad,kd)};
}
const odaAc=ad=>{ekran('adSor',`${ust()}<h1>Oda kuruluyor…</h1><div id="h"></div>`);on('#g',giris);S.yer='bekle';agGir(ad,null)};
function yineOyna(r){ // kayıtlı liste ya da eski oyun, yeni arkadaşlarla
  const t=ac(r);
  if(!t)return pencere(`<h2>Bu tema artık yok</h2><p>Hazır temalardan kaldırılmış.</p><button class="btn" data-kapat>Kapat</button>`);
  pencere(`<h2>${esc(t.ad)}</h2><p>Oda boş açılır. İstediğin arkadaşlarını çağırırsın.</p><button class="btn" id="yo">Yeni oda kur</button><button class="btn gri" id="yt">Tek telefonda oyna</button><button class="link" data-kapat>Vazgeç</button>`,
    {'#yo':()=>{reset();S.tema=t;K.ad?odaAc(K.ad):adSor(true)},'#yt':()=>{reset();S.tema=t;tekKur()}});
}
const ben=()=>S.oyuncu.find(p=>!p.bot);

/* --- kazanan nasıl belli olsun --- */
const pvMi=()=>S.ag?!!AG.d.tema.pv:S.desteM?S.desteM.every(x=>x[1]>0):puanli(S.tema);
function secimHtml(n,ev){
  const pv=pvMi();
  if((S.karar==='puan'&&!pv)||(S.karar==='ai'&&!YAPAY))S.karar='oy';
  const M=[['oy',n>2?'Oylama':'Siz seçin',n>2?'Herkes bir takıma oy verir.':'Bakıp kazanana dokunursunuz.'],['puan','Gizli puan','Parçaların puanı oyun sonunda açılır.'],...(YAPAY?[['ai','Mezatçı','Kazananı seçer, neden daha iyi olduğunu söyler.']]:[])];
  return `<div class="kim"><h2>Kazanan nasıl belli olsun?</h2><div class="secim">${M.map(([k,ad])=>`<button data-k="${k}" aria-pressed="${S.karar===k}" ${ev&&(k!=='puan'||pv)?'':'disabled'}><i>${k==='ai'?`<span class="yuzu">${mezatci('hazir')}</span>`:IKON(k,34)}</i><b>${ad}</b></button>`).join('')}</div>
  <p class="acikla">${M.find(x=>x[0]===S.karar)[2]}${pv||!ev?'':' Kendi yazdığın listede gizli puan olmaz.'}</p></div>`;
}
/* satıştaki parça gibi: altın çerçevede tema, altında levha */
const temaHtml=ev=>`<button class="temam" id="tema" ${ev?'':'disabled'}><span class="tablo"><small>Tema</small><b>${esc(S.tema.ad)}</b></span>${ev?'<em>Değiştir</em>':''}</button>`;
const secimBagla=ciz=>hepsi('[data-k]',b=>{S.karar=b.dataset.k;ciz()});

/* --- lobi --- */
function lobi(){
  if(S.ag)return S.tema===AG.tema0?(AG.iz='',S.yer='lobiye',agLobi(AG.d,null,true)):agTemaSec();
  stop();
  const n=S.oyuncu.length, yer=S.tema.p.length/PARCA|0, dar=n>yer;
  ekran('lobi',`${ust('Çık')}<h1>Tek telefonda, iki kişi</h1>
  <div class="sira iki">${S.oyuncu.map((p,i)=>`<label class="kolt dolu" style="--renk:${p.renk}"><span>Adını yaz</span><input id="o${i}" maxlength="12" autocomplete="off" placeholder="Oyuncu ${i+1}" value="${esc(p.ad)}"></label>`).join('')}</div>
  ${temaHtml(true)}
  ${secimHtml(n,true)}
  <div class="stack push">${dar?`<p class="hata" role="alert">Bu liste ${n} kişiye yetmiyor. ${n*PARCA} parça lazım, ${S.tema.p.length} parça var.</p>`:''}
  <button class="btn" id="bas" ${dar?'disabled':''}>Oyunu başlat</button></div>`,'lobi');
  const al=()=>S.oyuncu.forEach((p,i)=>p.ad=$('#o'+i).value.trim());
  on('#g',giris);secimBagla(()=>{al();lobi()});on('#tema',()=>{al();temalar()});
  on('#bas',()=>{al();S.oyuncu.forEach((p,i)=>p.ad=p.ad||`Oyuncu ${i+1}`);basla()});
}

/* --- tema seçimi --- */
/* raflar: sırası gençlerin seveceği raflardan başlar; rafı olmayan yeni tema "Diğer"e düşer */
const RAF=[['Arkadaş',['kanka','bulusma','konser','okul','ogrenci','halisaha','dugun']],['Macera',['zombi','korku','ada','dizi']],['Yemek',['gece','kebap','tatli','anne','kahvalti']],['Hayal',['oyuncu','guc','hayvan','ev']],['Gezi',['tatil','sehir','yol','semt','mahalle']]];
function temalar(){
  stop();if(S.ag&&!AG_SECIM.includes(S.yer))AG.tema0=S.tema;
  const L=K.listeler.filter(l=>l.tur!=='hazir'), dolu=RAF.flatMap(r=>r[1]);
  const raf=(ad,l,yaz)=>l.length?`<section class="raf"><h2>${ad}</h2><div class="dizi">${l.map(yaz).join('')}</div></section>`:'';
  const hazir=t=>`<button data-t="${t.id}" aria-pressed="${S.tema.id===t.id}">${esc(t.ad)}</button>`;
  ekran('temalar',`<div class="ust"><button class="geri" id="g">${IKON('geri',20)}Geri</button><span class="orta"></span><button class="geri" id="r">${IKON('zar',20)}Rastgele</button></div><h1>Tema seç</h1>
  <div class="iki yazdir">${YAPAY?`<button class="btn" id="yz"><i class="yuzu">${mezatci('sor')}</i><b>Mezatçı yazsın</b><small>Konuyu sen söyle</small></button>`:''}<button class="btn beyaz" id="oz"><i>${IKON('kalem',40)}</i><b>${YAPAY?'Kendin yaz':'Kendi listeni yaz'}</b><small>Parçaları sen seç</small></button></div>
  ${raf('Sakladıkların',L,t=>`<button data-l="${esc(t.id)}" class="${/\S{10}/.test(t.ad)?'uzunad':''}" aria-pressed="${S.tema.id===t.id}">${esc(t.ad)}</button>`)}
  ${RAF.map(([ad,ids])=>raf(ad,ids.map(i=>HAZIR.find(t=>t.id===i)).filter(Boolean),hazir)).join('')}${raf('Diğer',HAZIR.filter(t=>!dolu.includes(t.id)),hazir)}`,'temasec');
  on('#g',lobi);on('#r',()=>{S.tema=rastgele();lobi()});on('#oz',()=>listeYaz(null,'lobi'));on('#yz',yapay);
  hepsi('[data-t]',b=>{S.tema=THEMES.find(t=>t.id===b.dataset.t);lobi()});
  hepsi('[data-l]',b=>{S.tema=K.listeler.find(t=>t.id===b.dataset.l);lobi()});
  const secili=$('.dizi [aria-pressed=true]',app);if(secili){const d=secili.parentElement;d.scrollLeft=secili.offsetLeft-d.offsetLeft-24} // seçili tema rafında görünsün
}
function listeYaz(eski,donus){
  const kac=donus==='lobi'?Math.max(2,S.oyuncu.length):2, gerek=kac*PARCA, t=eski&&ac(eski), pv=t&&puanli(t);
  S.duz=eski?eski.id:null;S.donus=donus;
  ekran('listeYaz',`${ust()}<h1>${t?'Listeyi düzenle':'Kendi listeni yaz'}</h1>
  <div><label for="ta">Temanın adı</label><input id="ta" maxlength="24" autocomplete="off" value="${t?esc(t.ad):''}"></div>
  <div><label for="li">Parçalar, her satıra bir tane</label><textarea id="li">${t?esc(t.p.map(x=>x[0]).join('\n')):''}</textarea><p class="not" id="say" style="margin-top:6px"></p>${pv?'<p class="not">Yeni eklediğin parçaların gizli puanı 7 olur.</p>':''}</div>
  <div id="h"></div><button class="btn push" id="ok">${donus==='lobi'?'Kaydet ve kullan':'Kaydet'}</button>`);
  const oku=()=>[...new Set($('#li').value.split('\n').map(s=>s.trim().slice(0,34)).filter(Boolean))];
  const say=()=>$('#say').textContent=`${oku().length} parça yazdın. ${kac} kişi için en az ${gerek} lazım.`;
  $('#li').oninput=say;say();
  on('#g',()=>donus==='lobi'?temalar():kayitlar());
  on('#ok',()=>{const ad=$('#ta').value.trim(),p=oku();
    if(!ad)return uyar('Temanın adını yaz.');
    if(p.length<gerek)return uyar(`${gerek-p.length} parça daha yaz.`);
    const m=new Map(t?t.p:[]), hz=!t||t.tur==='hazir';
    const y={id:hz?kimlik():t.id,tur:hz?'sen':t.tur,ad,soru:t&&ad===t.ad?t.soru:`${ad}: en iyisini kim kurar?`,p:p.map(x=>[x,pv?m.get(x)||7:0])};
    if(t&&hz)K.listeler=K.listeler.filter(l=>l.id!==t.id);
    listeSakla(y);
    if(donus==='lobi'){S.tema=y;lobi()}else kayitlar()});
}

/* --- yapay zekâ listesi: tam gerektiği kadar parça (kişi x 5) --- */
function yapay(){
  stop();
  const n=Math.max(2,S.oyuncu.length), tek=S.mod==='tek';S.kac=tek?2:Math.max(n,S.kac||0);
  const yazi=()=>`${S.kac} kişi, kişi başı ${PARCA} parça: ${S.kac*PARCA} parça yazılır.`;
  ekran('yapay',`${ust()}<h1>Mezatçı yazsın</h1>${sunan('hazir','Konuyu söyle, satılacakları ben bulayım.')}
  <form class="stack" style="flex:1;gap:20px"><div><label for="ko">Konu ne olsun?</label><input id="ko" maxlength="60" autocomplete="off" value="${esc(S.konu)}"><p class="not" style="margin-top:8px">İstanbul semtleri, süper kahramanlar, piknik, uzay yolculuğu… Aklına ne gelirse. Kişisel bilgi yazma, konu yapay zekâya gönderilir.</p></div>
  <div>${tek?'':`<p style="font-weight:700;margin-bottom:6px">Kaç kişi oynayacaksınız?</p><div class="kac">${[2,3,4,5,6].map(k=>`<button type="button" data-n="${k}" aria-pressed="${k===S.kac}" ${k<n?'disabled':''}>${k}</button>`).join('')}</div>`}<p class="not" id="ky" style="margin-top:8px">${yazi()}</p></div>
  <div id="h"></div><button class="btn push">Listeyi yazdır</button></form>`);
  on('#g',temalar);
  hepsi('[data-n]',b=>{S.kac=+b.dataset.n;app.querySelectorAll('[data-n]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#ky').textContent=yazi()});
  $('form').onsubmit=e=>{e.preventDefault();S.konu=$('#ko').value.trim();if(S.konu.length<2){uyar('Bir konu yaz.');$('#ko').focus();return}yazdir()};
}
function ayikla(c,n,var_){
  const g=new Set((var_||[]).map(kucuk)), p=[];
  for(const x of c&&Array.isArray(c.parcalar)?c.parcalar:[]){
    const a=Array.isArray(x)?x:[x&&x.ad,x&&x.puan], ad=String(a[0]||'').trim().replace(/\s+/g,' ').replace(/\.$/,''), k=kucuk(ad);
    if(ad.length<2||ad.length>38||g.has(k))continue;g.add(k);p.push([ad,Math.min(10,Math.max(5,Math.round(+a[1])||7))]);
  }
  return p.slice(0,n);
}
async function yazsin(konu,n,var_,geri){ // {r,p} döner; vazgeçilirse null
  stop();const c=is=new AbortController();
  ekran('yapay',`${ust('Vazgeç')}<h1>${esc(konu)}</h1>${sunan('dusun','Depoya bakıyorum…')}<p class="not">Birkaç saniye sürer.</p>`);
  on('#g',geri);
  try{
    const r=await sor({is:'liste',konu,n:Math.min(33,n+3),var:var_||[]},c.signal);
    if(is!==c)return null;is=null;return {r,p:ayikla(r,n,var_)};
  }catch(e){if(is!==c||e.code==='cancelled')return null;is=null;return {hata:hataYaz(e)}}
}
async function yazdir(){
  const n=S.kac*PARCA, s=await yazsin(S.konu,n,null,yapay);
  if(!s)return;
  const h=s.hata||(s.p.length<n?'Liste eksik geldi. Tekrar dene.':'');
  if(h){yapay();return uyar(h)}
  const ad=String(s.r.ad||S.konu).trim().slice(0,26);
  S.yeni={id:kimlik(),tur:'ai',ad,konu:S.konu,soru:String(s.r.soru||`${ad}: en iyisini kim kurar?`).trim().slice(0,90),p:s.p};yeniListe();
}
const lobiDon=()=>{if(S.ag){AG.iz='';S.yer='lobiye';agLobi(AG.d,null,true)}else lobi()};
async function tamamla(){ // oyuncu sayısı artınca yalnızca eksik parçaları yazdır
  const t=S.tema, n=S.oyuncu.length*PARCA-t.p.length;AG.tema0=t;const s=await yazsin(t.konu||t.ad,n,t.p.map(x=>x[0]),lobiDon);
  if(!s)return;
  if(s.p&&s.p.length){S.tema={...t,p:t.p.concat(s.p)};if(sakli(t))listeSakla(S.tema)}
  s.p&&s.p.length?lobi():lobiDon();
  if(s.hata||s.p.length<n)pencere(`<h2>Parçalar tamamlanmadı</h2><p>${esc(s.hata||'Liste eksik geldi. Tekrar dene.')}</p><button class="btn" data-kapat>Tamam</button>`);
}
function yeniListe(){
  const t=S.yeni, n=t.p.length, k=n>20?5:3, s=t.p.slice().sort((a,b)=>b[1]-a[1]);
  const g=kar(Array.from({length:k},(_,i)=>s[Math.round(i*(n-1)/(k-1))]));
  ekran('yeniListe',`${ust()}<h1>${esc(t.ad)}</h1>${sunan('gul',`${n} parça buldum, kişi başı ${PARCA}. ${k===3?'Üçünü':'Beşini'} gösteriyorum, gerisi sürpriz.`)}
  <div class="kart gosteri"><ul>${g.map(x=>`<li>${esc(x[0])}</li>`).join('')}</ul></div>
  <div class="stack push"><button class="btn" id="kul">Bu listeyi kullan</button><div class="iki"><button class="btn beyaz" id="yen">Yeniden yaz</button><button class="btn beyaz" id="deg">Başka konu</button></div><button class="link ince" id="bil">Listede uygunsuz bir şey mi var? Bildir</button></div>`);
  on('#g',temalar);on('#kul',()=>{S.tema=t;lobi()});on('#yen',yazdir);on('#deg',yapay);on('#bil',()=>bildir({tema:temaOzet(t)}));
}

/* --- açık artırma --- */
function deste(t,n){ // iyi, orta ve kötü parçalardan dengeli seç
  if(!puanli(t))return kar(t.p).slice(0,n);
  const s=t.p.slice().sort((a,b)=>a[1]-b[1]), k=s.length/3|0, g=[s.slice(0,k),s.slice(k,2*k),s.slice(2*k)].map(kar), out=[];
  for(let i=0;out.length<n;i++){const x=g[i%3].pop();if(x)out.push(x);else if(g.every(a=>!a.length))break}
  return kar(out);
}
const acik=p=>p.hayalet||!p.gitti&&p.parca.length<PARCA, etkin=p=>acik(p)&&p.para>0;
const verebilir=p=>G.faz==='satis'&&etkin(p)&&p!==G.lider&&!G.pas.has(p)&&p.para>G.fiyat;
function basla(){
  stop();S.kayit=null;S.oyuncu.forEach(p=>{p.para=PARA;p.parca=[];p.skor=0;p.yorum=''});
  G={d:deste(S.tema,S.oyuncu.length*PARCA),i:-1,kalan:[],lider:null,fiyat:0,pas:new Set(),faz:'',max:new Map()};
  sayim();
}
function sayimEkrani(){
  ekran('sayim',`${ust('Çık')}<div class="sayim"><p>Tema</p><h1>${esc(S.tema.ad)}</h1><div class="rakam" aria-live="assertive"></div><p>${esc(S.tema.soru)}</p>${sunan('hazir',soz('say'))}</div>`);
  on('#g',cikis);
}
const sayimYaz=n=>{ // 3, 2, 1, Başla!
  const r=$('.rakam',app);if(!r)return;r.innerHTML=`<b class="pop ${n?'':'uzun'}">${n||'Başla!'}</b>`;
  if(n)SES.say(n);else{SES.cekic();konus('Açıyorum!','vur')}};
function sayim(){
  sayimEkrani();
  const adim=n=>{sayimYaz(n);n?later(()=>adim(n-1),850):later(()=>{oyunEkrani();sonraki()},750)};
  adim(3);
}
function botDeger(p,puan){
  const ort=p.para/(PARCA-p.parca.length), v=puan||rnd(5,10);
  return Math.min(p.para,Math.round(ort*Math.pow(v/7.4,2.2)*rnd(.6,1.5)));
}
function sonraki(){
  timers.forEach(clearTimeout);timers=[];
  if(G.i+1>=G.d.length||(G.fiyatlar?!etkin(ben()):!S.oyuncu.some(etkin)||S.oyuncu.filter(acik).length<2))return bitir();
  G.i++;G.lider=null;G.fiyat=0;G.pas=new Set();G.faz='satis';G.sure=8000;G.son=performance.now()+8000;G.sn=9;G.asama=0;
  S.oyuncu.forEach(p=>p.bot&&G.max.set(p,G.fiyatlar?G.fiyatlar.get(G.d[G.i][0]):botDeger(p,G.d[G.i][1])));
  kartYaz(true);konus(soz('ac'),'sor');durum();botlar();cancelAnimationFrame(raf);tik();
}
function botlar(){
  timers.forEach(clearTimeout);timers=[];
  S.oyuncu.filter(p=>p.bot&&verebilir(p)).forEach(p=>{
    if(G.fiyat+1<=G.max.get(p))later(()=>teklif(p),rnd(650,2600)); else later(()=>pas(p),rnd(500,1800));
  });
}
function teklif(p){if(!verebilir(p))return;if(S.ag)return agTeklif('teklif');G.fiyat++;G.lider=p;G.sure=5000;G.son=performance.now()+5000;G.sn=9;G.asama=0;SES.teklif(G.fiyat);fiyatYaz();teklifSoz(p);durum();botlar();erken()}
function teklifSoz(p){const b=S.mod==='oda'&&!p.bot,o={a:p.ad,f:G.fiyat};konus(soz(b?'artirBen':G.fiyat===1?'ilk':G.fiyat>8?'sicak':'artir',o),G.fiyat>8?'sas':'hazir')}
function pas(p){if(!verebilir(p))return;if(S.ag)return agTeklif('pas');G.pas.add(p);durum();erken()}
function erken(){if(!S.oyuncu.some(verebilir)){const s=performance.now()+(G.lider?1100:500);if(s<G.son){G.son=s;G.sure=Math.max(1100,G.sure)}}}
function tik(){
  if(!G||G.faz!=='satis')return;
  const k=G.son-performance.now();
  if(k<=0){if(!S.ag)return sat();const b=$('.cubuk i',app);if(b)b.style.transform='scaleX(0)';return agVakit(250)}
  const sn=Math.ceil(k/1000);if(sn<G.sn){if(sn<=3)SES.saniye();G.sn=sn}
  const b=$('.cubuk i',app);if(b)b.style.transform=`scaleX(${Math.min(1,k/G.sure)})`;
  if(G.asama<1&&k<2800){G.asama=1;konus(soz(G.lider?'son1':'bos1'),'sor')}
  if(G.lider&&G.asama<2&&k<1300){G.asama=2;konus('Satıyorum, satıyorum…','sor')}
  raf=requestAnimationFrame(tik);
}
function sat(){
  G.faz='satildi';timers.forEach(clearTimeout);timers=[];
  const x=G.d[G.i], p=G.lider;
  if(!p)G.kalan.push(x);else if(!p.hayalet){p.para-=G.fiyat;p.parca.push({ad:x[0],puan:x[1],fiyat:G.fiyat})}
  damgaYaz(p,x[1]);durum();
  later(sonraki,p?1500:1100);
}
function damgaYaz(p,puan){
  p?SES.cekic():SES.yok();
  $('.sahne',app).insertAdjacentHTML('beforeend',p?'<div class="damga">Sattım!</div>':'<div class="damga gri">Kimse almadı</div>');
  if(p)konus(soz(senMi(p)?'alBen':G.fiyat>8?'pahali':G.fiyat<3&&puan>8?'ucuz':'al',{a:p.ad,f:G.fiyat}),'vur');else konus(soz('yok'),'dusun');
  $('.cubuk i',app).style.transform='scaleX(0)';
}
const satildiYaz=p=>damgaYaz(p,0);
/* dokunur dokunmaz düğmeyi kapat, cevap sunucudan gelsin */
function agTeklif(is){G.gonder=true;const v=$('#ver'),q=$('#pas');v.disabled=q.disabled=true;v.classList.add('gidiyor');
  agHamle(is,{i:G.i,x:G.fiyat+1}).then(()=>{if(S.ag&&S.yer==='oyun'){v.classList.remove('gidiyor');if(G)G.gonder=false;durum()}})}
function bitir(){
  stop();
  if(G.fiyatlar)return meydanBitir();
  kalanlar(kar(G.kalan.concat(G.d.slice(G.i+1))),false,karara);
}
const alindi=(k,p)=>{k.style.background=p.renk;k.classList.add('alindi');$('span',k).textContent=`${adi(p)} aldı`.replace('Sen aldı','Sen aldın')};
function ucur(k,hedef,p,sonra){ // kartın kopyası alanın etiketine uçar
  const a=k.getBoundingClientRect(), b=hedef.getBoundingClientRect(), u=k.cloneNode(true);
  u.className='kucuk ucan';u.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;background:${p.renk}`;alindi(k,p);
  const bitti=()=>{u.remove();sonra();hedef.classList.add('pop')};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return bitti();
  document.body.append(u);u.animate([{transform:'none'},{transform:'scale(1.08) rotate(-3deg)',offset:.25},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.22) rotate(8deg)`,opacity:.7}],{duration:620,easing:'ease-in-out',fill:'forwards'});setTimeout(bitti,620);
}
/* Kalan parçalar: parası en çok kalan önce seçer, sonra sırayla. Kart alanın etiketine uçar, kimin aldığı üstünde kalır. */
function kalanlar(havuz,otomatik,sonra){
  const sira=S.oyuncu.filter(p=>!p.hayalet&&acik(p)).sort((a,b)=>b.para-a.para||a.parca.length-b.parca.length);
  if(!havuz.length||!sira.length)return sonra();
  G.faz='kalan';const oto=otomatik||sira.length<2, alan=havuz.map(()=>null);let t=0;
  ekran('kalan',`${ust('Çık')}<h1>Kalan parçalar</h1>${sunan('hazir',otomatik?'Boş yerlerini en ucuz parçalarla dolduruyorum.':sira.length<2?`Tek boş yer ${senMi(sira[0])?'sende':'kaldı: '+sira[0].ad}. Hepsi bedava.`:soz('kalan'))}${etiketHtml()}
  <div class="cubuk"><i></i></div>
  <div class="havuz">${havuz.map((x,i)=>`<button class="kucuk" data-q="${i}" disabled><b>${esc(x[0])}</b><span></span></button>`).join('')}</div>`,'oyun kalan');
  on('#g',giris);etiketYaz();etiketBagla();
  const kart=i=>$(`[data-q="${i}"]`,app), et=p=>$(`[data-p="${S.oyuncu.indexOf(p)}"]`,app), bar=$('.cubuk i',app);bar.style.transform='scaleX(0)';
  const bos=()=>alan.map((a,i)=>a?-1:i).filter(i=>i>=0);
  const sec=(p,i)=>{
    if(alan[i])return;alan[i]=p;timers.forEach(clearTimeout);timers=[];bar.getAnimations().forEach(a=>a.cancel());
    app.querySelectorAll('.kucuk').forEach(b=>{b.disabled=true;b.classList.remove('acik')});
    konus(senMi(p)?`${havuz[i][0]} senin oldu.`:`${p.ad} bunu seçti: ${havuz[i][0]}`,'gul');SES.teklif(6);
    ucur(kart(i),et(p),p,()=>{p.parca.push({ad:havuz[i][0],puan:havuz[i][1],fiyat:0});etiketYaz()});
    later(siradaki,otomatik||oto?850:1250);
  };
  const siradaki=()=>{
    const b=bos();S.oyuncu.forEach(p=>et(p).classList.remove('sirada'));
    if(!b.length||!sira.some(acik)){konus(soz('tamam'),'vur');SES.cekic();return later(sonra,1900)}
    while(!acik(sira[t%sira.length]))t++;
    const p=sira[t++%sira.length];et(p).classList.add('sirada');
    if(oto)return later(()=>sec(p,b[0]),350);
    if(b.length===1){konus(senMi(p)?'Son parça sana kaldı.':`Son parça ${p.ad} için.`,'hazir');return later(()=>sec(p,b[0]),900)}
    konus(senMi(p)?'Sıra sende, bir parça seç.':`Sıra: ${p.ad}.${p.bot?'':' Bir parça seç.'}`,'sor');
    if(p.bot){const i=b.map(i=>[i,(havuz[i][1]||rnd(5,10))*rnd(.85,1.15)]).sort((x,y)=>y[1]-x[1])[0][0];return later(()=>sec(p,i),rnd(1000,1700))}
    b.forEach(i=>{const k=kart(i);k.disabled=false;k.classList.add('acik');k.onclick=()=>sec(p,i)});
    bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:12000,fill:'both'});
    [9000,10000,11000].forEach(m=>later(SES.saniye,m));later(()=>sec(p,b[Math.random()*b.length|0]),12000);
  };
  later(siradaki,otomatik||sira.length<2?1600:1900);
}
const karara=()=>{G.faz='bitti';({puan:puanAc,ai:yzKarar,oy:oyla})[S.karar]()};
function hizli(){ // meydan okuma: takımın dolunca kalan satışları bilgisayar anında oynar
  stop();
  if(G.fiyatlar)return bitir();
  if(G.faz==='satis')G.i--;
  while(G.i+1<G.d.length&&S.oyuncu.some(etkin)&&S.oyuncu.filter(acik).length>1){
    const x=G.d[++G.i], a=S.oyuncu.filter(p=>p.bot&&etkin(p)).map(p=>[p,botDeger(p,x[1])]).filter(y=>y[1]>0).sort((m,n)=>n[1]-m[1]);
    if(a.length){const f=Math.min(a[0][1],(a[1]?a[1][1]:0)+1);a[0][0].para-=f;a[0][0].parca.push({ad:x[0],puan:x[1],fiyat:f})}else G.kalan.push(x);
  }
  bitir();
}
const etiketHtml=()=>`<div class="etiketler n${S.oyuncu.length}">${S.oyuncu.map((p,i)=>`<button class="et" data-p="${i}" style="background:${p.renk}"></button>`).join('')}</div>`;
const etiketBagla=()=>hepsi('.et',e=>{const p=S.oyuncu[e.dataset.p];takimGoster(p.hayalet?S.hedef:p)});
function oyunEkrani(){
  const tek=S.mod==='tek', n=S.oyuncu.length;
  const etiketler=tek?'':etiketHtml();
  const alt=tek?`<div class="ikili">${S.oyuncu.map((p,i)=>`<section class="yan" data-y="${i}" style="background:${p.renk}"></section>`).join('')}</div>`
   :`<button class="takimim"></button><div class="hamle"><button class="pasla" id="pas">Pas</button><button class="raketim" id="ver" style="--renk:${ben().renk}"></button><div class="kasa"><b></b><span>cebinde</span></div></div>`;
  ekran('oyun',`<div class="ust"><button class="geri" id="g">${IKON('kapat',18)}Çık</button><h1 class="orta">${esc(S.tema.ad)}</h1><span class="sag"></span><button class="ses" id="ses"></button></div>${etiketler}
  <div class="sahne"><div class="lotyer"></div>${sunan('hazir','')}<div class="cubuk"><i></i></div></div>${alt}`,'oyun');
  on('#g',cikis);
  const sy=()=>{const b=$('#ses');b.innerHTML=HOP(K.ses);b.setAttribute('aria-label',K.ses?'Sesi kapat':'Sesi aç')};sy();on('#ses',()=>{K.ses=!K.ses;saklaK();sesUyan();sy()});
  if(tek){S.oyuncu.forEach((p,i)=>{const y=$(`[data-y="${i}"]`);
    y.innerHTML=`<div class="u"><span class="ad">${esc(p.ad)}</span><span class="pr"></span></div><ol></ol><button class="raketim v" style="--renk:#fbf0d9"></button><button class="pasb">Pas</button>`;
    $('.v',y).onclick=()=>teklif(p);$('.pasb',y).onclick=()=>pas(p)})}
  else{on('#ver',()=>S.bitti&&!S.ag?hizli():teklif(ben()));on('#pas',()=>pas(ben()));
    on('.takimim',()=>takimGoster(ben()));etiketBagla()}
}
const takimGoster=p=>pencere(`<h2>${senMi(p)&&p===ben()?'Senin takımın':esc(p.ad)+(p.para>=0?`, ${p.para}₺`:'')}</h2>${p.parca.length?`<div class="takim" style="background:${p.renk}"><ul style="margin:0">${liste(p)}</ul></div>`:`<p>${senMi(p)?'Henüz parça almadın.':'Henüz parça almadı.'}</p>`}<button class="btn" data-kapat>Kapat</button>`);
const liste=(p,puan)=>p.parca.map(x=>`<li><span>${esc(x.ad)}</span><span>${puan?x.puan+' puan':x.fiyat?x.fiyat+'₺':'bedava'}</span></li>`).join('');
function kartYaz(yeni){
  app.querySelectorAll('.damga').forEach(e=>e.remove());
  const ad=G.d[G.i][0], u=Math.max(ad.length*.62,...ad.split(' ').map(w=>w.length)), b=u<6?50:u<8?44:u<10.5?36:u<13?30:26;
  $('.lotyer',app).innerHTML=`<div class="lot ${yeni?'gel':''}"><div class="yazi" lang="tr" style="font-size:${b}px" aria-live="polite">${esc(ad)}</div></div><div class="fiyat"></div>`;
  $('.sag',app).textContent=`${G.i+1}/${G.d.length}`;fiyatYaz();
}
function fiyatYaz(){
  const k=$('.lot',app), f=$('.fiyat',app), l=G.lider;
  k.style.backgroundColor=l?l.renk:'';f.className='fiyat'+(l?' pop':' bos');f.textContent=l?G.fiyat+'₺':'1 liradan başlıyor';
}
const neden=p=>!acik(p)?'Takımın tamam':p.para<1?'Paran bitti':G.lider===p?'Sen öndesin':G.pas.has(p)?'Pas dedin':p.para<=G.fiyat?'Paran yetmiyor':'';
function etiketYaz(){
  S.oyuncu.forEach((p,i)=>{const e=$(`[data-p="${i}"]`,app);
    e.classList.toggle('pas',(!etkin(p)||G.pas.has(p))&&G.faz==='satis');e.classList.toggle('onde',G.lider===p&&G.faz!=='kalan');
    if(p.hayalet){e.innerHTML=`<span class="u"><span class="ad">Rakipler</span></span><span class="gor">Takımı gör</span>`;return}
    e.innerHTML=`<span class="u"><span class="ad">${esc(adi(p))}</span><span class="pr">${p.para}₺</span></span><span class="noktalar" aria-label="${p.parca.length} parça">${Array.from({length:PARCA},(_,j)=>`<i class="${j<p.parca.length?'d':''}"></i>`).join('')}</span>`});
}
function raketYaz(b,p){ // elindeki raket: verebilirsen sıradaki fiyat, veremezsen sebebi
  const v=verebilir(p)&&!G.gonder, n=G.faz==='satis'?neden(p):'';
  b.disabled=!v;b.classList.toggle('havada',G.lider===p);b.classList.toggle('indi',!v&&G.lider!==p);
  b.innerHTML=v?`<b>${G.fiyat+1}₺</b><span>teklif ver</span>`:G.lider===p?`<b>${G.fiyat}₺</b><span>${G.faz==='satis'?'sen öndesin':'senin'}</span>`:`<em>${n||'Bekle'}</em>`;
}
function durum(){
  if(S.mod==='tek'){S.oyuncu.forEach((p,i)=>{const y=$(`[data-y="${i}"]`,app), v=verebilir(p);
    $('.pr',y).textContent=p.para+'₺';
    $('ol',y).innerHTML=Array.from({length:PARCA},(_,j)=>`<li>${p.parca[j]?esc(p.parca[j].ad):''}</li>`).join('');
    raketYaz($('.v',y),p);$('.pasb',y).disabled=!v});return}
  etiketYaz();
  const b=ben(), v=verebilir(b), bt=$('#ver'), ps=$('#pas');
  $('.takimim',app).innerHTML=Array.from({length:PARCA},(_,j)=>b.parca[j]?`<span lang="tr">${esc(b.parca[j].ad)}</span>`:'<span class="bosyuva"></span>').join('');
  $('.takimim',app).setAttribute('aria-label',`Takımın: ${b.parca.map(x=>x.ad).join(', ')||'henüz boş'}`);
  S.bitti=!etkin(b);
  $('.kasa b',app).textContent=b.para+'₺';raketYaz(bt,b);ps.disabled=!v;
  if(S.bitti&&G.faz==='satis'&&!S.ag){bt.disabled=false;bt.classList.remove('indi');bt.innerHTML='<em>Sonuca geç</em>'}
}

/* --- kazananı belirleme --- */
const toplam=p=>p.parca.reduce((a,x)=>a+x.puan,0);
const senMi=p=>S.mod==='oda'&&!p.bot;
const adi=p=>senMi(p)?'Sen':p.ad;
function oyla(){
  S.karar='oy';const coklu=S.oyuncu.length>2;
  ekran('oyla',`<h1>${coklu?'Hangi takım daha iyi?':'Kim kazandı?'}</h1><p>${coklu?'Bir takıma dokun, oyunu ver. Kendi takımına da verebilirsin.':'Konuşun, karar verin, kazanana dokunun.'}</p>
  ${S.oyuncu.map((p,i)=>`<button class="takim" data-o="${i}" style="background:${p.renk}"><span class="u"><span>${esc(adi(p))}</span></span><ul>${liste(p)}</ul><span class="sec">${coklu?(senMi(p)?'Kendine oy ver':'Oy ver'):'Bu takım kazandı'}</span></button>`).join('')}`);
  hepsi('[data-o]',b=>{
    const s=S.oyuncu[b.dataset.o];S.oyuncu.forEach(p=>p.skor=0);s.skor++;
    if(coklu)S.oyuncu.filter(p=>p.bot).forEach(v=>{const d=S.oyuncu.map(p=>[p,(toplam(p)||25)*rnd(.7,1.3)*(p===v?1.12:1)]).sort((a,c)=>c[1]-a[1]);d[0][0].skor++});
    sonuc()});
}
function puanAc(){
  S.karar='puan';let k=0;S.oyuncu.forEach(p=>p.skor=toplam(p));
  const ciz=()=>S.oyuncu.map(p=>{const x=p.parca[k-1];return `<div class="acilan" style="background:${p.renk}"><span><b>${esc(adi(p))}</b><i>${x?`${esc(x.ad)}, ${x.puan} puan`:'5 parça'}</i></span><strong>${p.parca.slice(0,k).reduce((a,y)=>a+y.puan,0)}</strong></div>`}).join('');
  ekran('puanAc',`<h1>Puanlar açılıyor</h1><div class="stack" id="pl">${ciz()}</div>`);
  const ad=()=>{k++;$('#pl').innerHTML=ciz();if(k<PARCA)later(ad,1300);else if(!S.ag)later(sonuc,1900)};later(ad,900);
}
async function yzKarar(){
  stop();S.karar='ai';const c=is=new AbortController();
  const ciz=(ust,alt)=>{ekran('yzKarar',`${ust}<div class="stack">${S.oyuncu.map(p=>`<div class="acilan" style="background:${p.renk}"><span><b>${esc(adi(p))}</b><i>${p.parca.map(x=>esc(x.ad)).join(', ')}</i></span></div>`).join('')}</div><div class="stack push">${alt}</div>`);
    on('#biz',()=>{stop();oyla()});on('#pu',()=>{stop();puanAc()});on('#te',yzKarar)};
  const biz=`<button class="btn beyaz" id="biz">Biz karar verelim</button>`;
  ciz(`<h1>Mezatçı karar veriyor</h1>${sunan('dusun',soz('bak'))}<p class="not">Birkaç saniye sürer.</p>`,biz);
  const s=kar(S.oyuncu);
  try{
    const r=await sor({is:'karar',soru:S.tema.soru,takimlar:s.map(p=>p.parca.map(x=>x.ad)),eski:K.neden},c.signal);
    if(is!==c)return;is=null;
    r.siralama.forEach((no,i)=>{if(s[no-1])s[no-1].skor=s.length-i});
    nedenSakla(r.neden);S.neden=adKoy(r.neden,s);
    sonuc();
  }catch(e){if(is!==c&&is!==null)return;if(S.yer!=='yzKarar')return;is=null;if(e.code==='cancelled')return;
    ciz(`<h1>Mezatçı karar veremedi</h1><p class="hata" role="alert">${esc(hataYaz(e))}</p>`,`<button class="btn" id="te">Tekrar sor</button>${biz}${pvMi()?'<button class="btn beyaz" id="pu">Gizli puana bak</button>':''}`)}
}
/* --- meydan okuma: eski oyunun aynı parçaları, aynı sırayla, tek başına --- */
const desteAl=R=>R.deste||(R.deste=kar(R.takim.flatMap(p=>p.parca.map(q=>[q.ad,q.puan,q.fiyat]))));
const hedefAl=R=>{if(R.hedef)return R.hedef;const p=R.takim.find(x=>x.kz);return {ad:p.sen?'Eski takımın':p.ad,renk:p.renk===RENK[0]?RENK[1]:p.renk,parca:p.parca}};
function meydan(R){
  const once=S.hedef?S.karar:'', d=desteAl(R), h=hedefAl(R);saklaK();reset();
  S.hedef=h;S.desteM=d;S.tema={...(ac(R.tema)||R.tema),ad:R.ad,soru:R.soru};S.oyuncu=[kisi(K.ad||'Sen',0)];
  S.karar=once||(pvMi()?'puan':YAPAY?'ai':'oy');
  const ciz=()=>{ekran('meydan',`${ust()}<h1>Bu takımı yen</h1><p>${esc(R.ad)}: ${d.length} parça aynı sırayla satışa çıkar. 20 liranla daha iyi bir takım kur.</p>
  <div class="takim" style="background:${h.renk}"><div class="u"><span>${esc(h.ad)}</span></div><ul>${liste(h)}</ul></div>
  <p class="not">Rakipler her parçada eski oyundaki fiyata kadar çıkar. Bu takımın parçasını kapmak istersen ondan fazla ver.</p>
  ${secimHtml(2,true)}<div class="stack push"><button class="btn" id="bas">Başla</button></div>`);
    on('#g',()=>sonucCiz(R,true));on('#bas',meydanBasla);secimBagla(ciz)};
  ciz();
}
function meydanBasla(){
  stop();S.kayit=null;const b=kisi(K.ad||'Sen',0);
  S.oyuncu=[b,{ad:'Rakipler',renk:'#cdd9f7',bot:true,hayalet:true,para:Infinity,parca:[]}];
  G={d:S.desteM.map(x=>[x[0],x[1]]),i:-1,kalan:[],lider:null,fiyat:0,pas:new Set(),faz:'',max:new Map(),fiyatlar:new Map(S.desteM.map(x=>[x[0],x[2]]))};
  sayim();
}
function meydanBitir(){
  const b=ben(), r=S.desteM.filter(x=>!b.parca.some(q=>q.ad===x[0])).sort((a,c)=>a[2]-c[2]);
  const n=PARCA-b.parca.length;
  kalanlar(r.slice(0,n),true,()=>{S.oyuncu=[b,{...S.hedef,bot:true,para:0,skor:0,yorum:''}];karara()});
}

/* --- sonuç ve kayıt --- */
function sonuc(sessiz){
  stop();
  const oy=S.karar==='oy', ai=S.karar==='ai', coklu=S.ag||S.oyuncu.length>2, pv=pvMi(), id=S.kayit||kimlik();
  const f=new Map(S.oyuncu.flatMap(p=>p.parca.map(q=>[q.ad,q.fiyat])));
  if(sessiz!==true)SES.kazan();
  const s=S.oyuncu.slice().sort((a,b)=>b.skor-a.skor||toplam(b)-toplam(a));
  const kz=s.filter(p=>p.skor===s[0].skor&&(!pv||toplam(p)===toplam(s[0])));
  const R={id,t:Date.now(),neden:ai?S.neden:'',deste:S.desteM||G.d.map(x=>[x[0],x[1],f.get(x[0])||0]),hedef:S.hedef,tema:paket(S.tema),ad:S.tema.ad,soru:S.tema.soru,karar:S.karar,coklu,
    bozdu:oy&&coklu&&pv&&s[1].skor===s[0].skor&&kz.length===1,
    takim:s.map(p=>({ad:p.ad,sen:senMi(p),renk:p.renk,skor:p.skor,kz:kz.includes(p),parca:p.parca}))};
  S.kayit=id;K.oyunlar=[R,...K.oyunlar.filter(o=>o.id!==id)].slice(0,30);saklaK();
  sonucCiz(R,false);
}
const kisiAdi=p=>p.sen?'Sen':p.ad;
const kazandi=R=>{const k=R.takim.filter(p=>p.kz);return k.length>1?'Berabere!':k[0].sen?'Sen kazandın!':`${k[0].ad} kazandı!`};
function sonucCiz(R,eski){
  const ai=R.karar==='ai', puan=R.karar==='puan', yalin=R.karar==='oy'&&!R.coklu, birim=puan?'puan':'oy', kz=R.takim.filter(p=>p.kz), t=ac(R.tema);
  const yorum=p=>p.yorum?`<p class="yorum">${esc(p.yorum)}</p>`:'';
  S.eski=R.id;
  ekran('sonuc',`${eski?ust():''}${eski?`<p class="not" style="margin-bottom:8px">${esc(R.ad)}${R.hedef?', meydan okuma':''}, ${tarih(R.t)}</p>`:''}
  ${R.neden?sunan('gul',R.neden,'uzun'):eski?'':sunan('gul',soz(puan?'puan':yalin?'siz':'oy'))}
  ${kz.map((p,i)=>`<div class="takim kazanan" style="background:${p.renk}">${i?`<h2>${esc(kisiAdi(p))}</h2>`:`<h1 class="${yalin?'':'dar'}">${esc(kazandi(R))}</h1>${kz.length>1?`<p style="font-weight:700;font-size:21px">${esc(kisiAdi(p))}</p>`:''}`}
  ${yalin?'':`<div class="yildiz">${ROZET}<span>${ai?'<em>En iyi</em><small>takım</small>':`${p.skor}<small>${birim}</small>`}</span></div>`}${yorum(p)}<ul>${liste(p,puan)}</ul></div>`).join('')}
  ${R.bozdu?'<p>Oylar eşit çıktı. Gizli puanı yüksek olan kazandı.</p>':''}
  ${R.takim.filter(p=>!p.kz).map(p=>`<div class="takim" style="background:${p.renk}"><div class="u"><span>${esc(kisiAdi(p))}</span><b>${yalin||ai?'':`${p.skor} ${birim}`}</b></div>${yorum(p)}<ul>${liste(p,puan)}</ul></div>`).join('')}
  <div class="menu push">${R.hedef?`<button class="btn" id="mey">Tekrar dene</button>`
   :eski?`<button class="btn" id="yine">Yeni arkadaşlarla oyna</button><button class="btn beyaz" id="mey">Bu takımı yenmeyi dene</button>`
   :S.ag&&!S.ev?`<p class="bekle">${esc(sahipAdi())} yeni eli kurunca buradan devam edersin.</p>`
   :`<h2>Bir el daha?</h2><div class="iki"><button class="btn" id="yeni">Yeni tema</button><button class="btn beyaz" id="ayni">Aynı liste</button></div>`}
  <div class="turlar">${tur('pay','paylas','Paylaş')}${t?tur('sak','sakla',''):''}${eski?tur('ana','sil','Oyunu sil'):tur('ana','ev','Ana sayfa')}</div><button class="link ince" id="bil">Sorun bildir</button></div>`);
  const sk=()=>{const b=$('#sak');if(b){b.disabled=sakli(t);$('span',b).textContent=sakli(t)?'Saklandı':'Listeyi sakla'}};sk();
  on('#sak',()=>{listeSakla(t);sk()});on('#pay',()=>paylas(R));on('#bil',()=>bildir({tema:temaOzet(t||R),neden:R.neden||'',oyuncular:R.takim.map(p=>p.ad),oda:S.ag?S.kod:''}));
  on('#mey',()=>meydan(R));
  on('#g',()=>kayitlar('oyun'));on('#yine',()=>yineOyna(R.tema));
  on('#ayni',()=>{if(S.ag)return agYeniEl();S.ev=true;lobi()});on('#yeni',()=>{const t=rastgele();if(S.ag)return agYeniEl(t);S.tema=t;S.ev=true;lobi()});
  on('#ana',eski?()=>silSor('Bu oyun silinsin mi?',()=>{K.oyunlar=K.oyunlar.filter(o=>o.id!==R.id);saklaK();kayitlar('oyun')}):cikis);
}
/* --- bildirim: yazılanlar Supabase'deki vma.bildirim tablosuna gider --- */
const temaOzet=t=>({ad:t.ad,tur:t.tur||'',soru:t.soru,p:t.tur==='hazir'?undefined:(t.p||[]).map(x=>x[0])});
const BILDIR={icerik:'Uygunsuz içerik',oyuncu:'Rahatsız eden oyuncu',hata:'Oyunda hata',baska:'Başka bir şey'};
function bildir(ek){
  pencere(`<h2>Sorun ne?</h2><form id="bf"><div class="secenek">${Object.entries(BILDIR).map(([k,ad])=>`<label><input type="radio" name="tur" value="${k}"><span>${ad}</span></label>`).join('')}</div>
  <label for="by">Ne olduğunu kısaca yaz</label><textarea id="by" maxlength="500"></textarea>
  <p class="aciksoz">${ek?'Temanın adı, parçaları ve oyuncu adları da gönderilir. ':''}Telefon numarası gibi kişisel bilgi yazma.</p>
  <p class="hata" id="bh" role="alert" hidden></p><button class="btn">Gönder</button></form><button class="link" data-kapat>Vazgeç</button>`);
  const f=$('#bf',dlg), hata=m=>{const h=$('#bh',dlg);h.hidden=!m;h.textContent=m||''};
  f.onsubmit=async e=>{e.preventDefault();const tur=(new FormData(f)).get('tur'), yazi=$('#by',dlg).value.trim(), b=$('.btn',f);
    if(!tur)return hata('Yukarıdan birini seç.');
    if(!yazi&&(tur==='hata'||tur==='baska'))return hata('Ne olduğunu kısaca yaz.');
    hata('');b.disabled=true;b.textContent='Gönderiliyor…';let r;
    try{r=await agCagir('vma_bildir',{p_tur:tur,p_yazi:yazi,p_ek:ek||null})}catch(x){r={}}
    if(!f.isConnected)return;
    if(r.tamam)return pencere('<h2>Teşekkürler</h2><p>Bildirimin bize ulaştı, inceleyeceğiz.</p><button class="btn" data-kapat>Tamam</button>');
    b.disabled=false;b.textContent='Gönder';hata(r.hata==='sinir'?'Bugün çok fazla bildirim geldi. Yarın tekrar dene.':'Gönderilemedi. İnternetini kontrol edip tekrar dene.')};
}
const tarih=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const silSor=(s,f)=>pencere(`<h2>${s}</h2><button class="btn" id="sl">Sil</button><button class="link" data-kapat>Vazgeç</button>`,{'#sl':f});
const TUR={hazir:'hazır tema',ai:'mezatçı yazdı',sen:'sen yazdın'};
function kayitlar(sekme=S.sekme||'liste'){
  stop();if(S.yer==='giris'||S.yer==='sonuc')reset();S.sekme=sekme;
  const L=K.listeler.filter(ac), O=K.oyunlar;
  ekran('kayitlar',`${ust('Ana sayfa')}<h1>Kayıtlarım</h1>
  <div class="secim sekme"><button data-s="liste" aria-pressed="${sekme==='liste'}"><b>Listeler (${L.length})</b></button><button data-s="oyun" aria-pressed="${sekme==='oyun'}"><b>Eski oyunlar (${O.length})</b></button></div>
  ${kalici?'':'<p class="hata">Bu tarayıcı kaydetmeye izin vermiyor. Sayfayı kapatınca kayıtlar silinir.</p>'}
  ${sekme==='liste'?(L.map(l=>`<article class="kayit"><h2>${esc(l.ad)}</h2><p>${ac(l).p.length} parça, ${TUR[l.tur]}</p><div class="is"><button class="btn" data-oy="${esc(l.id)}">Oyna</button><button class="link" data-du="${esc(l.id)}">Düzenle</button><button class="link" data-si="${esc(l.id)}">Sil</button></div></article>`).join('')||'<p class="bosluk">Henüz liste saklamadın. Oyun bitince “Listeyi sakla” düğmesine bas.</p>')
   :(O.map(o=>`<button class="kayit" data-es="${esc(o.id)}"><h2>${esc(o.ad)}</h2><p>${o.hedef?'Meydan okuma. ':''}${esc(kazandi(o))} ${tarih(o.t)}</p><span class="kim">${o.takim.map(p=>`<i style="background:${p.renk}">${esc(kisiAdi(p))}</i>`).join('')}</span></button>`).join('')||'<p class="bosluk">Henüz oyun oynamadın. Biten her oyun buraya kendiliğinden gelir.</p>')}
  <p class="not push">Kayıtlar yalnızca bu telefonda durur. Son 30 oyun saklanır.</p>`);
  const bul=id=>K.listeler.find(l=>l.id===id);
  on('#g',giris);hepsi('[data-s]',b=>kayitlar(b.dataset.s));
  hepsi('[data-oy]',b=>yineOyna(bul(b.dataset.oy)));hepsi('[data-du]',b=>listeYaz(bul(b.dataset.du),'kayit'));
  hepsi('[data-si]',b=>silSor('Bu liste silinsin mi?',()=>{K.listeler=K.listeler.filter(l=>l.id!==b.dataset.si);saklaK();kayitlar('liste')}));
  hepsi('[data-es]',b=>sonucCiz(K.oyunlar.find(o=>o.id===b.dataset.es),true));
}

/* --- paylaşım resmi --- */
async function paylas(R){
  pencere('<h2>Resim hazırlanıyor…</h2>');const bas=$('h2',dlg);
  let dosya;try{dosya=await paylasResmi(R)}catch(e){}
  if(!dlg.open||!bas.isConnected)return; // beklerken kapattı
  if(!dosya)return pencere('<h2>Resim hazırlanamadı</h2><p>Tekrar dene.</p><button class="btn" data-kapat>Tamam</button>');
  const url=URL.createObjectURL(dosya);dlg.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true});
  let gonder=false;try{gonder=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[dosya]}))}catch(e){}
  pencere(`<h2>Sonucu paylaş</h2><img class="pay" alt="${esc(R.ad)} sonuç resmi" src="${url}">
  ${gonder?'<button class="btn" id="gon">Paylaş</button>':''}<a class="${gonder?'link':'btn'}" id="ind" href="${url}" download="${dosya.name}">Resmi indir</a>
  <p class="hata" id="ph" role="alert" hidden></p><button class="link" data-kapat>Kapat</button>`);
  // yalnızca resim gönderilir: iPhone, yanına yazı eklenince resmi düşürüyor
  const g=$('#gon',dlg);if(g)g.onclick=async()=>{g.disabled=true;
    try{await navigator.share({files:[dosya]});if(g.isConnected)dlg.close()}
    catch(e){if(e&&e.name!=='AbortError'&&g.isConnected){const h=$('#ph',dlg);h.hidden=false;h.textContent='Bu telefon resmi gönderemedi. Resmi indirip kendin paylaşabilirsin.'}}
    g.disabled=false};
}
const dosyaAdi=t=>kucuk(t).replace(/[çğıöşü]/g,c=>'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'sonuc';
async function paylasResmi(R){
  await Promise.all(['400 60px "Abril Fatface"','700 40px "Alegreya Sans"','500 40px "Alegreya Sans"'].map(f=>document.fonts.load(f,'ğşİ₺a')));
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
  const resim=async(svg,w,h)=>{const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `));await im.decode();return im};
  x.fillStyle='#35061a';x.fillRect(0,0,1080,1920);
  try{const P=SAHNE_ARKA.match(/<svg[\s\S]*?<\/svg>/g);x.globalAlpha=.55;x.drawImage(await resim(P[0],1080,1920),0,0);x.globalAlpha=1;x.drawImage(await resim(P[1],1080,300),0,1620);
    const pr=await resim(P[2],190,1920);x.drawImage(pr,0,0);x.save();x.translate(1080,0);x.scale(-1,1);x.drawImage(pr,0,0);x.restore();
    const f=x.createLinearGradient(0,0,60,0);for(let i=0;i<1080;i+=60){const q=x.createLinearGradient(i,0,i+60,0);[[0,'#b3204a'],[.35,'#8d1436'],[.7,'#5f0b24'],[1,'#b3204a']].forEach(a=>q.addColorStop(...a));x.fillStyle=q;x.fillRect(i,0,61,70)}
    for(let i=0;i<1080;i+=216){x.beginPath();x.moveTo(i,66);x.quadraticCurveTo(i+108,166,i+216,66);x.fillStyle='#8d1436';x.fill();x.strokeStyle='#e3b04b';x.lineWidth=12;x.stroke()}}catch(e){}
  const el=b=>`400 ${b}px "Abril Fatface","Alegreya Sans"`, ui=(b,w=500)=>`${w} ${b}px "Alegreya Sans"`;
  const sig=(t,g)=>{if(x.measureText(t).width<=g)return t;while(t&&x.measureText(t+'…').width>g)t=t.slice(0,-1);return t.trim()+'…'};
  const sar=(t,g)=>{const o=[];let s='';for(const w of t.split(' ')){const d=s?s+' '+w:w;if(x.measureText(d).width>g&&s){o.push(s);s=w}else s=d}o.push(s);return o};
  x.textBaseline='alphabetic';x.fillStyle='#fff4dd';x.font=el(72);x.textAlign='center';
  let y=262;for(const l of sar(R.soru,860).slice(0,2)){x.fillText(l,540,y);y+=82}
  const w=R.takim.find(p=>p.kz), yazi=R.neden||w.yorum||`${w.ad} kazandı.`;x.textAlign='left';x.font=ui(40,700);
  const L=sar(yazi,620).slice(0,6), bh=Math.max(120,L.length*48+44), by=Math.max(y-30,y+182-bh);
  try{x.drawImage(await resim(mezatci('gul'),276,260),66,by+bh-248)}catch(e){}
  x.fillStyle='#fbf0d9';x.beginPath();x.roundRect(350,by,670,bh,16);x.fill();x.beginPath();x.moveTo(352,by+bh-92);x.lineTo(322,by+bh-66);x.lineTo(352,by+bh-52);x.fill();
  x.fillStyle='#2a0710';L.forEach((l,i)=>x.fillText(l,376,by+56+i*48));y=by+bh+44;
  const n=R.takim.length, kol=n>2?2:1, sat=Math.ceil(n/kol), bosluk=28, W=(930-(kol-1)*bosluk)/kol, H=Math.min(kol===1?540:460,(1740-y-(sat-1)*bosluk)/sat);
  const f=kol===1?46:32, puan=R.karar==='puan';
  R.takim.forEach((p,i)=>{
    const X=75+(i%kol)*(W+bosluk), Y=y+(i/kol|0)*(H+bosluk);
    if(p.kz){const m=14;[['#f7dc94',[[X-m,Y-m],[X+W+m,Y-m],[X+W,Y],[X,Y]]],['#a87526',[[X+W+m,Y-m],[X+W+m,Y+H+m],[X+W,Y+H],[X+W,Y]]],['#855a17',[[X-m,Y+H+m],[X+W+m,Y+H+m],[X+W,Y+H],[X,Y+H]]],['#dcae4c',[[X-m,Y-m],[X-m,Y+H+m],[X,Y+H],[X,Y]]]].forEach(([c,n])=>{x.fillStyle=c;x.beginPath();n.forEach(q=>x.lineTo(...q));x.fill()})}
    x.fillStyle=p.renk;x.beginPath();x.roundRect(X,Y,W,H,2);x.fill();x.fillStyle='#22100f';
    const pad=kol===1?40:26;x.font=el(kol===1?64:44);x.fillText(sig(p.ad,W-pad*2-(p.kz?(kol===1?190:130):0)),X+pad,Y+(kol===1?92:66));
    const bas=Y+(kol===1?170:122), ad=(H-(bas-Y)-(kol===1?30:20))/PARCA;
    x.font=ui(f);p.parca.forEach((q,j)=>{const yy=bas+j*ad+ad*.35, r=puan?q.puan+' puan':q.fiyat?q.fiyat+'₺':'bedava';x.textAlign='right';x.fillText(r,X+W-pad,yy);const rw=x.measureText(r).width;x.textAlign='left';x.fillText(sig(q.ad,W-pad*2-rw-16),X+pad,yy)});
    if(p.kz){const r0=kol===1?105:76;x.save();x.translate(X+W-r0*.8,Y+r0*.45);x.rotate(-.1);x.beginPath();for(let k=0;k<36;k++){const r=k%2?r0*.78:r0,a=k*Math.PI/18;x.lineTo(r*Math.cos(a),r*Math.sin(a))}x.closePath();x.fillStyle='#f0c768';x.fill();x.fillStyle='#4a0a1e';x.textAlign='center';x.font=el(r0*.33);x.fillText('Kazandı',0,r0*.12);x.restore()}
  });
  x.textAlign='center';x.font=el(62);x.fillStyle='#f2c14e';x.fillText('Var mı Artıran?',540,1850);
  const b=await new Promise(ok=>c.toBlob(ok,'image/png'));
  return new File([b],`var-mi-artiran-${dosyaAdi(R.ad)}.png`,{type:'image/png'});
}

/* --- açılış: yarım kalan oda, davet linki ya da ana sayfa --- */
{const kod=(new URLSearchParams(location.search).get('oda')||'').trim().toLocaleUpperCase('tr').slice(0,4);
 if(kod){giris();if(K.oda)agDonVeyaKatil(kod);else adSor(false,kod)}
 else if(K.oda)agDon();else giris()}
async function agDonVeyaKatil(kod){ // link, zaten içinde olduğun odanınsa yerine dön
  const o=K.oda;try{const d=await agCagir('vma_durum',{p_oda:o.id,p_sir:o.sir});if(!d.hata&&d.kod===kod){history.replaceState(null,'',location.pathname);reset();return agBagla(o.id,o.sir,d)}}catch(e){}
  if(S.yer==='giris')adSor(false,kod)}
