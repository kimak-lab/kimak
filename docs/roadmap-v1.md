# Kimak V1 — Daftar Komponen

Dokumen ini menetapkan cakupan komponen untuk rilis **V1**. Sumber referensi katalog:

- **S** — [shadcn/ui](https://ui.shadcn.com/docs/components) (Radix / Base UI, Tailwind)
- **A** — [Appica UI](https://appica.dev/ui/docs/react/installation) (Base UI primitives, Tailwind v4)

Kimak bukan salinan katalog di atas. Keduanya dipakai untuk menentukan _komponen apa yang wajib ada_ agar Kimak layak dipakai membangun aplikasi nyata. Semua aturan di [`AGENTS.md`](../AGENTS.md) tetap berlaku: headless, behavior di `@kimak/core`, look hanya di `@kimak/tailwind`.

**V1 wajib paritas tiga framework.** Setiap komponen V1 dirilis untuk React, Vue, dan Svelte sekaligus. React tetap dikerjakan pertama di dalam satu komponen (API-nya jadi acuan), tapi komponen belum dianggap selesai sebelum Vue dan Svelte menyusul.

## Posisi terakhir pekerjaan

_Diperbarui 2026-12-20. Bagian ini mencatat sampai mana pengerjaan V1 dan apa langkah berikutnya. Perbarui setiap akhir sesi._

**Ringkasan:** seluruh 39 komponen V1 selesai: ada di React, Vue, dan Svelte, lolos test, punya recipe dan halaman docs. Semua perubahan masih di working tree `main` dan **belum di-commit** (changeset ditulis sebagai file di `.changeset/`).

### Verifikasi terakhir (2026-12-20, semuanya lolos)

- `pnpm sync --check`, `pnpm lint`, `pnpm format:check`: bersih.
- `pnpm typecheck`: 11 dari 11 task.
- `pnpm test` (`--concurrency=2`): 9 dari 9 paket, 9.408 test lolos dan 1 `todo` (spec 412, core 2.125, tailwind 571, headless React 1.512 / Vue 1.722 / Svelte 1.715, ui React 420 / Vue 481 / Svelte 450).
- `pnpm check:docs-svelte`, `pnpm check:docs-vue`: 0 error.
- `pnpm build`: 10 dari 10 task; docs 46 halaman.
- `pnpm smoke`: 9 paket di-pack dan di-install sebagai konsumen, 192 entry point terimpor, semua target `exports` ada.
- Dicek di Chrome sungguhan pada situs docs hasil build, di tiga framework: Select panjang menggulir ke opsi terpilih pada pembukaan pertama; pintasan F8 pada Toast (masuk region, Tab, kembali ke asal; Escape pada tombol tutup mengembalikan fokus ke asal).

### Yang belum dilakukan

- **Commit, branch, push, publish:** tidak dilakukan, sesuai kesepakatan. Changeset per komponen sudah ada.
- **Uji dengan screen reader sungguhan** belum dilakukan untuk komponen mana pun. Paling berisiko: pengumuman Toast (tiap toast adalah `role="status"` / `role="alert"` yang disisipkan sudah berisi teks; sebagian kombinasi AT + browser tidak mengumumkannya).
- **Browser selain Chrome** belum dicek. Yang perlu dilihat di Firefox dan Safari: animasi tinggi Toast dan Collapsible (`interpolate-size`), `grid-column: calc(var(--…))` pada Toast, `:dir()` pada chevron submenu.
- **Server dev docs pengguna (port 5176)** perlu dijalankan ulang sekali: cache `apps/docs/node_modules/.vite` sempat tertimpa server dev sebuah agent pada 2026-12-19.

### Keputusan terbuka untuk pemilik proyek

- **Handler konsumen vs handler Kimak.** Saat ini `mergeProps` menjalankan handler mesin lalu handler konsumen, dan konsumen tidak bisa membatalkan perilaku Kimak (misalnya `preventDefault()` pada `AlertDialogAction` agar dialog tetap terbuka selama request). Docs menyarankan `Button` biasa dengan `open` terkontrol. Mengubahnya (gaya Radix: konsumen dulu, lalu mesin kecuali `defaultPrevented`) adalah keputusan API lintas komponen.
- **Konten kaya pada Toast.** `title` dan `description` hanya string; konten lain lewat `meta` + renderer kustom. Menerima node framework berarti `createToaster` generik.

### Batasan yang diketahui

- Region Toast tidak bisa dicapai dengan Tab selagi dialog modal menjebak fokus (pakai F8). Perlu opsi pada `platform/focus.ts` (`trackFocusScope` menerima kontainer tambahan). Tercatat sebagai `it.todo` di `packages/core/src/toast/toast.effects.test.ts`.
- Submenu Dropdown Menu yang `forceMount` atau terbuka sejak render pertama bisa ikut `inert` di bawah menu modal (Svelte memakai workaround lokal). Perbaikan di sumber: pengecualian pada `markOthersInert`.
- `Portal` Svelte menambah elemen pembungkus yang ikut `inert` di bawah dialog modal; Toast Svelte memindahkan viewport-nya sendiri.
- `useSelector` / `tracked` di Vue dan Svelte hanya mengikuti service buatan `useMachine`; Toast memakai helper snapshot lokal untuk store di luar komponen.
- Item dengan `value=""`: Select melempar error; Combobox, Radio Group, dan Tabs hanya mendokumentasikannya ("tidak boleh kosong").
- Combobox: tidak ada chip di dalam input (pasca-V1) dan teks bebas bukan nilai. Context Menu modal: klik kanan pada area saat menu terbuka menutup lalu membuka lagi (`onOpenChange` `false` lalu `true`).
- Halaman docs Toast menulis tabel API dengan tangan (komponen `SpecApi` tidak bisa menampilkan dua kelompok props dan API fungsi), jadi tabel itu harus dijaga sinkron dengan spec.

### Cara kerja yang disepakati

- Sub-agent memakai **Sonnet 5.5, effort high**, dan **maksimal 2 agent berjalan bersamaan**.
- Pola per komponen: _lead_ (spec + core, lalu React + recipe + sugar, dengan desain API yang ditetapkan di brief) → port Vue → port Svelte → halaman docs yang sekaligus menguji komponen di browser. Lead me-review tiap laporan, menjalankan gerbang, dan memperbaiki file bersama.
- Tidak ada commit, branch, atau push. Changeset ditulis sebagai file di `.changeset/`.
- Gerbang: `pnpm sync --check`, `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm check:docs-svelte`, `pnpm check:docs-vue`, `pnpm build`, `pnpm smoke`.
- Untuk melihat docs di browser tanpa mengganggu server dev yang sedang berjalan: `pnpm --filter @kimak/docs build` lalu `astro preview --port <lain>`. Jangan menjalankan `astro dev` kedua di checkout yang sama.
- Konvensi lengkap ada di [`docs/component-authoring.md`](component-authoring.md); ringkasan aturan di [`AGENTS.md`](../AGENTS.md).

### Keputusan teknis utama

- **`id`:** `id` komponen adalah id elemen yang diberi label (root; trigger pada Select; input pada Combobox). Part lain `<id>:<part>`, item `createItemId(id, part, value)`.
- **Nilai seleksi:** komponen satu nilai (Radio Group, Tabs, Select) memakai `value: string` (`""` = tidak ada). Komponen multi-nilai (Toggle Group, Accordion, Combobox) memakai flag `multiple` dan `value: string[]`.
- **Kontrol form:** hidden input native di samping kontrol; ikut submit, reset, dan validasi `required`; bergabung dengan `Field` lewat `bindFieldControl` (atau varian lokalnya untuk Select dan Combobox).
- **Satu mesin, beberapa komponen:** Alert Dialog dan Sheet memakai mesin Dialog lewat `DialogVariant`; Context Menu memakai mesin Dropdown Menu lewat `DropdownMenuVariant` (anatomy, default, anchor titik). Tooltip dan Hover Card berbagi `packages/core/src/hover/`.
- **Popup berisi item:** Dropdown Menu dan Select memakai fokus DOM nyata pada item; Combobox memakai `aria-activedescendant`. Handler pointer dan fokus tidak berbuat apa pun selagi popup menutup. Item masuk gulir setelah popup terukur (`packages/core/src/entry-scroll.ts`).
- **Reaktivitas adapter:** di Vue dan Svelte `useMachine` mengembalikan satu service polos; yang perlu mengikuti perubahan memakai `tracked(service)` atau `useSelector`. Part struktural popup memakai selector tanpa highlight, item memakai slice-nya sendiri; semuanya dibuktikan dengan test jumlah render.
- **Filter Combobox di luar mesin:** `createComboboxFilter`, `filterComboboxItems`, renderer item pada `ComboboxList`, `useComboboxItems`.
- **Toast:** store `createToaster()` di luar komponen, `createToastFunction` untuk gaya `toast.success(…)`, satu `<Toaster />`; tanpa swipe.
- **Look:** token `--control-border`, `--success`, `--warning`, `--info`; glyph CSS bersama di `packages/tailwind/src/glyphs.ts` sehingga sugar tidak bergantung pada pustaka ikon.
- **Svelte:** callback perubahan selalu menulis balik nilai `$bindable` (dideklarasikan tanpa fallback); tipe props part bersama (`ButtonPartProps`, `LinkAttributes`, …) diekspor dari entry utama `@kimak/headless-svelte`, karena tanpa itu deklarasi tipe paket sugar tidak ter-generate (tertangkap oleh `pnpm smoke`).

### Langkah berikutnya yang disarankan

1. Pemilik proyek me-review dan meng-commit (atau memecah menjadi beberapa commit per keluarga komponen).
2. Uji manual dengan screen reader (NVDA + Firefox, VoiceOver + Safari) pada Toast, Combobox, Select, dan Dropdown Menu.
3. Putuskan dua keputusan terbuka di atas sebelum rilis pertama, karena keduanya menyentuh API publik.
4. Komponen pasca-V1 (Command, Calendar, Date Picker, Chip, …) tetap di daftar di bawah.

## Legenda

| Kolom      | Arti                                                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Jenis**  | `machine` = state machine + `connect()` di core. `look` = anatomy + recipe Tailwind saja, tanpa machine (seperti Spinner / Button Group). |
| **Family** | Kelompok dependensi dari `AGENTS.md`: form, disclosure, overlay, menu, selection. Family menentukan urutan pengerjaan.                    |
| **Src**    | Ada di katalog mana: S, A, atau S+A.                                                                                                      |
| **Status** | ✅ selesai di React, Vue, dan Svelte · 🟡 sebagian (misalnya baru React) · ⬜ belum                                                       |

## Definition of Done per komponen

Satu komponen dianggap selesai untuk V1 jika semua poin ini terpenuhi:

1. Spec + anatomy di `@kimak/spec` (`*.spec.ts`, `*.anatomy.ts`, `*.parts.ts`, `*.a11y.ts`).
2. Machine + `connect()` di `@kimak/core` dengan exhaustive event switch (`never` default). Komponen `look` melewati langkah ini.
3. Compound parts di `@kimak/headless-react`, `@kimak/headless-vue`, dan `@kimak/headless-svelte`. React memakai `render` + `mergeProps`; Vue/Svelte memakai `as`.
4. Test keyboard / ARIA / `data-state` dari spec di **ketiga** adapter. Tidak ada pixel snapshot.
5. Recipe di `@kimak/tailwind` yang hanya menarget `data-scope` / `data-slot` / `data-state`.
6. Product sugar di `@kimak/ui-react`, `@kimak/ui-vue`, dan `@kimak/ui-svelte` (satu folder per komponen, barrel `index.ts`).
7. Halaman docs di `apps/docs` dengan contoh dan snippet untuk ketiga framework, plus tabel API yang diturunkan dari spec.

---

## 0. Sudah ada (baseline v0.x)

| Komponen                             | Jenis   | Family  | Src             | React | Vue | Svelte |
| ------------------------------------ | ------- | ------- | --------------- | :---: | :-: | :----: |
| Button                               | machine | —       | S+A             |  ✅   | ✅  |   ✅   |
| Button Group (root, separator, text) | look    | —       | S+A             |  ✅   | ✅  |   ✅   |
| Spinner                              | look    | —       | S+A (A: Loader) |  ✅   | ✅  |   ✅   |
| Popover                              | machine | overlay | S+A             |  ✅   | ✅  |   ✅   |

Platform di core (`packages/core/src/platform/`): `collection`, `controllable`, `direction`, `dismiss`, `dom`, `focus`, `form`, `hidden`, `hover-intent`, `ids`, `inert`, `list-navigation`, `live-region`, `numeric`, `pointer-drag`, `position` (flip + shift + arrow + anchor virtual), `presence`, `scroll-lock`, `timer`, `typeahead`.

---

## 1. Fondasi core (prasyarat, bukan komponen publik)

Utility ini harus ada di `@kimak/core/platform` sebelum family terkait dimulai.

| Utility                                                         | Dipakai oleh                                                 | Status                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------- |
| Controllable state (`value` / `defaultValue` / `onValueChange`) | semua form + selection                                       | ✅ `controllable.ts`                    |
| Form hidden input, reset form, event sintetis                   | Checkbox, Radio, Switch, Slider, Select, Combobox            | ✅ `hidden.ts`, `form.ts`               |
| Focus scope: trap + return focus + stack                        | Dialog, Alert Dialog, Sheet, semua overlay                   | ✅ `focus.ts`                           |
| Scroll lock + `inert` untuk luar modal                          | Dialog, Alert Dialog, Sheet                                  | ✅ `scroll-lock.ts`, `inert.ts`         |
| Navigasi list + typeahead                                       | Tabs, Radio, Toggle Group, Accordion, Menu, Select, Combobox | ✅ `list-navigation.ts`, `typeahead.ts` |
| Hover intent / delay group / safe polygon                       | Tooltip, Hover Card, submenu                                 | ✅ `hover-intent.ts`                    |
| Pointer drag (posisi → nilai) + util numerik                    | Slider, Progress                                             | ✅ `pointer-drag.ts`, `numeric.ts`      |
| Timer pausable                                                  | Toast                                                        | ✅ `timer.ts`                           |
| Dismissable layer bersarang (Escape, klik / fokus di luar)      | semua overlay + menu                                         | ✅ `dismiss.ts`                         |
| Positioning: flip, shift, arrow, anchor virtual                 | semua overlay, Context Menu                                  | ✅ `position.ts`                        |
| Presence beranimasi (tunggu animasi keluar)                     | semua overlay, Collapsible, Accordion                        | ✅ `presence.ts`                        |

---

## 2. Look-only (tanpa machine)

Komponen murah: anatomy + recipe Tailwind + sugar. Bisa dikerjakan paralel dengan family mana pun.

| Komponen      | Src | Catatan                                                             | Status |
| ------------- | --- | ------------------------------------------------------------------- | ------ |
| Badge         | S+A | `data-variant` seperti Button                                       | ✅     |
| Card          | S+A | Parts: header, title, description, content, footer, action          | ✅     |
| Kbd           | S+A | Elemen `<kbd>` + group                                              | ✅     |
| Separator     | S+A | `role="separator"` + `aria-orientation`; tanpa state                | ✅     |
| Skeleton      | S+A | Animasi pulse via keyframes Tailwind                                | ✅     |
| Alert         | S+A | `role="alert"` opsional; parts: icon, title, description            | ✅     |
| Label         | S   | Standalone; versi terikat ada di Field                              | ✅     |
| Input         | S+A | Native `<input>`, terhubung ke Field                                | ✅     |
| Textarea      | S+A | Native `<textarea>`, terhubung ke Field                             | ✅     |
| Native Select | S   | Native `<select>` + chevron                                         | ✅     |
| Table         | S+A | Elemen tabel native; tanpa sorting (sorting = Data Table, pasca V1) | ✅     |
| Breadcrumb    | S+A | `<nav aria-label>`, `aria-current="page"`, separator                | ✅     |
| Pagination    | S+A | Link + `aria-current`; logika halaman di sugar, bukan machine       | ✅     |

---

## 3. Form family

| Komponen     | Jenis   | Src            | Catatan                                                                                                                                           | Status |
| ------------ | ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Field        | machine | S+A            | Hubungkan label / description / error lewat id + `aria-describedby`, `aria-invalid`, `data-invalid`, `data-disabled`. Fondasi semua kontrol form. | ✅     |
| Checkbox     | machine | S+A            | `checked` / `indeterminate`, hidden input                                                                                                         | ✅     |
| Radio Group  | machine | S+A (A: Radio) | Roving focus, panah, hidden input                                                                                                                 | ✅     |
| Switch       | machine | S+A            | `role="switch"`, hidden input                                                                                                                     | ✅     |
| Toggle       | machine | S+A            | `aria-pressed`                                                                                                                                    | ✅     |
| Toggle Group | machine | S+A            | Single / multiple, roving focus                                                                                                                   | ✅     |
| Slider       | machine | S+A            | Satu atau range thumb, pointer drag, keyboard (panah, PageUp/Down, Home/End)                                                                      | ✅     |

---

## 4. Disclosure family

| Komponen    | Jenis   | Src | Catatan                                                                       | Status |
| ----------- | ------- | --- | ----------------------------------------------------------------------------- | ------ |
| Collapsible | machine | S+A | `aria-expanded`, `aria-controls`, presence untuk animasi tinggi via CSS var   | ✅     |
| Accordion   | machine | S+A | Dibangun di atas Collapsible; single / multiple, navigasi panah antar trigger | ✅     |
| Tabs        | machine | S+A | Roving focus, aktivasi otomatis / manual, orientasi                           | ✅     |

---

## 5. Overlay family

Popover sudah ada. Semua overlay memakai `trackPopover()`-style effect dari core.

| Komponen     | Jenis   | Src                 | Catatan                                                                                              | Status |
| ------------ | ------- | ------------------- | ---------------------------------------------------------------------------------------------------- | ------ |
| Popover      | machine | S+A                 | Baseline. Infrastruktur overlay (portal, presence, `trackPopover()`) terbukti di React, Vue, Svelte. | ✅     |
| Tooltip      | machine | S+A                 | Hover intent + delay group, `aria-describedby`, tidak menerima fokus                                 | ✅     |
| Hover Card   | machine | S (A: Preview Card) | Hover intent, konten interaktif                                                                      | ✅     |
| Dialog       | machine | S+A                 | Modal: focus trap, scroll lock, `aria-modal`, Escape                                                 | ✅     |
| Alert Dialog | machine | S+A                 | Dialog dengan `role="alertdialog"`, tidak bisa ditutup lewat klik luar                               | ✅     |
| Sheet        | look    | S                   | Dialog + `data-side` (top/right/bottom/left). Tanpa swipe.                                           | ✅     |

---

## 6. Menu family

| Komponen      | Jenis   | Src | Catatan                                                                      | Status |
| ------------- | ------- | --- | ---------------------------------------------------------------------------- | ------ |
| Dropdown Menu | machine | S+A | Item, checkbox item, radio item, group, label, separator, submenu, typeahead | ✅     |
| Context Menu  | machine | S+A | Machine yang sama dengan Dropdown Menu, anchor = posisi pointer              | ✅     |

---

## 7. Selection family

| Komponen | Jenis   | Src | Catatan                                                    | Status |
| -------- | ------- | --- | ---------------------------------------------------------- | ------ |
| Select   | machine | S+A | Listbox, typeahead, hidden input, item text di trigger     | ✅     |
| Combobox | machine | S+A | Input + listbox, filter di luar machine, single / multiple | ✅     |

---

## 8. Feedback & media

| Komponen | Jenis   | Src | Catatan                                                                            | Status |
| -------- | ------- | --- | ---------------------------------------------------------------------------------- | ------ |
| Progress | look    | S+A | `role="progressbar"` + `aria-valuenow`; state `indeterminate`                      | ✅     |
| Avatar   | machine | S+A | Status load gambar (`loading` / `loaded` / `error`) → fallback                     | ✅     |
| Toast    | machine | S+A | Dikerjakan **terakhir**. Store global, timer pausable, live region, swipe opsional | ✅     |

---

## Ringkasan cakupan V1

| Kelompok                  | Jumlah | Selesai |
| ------------------------- | :----: | :-----: |
| Baseline                  |   4    |    4    |
| Look-only                 |   13   |   13    |
| Form                      |   7    |    7    |
| Disclosure                |   3    |    3    |
| Overlay (di luar Popover) |   5    |    5    |
| Menu                      |   2    |    2    |
| Selection                 |   2    |    2    |
| Feedback & media          |   3    |    3    |
| **Total**                 | **39** | **39**  |

## Urutan milestone

Urutan mengikuti dependensi family, bukan popularitas. Setiap milestone menghasilkan React, Vue, dan Svelte sekaligus; tidak ada milestone porting terpisah.

1. **M1 — Fondasi + look-only + Field + port Popover.** Utility controllable state, hidden input. Field, Input, Textarea, Label, lalu komponen look-only lainnya. Port Popover ke Vue/Svelte ✅ (infrastruktur overlay terbukti di ketiga adapter sebelum M4).
2. **M2 — Form.** Checkbox, Switch, Toggle, Radio Group, Toggle Group, Slider.
3. **M3 — Disclosure.** Collapsible, Accordion, Tabs.
4. **M4 — Overlay.** Tooltip, Hover Card, Dialog, Alert Dialog, Sheet. Butuh focus trap + scroll lock.
5. **M5 — Menu.** Dropdown Menu, Context Menu. Butuh typeahead + layer stack.
6. **M6 — Selection.** Select, Combobox.
7. **M7 — Feedback.** Progress, Avatar, Toast.

---

## Pasca V1 (V1.x)

Ditunda karena bergantung pada family V1 atau terlalu kompleks untuk MVP.

| Komponen                              | Src              | Alasan ditunda                                                 |
| ------------------------------------- | ---------------- | -------------------------------------------------------------- |
| Command                               | S                | Komposisi Combobox + Dialog; tunggu selection + overlay stabil |
| Calendar                              | S+A              | Machine tanggal + grid navigation besar                        |
| Date Picker                           | S+A              | Calendar + Popover                                             |
| Date Field / Time Field               | A                | Segmented input; butuh lib tanggal                             |
| Input OTP                             | S (A: OTP Field) | Machine sendiri, tidak mendesak                                |
| Number Field                          | A                | Machine sendiri (increment, format)                            |
| Input Group                           | S                | Look-only, tapi tunggu Input + Button stabil                   |
| Drawer                                | S+A              | Sheet + gesture swipe                                          |
| Menubar                               | S+A              | Menu family + roving antar menu                                |
| Navigation Menu                       | S+A              | Machine viewport + hover intent                                |
| Scroll Area                           | S+A              | Custom scrollbar, berat di platform                            |
| Resizable                             | S                | Pointer drag + layout                                          |
| Carousel                              | S+A              | Scroll snap + kontrol                                          |
| Meter                                 | A                | `role="meter"`; murah, tapi tidak mendesak                     |
| Toolbar                               | A                | Roving focus lintas kontrol                                    |
| Aspect Ratio, Empty, Item, Typography | S                | Look-only, nilai kecil                                         |
| Data Table                            | S+A              | Komposisi Table + sorting/filter, di luar headless             |
| Sidebar                               | S                | Komposisi aplikasi, bukan primitif                             |
| Chip                                  | A                | Bagian dari Combobox multiple                                  |

## Di luar cakupan

Tidak direncanakan karena bertentangan dengan arah Kimak (headless, tanpa motion library) atau bukan primitif UI umum.

- **Visual dekoratif** (A): Background Pattern, Border Beam, Gradient Glow, Text Animate, Sparkline, Compare Slider, Thumbnail.
- **Widget khusus** (A): Color Area, Color Picker, Color Slider, Color Swatch, Color Swatch Picker, Rating, Countdown, Copy Button, Table of Content.
- **Komponen AI / chat** (S): Attachment, Bubble, Message, Message Scroller, Questionnaire, Trace, Marker, Code Block.
- **Chart** (S): bergantung pada library chart pihak ketiga.
- **Direction** (S): sudah ada sebagai `DirectionProvider` di adapter, bukan komponen.
- **Form** (A): validasi form di luar cakupan; Field sudah menangani wiring a11y.

---

## Keputusan

**Sudah diputuskan**

- **Vue / Svelte di V1 (2026-11-17):** V1 wajib paritas React, Vue, dan Svelte untuk setiap komponen.
- **Cakupan V1 (2026-12-12):** seluruh 39 komponen di dokumen ini, termasuk Toast sebagai milestone terakhir. Command dan komponen pasca-V1 lainnya tetap ditunda.
- **Sheet tanpa swipe (2026-12-12):** Sheet V1 hanya Dialog + `data-side`. Gesture swipe masuk ke Drawer (V1.x).
- **Gaya API (2026-12-12):** setiap part adalah named export datar (`PopoverTrigger`), aman dipakai dari React Server Component. Bentuk namespace (`Popover.Trigger`) tetap ada sebagai alias. Docs dan contoh memakai nama datar.
- **Build (2026-12-12):** paket TypeScript di-build per modul dengan `tsc` (import relatif ber-ekstensi `.js`), resolusi antar paket di workspace langsung ke source, `exports` di-generate lewat `pnpm sync`.
- **Tooling (2026-12-12):** Prettier + ESLint.
