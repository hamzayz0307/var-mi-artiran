// Vercel bu dosyayı çalıştırır: kaynak/ içindeki parçaları birleştirip public/index.html yapar.
import fs from 'node:fs';
const o=f=>fs.readFileSync(new URL('kaynak/'+f,import.meta.url),'utf8'), b64=f=>fs.readFileSync(new URL('kaynak/fonts/'+f,import.meta.url)).toString('base64');
const url=(process.env.SUPABASE_URL||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,''), anahtar=(process.env.SUPABASE_KEY||'').trim();
// gizli anahtar sayfaya konursa herkes görür: böyle bir durumda hiç yayınlama
let rol='';try{rol=JSON.parse(Buffer.from(anahtar.split('.')[1],'base64url')).role}catch{}
if(anahtar.startsWith('sb_secret_')||rol==='service_role'){console.error('\nDUR: SUPABASE_KEY olarak GİZLİ anahtar girilmiş. "Publishable key" (sb_publishable_ ile başlayan) olanı gir.\n');process.exit(1)}
if(url&&!/^https?:\/\/[^\s/]+$/.test(url)){console.error('\nDUR: SUPABASE_URL yanlış. Örnek: https://abcdefgh.supabase.co\n');process.exit(1)}
if(!url||!anahtar)console.warn('\nUYARI: SUPABASE_URL ya da SUPABASE_KEY yok. Odalar çalışmaz, yalnızca tek telefon çalışır.\n');
// yapay zekâ anahtarı sayfaya hiç yazılmaz, yalnızca "bağlı mı" bilgisi yazılır
const yzAnahtar=(process.env.GEMINI_API_KEY||'').trim(), yz=yzAnahtar&&url&&anahtar?'gemini':'';
if(yzAnahtar&&yzAnahtar===anahtar){console.error('\nDUR: SUPABASE_KEY ile GEMINI_API_KEY aynı girilmiş.\n');process.exit(1)}
let css='';
for(const [ad,kalin,f] of [['Abril Fatface',400,'abril-fatface-%-400-normal.woff2'],['Alegreya Sans',500,'alegreya-sans-%-500-normal.woff2'],['Alegreya Sans',700,'alegreya-sans-%-700-normal.woff2']])
  for(const [s,r] of [['latin-ext','U+0100-0130,U+0132-02BA,U+1E00-1E9F,U+20A0-20C0'],['latin','U+0000-00FF,U+0131,U+02BB-02DC,U+2000-206F,U+2122']])
    css+=`@font-face{font-family:'${ad}';font-weight:${kalin};src:url(data:font/woff2;base64,${b64(f.replace('%',s))}) format('woff2');unicode-range:${r}}\n`;
css+=`:root{--farba:url(data:image/svg+xml;base64,${Buffer.from(o('farba.svg')).toString('base64')})}\n`;
const alan=process.env.VERCEL_PROJECT_PRODUCTION_URL;
const og=alan?`<meta property="og:image" content="https://${alan}/davet.png">\n<meta name="twitter:card" content="summary_large_image">`:'';
const js=x=>JSON.stringify(x).replace(/</g,'\\u003c');
// değiştirme sırası önemli: önce dıştaki parça, sonra içindekiler
let h=o('app.html');
for(const [k,v] of [['OG',og],['FONTS',css],['STYLE',o('style.css')],['AYAR',js({url,anahtar,yz})],['THEMES',o('themes.js')],['MAIN',o('main.js')],['GORUNUM',o('gorunum.js')],['JURI',o('juri.js')],['ODA',o('oda.js')]])h=h.replace(`/*${k}*/`,()=>v);
if(yzAnahtar&&h.includes(yzAnahtar)){console.error('\nDUR: yapay zekâ anahtarı sayfaya sızıyor.\n');process.exit(1)}
const P=f=>new URL('public/'+f,import.meta.url);
fs.rmSync(P(''),{recursive:true,force:true});fs.mkdirSync(P(''),{recursive:true});
fs.writeFileSync(P('index.html'),h);
// gizlilik sayfası: yapay zekâ bölümü yalnızca o bağlıyken yazılır; kişi bilgisi kaynak/iletisim.json içinde
const kac=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), kim=JSON.parse(o('iletisim.json'));
const YZ={gemini:['Google’ın yapay zekâsı Gemini’ye','<p>Ücretsiz sürümü kullandığımız için Google gönderilenleri kendi ürünlerini geliştirmekte kullanabilir ve çalışanları okuyabilir. Bu yüzden konuya kişisel bilgi yazma.</p>']}[yz];
if(!kim.ad||!kim.eposta)console.warn('\nUYARI: kaynak/iletisim.json boş. Gizlilik sayfasında uygulamanın sahibi ve e-postası yazmıyor.\n');
let z=o('gizlilik.html');if(!YZ)z=z.replace(/<!--yz-->[\s\S]*?<!--\/yz-->/,'');
for(const [k,v] of [['FONTS',css],['YZAD',YZ?YZ[0]:''],['YZEK',YZ?YZ[1]:''],
  ['ILETISIM',kim.ad&&kim.eposta?`<p>Bu bilgilerden sorumlu kişi: <b>${kac(kim.ad)}</b>. İsteğini <a href="mailto:${kac(kim.eposta)}">${kac(kim.eposta)}</a> adresine yazabilirsin.</p>`:'<p>İsteğini oyunun ana sayfasındaki “Sorun bildir” düğmesiyle yazabilirsin.</p>'],
  ['YAS',yz==='gemini'?'<h2>Yaş sınırı</h2><p>Bu deneme sürümü 18 yaş ve üzeri içindir.</p>':'']])z=z.replace(`/*${k}*/`,()=>v);
fs.writeFileSync(P('gizlilik.html'),z);
fs.copyFileSync(new URL('node_modules/@supabase/supabase-js/dist/umd/supabase.js',import.meta.url),P('supabase.js'));
for(const f of fs.readdirSync(new URL('kaynak/resim/',import.meta.url)))fs.copyFileSync(new URL('kaynak/resim/'+f,import.meta.url),P(f));
console.log('hazır:',Math.round(h.length/1024),'KB, yapay zekâ:',yz||'kapalı');
