# Kimak V1 — Daftar Komponen

Dokumen ini menetapkan cakupan komponen untuk rilis **V1**. Sumber referensi katalog:

- **S** — [shadcn/ui](https://ui.shadcn.com/docs/components) (Radix / Base UI, Tailwind)
- **A** — [Appica UI](https://appica.dev/ui/docs/react/installation) (Base UI primitives, Tailwind v4)

Kimak bukan salinan katalog di atas. Keduanya dipakai untuk menentukan _komponen apa yang wajib ada_ agar Kimak layak dipakai membangun aplikasi nyata. Semua aturan di [`AGENTS.md`](../AGENTS.md) tetap berlaku: headless, behavior di `@kimak/core`, look hanya di `@kimak/tailwind`.

**V1 wajib paritas tiga framework.** Setiap komponen V1 dirilis untuk React, Vue, dan Svelte sekaligus. React tetap dikerjakan pertama di dalam satu komponen (API-nya jadi acuan), tapi komponen belum dianggap selesai sebelum Vue dan Svelte menyusul.

## Posisi terakhir pekerjaan

_Diperbarui 2026-12-12 (akhir sesi). Bagian ini mencatat sampai mana pengerjaan V1 dan apa langkah berikutnya. Perbarui setiap akhir sesi._

**Ringkasan:** 20 dari 39 komponen selesai penuh, 6 sedang dikerjakan, 13 belum dimulai. Semua perubahan masih di working tree `main` dan **belum di-commit**.

### Selesai penuh (20)

Ada di React, Vue, dan Svelte, lolos test, dan punya halaman docs:

- **Actions:** Button, Button Group
- **Forms:** Field, Label, Input, Textarea, Checkbox, Switch, Native Select
- **Overlays:** Popover
- **Navigation:** Breadcrumb, Pagination
- **Display:** Badge, Card, Alert, Skeleton, Kbd, Separator, Spinner, Table

### Sedang dikerjakan (6)

| Komponen     | Sudah ada                                    | Langkah berikutnya                                         |
| ------------ | -------------------------------------------- | ---------------------------------------------------------- |
| Toggle       | kode di 3 framework                          | tulis halaman docs (satu agent bersama Toggle Group)       |
| Toggle Group | kode di 3 framework                          | tulis halaman docs                                         |
| Slider       | kode di 3 framework                          | tulis halaman docs                                         |
| Dialog       | kode di 3 framework                          | tulis halaman docs; lalu Alert Dialog dan Sheet di atasnya |
| Radio Group  | spec, core, React (headless + sugar), recipe | port ke Vue dan Svelte, lalu halaman docs                  |
| Tabs         | spec, core, React (headless + sugar), recipe | port ke Vue dan Svelte, lalu halaman docs                  |

### Belum dimulai (13), dalam urutan pengerjaan

1. **Alert Dialog, Sheet:** komposisi di atas mesin Dialog (lihat catatan teknis di bawah).
2. **Collapsible**, lalu **Accordion** (dibangun di atas Collapsible).
3. **Tooltip, Hover Card.**
4. **Dropdown Menu**, lalu **Context Menu** (mesin yang sama, anchor virtual).
5. **Select**, lalu **Combobox.**
6. **Progress, Avatar.**
7. **Toast** (terakhir).

### Cara kerja yang disepakati

- Sub-agent memakai **Sonnet 5.5, effort high**, dan **maksimal 2 agent berjalan bersamaan**.
- Pola per komponen: _lead_ (spec + core + React + recipe + sugar React, dengan desain API yang ditetapkan di brief) → port Vue → port Svelte → halaman docs. Lead me-review tiap laporan dan menjalankan gerbang sendiri.
- Tidak ada commit, branch, atau push. Changeset ditulis sebagai file di `.changeset/`.
- Gerbang sebelum menyatakan selesai: `pnpm sync --check`, `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm check:docs-svelte`, `pnpm check:docs-vue`, `pnpm --filter @kimak/docs build`. Setelah mengubah file bersama (misalnya `theme.ts`), jalankan test **seluruh** paketnya, bukan hanya test komponen.
- Konvensi lengkap ada di [`docs/component-authoring.md`](component-authoring.md); ringkasan aturan di [`AGENTS.md`](../AGENTS.md).

### Keputusan teknis sesi ini

- **`id`:** `id` komponen adalah id elemen root (`<Checkbox id="terms">` merender `id="terms"`); part lain `<id>:<part>`, item `createItemId(id, part, value)`.
- **Nilai seleksi:** komponen satu nilai (Radio Group, Tabs) memakai `value: string` (`""` = tidak ada yang dipilih). Komponen multi-nilai (Toggle Group, nanti Accordion) memakai flag `multiple` dan `value: string[]`. Tidak ada prop `type="single" | "multiple"`.
- **Field:** label field mengikuti `id` milik kontrol (`<Input id="email">` di dalam `Field` tetap berlabel). Part baru `FieldContent` untuk kolom label + deskripsi + error di samping kontrol.
- **List:** dibangun di atas `platform/list-navigation.ts` (referensi: Toggle Group). Tiap item berlangganan ke slice-nya sendiri dan dibuktikan dengan test jumlah render. Di Vue, root list merender slot lewat `SlotBoundary`.
- **Kontrol form:** hidden input native di samping kontrol, `trackCheckableInput()` / `getHiddenCheckableInputProps()` (referensi: Checkbox, Switch, Radio Group, Slider).
- **Presence + `forceMount`:** part yang dipertahankan dengan `forceMount` diberi `hidden` oleh core hanya saat tidak aktif (Tabs), sehingga part tanpa `forceMount` tetap bisa memainkan animasi keluar.
- **Look:** token baru `--control-border` (batas checkbox, radio, track switch yang tidak aktif; kontras sekitar 3,7:1). Glyph CSS bersama di `packages/tailwind/src/glyphs.ts` (chevron, titik, centang, strip, silang). Look Button diekspor untuk dipakai recipe lain.
- **Svelte:** callback perubahan selalu menulis balik nilai `$bindable`. `Portal` hanya menempel ke target selama berisi konten (host kosong dulu ikut menjadi `inert` di dalam dialog).
- **Vue:** normalizer mengubah `defaultChecked` menjadi `checked` agar status awal hidden input ada di HTML server.
- **Docs:** contoh Vue dan Svelte kini ikut diperiksa tipenya (`pnpm check:docs-vue`, `pnpm check:docs-svelte`, juga di CI). Tabel API membaca `spec.host` untuk komponen yang membungkus elemen lain (`Table`, `NativeSelect`).

### Catatan teknis untuk melanjutkan

Sumber kebenaran untuk setiap port adalah implementasi React beserta test-nya (`packages/headless/react/src/<nama>/`, `packages/ui/react/src/<nama>/`) dan spec + core. Nama test dipakai ulang persis di Vue dan Svelte.

- **Radio Group (port):** root `div role="radiogroup"`, bergabung ke Field dengan `bindFieldControl(..., { part: "root", labelable: false })`. Item merender `button role="radio"` lalu hidden `input type="radio"` sebagai sibling berikutnya. Indicator membaca nilai item lewat context tingkat item. Satu efek `trackRadioGroup(service)` di root untuk seluruh grup. Keempat tombol panah berpindah sekaligus memilih di kedua orientasi; Enter tidak memilih tetapi men-submit form; fokus saja tidak pernah memilih.
- **Tabs (port):** root tidak berlangganan ke snapshot. `TabsList` memegang tab stop (pola Toggle Group dengan `list` sebagai root grup). `TabsTrigger` dan `TabsContent` berlangganan ke slice masing-masing. `TabsContent` adalah presence part dan meneruskan `forceMount` ke `getContentProps({ value, forceMount })`. `activationMode`: `automatic` (default) atau `manual`.
- **Alert Dialog dan Sheet:** masing-masing punya spec dan `data-scope` sendiri, memakai mesin Dialog tanpa menyalin logika, lewat `DialogVariant` (`packages/core/src/dialog/dialog.variant.ts`): `{ anatomy, role, defaults, getInitialFocus }` diteruskan ke `connectDialog()`, `getDialogIds()`, dan `trackDialog()`. Alert Dialog: `role: "alertdialog"`, `defaults: { closeOnInteractOutside: false }`, fokus awal ke tombol cancel, part tambahan `action` dan `cancel`. Sheet: Dialog + look prop `side` (`data-side`), tanpa swipe. Adapter mengambil service lewat `useDialogService()`.
- **Collapsible / Accordion:** tinggi konten dianimasikan lewat variabel CSS yang diukur oleh efek core; Accordion memakai pengukuran yang sama, flag `multiple`, dan `value: string[]`. Semua trigger Accordion tetap berada di urutan Tab (bukan roving tabindex); tombol panah hanya memindahkan fokus.

### Verifikasi terakhir

Dijalankan pada akhir sesi 2026-12-12, semuanya lolos:

- `pnpm sync --check`, `pnpm lint`, `pnpm format:check`: bersih.
- `pnpm typecheck`: 11 dari 11 task.
- `pnpm test`: 9 dari 9 paket, 3.246 test (spec 221, core 840, tailwind 257, headless React 485 / Vue 413 / Svelte 392, ui React 213 / Vue 222 / Svelte 203).
- `pnpm check:docs-svelte`, `pnpm check:docs-vue`: 0 error. `pnpm --filter @kimak/docs build`: 27 halaman.
- **Belum dijalankan ulang** sejak komponen baru ditambahkan: `pnpm build` dan `pnpm smoke`. Jalankan keduanya pada gerbang berikutnya.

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

| Komponen     | Jenis   | Src            | Catatan                                                                                                                                           | Status                                                       |
| ------------ | ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Field        | machine | S+A            | Hubungkan label / description / error lewat id + `aria-describedby`, `aria-invalid`, `data-invalid`, `data-disabled`. Fondasi semua kontrol form. | ✅                                                           |
| Checkbox     | machine | S+A            | `checked` / `indeterminate`, hidden input                                                                                                         | ✅                                                           |
| Radio Group  | machine | S+A (A: Radio) | Roving focus, panah, hidden input                                                                                                                 | 🟡 spec, core, React selesai; port Vue/Svelte dan docs belum |
| Switch       | machine | S+A            | `role="switch"`, hidden input                                                                                                                     | ✅                                                           |
| Toggle       | machine | S+A            | `aria-pressed`                                                                                                                                    | 🟡 kode selesai di 3 framework; halaman docs belum           |
| Toggle Group | machine | S+A            | Single / multiple, roving focus                                                                                                                   | 🟡 kode selesai di 3 framework; halaman docs belum           |
| Slider       | machine | S+A            | Satu atau range thumb, pointer drag, keyboard (panah, PageUp/Down, Home/End)                                                                      | 🟡 kode selesai di 3 framework; halaman docs belum           |

---

## 4. Disclosure family

| Komponen    | Jenis   | Src | Catatan                                                                       | Status                                                       |
| ----------- | ------- | --- | ----------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Collapsible | machine | S+A | `aria-expanded`, `aria-controls`, presence untuk animasi tinggi via CSS var   | ⬜                                                           |
| Accordion   | machine | S+A | Dibangun di atas Collapsible; single / multiple, navigasi panah antar trigger | ⬜                                                           |
| Tabs        | machine | S+A | Roving focus, aktivasi otomatis / manual, orientasi                           | 🟡 spec, core, React selesai; port Vue/Svelte dan docs belum |

---

## 5. Overlay family

Popover sudah ada. Semua overlay memakai `trackPopover()`-style effect dari core.

| Komponen     | Jenis   | Src                 | Catatan                                                                                              | Status                                             |
| ------------ | ------- | ------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Popover      | machine | S+A                 | Baseline. Infrastruktur overlay (portal, presence, `trackPopover()`) terbukti di React, Vue, Svelte. | ✅                                                 |
| Tooltip      | machine | S+A                 | Hover intent + delay group, `aria-describedby`, tidak menerima fokus                                 | ⬜                                                 |
| Hover Card   | machine | S (A: Preview Card) | Hover intent, konten interaktif                                                                      | ⬜                                                 |
| Dialog       | machine | S+A                 | Modal: focus trap, scroll lock, `aria-modal`, Escape                                                 | 🟡 kode selesai di 3 framework; halaman docs belum |
| Alert Dialog | machine | S+A                 | Dialog dengan `role="alertdialog"`, tidak bisa ditutup lewat klik luar                               | ⬜                                                 |
| Sheet        | look    | S                   | Dialog + `data-side` (top/right/bottom/left). Tanpa swipe.                                           | ⬜                                                 |

---

## 6. Menu family

| Komponen      | Jenis   | Src | Catatan                                                                      | Status |
| ------------- | ------- | --- | ---------------------------------------------------------------------------- | ------ |
| Dropdown Menu | machine | S+A | Item, checkbox item, radio item, group, label, separator, submenu, typeahead | ⬜     |
| Context Menu  | machine | S+A | Machine yang sama dengan Dropdown Menu, anchor = posisi pointer              | ⬜     |

---

## 7. Selection family

| Komponen | Jenis   | Src | Catatan                                                    | Status |
| -------- | ------- | --- | ---------------------------------------------------------- | ------ |
| Select   | machine | S+A | Listbox, typeahead, hidden input, item text di trigger     | ⬜     |
| Combobox | machine | S+A | Input + listbox, filter di luar machine, single / multiple | ⬜     |

---

## 8. Feedback & media

| Komponen | Jenis   | Src | Catatan                                                                            | Status |
| -------- | ------- | --- | ---------------------------------------------------------------------------------- | ------ |
| Progress | look    | S+A | `role="progressbar"` + `aria-valuenow`; state `indeterminate`                      | ⬜     |
| Avatar   | machine | S+A | Status load gambar (`loading` / `loaded` / `error`) → fallback                     | ⬜     |
| Toast    | machine | S+A | Dikerjakan **terakhir**. Store global, timer pausable, live region, swipe opsional | ⬜     |

---

## Ringkasan cakupan V1

| Kelompok                  | Jumlah | Selesai |
| ------------------------- | :----: | :-----: |
| Baseline                  |   4    |    4    |
| Look-only                 |   13   |   13    |
| Form                      |   7    |    3    |
| Disclosure                |   3    |    0    |
| Overlay (di luar Popover) |   5    |    0    |
| Menu                      |   2    |    0    |
| Selection                 |   2    |    0    |
| Feedback & media          |   3    |    0    |
| **Total**                 | **39** | **20**  |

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
