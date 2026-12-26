-- Var mı Artıran? — oda sunucusu
-- Supabase > SQL Editor içine hepsini yapıştır, Run'a bas. Tekrar çalıştırmak zararsızdır.
-- Her şey "vma" adlı ayrı bir bölümde durur, projedeki başka uygulamalara dokunmaz.
-- Tablolar dışarıya kapalıdır. Dışarıdan yalnızca en alttaki işlevler çağrılabilir.

create schema if not exists vma;
revoke all on schema vma from public, anon, authenticated;

create table if not exists vma.oda (
  id uuid primary key default gen_random_uuid(),
  kod text not null unique,
  sahip int not null default 0,
  faz text not null default 'lobi',      -- lobi, sayim, satis, satildi, kalan, tamam, yargi, oyla, puan, sonuc
  tema jsonb not null,                   -- {id,tur,ad,soru,pv,p:[[ad,puan]]}
  karar text not null default 'oy',      -- oy, puan, ai (mezatçı)
  el int not null default 0,             -- bu odada kaçıncı oyun
  deste jsonb not null default '[]',     -- satılacak parçalar, sırası gizli
  i int not null default -1,
  fiyat int not null default 0,
  lider int,
  pas int[] not null default '{}',
  kalan jsonb not null default '[]',
  havuz jsonb not null default '[]',     -- [{ad,puan,alan}]
  sira int[] not null default '{}',
  tur int not null default 0,
  secen int,
  sure int not null default 0,
  son timestamptz,
  surum bigint not null default 1,
  hareket timestamptz not null default clock_timestamp()
);
create table if not exists vma.oyuncu (
  oda uuid not null references vma.oda(id) on delete cascade,
  no int not null check (no between 0 and 5),
  sir uuid not null default gen_random_uuid(),
  ad text not null,
  para int not null default 20,
  parca jsonb not null default '[]',
  skor int not null default 0,
  oy int,
  gitti boolean not null default false,
  gorulme timestamptz not null default clock_timestamp(),
  primary key (oda, no)
);
create index if not exists oda_hareket on vma.oda (hareket);
-- mezatçının (yapay zekâ) kararı ve günlük kullanım sayacı
alter table vma.oda add column if not exists neden text;
alter table vma.oda add column if not exists olcu text;               -- kazanan gerçekte neyle belli oldu: oy, puan, ai
alter table vma.oda add column if not exists yargi uuid;
alter table vma.oda add column if not exists yargi_no int not null default 0;
alter table vma.oda add column if not exists yargi_son timestamptz;
create table if not exists vma.yz (gun date not null, kisi text not null, adet int not null default 0, primary key (gun, kisi));
alter table vma.yz enable row level security;
-- oyuncuların bildirimleri: Table Editor'da soldaki şema listesinden "vma"yı seç, "bildirim" tablosunu aç
create table if not exists vma.bildirim (
  id bigint generated always as identity primary key,
  tarih timestamptz not null default now(),
  tur text not null,
  yazi text not null default '',
  ek jsonb
);
alter table vma.bildirim enable row level security;
create table if not exists vma.tuz (tek boolean primary key default true check (tek), deger uuid not null default gen_random_uuid());
insert into vma.tuz default values on conflict do nothing;
alter table vma.tuz enable row level security;
alter table vma.oda enable row level security;
alter table vma.oyuncu enable row level security;
revoke all on all tables in schema vma from public, anon, authenticated;

-- 12 saniyedir ses vermeyen telefon "bağlantısı kopuk" sayılır, oyun onu beklemez
create or replace function vma.kopuk(g timestamptz) returns boolean language sql volatile set search_path = '' as
$$ select g < clock_timestamp() - interval '12 seconds' $$;

create or replace function vma.sonra(ms int) returns timestamptz language sql volatile set search_path = '' as
$$ select clock_timestamp() + ms * interval '1 millisecond' $$;

-- odadaki telefonlara "yenilik var" der; içinde oyun bilgisi yoktur
create or replace function vma.duyur(p_oda uuid) returns void language plpgsql set search_path = '' as $$
begin
  update vma.oda set surum = surum + 1, hareket = clock_timestamp() where id = p_oda;
  begin
    perform realtime.send('{"v":1}'::jsonb, 'vma', 'vma:' || p_oda::text, false);
  exception when others then null; -- canlı yayın yoksa telefonlar kendileri sorar
  end;
end $$;

create or replace function vma.tema_temizle(t jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p jsonb; pv boolean;
begin
  if t is null or jsonb_typeof(t) <> 'object' or length(t::text) > 12000 or jsonb_typeof(t->'p') is distinct from 'array' then return null; end if;
  if exists (select 1 from jsonb_array_elements(t->'p') x
      where jsonb_typeof(x) <> 'array' or jsonb_typeof(x->0) is distinct from 'string' or jsonb_typeof(x->1) is distinct from 'number') then return null; end if;
  select jsonb_agg(jsonb_build_array(ad, puan) order by s), bool_and(puan > 0) into p, pv from (
    select distinct on (lower(btrim(x->>0))) left(btrim(x->>0), 40) ad, least(10, greatest(0, round((x->>1)::numeric)))::int puan, s
    from jsonb_array_elements(t->'p') with ordinality e(x, s) where btrim(x->>0) <> '' order by lower(btrim(x->>0)), s) q;
  if p is null or jsonb_array_length(p) not between 10 and 120 then return null; end if;
  return jsonb_build_object('id', left(coalesce(t->>'id',''), 40), 'tur', case when t->>'tur' in ('hazir','ai','sen') then t->>'tur' else 'sen' end,
    'ad', left(coalesce(nullif(btrim(t->>'ad'),''),'Tema'), 40), 'soru', left(coalesce(nullif(btrim(t->>'soru'),''),'En iyi takımı kim kurar?'), 120), 'pv', pv, 'p', p);
end $$;

create or replace function vma.ad_temizle(a text) returns text language sql immutable set search_path = '' as
$$ select nullif(left(btrim(regexp_replace(coalesce(a,''), '[[:cntrl:]]|\s+', ' ', 'g')), 12), '') $$;

-- iyi, orta ve idare eder parçalardan dengeli deste; puansız listede tamamen rastgele
create or replace function vma.deste_yap(t jsonb, n int) returns jsonb language sql volatile set search_path = '' as $$
  with a as (select x, case when (t->>'pv')::boolean then ntile(3) over (order by (x->>1)::int, random()) else 1 end g from jsonb_array_elements(t->'p') x),
       b as (select x, g, row_number() over (partition by g order by random()) r from a),
       c as (select x from b order by r, g limit n)
  select coalesce(jsonb_agg(x order by random()), '[]') from c $$;

create or replace function vma.faz_ac(p_oda uuid, p_faz text, p_ms int) returns void language sql set search_path = '' as $$
  update vma.oda set faz = p_faz, secen = null, lider = null, sure = p_ms, son = vma.sonra(p_ms) where id = p_oda $$;

create or replace function vma.karara(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare k text;
begin
  update vma.oyuncu set oy = null, skor = 0 where oda = p_oda;
  update vma.oda set neden = null, olcu = null, yargi = null, yargi_no = 0, yargi_son = null where id = p_oda returning karar into k;
  perform case k when 'puan' then vma.faz_ac(p_oda, 'puan', 8200) when 'ai' then vma.faz_ac(p_oda, 'yargi', 32000) else vma.faz_ac(p_oda, 'oyla', 60000) end;
end $$;

-- mezatçı karar veremezse oyun takılmaz: puan varsa gizli puan, yoksa oylama
create or replace function vma.yedek(p_oda uuid) returns void language plpgsql set search_path = '' as $$
begin
  if (select (tema->>'pv')::boolean from vma.oda where id = p_oda) then perform vma.faz_ac(p_oda, 'puan', 8200);
  else perform vma.faz_ac(p_oda, 'oyla', 60000); end if;
end $$;

create or replace function vma.kalan_ac(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare o vma.oda; h jsonb; s int[];
begin
  select * into o from vma.oda where id = p_oda;
  select jsonb_agg(jsonb_build_object('ad', x->0, 'puan', x->1, 'alan', null) order by random()) into h from (
    select x from jsonb_array_elements(o.kalan) x union all
    select x from jsonb_array_elements(o.deste) with ordinality e(x, r) where r > o.i + 1) q;
  select array_agg(no order by para desc, jsonb_array_length(parca), random()) into s from vma.oyuncu where oda = p_oda and not gitti and jsonb_array_length(parca) < 5;
  if h is null or s is null then perform vma.karara(p_oda); return; end if;
  update vma.oda set faz = 'kalan', havuz = h, sira = s, tur = 0, secen = null, lider = null, fiyat = 0, sure = 0, son = vma.sonra(1900) where id = p_oda;
end $$;

create or replace function vma.siradaki_parca(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare o vma.oda; acik int; etkin int;
begin
  select * into o from vma.oda where id = p_oda;
  select count(*), count(*) filter (where para > 0) into acik, etkin from vma.oyuncu where oda = p_oda and not gitti and jsonb_array_length(parca) < 5;
  if o.i + 1 >= jsonb_array_length(o.deste) or etkin = 0 or acik < 2 then perform vma.kalan_ac(p_oda); return; end if;
  update vma.oda set faz = 'satis', i = i + 1, fiyat = 0, lider = null, pas = '{}', sure = 8000, son = vma.sonra(8000) where id = p_oda;
end $$;

-- artık kimse teklif veremeyecekse beklemeden bitir
create or replace function vma.erken(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare o vma.oda;
begin
  select * into o from vma.oda where id = p_oda;
  if o.faz = 'satis' and not exists (select 1 from vma.oyuncu where oda = p_oda and not gitti and not vma.kopuk(gorulme)
      and jsonb_array_length(parca) < 5 and para > o.fiyat and no is distinct from o.lider and no <> all (o.pas)) then
    update vma.oda set son = least(son, vma.sonra(case when o.lider is null then 500 else 1100 end)) where id = p_oda;
  end if;
end $$;

create or replace function vma.parca_ver(p_oda uuid, p_q int) returns void language plpgsql set search_path = '' as $$
declare o vma.oda; x jsonb;
begin
  select * into o from vma.oda where id = p_oda; x := o.havuz->p_q;
  update vma.oyuncu set parca = parca || jsonb_build_array(jsonb_build_object('ad', x->'ad', 'puan', x->'puan', 'fiyat', 0)) where oda = p_oda and no = o.secen;
  update vma.oda set havuz = jsonb_set(havuz, array[p_q::text, 'alan'], to_jsonb(o.secen)), secen = null, sure = 0, son = vma.sonra(1250) where id = p_oda;
end $$;

create or replace function vma.siradaki_kisi(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare o vma.oda; n int; k int; bos int; acik int; kim int; kop boolean; ms int;
begin
  select * into o from vma.oda where id = p_oda; n := cardinality(o.sira);
  select count(*) into bos from jsonb_array_elements(o.havuz) x where x->>'alan' is null;
  select count(*) into acik from vma.oyuncu where oda = p_oda and not gitti and jsonb_array_length(parca) < 5 and no = any (o.sira);
  if bos = 0 or acik = 0 then update vma.oda set faz = 'tamam', secen = null, son = vma.sonra(1900) where id = p_oda; return; end if;
  for k in 0 .. n - 1 loop
    select no, vma.kopuk(gorulme) into kim, kop from vma.oyuncu
      where oda = p_oda and no = o.sira[(o.tur + k) % n + 1] and not gitti and jsonb_array_length(parca) < 5;
    if found then
      ms := case when bos = 1 or acik = 1 then 900 when kop then 2500 else 12000 end;
      update vma.oda set tur = o.tur + k + 1, secen = kim, sure = ms, son = vma.sonra(ms) where id = p_oda; return;
    end if;
  end loop;
end $$;

create or replace function vma.bitir(p_oda uuid) returns void language plpgsql set search_path = '' as $$
begin
  update vma.oda set olcu = case faz when 'puan' then 'puan' else 'oy' end where id = p_oda;
  update vma.oyuncu p set skor = case (select olcu from vma.oda where id = p_oda)
    when 'puan' then (select coalesce(sum((x->>'puan')::int), 0) from jsonb_array_elements(p.parca) x)
    else (select count(*) from vma.oyuncu v where v.oda = p_oda and v.oy = p.no and not v.gitti) end where p.oda = p_oda;
  update vma.oda set faz = 'sonuc', son = null, sure = 0 where id = p_oda;
end $$;

create or replace function vma.vakit(o vma.oda) returns boolean language sql volatile set search_path = '' as $$
  select (o.son is not null and clock_timestamp() >= o.son + case when o.faz = 'satis' then interval '250 milliseconds' else interval '0' end)
    or (o.faz = 'oyla' and not exists (select 1 from vma.oyuncu where oda = o.id and not gitti and oy is null and not vma.kopuk(gorulme))
        and exists (select 1 from vma.oyuncu where oda = o.id and oy is not null)) $$;

-- süresi dolan adımı bir sonrakine geçirir (odayı kilitler, iki telefon aynı anda çağırsa da bir kez olur)
create or replace function vma.ilerle(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare o vma.oda; q int;
begin
  select * into o from vma.oda where id = p_oda for update;
  if not found or not vma.vakit(o) then return; end if;
  if o.faz in ('sayim', 'satildi') then perform vma.siradaki_parca(p_oda);
  elsif o.faz = 'satis' then
    if o.lider is null then update vma.oda set kalan = kalan || jsonb_build_array(deste->i) where id = p_oda;
    else update vma.oyuncu set para = para - o.fiyat, parca = parca || jsonb_build_array(jsonb_build_object('ad', o.deste->o.i->0, 'puan', o.deste->o.i->1, 'fiyat', o.fiyat))
      where oda = p_oda and no = o.lider; end if;
    update vma.oda set faz = 'satildi', sure = 0, son = vma.sonra(case when o.lider is null then 1100 else 1500 end) where id = p_oda;
  elsif o.faz = 'kalan' then
    if o.secen is null then perform vma.siradaki_kisi(p_oda);
    else select (r - 1)::int into q from jsonb_array_elements(o.havuz) with ordinality e(x, r) where x->>'alan' is null order by random() limit 1;
      perform vma.parca_ver(p_oda, q); end if;
  elsif o.faz = 'tamam' then perform vma.karara(p_oda);
  elsif o.faz = 'yargi' then perform vma.yedek(p_oda);
  elsif o.faz in ('oyla', 'puan') then perform vma.bitir(p_oda);
  end if;
  perform vma.duyur(p_oda);
end $$;

-- oda sahibi kaybolursa oda ilk bağlı kişiye geçer
create or replace function vma.sahip_bul(p_oda uuid) returns void language plpgsql set search_path = '' as $$
declare y int;
begin
  if exists (select 1 from vma.oda o join vma.oyuncu p on p.oda = o.id and p.no = o.sahip
    where o.id = p_oda and not p.gitti and p.gorulme > clock_timestamp() - interval '20 seconds') then return; end if;
  perform 1 from vma.oda where id = p_oda for update;
  select no into y from vma.oyuncu where oda = p_oda and not gitti and not vma.kopuk(gorulme) order by no limit 1;
  update vma.oda set sahip = y where id = p_oda and y is not null and sahip <> y;
  if found then perform vma.duyur(p_oda); end if;
end $$;

-- bir telefonun görebileceği her şey: sıradaki parçalar ve gizli puanlar sona kadar gönderilmez
create or replace function vma.gorunum(p_oda uuid, p_no int) returns jsonb language plpgsql volatile set search_path = '' as $$
declare o vma.oda; acik boolean;
begin
  select * into o from vma.oda where id = p_oda;
  acik := o.faz in ('puan', 'sonuc');
  return jsonb_build_object('s', o.surum, 'id', o.id, 'kod', o.kod, 'ben', p_no, 'sahip', o.sahip, 'faz', o.faz, 'karar', o.karar, 'el', o.el,
    'olcu', case when o.faz = 'sonuc' then o.olcu end, 'neden', case when o.faz = 'sonuc' then o.neden end,
    'tema', (o.tema - 'p') || jsonb_build_object('adet', jsonb_array_length(o.tema->'p')) ||
      case when o.tema->>'tur' <> 'hazir' and (o.faz = 'sonuc' or (o.faz = 'lobi' and p_no = o.sahip)) then jsonb_build_object('p', o.tema->'p') else '{}' end,
    'i', o.i, 'n', jsonb_array_length(o.deste), 'parca', case when o.faz in ('satis', 'satildi') then o.deste->o.i->0 end,
    'fiyat', o.fiyat, 'lider', o.lider, 'pas', to_jsonb(o.pas), 'secen', o.secen, 'sure', o.sure,
    'ms', case when o.son is not null then greatest(0, round(extract(epoch from o.son - clock_timestamp()) * 1000))::int end,
    'havuz', case when o.faz in ('kalan', 'tamam') then (select jsonb_agg(jsonb_build_object('ad', x->'ad', 'alan', x->'alan') order by r) from jsonb_array_elements(o.havuz) with ordinality e(x, r)) end,
    'deste', case when o.faz = 'sonuc' then o.deste end,
    'oyuncular', (select jsonb_agg(jsonb_build_object('no', p.no, 'ad', p.ad, 'para', p.para, 'skor', case when o.faz = 'sonuc' then p.skor else 0 end,
        'gitti', p.gitti, 'kopuk', p.no <> p_no and vma.kopuk(p.gorulme), 'oyladi', p.oy is not null, 'oyum', case when p.no = p_no then p.oy end,
        'parca', case when acik then p.parca else (select coalesce(jsonb_agg(x - 'puan' order by r), '[]') from jsonb_array_elements(p.parca) with ordinality e(x, r)) end) order by p.no)
      from vma.oyuncu p where p.oda = o.id));
end $$;

/* ---------- telefonların çağırdığı dört işlev ---------- */

create or replace function public.vma_kur(p_ad text, p_tema jsonb, p_karar text default 'oy') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t jsonb := vma.tema_temizle(p_tema); a text := vma.ad_temizle(p_ad); v uuid; s uuid; k text; d int;
begin
  if a is null then return '{"hata":"ad"}'; end if;
  if t is null then return '{"hata":"tema"}'; end if;
  delete from vma.oda where hareket < clock_timestamp() - interval '6 hours';
  if (select count(*) from vma.oda) >= 3000 then return '{"hata":"dolu"}'; end if;
  for d in 1 .. 20 loop
    select string_agg(substr('BCDFGHKLMNPRSTVYZ', 1 + floor(random() * 17)::int, 1), '') into k from generate_series(1, 4);
    insert into vma.oda (kod, tema, karar) values (k, t, case when p_karar = 'ai' then 'ai' when p_karar = 'puan' and (t->>'pv')::boolean then 'puan' else 'oy' end)
      on conflict (kod) do nothing returning id into v;
    exit when v is not null;
  end loop;
  if v is null then return '{"hata":"dolu"}'; end if;
  insert into vma.oyuncu (oda, no, ad) values (v, 0, a) returning sir into s;
  return jsonb_build_object('id', v, 'sir', s, 'durum', vma.gorunum(v, 0));
end $$;

create or replace function public.vma_katil(p_kod text, p_ad text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a text := vma.ad_temizle(p_ad); o vma.oda; n int; s uuid; e vma.oyuncu;
begin
  if a is null then return '{"hata":"ad"}'; end if;
  select * into o from vma.oda where kod = upper(btrim(p_kod)) for update;
  if not found then return '{"hata":"kod"}'; end if;
  if o.faz <> 'lobi' then return '{"hata":"basladi"}'; end if;
  -- aynı adla, bağlantısı kopmuş koltuk varsa yerine geç (link başka tarayıcıda açılınca olur)
  select * into e from vma.oyuncu where oda = o.id and lower(ad) = lower(a);
  if found then
    if not vma.kopuk(e.gorulme) then return '{"hata":"isim"}'; end if;
    delete from vma.oyuncu where oda = o.id and no = e.no;
  end if;
  select min(g) into n from generate_series(0, 5) g where not exists (select 1 from vma.oyuncu where oda = o.id and no = g);
  if n is null then return '{"hata":"doldu"}'; end if;
  insert into vma.oyuncu (oda, no, ad) values (o.id, n, a) returning sir into s;
  perform vma.duyur(o.id);
  return jsonb_build_object('id', o.id, 'sir', s, 'durum', vma.gorunum(o.id, n));
end $$;

create or replace function public.vma_durum(p_oda uuid, p_sir uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b vma.oyuncu; o vma.oda;
begin
  select * into b from vma.oyuncu where oda = p_oda and sir = p_sir and not gitti;
  if not found then return '{"hata":"yok"}'; end if;
  if b.gorulme < clock_timestamp() - interval '3 seconds' then update vma.oyuncu set gorulme = clock_timestamp() where oda = p_oda and no = b.no; end if;
  select * into o from vma.oda where id = p_oda;
  if vma.vakit(o) then perform vma.ilerle(p_oda); end if;
  if o.sahip <> b.no then perform vma.sahip_bul(p_oda); end if;
  return vma.gorunum(p_oda, b.no);
end $$;

create or replace function public.vma_hamle(p_oda uuid, p_sir uuid, p_is text, p_veri jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b vma.oyuncu; o vma.oda; n int; h text; t jsonb; x int;
begin
  -- önce oda, sonra oyuncu kilitlenir; aynı andaki teklifler sıraya girer
  select * into o from vma.oda where id = p_oda for update;
  select * into b from vma.oyuncu where oda = p_oda and sir = p_sir and not gitti;
  if b.no is null then return '{"hata":"yok"}'; end if;
  update vma.oyuncu set gorulme = clock_timestamp() where oda = p_oda and no = b.no;
  if vma.vakit(o) then perform vma.ilerle(p_oda); select * into o from vma.oda where id = p_oda; select * into b from vma.oyuncu where oda = p_oda and no = b.no; end if;
  x := case when p_veri->>'x' ~ '^\d{1,3}$' then (p_veri->>'x')::int end;

  if p_is in ('teklif', 'pas') then
    if o.faz <> 'satis' or (p_veri->>'i') is distinct from o.i::text then h := 'gec';
    elsif b.para <= o.fiyat or jsonb_array_length(b.parca) >= 5 or o.lider is not distinct from b.no or b.no = any (o.pas) then h := 'olmaz';
    elsif p_is = 'pas' then update vma.oda set pas = pas || b.no where id = p_oda;
    elsif x is distinct from o.fiyat + 1 then h := 'gec'; -- senden önce biri artırdı
    else update vma.oda set fiyat = x, lider = b.no, sure = 5000, son = vma.sonra(5000) where id = p_oda; end if;
    if h is null then perform vma.erken(p_oda); end if;
  elsif p_is = 'sec' then
    if o.faz <> 'kalan' or o.secen is distinct from b.no or o.havuz->x is null or o.havuz->x->>'alan' is not null then h := 'gec';
    else perform vma.parca_ver(p_oda, x); end if;
  elsif p_is = 'oy' then
    if o.faz <> 'oyla' or not exists (select 1 from vma.oyuncu where oda = p_oda and no = x) then h := 'gec';
    else update vma.oyuncu set oy = x where oda = p_oda and no = b.no;
      select * into o from vma.oda where id = p_oda;
      if vma.vakit(o) then perform vma.bitir(p_oda); end if;
    end if;
  elsif p_is = 'ayril' then
    if o.faz = 'lobi' then delete from vma.oyuncu where oda = p_oda and no = b.no;
    else update vma.oyuncu set gitti = true where oda = p_oda and no = b.no; end if;
    select count(*) into n from vma.oyuncu where oda = p_oda and not gitti;
    if n = 0 then delete from vma.oda where id = p_oda; return '{"tamam":true}'; end if;
    if o.sahip = b.no then
      update vma.oda set sahip = (select no from vma.oyuncu where oda = p_oda and not gitti order by vma.kopuk(gorulme), no limit 1) where id = p_oda;
    end if;
    if n < 2 and o.faz not in ('lobi', 'sonuc') then -- tek kişi kaldı, oyun yarım kalır
      delete from vma.oyuncu where oda = p_oda and gitti;
      update vma.oda set faz = 'lobi', son = null where id = p_oda;
    else
      if o.faz = 'satis' and o.lider = b.no then -- önde olan çıktı: parça baştan
        update vma.oda set fiyat = 0, lider = null, pas = '{}', sure = 8000, son = vma.sonra(8000) where id = p_oda;
      elsif o.faz = 'kalan' and o.secen = b.no then update vma.oda set secen = null, sure = 0, son = vma.sonra(600) where id = p_oda; end if;
      perform vma.erken(p_oda);
    end if;
    perform vma.duyur(p_oda);
    return '{"tamam":true}';
  elsif o.sahip <> b.no then h := 'sahip';
  elsif p_is = 'lobi' then
    if o.faz not in ('sonuc', 'lobi') then h := 'gec';
    else
      delete from vma.oyuncu where oda = p_oda and gitti;
      t := vma.tema_temizle(p_veri->'tema');
      update vma.oda set faz = 'lobi', son = null, tema = coalesce(t, tema) where id = p_oda;
      update vma.oda set karar = 'oy' where id = p_oda and karar = 'puan' and not (tema->>'pv')::boolean;
    end if;
  elsif o.faz <> 'lobi' then h := 'gec';
  elsif p_is = 'tema' then
    t := vma.tema_temizle(p_veri->'tema');
    if t is null then h := 'tema';
    else update vma.oda set tema = t, karar = case when karar = 'puan' and not (t->>'pv')::boolean then 'oy' else karar end where id = p_oda; end if;
  elsif p_is = 'karar' then
    if p_veri->>'k' in ('oy', 'ai') or (p_veri->>'k' = 'puan' and (o.tema->>'pv')::boolean) then update vma.oda set karar = p_veri->>'k' where id = p_oda; else h := 'olmaz'; end if;
  elsif p_is = 'cikar' then
    delete from vma.oyuncu where oda = p_oda and no = x and no <> b.no;
  elsif p_is = 'basla' then
    select count(*) into n from vma.oyuncu where oda = p_oda;
    if n < 2 or jsonb_array_length(o.tema->'p') < n * 5 then h := 'olmaz';
    else
      update vma.oyuncu set para = 20, parca = '[]', skor = 0, oy = null where oda = p_oda;
      update vma.oda set faz = 'sayim', el = el + 1, deste = vma.deste_yap(tema, n * 5), i = -1, fiyat = 0, lider = null, pas = '{}', kalan = '[]', havuz = '[]',
        secen = null, sure = 3600, son = vma.sonra(3600) where id = p_oda;
    end if;
  else h := 'olmaz';
  end if;

  if h is null then perform vma.duyur(p_oda); end if;
  return vma.gorunum(p_oda, b.no) || case when h is null then '{}' else jsonb_build_object('uyari', h) end;
end $$;

/* ---------- mezatçı: bunları Vercel'deki api/mezatci.js çağırır ---------- */

-- günlük kullanım: toplam 300, bir internet bağlantısından 60
create or replace function public.vma_yz_hak(p_kisi text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g date := (clock_timestamp() at time zone 'Europe/Istanbul')::date; k text := 'k' || left(coalesce(p_kisi, ''), 40); n int;
begin
  delete from vma.yz where gun < g;
  insert into vma.yz (gun, kisi) values (g, '') on conflict do nothing;
  select adet into n from vma.yz where gun = g and kisi = '' for update;
  if n >= 300 then return '{"hata":"sinir"}'; end if;
  insert into vma.yz as y (gun, kisi, adet) values (g, k, 1) on conflict (gun, kisi) do update set adet = y.adet + 1 where y.adet < 60;
  if not found then return '{"hata":"sinir"}'; end if;
  update vma.yz set adet = adet + 1 where gun = g and kisi = '';
  return '{"tamam":true}';
end $$;

-- takımları verir (oyuncu adı olmadan); aynı el için aynı anda tek karar istenir
create or replace function public.vma_yargi_al(p_oda uuid, p_sir uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o vma.oda; y uuid := gen_random_uuid();
begin
  select * into o from vma.oda where id = p_oda for update;
  if not exists (select 1 from vma.oyuncu where oda = p_oda and sir = p_sir and not gitti) then return '{"hata":"yok"}'; end if;
  if o.faz <> 'yargi' then return '{"hata":"gec"}'; end if;
  if o.yargi_no >= 2 or o.yargi_son > clock_timestamp() then return '{"hata":"baska"}'; end if;
  update vma.oda set yargi = y, yargi_no = yargi_no + 1, yargi_son = vma.sonra(20000) where id = p_oda;
  return jsonb_build_object('yargi', y, 'soru', o.tema->>'soru', 'takimlar', (select jsonb_agg(jsonb_build_object('no', no + 1,
      'parcalar', (select coalesce(jsonb_agg(x->'ad' order by r), '[]') from jsonb_array_elements(parca) with ordinality e(x, r))) order by random())
    from vma.oyuncu where oda = p_oda and jsonb_array_length(parca) > 0));
end $$;

create or replace function public.vma_yargi_ver(p_oda uuid, p_sir uuid, p_yargi uuid, p_sira jsonb, p_neden text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o vma.oda;
begin
  select * into o from vma.oda where id = p_oda for update;
  if not exists (select 1 from vma.oyuncu where oda = p_oda and sir = p_sir) then return '{"hata":"yok"}'; end if;
  if o.faz <> 'yargi' or o.yargi is distinct from p_yargi then return '{"hata":"gec"}'; end if;
  if jsonb_typeof(p_sira) is distinct from 'array' or jsonb_array_length(p_sira) not between 1 and 6 then perform vma.yedek(p_oda);
  else
    update vma.oyuncu p set skor = coalesce((select (7 - r)::int from jsonb_array_elements_text(p_sira) with ordinality e(x, r) where x = (p.no + 1)::text limit 1), 0) where p.oda = p_oda;
    update vma.oda set faz = 'sonuc', olcu = 'ai', neden = left(coalesce(p_neden, ''), 260), son = null, sure = 0 where id = p_oda;
  end if;
  perform vma.duyur(p_oda);
  return '{"tamam":true}';
end $$;

-- bildirim: günde toplam 300, bir bağlantıdan 10; 90 günden eskiler silinir
create or replace function public.vma_bildir(p_tur text, p_yazi text, p_ek jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g date := (clock_timestamp() at time zone 'Europe/Istanbul')::date; ip text; k text; y text := left(btrim(coalesce(p_yazi, '')), 500);
begin
  if p_tur is null or p_tur not in ('icerik', 'oyuncu', 'hata', 'baska') then return '{"hata":"istek"}'; end if;
  if p_tur in ('hata', 'baska') and y = '' then return '{"hata":"bos"}'; end if;
  begin ip := split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1); exception when others then ip := ''; end;
  k := 'b' || left(encode(sha256(convert_to((select deger::text from vma.tuz) || g::text || coalesce(ip, ''), 'UTF8')), 'hex'), 24);
  delete from vma.yz where gun < g;
  delete from vma.bildirim where tarih < now() - interval '90 days';
  if (select count(*) from vma.bildirim where tarih > now() - interval '1 day') >= 300 then return '{"hata":"sinir"}'; end if;
  insert into vma.yz as z (gun, kisi, adet) values (g, k, 1) on conflict (gun, kisi) do update set adet = z.adet + 1 where z.adet < 10;
  if not found then return '{"hata":"sinir"}'; end if;
  insert into vma.bildirim (tur, yazi, ek) values (p_tur, y, case when length(p_ek::text) <= 6000 then p_ek end);
  return '{"tamam":true}';
end $$;

revoke all on all functions in schema vma from public, anon, authenticated;
revoke all on function public.vma_kur(text, jsonb, text), public.vma_katil(text, text), public.vma_durum(uuid, uuid), public.vma_hamle(uuid, uuid, text, jsonb),
  public.vma_yz_hak(text), public.vma_yargi_al(uuid, uuid), public.vma_yargi_ver(uuid, uuid, uuid, jsonb, text), public.vma_bildir(text, text, jsonb) from public;
grant execute on function public.vma_kur(text, jsonb, text), public.vma_katil(text, text), public.vma_durum(uuid, uuid), public.vma_hamle(uuid, uuid, text, jsonb),
  public.vma_yz_hak(text), public.vma_yargi_al(uuid, uuid), public.vma_yargi_ver(uuid, uuid, uuid, jsonb, text), public.vma_bildir(text, text, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
