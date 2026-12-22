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
