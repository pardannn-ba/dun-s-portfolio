-- Portfolio CMS schema for Supabase
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- It creates the projects table, storage bucket, RLS policies, and seeds the 6 existing projects.

-- 1) Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  kind text not null default 'web' check (kind in ('web', 'creative', 'tool')),
  year text not null default '',
  accent text not null default 'peach',
  art text not null default 'keys',
  stack text[] not null default '{}',
  repo_url text not null default '',
  live_url text,
  demo text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  thumbnail_url text,

  -- Bilingual content (EN/ID)
  tagline_en text not null default '',
  tagline_id text not null default '',
  summary_en text not null default '',
  summary_id text not null default '',
  status_label_en text not null default 'Draft',
  status_label_id text not null default 'Draf',
  live_label_en text not null default 'Open live project',
  live_label_id text not null default 'Buka proyek live',
  sections_en jsonb not null default '[]'::jsonb,
  sections_id jsonb not null default '[]'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

-- 2) Row Level Security
alter table public.projects enable row level security;

-- IMPORTANT: Replace ALL occurrences of REPLACE_WITH_ADMIN_UID in this file with your real admin UID.
-- How to get it: Supabase Dashboard -> Authentication -> Users -> click your admin user -> copy "User UID".
-- Example UID format: 12345678-1234-1234-1234-123456789abc
-- The placeholder intentionally matches no one, so admin write/read-draft access is denied until you replace it.
--
-- Safe replace method (SQL Editor): use your editor's find/replace, or replace the expression:
--   auth.uid()::text = 'REPLACE_WITH_ADMIN_UID'
-- with:
--   auth.uid() = 'YOUR_REAL_ADMIN_UID'::uuid

-- Public can read ONLY published projects
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
on public.projects
for select
to anon, authenticated
using (status = 'published');

-- Admin can read all projects (including drafts)
drop policy if exists "Authenticated can read all projects" on public.projects;
drop policy if exists "Admin can read all projects" on public.projects;
create policy "Admin can read all projects"
on public.projects
for select
to authenticated
using (auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40');

-- Admin can insert/update/delete projects
drop policy if exists "Authenticated can insert projects" on public.projects;
drop policy if exists "Admin can insert projects" on public.projects;
create policy "Admin can insert projects"
on public.projects
for insert
to authenticated
with check (auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40');

drop policy if exists "Authenticated can update projects" on public.projects;
drop policy if exists "Admin can update projects" on public.projects;
create policy "Admin can update projects"
on public.projects
for update
to authenticated
using (auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40')
with check (auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40');

drop policy if exists "Authenticated can delete projects" on public.projects;
drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
on public.projects
for delete
to authenticated
using (auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40');

-- 3) Storage bucket for thumbnails
insert into storage.buckets (id, name, public)
values ('project-thumbnails', 'project-thumbnails', true)
on conflict (id) do nothing;

-- Public can read thumbnails (portfolio images are public assets)
drop policy if exists "Public can read project thumbnails" on storage.objects;
create policy "Public can read project thumbnails"
on storage.objects
for select
to public
using (bucket_id = 'project-thumbnails');

-- Admin can upload/update/delete thumbnails (same UID placeholder as above)
drop policy if exists "Authenticated can upload project thumbnails" on storage.objects;
drop policy if exists "Admin can upload project thumbnails" on storage.objects;
create policy "Admin can upload project thumbnails"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'project-thumbnails'
  and auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40'
);

drop policy if exists "Authenticated can update project thumbnails" on storage.objects;
drop policy if exists "Admin can update project thumbnails" on storage.objects;
create policy "Admin can update project thumbnails"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'project-thumbnails'
  and auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40'
)
with check (
  bucket_id = 'project-thumbnails'
  and auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40'
);

drop policy if exists "Authenticated can delete project thumbnails" on storage.objects;
drop policy if exists "Admin can delete project thumbnails" on storage.objects;
create policy "Admin can delete project thumbnails"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'project-thumbnails'
  and auth.uid()::text = 'f6e230de-a7c1-4d39-94ad-ddfb13d55c40'
);

-- 4) Seed: migrate the 6 existing projects
-- Safe to run once. Uses ON CONFLICT on slug to avoid duplicates.
insert into public.projects (
  slug, title, kind, year, accent, art, stack, repo_url, live_url, demo, featured, status, sort_order,
  tagline_en, tagline_id, summary_en, summary_id,
  status_label_en, status_label_id, live_label_en, live_label_id, sections_en, sections_id
) values
(
  'soft-keys',
  'Soft Keys',
  'creative',
  '2025',
  'peach',
  'keys',
  array['Three.js','TypeScript','Canvas textures','Raycasting'],
  'https://github.com/pardannn-ba/soft-keys',
  '/',
  null,
  true,
  'published',
  1,
  'A playful 3D macro pad you can actually click, right on the page.',
  'Macro pad 3D playful yang bisa benar-benar diklik, langsung di halaman.',
  'A small interactive pad built to learn Three.js. Every keycap is modelled, textured with its own label, and wired up so a click or a keystroke plays a note you can hear and feel.',
  'Pad interaktif kecil yang dibuat untuk belajar Three.js. Setiap keycap dimodelkan, diberi tekstur label sendiri, dan dihubungkan sehingga klik atau ketukan tombol memainkan nada yang bisa didengar dan dirasakan.',
  'Live, on this site',
  'Live, di situs ini',
  'Try it',
  'Coba',
  '[{"heading":"What it is","body":"The little macro pad on the home page started as a question: can a portfolio feel like something you can touch? I wanted one small thing that was mine from the pixels to the sound."},{"heading":"How it''s built","body":"It''s a tiny Three.js scene. Each key is a rounded box with a canvas-drawn label texture, a simple physical press animation, and a bit of Web Audio to give the click a tone. Raycasting maps your pointer to the right key."},{"heading":"What I learned","body":"A lot about light, texture and restraint. The first version had bloom, particles and a rotating camera. The version that stayed is the quiet one — the one that feels like a desk object, not a demo."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Macro pad kecil di halaman utama berawal dari satu pertanyaan: bisakah portfolio terasa seperti sesuatu yang bisa disentuh? Saya ingin satu hal kecil yang benar-benar milik saya, dari piksel sampai suaranya."},{"heading":"Cara dibuat","body":"Ini adalah scene Three.js kecil. Setiap tombol adalah kotak membulat dengan tekstur label yang digambar di canvas, animasi tekan fisik sederhana, dan sedikit Web Audio agar kliknya punya nada. Raycasting memetakan pointer ke tombol yang tepat."},{"heading":"Yang saya pelajari","body":"Banyak hal tentang cahaya, tekstur, dan menahan diri. Versi pertama punya bloom, partikel, dan kamera berputar. Versi yang bertahan justru yang tenang — yang terasa seperti benda di meja, bukan demo."}]'::jsonb
),
(
  'hue-shuffle',
  'Hue Shuffle',
  'tool',
  '2025',
  'lilac',
  'swatches',
  array['TypeScript','HSL colour maths','Clipboard API','React'],
  'https://github.com/pardannn-ba/hue-shuffle',
  '/portfolio/hue-shuffle/demo',
  'hue-shuffle',
  true,
  'published',
  2,
  'A colour-palette maker that locks the colours you like and shuffles the rest.',
  'Pembuat palet warna yang mengunci warna yang kamu suka dan mengacak sisanya.',
  'I kept rebuilding palettes from scratch every time I started something. Hue Shuffle keeps the swatches you love, rerolls the rest, and lets you copy a colour the moment it feels right.',
  'Saya terus membuat palet dari nol setiap kali memulai sesuatu. Hue Shuffle menyimpan swatch yang kamu suka, mengacak sisanya, dan membiarkanmu menyalin warna begitu terasa pas.',
  'Live, on this site',
  'Live, di situs ini',
  'Try it',
  'Coba',
  '[{"heading":"What it is","body":"A tiny palette tool built around one gesture: lock, shuffle, repeat. It''s opinionated on purpose — five colours, no sliders, no accounts, just a quick way to land on a combination that feels good."},{"heading":"How it''s built","body":"Colours are generated in HSL so the shuffle can keep things harmonious while still surprising. Each swatch is just data: a hue, a lock, a copy button. The whole thing fits in a small component."},{"heading":"What I learned","body":"Colour is mostly about relationships, not individual values. Building the generator taught me more about contrast and harmony than any picker ever did — and that a good tool can be almost stubbornly small."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Alat palet kecil yang dibangun di sekitar satu gestur: kunci, acak, ulangi. Sengaja dibuat opinionated — lima warna, tanpa slider, tanpa akun, hanya cara cepat menemukan kombinasi yang terasa pas."},{"heading":"Cara dibuat","body":"Warna dihasilkan dalam HSL agar pengacakan tetap harmonis tapi tetap mengejutkan. Setiap swatch hanyalah data: hue, kunci, tombol salin. Semuanya muat dalam satu komponen kecil."},{"heading":"Yang saya pelajari","body":"Warna lebih soal hubungan antarwarna, bukan nilai satu per satu. Membuat generator ini mengajarkan saya lebih banyak tentang kontras dan harmoni daripada picker mana pun — dan bahwa alat yang baik bisa tetap kecil."}]'::jsonb
),
(
  'drift',
  'Drift',
  'creative',
  '2024',
  'sky',
  'flow',
  array['Canvas 2D','Trigonometry','requestAnimationFrame','TypeScript'],
  'https://github.com/pardannn-ba/drift',
  '/portfolio/drift/demo',
  'drift',
  true,
  'published',
  3,
  'A calm generative sketch that never draws the same picture twice.',
  'Sketsa generatif yang tenang dan tidak pernah menggambar hal yang sama dua kali.',
  'My first creative-coding sketch that I kept coming back to. A handful of points wander around a canvas, leaving soft ribbons behind them — no goal, just something quiet to watch.',
  'Sketsa creative-coding pertama yang terus saya buka lagi. Beberapa titik mengembara di kanvas, meninggalkan pita lembut di belakangnya — tanpa tujuan, hanya sesuatu yang tenang untuk ditonton.',
  'Live, on this site',
  'Live, di situs ini',
  'Try it',
  'Coba',
  '[{"heading":"What it is","body":"Drift is a small canvas sketch with no score and no end state. I open it when I need to remember that code can be useless in the best possible way."},{"heading":"How it''s built","body":"It moves a few points with simple trigonometry, draws lines between near neighbours, and fades the frame a tiny bit each tick. Most of the \"look\" is just layering transparent strokes."},{"heading":"What I learned","body":"That creative coding is a great way to learn the boring stuff. I got comfortable with the canvas API, animation loops and performance by trying to make something pretty instead of following a tutorial."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Drift adalah sketsa kanvas kecil tanpa skor dan tanpa akhir. Saya membukanya saat perlu mengingat bahwa kode bisa tidak berguna dengan cara yang paling menyenangkan."},{"heading":"Cara dibuat","body":"Sketsa ini menggerakkan beberapa titik dengan trigonometri sederhana, menggambar garis antar titik terdekat, dan memudarkan frame sedikit demi sedikit setiap tick. Sebagian besar tampilannya hanyalah lapisan stroke transparan."},{"heading":"Yang saya pelajari","body":"Creative coding adalah cara yang bagus untuk mempelajari hal-hal membosankan. Saya jadi nyaman dengan canvas API, animation loop, dan performa dengan mencoba membuat sesuatu yang indah alih-alih mengikuti tutorial."}]'::jsonb
),
(
  'commit-garden',
  'Commit Garden',
  'web',
  '2025',
  'mint',
  'garden',
  array['React','TypeScript','SVG','GitHub REST API'],
  'https://github.com/pardannn-ba/commit-garden',
  null,
  null,
  false,
  'published',
  4,
  'Turns a year of commits into a small garden — one plant for every busy week.',
  'Mengubah satu tahun commit menjadi taman kecil — satu tanaman untuk setiap minggu yang sibuk.',
  'A different way to look at a contribution graph. Instead of green squares, each week grows a plant whose height and bloom depend on how much you shipped.',
  'Cara lain melihat grafik kontribusi. Alih-alih kotak hijau, setiap minggu menumbuhkan tanaman yang tinggi dan mekarnya bergantung pada seberapa banyak yang kamu kerjakan.',
  'Work in progress',
  'Sedang dikerjakan',
  'See it on GitHub',
  'Lihat di GitHub',
  '[{"heading":"What it is","body":"Contribution graphs made me feel guilty about quiet weeks. I wanted a view where a slow month still looked like something alive, just smaller."},{"heading":"How it''s built","body":"It fetches public contribution data, groups it by week and maps each week to a handful of plant parameters: stem height, number of leaves, whether it flowers. Everything is drawn as SVG so the garden stays sharp at any size and can be exported."},{"heading":"Where it''s at","body":"The data and the drawing both work. What''s left is rate-limit handling and a nicer empty state for new accounts. It''s the project teaching me most about working with someone else''s API."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Grafik kontribusi sering membuat saya merasa bersalah soal minggu-minggu yang sepi. Saya ingin tampilan di mana bulan yang lambat tetap terlihat hidup, hanya lebih kecil."},{"heading":"Cara dibuat","body":"Aplikasi ini mengambil data kontribusi publik, mengelompokkannya per minggu, lalu memetakannya ke beberapa parameter tanaman: tinggi batang, jumlah daun, dan apakah ia berbunga. Semuanya digambar sebagai SVG agar tetap tajam di ukuran apa pun dan bisa diekspor."},{"heading":"Statusnya sekarang","body":"Data dan gambarnya sudah bekerja. Yang tersisa adalah penanganan rate limit dan empty state yang lebih baik untuk akun baru. Ini proyek yang paling banyak mengajari saya soal bekerja dengan API orang lain."}]'::jsonb
),
(
  'pocket-forecast',
  'Pocket Forecast',
  'web',
  '2024',
  'butter',
  'weather',
  array['TypeScript','Open-Meteo API','Service worker','CSS'],
  'https://github.com/pardannn-ba/pocket-forecast',
  null,
  null,
  false,
  'published',
  5,
  'A weather page that answers one question: do I need a jacket?',
  'Halaman cuaca yang menjawab satu pertanyaan: apakah saya perlu jaket?',
  'Most weather apps give me twelve numbers when I want a yes or a no. This one gives a sentence first and the numbers only if you ask.',
  'Sebagian besar aplikasi cuaca memberi saya dua belas angka padahal saya cuma butuh ya atau tidak. Yang ini memberi kalimat dulu, angka hanya kalau diminta.',
  'Personal tool',
  'Alat pribadi',
  'See it on GitHub',
  'Lihat di GitHub',
  '[{"heading":"What it is","body":"A single-screen weather view I actually use. It tells me the condition in plain language, shows the next few hours as a simple row, and gets out of the way."},{"heading":"How it''s built","body":"It pulls forecast data from Open-Meteo (no key, which I appreciate) and caches the last result with a service worker so it still opens on the train. The UI is just HTML and CSS with a tiny bit of TypeScript."},{"heading":"What I learned","body":"Working with time is a trap. Time zones, \"feels like\" values and hourly buckets taught me to read an API contract carefully — and to show fewer numbers, more clearly."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Tampilan cuaca satu layar yang benar-benar saya pakai. Ia memberi tahu kondisi dengan bahasa sederhana, menampilkan beberapa jam ke depan dalam satu baris, lalu tidak mengganggu."},{"heading":"Cara dibuat","body":"Aplikasi ini mengambil data prakiraan dari Open-Meteo (tanpa key, saya suka itu) dan menyimpan hasil terakhir dengan service worker agar tetap bisa dibuka di kereta. UI-nya hanya HTML dan CSS dengan sedikit TypeScript."},{"heading":"Yang saya pelajari","body":"Bekerja dengan waktu itu penuh jebakan. Zona waktu, nilai \"terasa seperti\", dan bucket per jam mengajari saya membaca kontrak API dengan hati-hati — dan menampilkan lebih sedikit angka, tapi lebih jelas."}]'::jsonb
),
(
  'tab-tidy',
  'Tab Tidy',
  'tool',
  '2024',
  'rose',
  'tabs',
  array['WebExtensions API','TypeScript','Vite'],
  'https://github.com/pardannn-ba/tab-tidy',
  null,
  null,
  false,
  'published',
  6,
  'A tiny browser extension that groups my chaos of tabs into something findable.',
  'Ekstensi browser kecil yang mengelompokkan kekacauan tab saya menjadi sesuatu yang bisa ditemukan.',
  'I am a \"forty tabs open\" person. Tab Tidy is a small extension that sorts tabs by site and lets me close the duplicates in one click — built because I needed it.',
  'Saya tipe orang yang membuka empat puluh tab. Tab Tidy adalah ekstensi kecil yang mengurutkan tab berdasarkan situs dan menutup duplikat dalam satu klik — dibuat karena saya membutuhkannya.',
  'Personal tool',
  'Alat pribadi',
  'See it on GitHub',
  'Lihat di GitHub',
  '[{"heading":"What it is","body":"A one-click \"tidy up\" button for the browser. It groups tabs by domain, surfaces duplicates and lets you close the ones you forgot about. Nothing leaves your machine."},{"heading":"How it''s built","body":"A small WebExtensions popup written in TypeScript and bundled with Vite. The interesting part wasn''t the UI — it was learning the permissions model and how to do as little as possible with them."},{"heading":"What I learned","body":"Browser extensions are a nice constraint: tiny surface, real users (me), immediate feedback. It also made me care about asking for only the permissions a feature actually needs."}]'::jsonb,
  '[{"heading":"Apa ini","body":"Tombol \"rapikan\" satu klik untuk browser. Ia mengelompokkan tab berdasarkan domain, menampilkan duplikat, dan membiarkan kamu menutup tab yang sudah terlupakan. Tidak ada data yang keluar dari perangkatmu."},{"heading":"Cara dibuat","body":"Popup WebExtensions kecil yang ditulis dengan TypeScript dan dibundel dengan Vite. Bagian menariknya bukan UI-nya — melainkan mempelajari model permission dan cara meminta sesedikit mungkin."},{"heading":"Yang saya pelajari","body":"Ekstensi browser punya batasan yang enak: permukaan kecil, pengguna nyata (saya sendiri), umpan balik langsung. Ini juga membuat saya lebih peduli untuk hanya meminta permission yang benar-benar dibutuhkan fitur."}]'::jsonb
)
on conflict (slug) do nothing;
