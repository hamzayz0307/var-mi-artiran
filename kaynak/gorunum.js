/* --- müzayede salonu: sahne, çerçeve, mezatçı --- */
const altin=(x,y,w,h,k)=>`<path d="M${x} ${y}h${w}l-${k} ${k}h-${w-2*k}z" fill="#f7dc94"/><path d="M${x} ${y}l${k} ${k}v${h-2*k}l-${k} ${k}z" fill="#dcae4c"/><path d="M${x+w} ${y}v${h}l-${k} -${k}v-${h-2*k}z" fill="#a87526"/><path d="M${x} ${y+h}l${k} -${k}h${w-2*k}l${k} ${k}z" fill="#855a17"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#4d2f08" stroke-width="2"/><rect x="${x+k}" y="${y+k}" width="${w-2*k}" height="${h-2*k}" fill="none" stroke="#4d2f08" stroke-width="2"/>`;
/* Mezatçı. Hâlleri: hazir (tokmak havada), sor (sesleniyor), vur (tokmak iniyor), dusun, gul, sas */
const mezatci=(hal='hazir')=>{
  const goz={dusun:[-3,-4],sas:[0,0],vur:[1,3],gul:[0,1]}[hal]||[3,0], acik=hal==='sas'?9.5:8;
  const agiz={sor:'<path d="M84 121q16-7 32 0 1 17-16 18-17-1-16-18z" fill="#5a1015"/><path d="M88 121.500q12-4 24 0l-2 4.500q-10-3-20 0z" fill="#fff"/><path d="M92 134q8-6 16 0-8 6-16 0z" fill="#e8596a"/>',
    gul:'<path d="M82 119q18 6 36 0-3 17-18 17t-18-17z" fill="#5a1015"/><path d="M84 120q16 5 32 0l-2 5q-14 4-28 0z" fill="#fff"/>',
    dusun:'<path d="M92 126q9-4 17 1" stroke="#8a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/>',
    sas:'<ellipse cx="100" cy="127" rx="8" ry="10" fill="#5a1015"/>',vur:'<path d="M85 120q15-5 30 0 0 14-15 15-15-1-15-15z" fill="#5a1015"/><path d="M88 120.500q12-3 24 0l-1 4q-11-2-22 0z" fill="#fff"/>'}[hal]||'<path d="M88 124q12 7 25-2" stroke="#8a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const kas=hal==='dusun'?'M70 68q10-9 21-3M108 61q12-9 22 3':hal==='sas'||hal==='sor'?'M69 62q11-11 22-4M109 57q12-10 22 4':hal==='vur'?'M69 66l22 7M131 66l-22 7':'M69 70q11-8 22-2M109 60q12-11 22 3';
  const tokmak=(x1,y1,x2,y2,a)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#6b3f1a" stroke-width="10" stroke-linecap="round"/><path d="M${x1-1} ${y1-2}L${x2-1} ${y2-2}" stroke="#a0672f" stroke-width="4" stroke-linecap="round"/><g transform="translate(${x2} ${y2}) rotate(${a})"><rect x="-32" y="-17" width="64" height="34" rx="6" fill="#6b3f1a"/><rect x="-32" y="-17" width="64" height="13" rx="6" fill="#9a6431"/><rect x="-24" y="-20" width="7" height="40" fill="#f2c14e"/><rect x="17" y="-20" width="7" height="40" fill="#d59f33"/></g>`;
  const eldiven=(x,y)=>`<circle cx="${x}" cy="${y}" r="17" fill="#fff"/><path d="M${x-11} ${y-9}q12-5 20 3M${x-13} ${y}q12-5 21 2" stroke="#d9cdb8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const el=hal==='vur'?`<path d="M168 236l12-32" stroke="#174f37" stroke-width="34" stroke-linecap="round"/><path d="M165 234l12-32" stroke="#237a54" stroke-width="28" stroke-linecap="round"/><g class="savur">${tokmak(196,180,118,208,-20)}</g>${eldiven(184,186)}<g class="darbe" stroke="#f2c14e" stroke-width="5" stroke-linecap="round"><path d="M76 196l-20-8M74 214H50M86 180l-10-17"/></g>`
   :`<path d="M160 216l26-60" stroke="#174f37" stroke-width="34" stroke-linecap="round"/><path d="M157 214l26-60" stroke="#237a54" stroke-width="28" stroke-linecap="round"/><path d="M183 153l6-15" stroke="#fbf0d9" stroke-width="26"/>${tokmak(190,142,208,52,11)}${eldiven(194,122)}`;
  return `<svg class="mz" viewBox="6 6 240 226" aria-hidden="true">
<path d="M18 232c0-52 28-80 82-80s82 28 82 80z" fill="#1f6b4a"/><path d="M18 232c0-52 28-80 82-80v80z" fill="#237a54"/>
<path d="M78 152h44l-22 74z" fill="#fbf0d9"/><path d="M100 226L70 156l-17 13 9 24-8 7 34 32h12z" fill="#174f37"/><path d="M100 226l30-70 17 13-9 24 8 7-34 32h-12z" fill="#123f2b"/><path d="M70 156l-17 13 9 24-8 7M130 156l17 13-9 24 8 7" stroke="#f2c14e" stroke-width="3" fill="none" stroke-linejoin="round"/>
<circle cx="100" cy="186" r="3" fill="#2a0710"/><circle cx="100" cy="203" r="3" fill="#2a0710"/>
<path d="M84 128h32v26q-16 12-32 0z" fill="#d18f68"/><circle cx="60" cy="92" r="10" fill="#e0a078"/><circle cx="140" cy="92" r="10" fill="#d59269"/>
<path d="M62 78c0-30 16-44 38-44s38 14 38 44v22c0 26-16 44-38 44s-38-18-38-44z" fill="#f0b98f"/><path d="M100 34c22 0 38 14 38 44v22c0 26-16 44-38 44 16-12 24-28 24-52S116 42 100 34z" fill="#e3a57b"/>
<path d="M58 84C48 40 74 22 100 30c26-8 52 10 42 54-3-16-9-26-20-31-9 3-17 2-22-6-5 8-13 9-22 6-11 5-17 15-20 31z" fill="#2b1a14"/><path d="M66 50c6-10 16-15 27-14" stroke="#5a3a2c" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="73" cy="108" r="8" fill="#e8806a" opacity=".5"/><circle cx="127" cy="108" r="8" fill="#e8806a" opacity=".5"/>
<ellipse cx="81" cy="85" rx="${acik}" ry="${hal==='gul'?5:acik}" fill="#fff"/><ellipse cx="119" cy="85" rx="${acik}" ry="${hal==='gul'?5:acik}" fill="#fff"/><circle cx="${81+goz[0]}" cy="${85+goz[1]}" r="4.400" fill="#1a0d0a"/><circle cx="${119+goz[0]}" cy="${85+goz[1]}" r="4.400" fill="#1a0d0a"/>
<circle cx="119" cy="85" r="15" fill="#ffffff2e" stroke="#f2c14e" stroke-width="3.600"/><path d="M131 95q11 30-1 58" stroke="#f2c14e" stroke-width="2.200" fill="none"/>
<path d="${kas}" stroke="#2b1a14" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="M100 86c-6 10-12 15-9 21 3 5 15 5 18 0 3-6-3-11-9-21z" fill="#d9925f"/>
${agiz}
<path d="M100 112c-9-8-23-6-29 2-6 7-17 5-18-6-6 20 28 26 47 12 19 14 53 8 47-12-1 11-12 13-18 6-6-8-20-10-29-2z" fill="#2b1a14"/><path d="M76 114q8-5 17 0M124 114q-8-5-17 0" stroke="#5a3a2c" stroke-width="2.600" fill="none" stroke-linecap="round"/>
<path d="M100 158l-24-13v27zM100 158l24-13v27z" fill="#c21f4c"/><path d="M100 158l-24-13v13zM100 158l24-13v13z" fill="#e0386a"/><rect x="93" y="150" width="14" height="16" rx="4" fill="#8d1436"/>
<path d="M136 190l18-5 2 12-17 5z" fill="#f2c14e"/>
${el}</svg>`};
/* Sahne: bütün ekranların arkasında duran perde, ışık ve zemin */
const kivrim=(id,en)=>`<linearGradient id="${id}" x1="0" x2="${en}" y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#b3204a"/><stop offset=".35" stop-color="#8d1436"/><stop offset=".7" stop-color="#5f0b24"/><stop offset="1" stop-color="#b3204a"/></linearGradient>`;
const perde=yon=>`<svg class="perde ${yon}" viewBox="0 0 120 900" preserveAspectRatio="none"><defs>${kivrim('kv'+yon,30)}</defs><path d="M0 0h120c-2 190-26 330-84 430C52 540 62 700 66 900H0z" fill="url(#kv${yon})"/><path d="M0 418q22 18 40 -4l5 22q-24 24-45 8z" fill="#e3b04b"/><path d="M0 440q22 12 44 -6l1 3q-22 22-45 8z" fill="#a87526"/></svg>`;
const SAHNE_ARKA=`<svg class="isik" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="isk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".6"/><stop offset=".55" stop-color="#ffcf7a" stop-opacity=".2"/><stop offset="1" stop-color="#ffcf7a" stop-opacity=".08"/></linearGradient></defs><path d="M40 0h20l26 100H14z" fill="url(#isk)"/></svg>
<svg class="zemin" viewBox="0 0 480 120" preserveAspectRatio="none"><path d="M0 0h480v120H0z" fill="#4a1f12"/>${Array.from({length:13},(_,i)=>`<path d="M${240+(i-6)*34} 0L${240+(i-6)*92} 120" stroke="#2f110a" stroke-width="2"/>`).join('')}<path d="M0 0h480v4H0z" fill="#7a3a20"/><ellipse cx="240" cy="44" rx="190" ry="34" fill="#ffdf9c" opacity=".24"/></svg>
${perde('sol')}${perde('sag')}<div class="farba"></div>`;
document.body.insertAdjacentHTML('afterbegin',`<div id="arka" aria-hidden="true">${SAHNE_ARKA}</div>`);

const raket=(x,y,r,t,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-8" y="44" width="16" height="170" rx="5" fill="#8a5a2c"/><rect x="-8" y="44" width="6" height="170" fill="#b27a42"/><rect x="-37" y="-42" width="74" height="88" rx="37" fill="${r}"/><rect x="-31" y="-36" width="62" height="76" rx="31" fill="none" stroke="#2a0710" stroke-opacity=".35" stroke-width="2"/><text y="13" text-anchor="middle" font-size="31" fill="#2a0710" class="ela">${t}</text></g>`;
const VITRIN=()=>`<svg viewBox="0 0 480 492" role="img" aria-label="Sahnede bıyıklı mezatçı, altın çerçevede Var mı Artıran yazısı ve kalkan raketler">
<path d="M164 -30v92M316 -30v92" stroke="#e3b04b" stroke-width="3"/><rect x="90" y="66" width="316" height="172" fill="#00000059"/><rect x="82" y="58" width="316" height="172" fill="#fbf0d9"/>${altin(82,58,316,172,22)}
<text x="240" y="138" text-anchor="middle" font-size="56" class="ela" fill="#4a0a1e">Var mı</text><text x="240" y="194" text-anchor="middle" font-size="56" class="ela" fill="#4a0a1e">Artıran?</text>
<g transform="translate(116 206)">${mezatci('sor').replace('<svg class="mz"','<svg width="282" height="266"')}</g>
<path d="M112 442h244l-14 60H126z" fill="#6b3f1a"/><path d="M104 430h260v16H104z" fill="#8a5a2c"/><path d="M104 430h260v5H104z" fill="#c08a4c"/><path d="M118 452h232l-1 4H119z" fill="#e3b04b"/>
${raket(46,356,'#7cc4ee','3₺',-8)}${raket(106,412,'#f58fb0','5₺',4)}${raket(434,350,'#7fd18b','7₺',7)}${raket(384,414,'#f7c948','8₺',-4)}</svg>`;
const ROZET=`<svg viewBox="0 0 100 124" aria-hidden="true"><path d="M30 76l-12 46 18-9 11 11 8-40zM70 76l12 46-18-9-11 11-8-40z" fill="#8d1436"/>${Array.from({length:16},(_,i)=>`<circle cx="${(50+38*Math.cos(i*Math.PI/8)).toFixed(1)}" cy="${(50+38*Math.sin(i*Math.PI/8)).toFixed(1)}" r="10" fill="${i%2?'#d9a740':'#f0c768'}"/>`).join('')}<circle cx="50" cy="50" r="37" fill="#fbf0d9"/><circle cx="50" cy="50" r="33" fill="none" stroke="#a87526" stroke-width="1.500"/></svg>`;

/* Mezatçının sözleri. Aynı söz, havuzdaki ötekiler bitmeden tekrar gelmez. */
const SOZ={
ac:['Sıradaki geldi. Kim başlıyor?','İlk eli kim kaldıracak?','Bunu 1 liradan açıyorum.','Şuna iyi bakın.','1 lira diyen var mı?','Bir tane var, ikincisi yok.','Arka sıralar da görüyor mu?','Buna çok bakan oldu.','Cüzdanlar hazırsa açtım.','Gözünüz bunda, biliyorum.','Söz sizde, 1 liradan.','Fısıldaşmayın, el kaldırın.'],
ilk:['1 lira geldi, {a}.','İlk el: {a}.','{a} başlattı, 1 lira.','Açılışı {a} yaptı.'],
artir:['{f} lira, {a} önde.','{a} {f} dedi.','{f} oldu. Teklif: {a}.','{a} öne geçti, {f} lira.','Raket havada: {a}, {f} lira.','{f} lira şimdi, {a} istiyor.','{a} yükseltti: {f}.'],
artirBen:['{f} lira, sen öndesin.','Seni gördüm, {f} lira.','{f} senden. Karşılık var mı?','Raketin havada, {f} lira.'],
sicak:['{f} lira! Teklif: {a}.','Salon ısındı. {a}, {f} lira.','{f} lira oldu, geri adım yok: {a}.','Su içen içsin. {a}, {f} lira.'],
son1:['Satıyorum…','Başka el görmüyorum…','Son sözünüz mü?','Tokmak kalktı…','Kararsız olan var mı?'],
bos1:['Bir liraya da mı yok?','Kimse istemiyor mu?','Bu kadar sessizlik normal değil.','Eller cepte kaldı…'],
al:['{a} aldı, {f} lira.','{f} liraya {a} götürdü.','Yeni sahibi {a}, {f} lira.','{a}, {f} lira. Paketleyin.','Kayda geçti: {a}, {f} lira.','{a} için {f} lira yazıyorum.'],
alBen:['Senin oldu, {f} lira.','{f} liraya sen aldın.','Al götür, {f} lira.','Takımına yazdım, {f} lira.'],
ucuz:['{f} liraya {a}. Bunu nasıl kaçırdınız?','{a} uyanık çıktı, {f} lira.','{f} lira mı? {a} çok şanslı.'],
pahali:['{f} lira! {a} çok istemiş.','{a} cüzdanı boşalttı, {f} lira.','{f} lira verdi {a}, hiç gözünü kırpmadan.'],
yok:['Peki, bunu sona ayırıyorum.','Kenara koydum, sonda bakarız.','İsteyen çıkmadı, geçiyorum.','Bunu sonra bedava kapışırsınız.','Alıcısı yok. Sıradakine geçelim.'],
say:['Paraları sayın, başlıyoruz.','Yerlerinize oturun.','Raketler hazır mı?','Kapıları kapatın, başlıyorum.','Herkeste 20 lira var, saydım.'],
kalan:['Bunlar elimde kaldı, sırayla seçin.','Parası çok kalan önce seçer.','Bedava olunca herkes ister.'],
tamam:['Rafta bir şey kalmadı.','Herkesin takımı tamam.','Depoyu da boşalttık.'],
oy:['Oyları saydım, sonuç bu.','Salon kararını verdi.','Oylar kapandı.'],
puan:['Puanları topladım, sonuç bu.','Hesabı iki kere yaptım.','Kâğıttaki toplam bu.'],
siz:['Kararı siz verdiniz.','Siz seçtiniz, ben yazdım.'],
bak:['Takımları yan yana koydum, bakıyorum.','Gözlüğümü taktım, inceliyorum.','Sessizlik lütfen, karşılaştırıyorum.','Listeleri bir daha okuyorum.']};
const torba={};
const soz=(k,o={})=>{if(!torba[k]||!torba[k].length){const y=kar(SOZ[k]);if(torba['_'+k]===y.at(-1)&&y.length>1)y.unshift(y.pop());torba[k]=y}
  const m=torba[k].pop();torba['_'+k]=m;return m.replace('{a}',o.a||'').replace('{f}',o.f||'')};
const sunan=(hal,metin,ek='')=>`<div class="sunan ${ek}"><div class="mzyer" data-hal="${hal}">${mezatci(hal)}</div><p class="balon" aria-live="polite">${esc(metin)}</p></div>`;
const konus=(metin,hal)=>{const b=$('.balon',app),m=$('.mzyer',app);if(!b)return;if(b.textContent!==metin)b.textContent=metin;if(hal&&(m.dataset.hal!==hal||hal==='vur')){m.dataset.hal=hal;m.innerHTML=mezatci(hal)}};
/* --- düğme parçaları --- */
const IKON=(k,b=24)=>`<svg class="ik" viewBox="0 0 24 24" width="${b}" height="${b}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${{arti:'M12 5v14M5 12h14',gir:'M13 4h6v16h-6M4 12h11M11 8l4 4-4 4',tel:'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',kayit:'M6 4h12v16H8a2 2 0 01-2-2zM6 18a2 2 0 012-2h10M10 8h4',soru:'M8.500 9a3.500 3.500 0 116 2.300c-1.500 1.200-2.500 1.700-2.500 3.700M12 19v.01',paylas:'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',sakla:'M7 4h10v16l-5-4-5 4z',ev:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',sil:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',geri:'M15 5l-7 7 7 7',ileri:'M9 5l7 7-7 7',kapat:'M6 6l12 12M18 6L6 18',oy:'M4 13l5 5L20 6',puan:'M8 11V8a4 4 0 018 0v3M6 11h12v9H6zM12 15v2',zar:'M5 5h14v14H5zM9 9v.01M15 9v.01M12 12v.01M9 15v.01M15 15v.01',kalem:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'}[k]}"/></svg>`;
const bilet=(id,ad,alt,ik,cls='')=>`<button class="btn bilet ${cls}" id="${id}"><span><b>${ad}</b><small>${alt}</small></span>${IKON(ik,cls?24:30)}</button>`;
const tur=(id,ik,ad)=>`<button class="tur" id="${id}"><i>${IKON(ik)}</i><span>${ad}</span></button>`;

/* --- nasıl oynanır: mezatçının anlattığı 6 slayt --- */
const isikli=`<rect width="320" height="190" fill="#4a0b20"/><path d="M132 0h56l72 190H60z" fill="#ffdf9c" opacity=".2"/>`;
const yazi=(x,y,b,t,r='#2a0710',ek='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${b}" class="ela" fill="${r}" ${ek}>${t}</text>`;
const ray='<path d="M0 168h320v22H0z" fill="#2a0710"/><path d="M0 168h320v3H0z" fill="#e3b04b"/>';
const kucukTablo=(x,y,w,h,t,r='#fbf0d9',b=15)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${r}"/>${altin(x,y,w,h,6)}${t?yazi(x+w/2,y+h/2+b*.35,b,t):''}`;
const SLAYT=[
{b:'Herkese 20 lira',h:'gul',s:'Hoş geldin. Kapıda herkese 20 lira veririm, ne eksik ne fazla. 2 kişi de oynar, 6 kişi de.',
 c:`${isikli}<g class="g1">${raket(52,96,'#f7c948','20₺',-5)}</g><g class="g2">${raket(124,84,'#f58fb0','20₺',3)}</g><g class="g3">${raket(196,98,'#7fd18b','20₺',-3)}</g><g class="g4">${raket(268,86,'#7cc4ee','20₺',5)}</g>${ray}`},
{b:'Parçalar tek tek çıkar',h:'sor',s:'Sahneye her seferinde bir parça koyarım. Sıradakini benden başka bilen yoktur.',
 c:`${isikli}${kucukTablo(14,66,74,62,'?','#8d1436',30).replace('fill="#2a0710"','fill="#f0cfc4"')}${kucukTablo(232,66,74,62,'?','#8d1436',30).replace('fill="#2a0710"','fill="#f0cfc4"')}<g class="g1"><rect x="96" y="40" width="128" height="104" fill="#fbf0d9"/>${altin(96,40,128,104,12)}${yazi(160,101,30,'Künefe')}</g><path d="M130 150h60l8 18h-76z" fill="#8a5a2c"/>${ray}`},
{b:'Raketini kaldır',h:'hazir',s:'Beğendin mi, raketine dokun. Her kaldırış teklifi 1 lira artırır. İstemezsen pas dersin.',
 c:`${isikli}${raket(70,128,'#7cc4ee','3₺',-6)}<g class="kalk">${raket(166,76,'#f7c948','4₺',2)}</g>${raket(258,124,'#f58fb0','Pas',6)}<path d="M214 92V52M202 63l12-12 12 12" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${yazi(268,66,24,'+1₺','#f2c14e')}${ray}`},
{b:'Tokmak inince satılır',h:'vur',s:'Süre bitince en yüksek teklif kazanır. Son anda biri artırırsa süreyi baştan başlatırım.',
 c:`${isikli}<rect x="30" y="22" width="156" height="104" fill="#f7c948"/>${altin(30,22,156,104,12)}${yazi(108,83,30,'Künefe')}<g class="muhur"><rect x="58" y="84" width="112" height="38" rx="6" fill="#1f6b4a" transform="rotate(-8 114 103)"/><text x="114" y="113" text-anchor="middle" font-size="25" class="ela" fill="#fff" transform="rotate(-8 114 103)">Sattım!</text></g><rect x="30" y="144" width="260" height="8" rx="4" fill="#00000073"/><rect x="30" y="144" width="34" height="8" rx="4" fill="#f2c14e"/><g class="tokk"><path d="M296 60l-52 20" stroke="#8a5a2c" stroke-width="10" stroke-linecap="round"/><g transform="translate(236 82) rotate(-20)"><rect x="-17" y="-28" width="34" height="56" rx="6" fill="#6b3f1a"/><rect x="-20" y="-20" width="40" height="7" fill="#f2c14e"/><rect x="-20" y="13" width="40" height="7" fill="#d59f33"/></g></g><rect x="206" y="116" width="66" height="12" rx="5" fill="#8a5a2c"/>${ray}`},
{b:'5 parçada takım tamam',h:'sas',s:'Paran erken biterse üzülme. Satılmayanları sonda bedava dağıtırım, parası çok kalan önce seçer.',
 c:`${isikli}${['Adana','Kola','Cacık','',''].map((t,i)=>kucukTablo(12+i*60,98,56,52,t,t?'#fbf0d9':'#2a0710',14)).join('')}<g class="uc">${kucukTablo(176,26,82,46,'Künefe','#7fd18b',17)}</g>${yazi(108,56,20,'Bedava','#f2c14e')}<path d="M216 76q4 8 2 16" stroke="#f2c14e" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="1 8"/>${ray}`},
{b:'En iyi takım kazanır',h:'gul',s:''+(YAPAY?'Kararı oylama, gizli puan ya da ben veririm.':'Kararı oylama ya da gizli puan verir.')+' Hangisi olacağını odayı kuran seçer.',
 c:`${isikli}<g class="g1"><g transform="translate(108 4) scale(1.040)">${ROZET.replace(/<\/?svg[^>]*>/g,'')}</g>${yazi(160,52,20,'En iyi')}<text x="160" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#2a0710">takım</text></g>${(YAPAY?[['Oylama',56],['Gizli puan',160],['Mezatçı',264]]:[['Oylama',104],['Gizli puan',216]]).map(([t,x])=>`<rect x="${x-48}" y="138" width="96" height="34" rx="5" fill="#f2c14e"/><rect x="${x-44}" y="142" width="88" height="26" rx="3" fill="none" stroke="#855a17" stroke-width="1.500"/><text x="${x}" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#2a0710">${t}</text>`).join('')}`}];
