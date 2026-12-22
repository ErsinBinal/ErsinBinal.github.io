// Bekleyen Supabase migration'larini TEK bir dosyada, DOGRU SIRADA birlestirir.
//
// Neden gerekli: migration'lar aylardir bekliyor ve aralarinda sessiz bir
// bagimlilik tuzagi var — kolektif-rituel `site_events` tablosunu ALTER
// ediyor, o tablo ise ayri ve "opsiyonel" bir migration'da yaratiliyor.
// Yanlis sirada calistirilirsa hata verir ve yarim uygulanmis sema birakir.
//
// Cikti idempotenttir: hepsi `if not exists` / `drop ... if exists` deseni
// kullanir, yeniden calistirmak guvenlidir.
//
// Kullanim:
//   npm run build:migration            # docs/database/PENDING.sql uret
//   npm run build:migration -- --check # sira ve idempotentligi dogrula

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const DB = path.join(root, 'docs', 'database');
const OUT = path.join(DB, 'PENDING.sql');

// SIRA ONEMLI. Her satir: [dosya, neden bu sirada].
// 2026-12-20: Asagidaki dokuz migration canlida UYGULANMIS (salt-okunur
// pg_catalog kontrolu): site-events, shards, ruya-gunlugu, kolektif-rituel,
// bottles, finger-hediye, icerik-kind, icerik-turleri-ve-yorumlar, social-chat.
// Kaynak dosyalari docs/database/ altinda duruyor; pakete yalniz bekleyenler girer.
const ORDER = [
  ['2026-12-20-yorum-takma-ad-ve-skor-kapisi.sql',
    'Yorumda takma ad + skor kapisi. article_comments (icerik-turleri) ve game_scores tablolarina dayanir.']
];

const files = ORDER.map(([name, why]) => {
  const full = path.join(DB, name);
  if (!fs.existsSync(full)) {
    console.error(`build-migration-bundle: dosya yok: ${name}`);
    process.exit(1);
  }
  return { name, why, sql: fs.readFileSync(full, 'utf8').trim() };
});

// --- Idempotentlik denetimi ---------------------------------------------
// Korumasiz bir CREATE, ikinci calistirmada patlar ve yarim sema birakir.
const problems = [];
for (const file of files) {
  const lines = file.sql.split('\n');
  lines.forEach((line, index) => {
    const create = line.match(/^\s*create\s+(table|index|type|policy|trigger)\s+/i);
    if (!create) return;
    if (/if not exists/i.test(line)) return;
    // policy/trigger icin drop-before-create deseni kabul edilir.
    const previous = lines.slice(Math.max(0, index - 3), index).join('\n');
    if (/drop\s+(policy|trigger)\s+if\s+exists/i.test(previous)) return;
    problems.push(`${file.name}:${index + 1}  korumasiz create ${create[1]}`);
  });
}

if (process.argv.includes('--check')) {
  console.log(`sira: ${files.length} migration`);
  files.forEach((file, i) => console.log(`  ${i + 1}. ${file.name}`));
  if (problems.length) {
    console.error('\nIDEMPOTENT DEGIL:');
    problems.forEach((problem) => console.error(`  - ${problem}`));
    process.exit(1);
  }
  console.log('\nHepsi idempotent: yeniden calistirmak guvenli.');
  process.exit(0);
}

if (problems.length) {
  console.error('build-migration-bundle: idempotent olmayan ifade var, paket uretilmedi:');
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

const header = `-- Convivium — BEKLEYEN SUPABASE MIGRATION'LARI (tek paket)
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

`;

const body = files.map((file, index) => [
  '',
  '-- ============================================================',
  `-- ${index + 1}/${files.length}  ${file.name}`,
  `-- ${file.why}`,
  '-- ============================================================',
  '',
  file.sql,
  ''
].join('\n')).join('\n');

const verify = `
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
`;

fs.writeFileSync(OUT, header + body + verify);
console.log(`docs/database/PENDING.sql yazildi: ${files.length} migration, ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
files.forEach((file, i) => console.log(`  ${i + 1}. ${file.name}`));
console.log('\nSupabase panelinde SQL Editor > New query > yapistir > Run.');
