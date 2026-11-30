# Struktur Data Visualizer

Aplikasi web untuk memvisualisasikan operasi **Binary Search Tree** langkah demi langkah: masukkan angka, lalu lihat bagaimana insert, search, dan delete berjalan satu langkah pada satu waktu, lengkap dengan sorotan pseudocode.

## Fitur

- **Insert** — lihat perbandingan nilai dan penyisipan node baru.
- **Search** — jalur yang dikunjungi disorot sampai nilai ditemukan (atau tidak).
- **Delete** — menangani node daun, satu anak, dan dua anak (in-order successor).
- **Playback** — play/pause, maju/mundur langkah, dan pilihan kecepatan.
- **Panel pseudocode** — baris yang sedang dieksekusi disorot.
- **Responsif & aksesibel** — dark theme, label ARIA, `prefers-reduced-motion`.

## Stack

React 19 · TypeScript · Vite · Vitest · Testing Library · SVG

## Cara menjalankan

```bash
npm install
npm run dev        # server pengembangan
npm test           # jalankan seluruh test
npm run build      # build produksi ke dist/
npm run preview    # pratinjau hasil build
```

> Catatan pengembangan: proyek ini dikembangkan di drive NTFS yang tidak
> mendukung symlink, sehingga `.npmrc` berisi `bin-links=false` dan seluruh
> binary dipanggil lewat `node node_modules/...`.

## Struktur folder

```
src/
  engine/     # logika BST murni (tanpa React) + layout + pseudocode
  hooks/      # usePlayback
  components/ # TreeView, OperationForm, PseudocodePanel, Controls
  App.tsx     # rangkaian UI
```

## Lisensi

[MIT](LICENSE)

## Roadmap

- Graph BFS/DFS
- AVL tree
- URL sharing untuk input tree

## Deploy

Build `dist/` bisa di-hosting ke Vercel atau Netlify (drag-and-drop, atau
hubungkan repo). Untuk GitHub Pages, set `base` di `vite.config.ts` sesuai
nama repo sebelum build.
