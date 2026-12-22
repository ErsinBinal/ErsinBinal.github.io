-- Convivium — BEKLEYEN SUPABASE MIGRATION'LARI (tek paket)
--
-- URETILMIS DOSYA. Elle duzenleme; kaynak dosyalar docs/database/ altinda.
-- Yeniden uretmek icin: npm run build:migration
--
-- NASIL CALISTIRILIR
--   1. Supabase panelinde projeyi ac
--   2. SQL Editor > New query
--   3. Bu dosyanin TAMAMINI yapistir
--   4. Run
--
-- GUVENLIDIR: hepsi idempotent (if not exists / drop-before-create).
-- Yeniden calistirmak veri kaybetmez, zaten uygulanmis adimlari atlar.
--
-- SIRA ONEMLI ve bu dosyada dogru kurulmustur.
--
-- ONCEKI PAKET (9 migration: site-events ... social-chat) canlida uygulandi;
-- 2026-12-20'de salt-okunur pg_catalog sorgusuyla dogrulandi. Bu paket yalniz
-- henuz uygulanmamis olanlari icerir.
--
-- Calistirdiktan sonra en alttaki DOGRULAMA sorgusu neyin kuruldugunu listeler.


-- ============================================================
-- 1/1  2026-12-20-yorum-takma-ad-ve-skor-kapisi.sql
-- Yorumda takma ad + skor kapisi. article_comments (icerik-turleri) ve game_scores tablolarina dayanir.
-- ============================================================

-- Convivium — YORUMDA TAKMA AD + SKOR KAPISI  (2026-12-20)
--
-- IKI ACIK KAPANIYOR
--
-- 1) Yorumlar gercek adi gosteriyordu.
--    list_comments() yazar adini coalesce(display_name, handle) ile donuyordu.
--    display_name kayitta "ad soyad" olarak kuruluyor (auth.html iki alani da
--    zorunlu tutuyor), yani yorum yazan herkes yasal adini herkese acik bir
--    sayfada yayimliyordu — haberi olmadan. Artik yalniz takma ad (@handle)
--    doner. Donus kolonlari AYNI kaldi: author_name artik "@handle" tasir,
--    istemci (assets/js/yorum.js) degismeden calisir.
--
-- 2) Skor tablosu sahte skora acikti.
--    game_scores'a dogrudan INSERT acikti: girisli herkes REST'e
--    score=2147483647 yollayabiliyor, tabloyu doldurabiliyordu. Anon SELECT
--    politikasi using(true) oldugu icin user_id de herkese acikti; bir
--    oyuncunun tum oyunlardaki izi birbirine baglanabiliyordu.
--    Artik:
--      * yazma yalniz submit_score() ile: oyun beyaz listesi, oyun basina
--        makul ust sinir, kullanici basina dakikada 12 / gunde 300 kayit;
--      * herkese acik okuma yalniz game_leaderboard() ile: user_id DONMEZ;
--      * tablo SELECT'i yalniz kendi satirin (dashboard gecmisi) ve admin.
--
-- NEDEN UST SINIRLAR BU KADAR GENIS
--   Amac gercek skoru reddetmek degil, absurt degerleri kesmek. Skoru
--   tarayici hesapliyor; bu kapi sahte skoru ZORLASTIRIR, imkansiz kilmaz.
--   Sinirlar canli tablodaki en yuksek skorlarin (2026-12-20,
--   salt-okunur sorgu) en az ~15 kati: ash-runner 127154, ash-runner-2 1965,
--   crude-buster 3720, cyberpunk-logic 50, neon-river 2650 (en dusuk -400:
--   eksi skor gercek, alt sinir bu yuzden negatif).
--   Yeni oyun eklenince submit_score() icindeki listeye bir satir eklenir.
--
-- ISTEMCI UYUMU
--   assets/js/supabase-client.js once yeni RPC'leri dener; RPC yoksa
--   (PGRST202 / 404) eski dogrudan yazma/okumaya duser.
--   SIRA: once siteyi yayinla, sonra bu dosyayi uygula. Eski istemci dogrudan
--   INSERT/SELECT kullanir; migration once uygulanirsa yayina kadar skorlar
--   calismaz.
--
-- GUVENLIDIR: idempotent (create or replace / drop-before-create /
-- if not exists). Mevcut skor ve yorum satirlarina dokunmaz.

-- ============================================================
-- 1) Yorumlar: yalniz takma ad
-- ============================================================

-- Imza ve donus kolonlari 2026-09-21-icerik-turleri-ve-yorumlar.sql ile
-- birebir ayni; create or replace yeterli.
create or replace function public.list_comments(p_article uuid, p_limit integer default 100)
returns table(
  id uuid,
  body text,
  created_at timestamptz,
  author_name text,
  author_handle text,
  is_mine boolean
)
language sql security definer set search_path = public stable as $$
  select
    c.id,
    c.body,
    c.created_at,
    -- display_name (gercek ad) BILEREK donmuyor: herkese acik ad takma addir.
    coalesce('@' || nullif(p.handle, ''), 'gezgin') as author_name,
    p.handle as author_handle,
    (c.user_id = auth.uid()) as is_mine
  from public.article_comments c
  join public.profiles p on p.user_id = c.user_id
  join public.articles a on a.id = c.article_id
  where c.article_id = p_article
    and c.status = 'visible'
    and a.status = 'published'
  order by c.created_at
  limit greatest(1, least(coalesce(p_limit, 100), 200));
$$;

revoke execute on function public.list_comments(uuid, integer) from public;
grant execute on function public.list_comments(uuid, integer) to anon, authenticated;

-- ============================================================
-- 2) Skor yazma: submit_score()
-- ============================================================

-- Hiz siniri sorgusu icin: kullanici + zaman.
create index if not exists game_scores_user_created_idx
  on public.game_scores (user_id, created_at desc);

create or replace function public.submit_score(
  p_game_key text,
  p_score integer,
  p_duration_seconds integer default 0,
  p_trace integer default 0,
  p_best_streak integer default 0,
  p_initials text default null
)
returns public.game_scores
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_game text := lower(btrim(coalesce(p_game_key, '')));
  v_min integer;
  v_max integer;
  v_initials text;
  v_row public.game_scores;
begin
  if v_uid is null then raise exception 'login_required'; end if;

  -- Oyun beyaz listesi + makul aralik. Kaynak: games/*.html ve
  -- assets/js/crude-buster.js icindeki game_key degerleri.
  select r.min_score, r.max_score into v_min, v_max
  from (values
    ('ash-runner',      -10000, 2000000),
    ('ash-runner-2',    -10000,  200000),
    ('crude-buster',    -10000,  200000),
    ('cyberpunk-logic', -10000,    5000),
    ('neon-river',      -10000,  200000),
    ('neon-serpent',    -10000,  100000),
    ('universe-2',      -10000, 2000000)
  ) as r(game_key, min_score, max_score)
  where r.game_key = v_game;

  if v_max is null then raise exception 'unknown_game'; end if;
  if p_score is null or p_score < v_min or p_score > v_max then
    raise exception 'score_out_of_range';
  end if;

  -- Ayni kullanicinin paralel istekleri sayaci birlikte atlatmasin.
  perform pg_advisory_xact_lock(hashtext('submit_score:' || v_uid::text));

  -- Dakikada 12, gunde 300. Kisa turlu oyunlar (neon-serpent) her
  -- olumde otomatik kaydeder; 6 sinir gercek oyuncuyu kesiyordu.
  if (select count(*) from public.game_scores
      where user_id = v_uid and created_at > now() - interval '1 minute') >= 12 then
    raise exception 'rate_limit';
  end if;
  if (select count(*) from public.game_scores
      where user_id = v_uid and created_at > now() - interval '24 hours') >= 300 then
    raise exception 'daily_limit';
  end if;

  -- Bas harfler: tablo CHECK'i ^[A-Z]{3}$; burada da ayni kurala getirilir.
  v_initials := upper(regexp_replace(coalesce(p_initials, ''), '[^A-Za-z]', '', 'g'));
  v_initials := substr(rpad(case when v_initials = '' then 'USR' else v_initials end, 3, 'X'), 1, 3);

  insert into public.game_scores
    (game_key, user_id, initials, score, duration_seconds, trace, best_streak)
  values (
    v_game,
    v_uid,
    v_initials,
    p_score,
    -- Sekme acik kalirsa sure buyur; reddetmek yerine 24 saatte kesilir.
    least(greatest(coalesce(p_duration_seconds, 0), 0), 86400),
    least(greatest(coalesce(p_trace, 0), 0), 100),
    least(greatest(coalesce(p_best_streak, 0), 0), 1000000)
  )
  returning * into v_row;
  return v_row;
end;
$$;

revoke execute on function public.submit_score(text, integer, integer, integer, integer, text) from public, anon;
grant execute on function public.submit_score(text, integer, integer, integer, integer, text) to authenticated;

-- ============================================================
-- 3) Herkese acik skor tablosu: game_leaderboard()
-- ============================================================

-- user_id ve handle DONMEZ: tablo yalniz bas harf + skor gosterir, oyuncunun
-- oyunlar arasi izi baglanamaz. Kolonlar eski istemci secimiyle ayni
-- (id, initials, score, duration_seconds, trace, best_streak, created_at)
-- ve ustune sira (rank).
create or replace function public.game_leaderboard(p_game_key text, p_limit integer default 10)
returns table(
  id uuid,
  rank bigint,
  initials text,
  score integer,
  duration_seconds integer,
  trace integer,
  best_streak integer,
  created_at timestamptz
)
language sql security definer set search_path = public stable as $$
  select
    s.id,
    row_number() over (order by s.score desc, s.duration_seconds asc, s.created_at asc) as rank,
    s.initials,
    s.score,
    s.duration_seconds,
    s.trace,
    s.best_streak,
    s.created_at
  from public.game_scores s
  where s.game_key = lower(btrim(coalesce(p_game_key, '')))
  order by s.score desc, s.duration_seconds asc, s.created_at asc
  limit greatest(1, least(coalesce(p_limit, 10), 100));
$$;

revoke execute on function public.game_leaderboard(text, integer) from public;
grant execute on function public.game_leaderboard(text, integer) to anon, authenticated;

-- ============================================================
-- 4) Tablo kapilari
-- ============================================================

-- Dogrudan yazma kapanir: INSERT politikasi kalkar, yetki de geri alinir.
drop policy if exists "Signed in users create own game scores" on public.game_scores;

-- Herkese acik okuma kalkar (user_id sizdiriyordu); yerine yalniz kendi
-- satirin. Dashboard ve terminal gecmisi (fetchUserGameScores) bunu kullanir.
drop policy if exists "Game scores are readable" on public.game_scores;
drop policy if exists "Users read own game scores" on public.game_scores;
create policy "Users read own game scores"
on public.game_scores
for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

revoke all on public.game_scores from anon;
revoke insert, update, truncate, references, trigger on public.game_scores from authenticated;
-- SELECT (RLS: kendi satirin) ve DELETE ("Admins delete game scores"
-- politikasi varsa yalniz admin) authenticated'da kalir.
grant select, delete on public.game_scores to authenticated;

-- ============================================================
-- DOGRULAMA — uyguladiktan sonra ayrica kos
-- ============================================================
-- Beklenen: hepsi 'TAMAM'.
--
-- select 'rpc: submit_score' as ne,
--        case when to_regprocedure('public.submit_score(text,integer,integer,integer,integer,text)') is null then 'YOK' else 'TAMAM' end as durum
-- union all select 'rpc: game_leaderboard',
--        case when to_regprocedure('public.game_leaderboard(text,integer)') is null then 'YOK' else 'TAMAM' end
-- union all select 'yorum: takma ad',
--        case when pg_get_functiondef('public.list_comments(uuid,integer)'::regprocedure) like '%p.display_name%' then 'GERCEK AD' else 'TAMAM' end
-- union all select 'anon skor okuyamaz',
--        case when has_table_privilege('anon', 'public.game_scores', 'select') then 'ACIK' else 'TAMAM' end
-- union all select 'acik okuma politikasi yok',
--        case when exists (select 1 from pg_policies where schemaname = 'public'
--               and tablename = 'game_scores' and policyname = 'Game scores are readable') then 'ACIK' else 'TAMAM' end
-- union all select 'girisli dogrudan yazamaz',
--        case when has_table_privilege('authenticated', 'public.game_scores', 'insert') then 'ACIK' else 'TAMAM' end
-- union all select 'anon submit_score calistiramaz',
--        case when has_function_privilege('anon', 'public.submit_score(text,integer,integer,integer,integer,text)', 'execute') then 'ACIK' else 'TAMAM' end
-- union all select 'anon tabloyu okuyabilir',
--        case when has_function_privilege('anon', 'public.game_leaderboard(text,integer)', 'execute') then 'TAMAM' else 'KAPALI' end;

-- ============================================================
-- DOGRULAMA — bunu calistirdiktan sonra ayrica kos
-- ============================================================
-- Beklenen: asagidaki satirlarin hepsi 'TAMAM' demeli.

select 'rpc: submit_score' as ne,
       case when to_regprocedure('public.submit_score(text,integer,integer,integer,integer,text)') is null then 'YOK' else 'TAMAM' end as durum
union all select 'rpc: game_leaderboard',
       case when to_regprocedure('public.game_leaderboard(text,integer)') is null then 'YOK' else 'TAMAM' end
union all select 'yorum: takma ad',
       case when pg_get_functiondef('public.list_comments(uuid,integer)'::regprocedure) like '%p.display_name%' then 'GERCEK AD' else 'TAMAM' end
union all select 'anon skor okuyamaz',
       case when has_table_privilege('anon', 'public.game_scores', 'select') then 'ACIK' else 'TAMAM' end
union all select 'acik okuma politikasi yok',
       case when exists (select 1 from pg_policies where schemaname = 'public'
              and tablename = 'game_scores' and policyname = 'Game scores are readable') then 'ACIK' else 'TAMAM' end
union all select 'girisli dogrudan yazamaz',
       case when has_table_privilege('authenticated', 'public.game_scores', 'insert') then 'ACIK' else 'TAMAM' end
union all select 'anon submit_score calistiramaz',
       case when has_function_privilege('anon', 'public.submit_score(text,integer,integer,integer,integer,text)', 'execute') then 'ACIK' else 'TAMAM' end
union all select 'anon tabloyu okuyabilir',
       case when has_function_privilege('anon', 'public.game_leaderboard(text,integer)', 'execute') then 'TAMAM' else 'KAPALI' end;
