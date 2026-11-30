# Visualizer BST — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web app statis yang memvisualisasikan operasi insert, search, dan delete pada Binary Search Tree langkah demi langkah, lengkap dengan sorotan pseudocode.

**Architecture:** Engine BST murni (TypeScript, tanpa React) menghasilkan array `Step` berisi snapshot pohon, node yang disorot, baris pseudocode aktif, dan pesan. UI React hanya merender step ke-N; hook `usePlayback` mengatur play/pause/step. Pemisahan ini membuat engine bisa diuji tanpa browser.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, SVG.

**Spec:** Tidak ada file spec terpisah; keputusan desain hasil percakapan 30 Nov 2026 dirangkum di bagian **Desain** di bawah.

## Desain

**Untuk siapa:** mahasiswa yang belajar BST dan orang yang ingin melihat prosesnya, bukan hanya hasil.

**Scope MVP:**
- Satu struktur: BST dengan nilai integer.
- Operasi: insert, search, delete (0/1/2 anak).
- Kontrol: previous, play/pause, next, kecepatan.
- Panel pseudocode yang menyorot baris aktif.
- Pesan penjelasan tiap langkah, dalam Bahasa Indonesia.
- Deploy statis (Vercel/Netlify/GitHub Pages) tanpa backend.

**Non-goals:** graph/BFS/DFS (versi berikutnya), AVL/red-black, penyimpanan data, akun, animasi library, mobile app.

**Keputusan kunci:**
- Engine memakai snapshot penuh tiap langkah (`structuredClone`), bukan animasi bertahap. Ukuran pohon kecil, jadi sederhana dan bebas bug.
- Layout pohon dihitung dari posisi in-order (x) dan kedalaman (y).
- Nilai duplikat saat insert diabaikan dengan pesan, bukan disisipkan.
- Delete dua anak memakai in-order successor (minimum subtree kanan), nilainya disalin ke node target lalu node successor dihapus.
- Input UI dibatasi integer -999..999 agar label tetap terbaca.

## Global Constraints

- Bahasa UI dan pesan: Indonesia.
- Nilai: integer, rentang -999..999 (validasi di form; engine menerima integer apa pun).
- Tanpa backend, tanpa library animasi, tanpa state library.
- TypeScript strict; tidak ada `any`.
- Project path: `/run/media/jann/Sasageyo/Project/strukdat_visualizer`.
- Package manager: npm (Node 26.10, npm 12.2 tersedia).
- **Lingkungan NTFS:** drive tidak mendukung symlink, jadi `npm install` biasa gagal saat membuat `node_modules/.bin`. Wajib:
  - `.npmrc` berisi `bin-links=false`.
  - Semua binary lokal dipanggil lewat `node node_modules/...`, bukan `npx`.
  - Script `dev`, `build`, `preview`, `test` memakai path node tersebut.
- Setiap task diakhiri commit dengan conventional commit.
- Test: Vitest + Testing Library; jalankan `npm test` (script `vitest run`).
- Deploy tidak diotomatiskan; README berisi instruksi manual.
- Jika HMR Vite tidak mendeteksi perubahan di NTFS, tambahkan `server: { watch: { usePolling: true } }` di `vite.config.ts`.

## Review Focus

Hal yang tidak eksplisit di spec tapi paling mungkin merusak pengalaman pengguna; masing-masing punya test di task pemiliknya:

1. **Insert duplikat** harus tidak mengubah pohon dan menampilkan pesan, bukan diam atau membuat node ganda — Task 2.
2. **Delete dua anak saat successor punya anak kanan** tidak boleh memutus subtree (contoh: 50,30,70,60,65 hapus 50) — Task 4.
3. **Playback di langkah terakhir dan saat unmount** tidak boleh melewati batas atau meninggalkan timer — Task 6.
4. **Snapshot antar-operasi** tidak boleh saling menimpa; langkah operasi lama tetap utuh setelah operasi baru — Task 2.
5. **Layout pohon kosong, satu node, dan miring** tidak boleh menghasilkan NaN atau node tak terlihat — Task 5 dan Task 7.

---

### Task 1: Scaffold project dan test setup

**Files:**
- Create: seluruh hasil scaffold Vite di `/run/media/jann/Sasageyo/Project/strukdat_visualizer`
- Modify: `vite.config.ts`, `package.json`, `src/App.tsx`, `src/index.css`
- Create: `.npmrc`, `src/setupTests.ts`, `src/App.test.tsx`
- Delete: `src/App.css`, `src/assets/react.svg`, `public/vite.svg`

**Interfaces:**
- Consumes: —
- Produces: project yang bisa `npm test`, `npm run build`, dan `npm run dev` di drive NTFS.

- [ ] **Step 1: Scaffold lewat folder sementara**

`npm create vite` menolak nama folder ber-underscore, jadi scaffold dibuat dengan nama valid lalu dipindahkan. Folder tujuan sudah berisi `PLAN.md`.

```bash
cd /run/media/jann/Sasageyo/Project
rm -rf strukdat-visualizer-tmp
npm create vite@latest strukdat-visualizer-tmp -- --template react-ts
cd strukdat_visualizer
shopt -s dotglob
mv ../strukdat-visualizer-tmp/* .
rmdir ../strukdat-visualizer-tmp
npm pkg set name=strukdat-visualizer
```

- [ ] **Step 2: Matikan bin links dan install dependency**

Buat `.npmrc`:

```ini
bin-links=false
```

Install:

```bash
npm install
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

Verifikasi tidak ada symlink:

```bash
find . -type l | head
```

Expected: tidak ada output.

- [ ] **Step 3: Ganti script package.json**

Ganti seluruh blok `scripts` menjadi:

```json
"scripts": {
  "dev": "node node_modules/vite/bin/vite.js",
  "build": "node node_modules/typescript/bin/tsc -b && node node_modules/vite/bin/vite.js build",
  "preview": "node node_modules/vite/bin/vite.js preview",
  "test": "node node_modules/vitest/vitest.mjs run",
  "test:watch": "node node_modules/vitest/vitest.mjs"
}
```

Script `lint` dari template dihapus karena `eslint` tidak tersedia tanpa bin links.

- [ ] **Step 4: Konfigurasi Vitest**

Ganti `vite.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
})
```

Buat `src/setupTests.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 5: Ganti demo dengan placeholder**

`src/App.tsx`:

```tsx
export default function App() {
  return <h1>Visualisasi BST</h1>
}
```

Hapus `src/App.css` dan demo assets. Kosongkan `src/index.css` (diisi di Task 10).

- [ ] **Step 6: Tulis smoke test**

`src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('menampilkan judul aplikasi', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /visualisasi bst/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 7: Jalankan test dan build**

Run: `npm test`
Expected: PASS 1 test.

Run: `npm run build`
Expected: build sukses tanpa error TypeScript.

- [ ] **Step 8: Inisialisasi git dan commit**

```bash
git init
git config core.filemode false
git add -A
git commit -m "chore: scaffold vite react typescript with vitest"
```

`PLAN.md` ikut ter-commit sebagai dokumentasi.

---

### Task 2: Tipe engine, pseudocode, dan insert

**Files:**
- Create: `src/engine/types.ts`, `src/engine/pseudocode.ts`, `src/engine/bst.ts`, `src/engine/bst.test.ts`

**Interfaces:**
- Consumes: —
- Produces:
  - `type NodeId = number`
  - `interface TreeNode { id: NodeId; value: number; left: NodeId | null; right: NodeId | null }`
  - `interface TreeState { nodes: Record<NodeId, TreeNode>; rootId: NodeId | null }`
  - `interface Step { state: TreeState; highlighted: NodeId[]; activeLine: number; message: string }`
  - `type Operation = 'insert' | 'search' | 'delete'`
  - `const PSEUDOCODE: Record<Operation, string[]>`
  - `class Bst { getState(): TreeState; insert(value: number): Step[] }`
  - `function inorder(state: TreeState): number[]`

- [ ] **Step 1: Tulis test insert yang gagal**

`src/engine/bst.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { Bst, inorder } from './bst'
import { PSEUDOCODE } from './pseudocode'

describe('Bst.insert', () => {
  it('menjadikan nilai pertama sebagai root', () => {
    const bst = new Bst()
    const steps = bst.insert(50)
    expect(steps).toHaveLength(1)
    expect(inorder(bst.getState())).toEqual([50])
    expect(steps.at(-1)!.message).toMatch(/root/i)
    expect(steps.at(-1)!.activeLine).toBeLessThan(PSEUDOCODE.insert.length)
  })

  it('menjaga urutan in-order untuk 50, 30, 70', () => {
    const bst = new Bst()
    bst.insert(50)
    bst.insert(30)
    const steps = bst.insert(70)
    expect(inorder(bst.getState())).toEqual([30, 50, 70])
    expect(steps.at(-1)!.highlighted).toHaveLength(1)
  })

  it('mengabaikan nilai duplikat dengan pesan', () => {
    const bst = new Bst()
    bst.insert(50)
    const steps = bst.insert(50)
    expect(inorder(bst.getState())).toEqual([50])
    expect(steps.at(-1)!.message).toMatch(/sudah ada/i)
  })

  it('tidak mengubah snapshot operasi sebelumnya', () => {
    const bst = new Bst()
    const first = bst.insert(30)
    bst.insert(70)
    expect(inorder(first.at(-1)!.state)).toEqual([30])
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/engine/bst.test.ts`
Expected: FAIL karena `./bst` belum ada.

- [ ] **Step 3: Implementasi tipe dan pseudocode**

`src/engine/types.ts` berisi tipe-tipe di **Interfaces** di atas.

`src/engine/pseudocode.ts`:

```ts
import type { Operation } from './types'

export const PSEUDOCODE: Record<Operation, string[]> = {
  insert: [
    'jika tree kosong: jadikan nilai sebagai root',
    'bandingkan nilai dengan node saat ini',
    'jika lebih kecil: lanjut ke anak kiri',
    'jika lebih besar: lanjut ke anak kanan',
    'jika posisi kosong: sisipkan node baru',
  ],
  search: [
    'mulai dari root',
    'bandingkan nilai dengan node saat ini',
    'jika sama: nilai ditemukan',
    'jika lebih kecil: cari di kiri',
    'jika lebih besar: cari di kanan',
    'jika mencapai null: nilai tidak ditemukan',
  ],
  delete: [
    'cari node yang akan dihapus',
    'jika node daun: hapus langsung',
    'jika punya satu anak: sambungkan anak ke parent',
    'jika punya dua anak: cari minimum di subtree kanan',
    'ganti nilai node dengan nilai pengganti',
    'hapus node pengganti',
  ],
}
```

- [ ] **Step 4: Implementasi `Bst.insert` dan `inorder`**

`src/engine/bst.ts`:

```ts
import { PSEUDOCODE } from './pseudocode'
import type { NodeId, Step, TreeState, TreeNode } from './types'

export class Bst {
  private nodes: Record<NodeId, TreeNode> = {}
  private rootId: NodeId | null = null
  private nextId = 1

  getState(): TreeState {
    return { nodes: structuredClone(this.nodes), rootId: this.rootId }
  }

  insert(value: number): Step[] {
    // Implementasi: traversal sambil mencatat step, snapshot tiap langkah.
  }

  private snapshot(highlighted: NodeId[], activeLine: number, message: string): Step {
    return {
      state: this.getState(),
      highlighted,
      activeLine,
      message,
    }
  }
}

export function inorder(state: TreeState): number[] {
  // Implementasi: rekursif kiri, nilai, kanan.
}
```

Aturan implementasi insert:
- Root kosong: buat node, jadikan root, satu step dengan node disorot, pesan menyebut root.
- Traversal: tiap node dikunjungi menghasilkan satu step (sorot node, baris 1).
- Nilai sama: step terakhir dengan pesan "Nilai X sudah ada di tree, diabaikan", tanpa mutasi.
- Arah kiri/kanan memakai baris 2/3; penyisipan memakai baris 4.
- Step penyisipan hanya menyorot node baru.
- Snapshot harus menyalin node (bukan referensi bersama) agar step lama tidak berubah.

- [ ] **Step 5: Jalankan test**

Run: `npm test -- src/engine/bst.test.ts`
Expected: PASS 4 test.

- [ ] **Step 6: Commit**

```bash
git add src/engine
git commit -m "feat: bst insert with step snapshots"
```

---

### Task 3: Search

**Files:**
- Modify: `src/engine/bst.ts`, `src/engine/bst.test.ts`

**Interfaces:**
- Consumes: `Step`, `TreeState`, `PSEUDOCODE`, `Bst` dari Task 2.
- Produces: `Bst.search(value: number): Step[]`.

- [ ] **Step 1: Tulis test search yang gagal**

Tambahkan di `src/engine/bst.test.ts`:

```ts
describe('Bst.search', () => {
  it('menemukan nilai dan menyorot jalur', () => {
    const bst = new Bst()
    ;[50, 30, 70].forEach((v) => bst.insert(v))
    const steps = bst.search(70)
    const targetId = Object.values(bst.getState().nodes).find((n) => n.value === 70)!.id
    expect(steps.at(-1)!.message).toBe('Nilai 70 ditemukan.')
    expect(steps.at(-1)!.highlighted).toContain(targetId)
  })

  it('melaporkan nilai yang tidak ada tanpa mengubah tree', () => {
    const bst = new Bst()
    ;[50, 30, 70].forEach((v) => bst.insert(v))
    const before = inorder(bst.getState())
    const steps = bst.search(99)
    expect(inorder(bst.getState())).toEqual(before)
    expect(steps.at(-1)!.message).toBe('Nilai 99 tidak ditemukan.')
  })

  it('menangani tree kosong', () => {
    const steps = new Bst().search(1)
    expect(steps).toHaveLength(1)
    expect(steps[0].state.rootId).toBeNull()
    expect(steps[0].message).toMatch(/kosong/i)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/engine/bst.test.ts`
Expected: FAIL karena `search` belum ada.

- [ ] **Step 3: Implementasi `search`**

Aturan:
- Tree kosong: satu step, pesan "Tree masih kosong".
- Tiap node dikunjungi: satu step menyorot node, baris 1.
- Sama: step terakhir baris 2, pesan `Nilai X ditemukan.` (persis, dengan titik).
- Lebih kecil/lebih besar: baris 3/4.
- Mencapai null: step terakhir baris 5, pesan `Nilai X tidak ditemukan.`
- Tidak ada mutasi.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/engine/bst.test.ts`
Expected: PASS 7 test.

- [ ] **Step 5: Commit**

```bash
git add src/engine
git commit -m "feat: bst search with traversal steps"
```

---

### Task 4: Delete

**Files:**
- Modify: `src/engine/bst.ts`, `src/engine/bst.test.ts`

**Interfaces:**
- Consumes: `Step`, `TreeState`, `PSEUDOCODE`, `Bst`, `inorder` dari Task 2–3.
- Produces: `Bst.delete(value: number): Step[]`.

- [ ] **Step 1: Tulis test delete yang gagal**

Tambahkan di `src/engine/bst.test.ts`:

```ts
const makeBst = (values: number[]) => {
  const bst = new Bst()
  values.forEach((v) => bst.insert(v))
  return bst
}

describe('Bst.delete', () => {
  it('menghapus node daun', () => {
    const bst = makeBst([50, 30, 70])
    bst.delete(30)
    expect(inorder(bst.getState())).toEqual([50, 70])
  })

  it('menghapus node dengan satu anak', () => {
    const bst = makeBst([50, 30, 20])
    bst.delete(30)
    expect(inorder(bst.getState())).toEqual([20, 50])
  })

  it('menghapus node dengan dua anak memakai successor', () => {
    const bst = makeBst([50, 30, 70, 60, 80])
    bst.delete(50)
    const state = bst.getState()
    expect(inorder(state)).toEqual([30, 60, 70, 80])
    expect(state.nodes[state.rootId!].value).toBe(60)
  })

  it('memindahkan anak kanan successor dengan benar', () => {
    const bst = makeBst([50, 30, 70, 60, 65])
    bst.delete(50)
    expect(inorder(bst.getState())).toEqual([30, 60, 65, 70])
  })

  it('menangani successor yang merupakan anak kanan langsung', () => {
    const bst = makeBst([50, 70, 80])
    bst.delete(50)
    const state = bst.getState()
    expect(inorder(state)).toEqual([70, 80])
    expect(state.nodes[state.rootId!].value).toBe(70)
  })

  it('menghapus root satu-satunya', () => {
    const bst = makeBst([50])
    bst.delete(50)
    expect(inorder(bst.getState())).toEqual([])
    expect(bst.getState().rootId).toBeNull()
  })

  it('melaporkan nilai yang tidak ada', () => {
    const bst = makeBst([50])
    const steps = bst.delete(99)
    expect(inorder(bst.getState())).toEqual([50])
    expect(steps.at(-1)!.message).toBe('Nilai 99 tidak ditemukan.')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/engine/bst.test.ts`
Expected: FAIL karena `delete` belum ada.

- [ ] **Step 3: Implementasi `delete`**

Aturan:
- Traversal pencarian mencatat step (baris 0). Tidak ditemukan: step terakhir dengan pesan.
- Simpan `parent` dan arah anak saat traversal agar relinking mudah.
- 0 anak: putuskan link parent (atau `rootId = null`), step baris 1.
- 1 anak: sambungkan anak ke parent (atau jadikan root), step baris 2.
- 2 anak: cari minimum subtree kanan sambil mencatat step (baris 3). Salin `successor.value` ke node target (id target dipertahankan), step baris 4. Hapus node successor dengan menyambungkan anak kanannya ke parent successor (successor tidak punya anak kiri), step baris 5.
- Kasus successor adalah `target.right`: parent successor adalah target sendiri; setelah penyalinan nilai, `target.right = successor.right`.
- Semua step memakai snapshot; step terakhir berpesan `Nilai X dihapus.`

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/engine/bst.test.ts`
Expected: PASS 14 test.

- [ ] **Step 5: Commit**

```bash
git add src/engine
git commit -m "feat: bst delete with successor handling"
```

---

### Task 5: Layout pohon

**Files:**
- Create: `src/engine/layout.ts`, `src/engine/layout.test.ts`

**Interfaces:**
- Consumes: `TreeState`, `NodeId` dari Task 2.
- Produces:
  - `interface Point { x: number; y: number }`
  - `interface Layout { positions: Record<NodeId, Point>; width: number; height: number }`
  - `function layoutTree(state: TreeState, options?: { levelHeight?: number; nodeGap?: number }): Layout`
  - Default `levelHeight = 90`, `nodeGap = 60`.

- [ ] **Step 1: Tulis test layout yang gagal**

`src/engine/layout.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { Bst } from './bst'
import { layoutTree } from './layout'

describe('layoutTree', () => {
  it('mengembalikan layout kosong untuk tree kosong', () => {
    const layout = layoutTree({ nodes: {}, rootId: null })
    expect(layout).toEqual({ positions: {}, width: 0, height: 0 })
  })

  it('menangani satu node', () => {
    const bst = new Bst()
    bst.insert(7)
    const layout = layoutTree(bst.getState())
    expect(Object.values(layout.positions)).toEqual([{ x: 0, y: 0 }])
    expect(layout.width).toBe(0)
    expect(layout.height).toBe(0)
  })

  it('menempatkan root di tengah anak-anaknya', () => {
    const bst = new Bst()
    ;[50, 30, 70].forEach((v) => bst.insert(v))
    const state = bst.getState()
    const layout = layoutTree(state)
    const byValue = (value: number) =>
      layout.positions[Object.values(state.nodes).find((n) => n.value === value)!.id]
    expect(byValue(30)).toEqual({ x: 0, y: 90 })
    expect(byValue(50)).toEqual({ x: 60, y: 0 })
    expect(byValue(70)).toEqual({ x: 120, y: 90 })
    expect(layout.width).toBe(120)
    expect(layout.height).toBe(90)
  })

  it('menangani pohon miring ke kiri', () => {
    const bst = new Bst()
    ;[50, 40, 30].forEach((v) => bst.insert(v))
    const state = bst.getState()
    const layout = layoutTree(state)
    const node = (value: number) =>
      Object.values(state.nodes).find((n) => n.value === value)!
    expect(layout.positions[node(30).id].x).toBeLessThan(layout.positions[node(40).id].x)
    expect(layout.positions[node(40).id].x).toBeLessThan(layout.positions[node(50).id].x)
    expect(layout.positions[node(50).id].y).toBe(0)
    expect(layout.positions[node(30).id].y).toBe(180)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/engine/layout.test.ts`
Expected: FAIL karena `./layout` belum ada.

- [ ] **Step 3: Implementasi `layoutTree`**

Algoritma: traversal in-order memberi indeks x berurutan (`x = index * nodeGap`); kedalaman memberi `y = depth * levelHeight`. `width = (jumlahNode - 1) * nodeGap`; `height = kedalamanMaksimum * levelHeight`. Tree kosong mengembalikan nol.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/engine/layout.test.ts`
Expected: PASS 4 test.

- [ ] **Step 5: Commit**

```bash
git add src/engine
git commit -m "feat: in-order tree layout"
```

---

### Task 6: Hook playback

**Files:**
- Create: `src/hooks/usePlayback.ts`, `src/hooks/usePlayback.test.ts`

**Interfaces:**
- Consumes: `Step` dari Task 2.
- Produces:

```ts
export interface Playback {
  step: Step | null
  index: number
  total: number
  isPlaying: boolean
  speed: number
  load(steps: Step[]): void
  play(): void
  pause(): void
  next(): void
  prev(): void
  setSpeed(ms: number): void
}

export function usePlayback(): Playback
```

- [ ] **Step 1: Tulis test playback yang gagal**

`src/hooks/usePlayback.test.ts`:

```ts
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePlayback } from './usePlayback'
import type { Step } from '../engine/types'

const step = (message: string): Step => ({
  state: { nodes: {}, rootId: null },
  highlighted: [],
  activeLine: 0,
  message,
})

describe('usePlayback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('memuat step dan langsung memutar', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b'), step('c')]))
    expect(result.current.index).toBe(0)
    expect(result.current.total).toBe(3)
    expect(result.current.isPlaying).toBe(true)
    expect(result.current.step!.message).toBe('a')
  })

  it('maju sesuai kecepatan lalu berhenti di akhir', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b'), step('c')]))
    act(() => vi.advanceTimersByTime(700))
    expect(result.current.index).toBe(1)
    act(() => vi.advanceTimersByTime(1400))
    expect(result.current.index).toBe(2)
    expect(result.current.isPlaying).toBe(false)
  })

  it('next dan prev tidak melewati batas dan menjeda', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    act(() => result.current.prev())
    expect(result.current.index).toBe(0)
    expect(result.current.isPlaying).toBe(false)
    act(() => result.current.next())
    act(() => result.current.next())
    expect(result.current.index).toBe(1)
  })

  it('play di langkah terakhir mengulang dari awal', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    act(() => vi.advanceTimersByTime(700))
    act(() => result.current.play())
    expect(result.current.index).toBe(0)
    expect(result.current.isPlaying).toBe(true)
  })

  it('membersihkan timer saat unmount', () => {
    const { result, unmount } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/hooks/usePlayback.test.ts`
Expected: FAIL karena hook belum ada.

- [ ] **Step 3: Implementasi `usePlayback`**

State: `steps: Step[]`, `index`, `isPlaying`, `speed` (default 700). Efek: jika `isPlaying` dan `index` sudah di langkah terakhir, set `isPlaying(false)` segera tanpa menjadwalkan timer; selain itu jadwalkan `setTimeout` dengan cleanup saat dependency berubah. `load` mengganti steps, reset index 0, dan mulai memutar. `next`/`prev` menjeda lalu clamp. `play` tanpa step tidak melakukan apa-apa; di langkah terakhir reset ke 0. `step = steps[index] ?? null`.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/hooks/usePlayback.test.ts`
Expected: PASS 5 test.

- [ ] **Step 5: Commit**

```bash
git add src/hooks
git commit -m "feat: playback hook with timer cleanup"
```

---

### Task 7: Komponen TreeView (SVG)

**Files:**
- Create: `src/components/TreeView.tsx`, `src/components/TreeView.test.tsx`

**Interfaces:**
- Consumes: `TreeState`, `NodeId` (Task 2), `layoutTree` (Task 5).
- Produces: `function TreeView(props: { state: TreeState; highlighted: NodeId[] }): ReactElement` (dari `react`).

- [ ] **Step 1: Tulis test TreeView yang gagal**

`src/components/TreeView.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TreeView } from './TreeView'
import type { TreeState } from '../engine/types'

const state: TreeState = {
  rootId: 1,
  nodes: {
    1: { id: 1, value: 50, left: 2, right: 3 },
    2: { id: 2, value: 30, left: null, right: null },
    3: { id: 3, value: 70, left: null, right: null },
  },
}

describe('TreeView', () => {
  it('merender semua nilai node', () => {
    render(<TreeView state={state} highlighted={[]} />)
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByText('30')).toBeInTheDocument()
    expect(screen.getByText('70')).toBeInTheDocument()
  })

  it('menandai node yang disorot', () => {
    const { container } = render(<TreeView state={state} highlighted={[2]} />)
    expect(container.querySelector('[data-node-id="2"]')).toHaveAttribute('data-highlighted', 'true')
    expect(container.querySelector('[data-node-id="1"]')).toHaveAttribute('data-highlighted', 'false')
  })

  it('menampilkan pesan saat tree kosong', () => {
    render(<TreeView state={{ nodes: {}, rootId: null }} highlighted={[]} />)
    expect(screen.getByText(/tree kosong/i)).toBeInTheDocument()
  })

  it('memiliki label aksesibilitas', () => {
    render(<TreeView state={state} highlighted={[]} />)
    expect(screen.getByRole('img', { name: /visualisasi binary search tree/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/components/TreeView.test.tsx`
Expected: FAIL karena komponen belum ada.

- [ ] **Step 3: Implementasi `TreeView`**

Render `<svg role="img" aria-label="Visualisasi binary search tree">` dengan `viewBox` dari layout plus padding 40. Gambar garis untuk setiap edge, lalu `<g data-node-id={id} data-highlighted={...}>` berisi `<circle r={22}>` dan `<text>` nilai. Node yang disorot memakai class `node--highlighted`. Tree kosong: `<p class="tree-empty">Tree kosong — masukkan angka untuk memulai.</p>`.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/components/TreeView.test.tsx`
Expected: PASS 4 test.

- [ ] **Step 5: Commit**

```bash
git add src/components
git commit -m "feat: svg tree view with node highlighting"
```

---

### Task 8: Form operasi dan panel pseudocode

**Files:**
- Create: `src/components/OperationForm.tsx`, `src/components/OperationForm.test.tsx`, `src/components/PseudocodePanel.tsx`, `src/components/PseudocodePanel.test.tsx`

**Interfaces:**
- Consumes: `Operation` (Task 2), `PSEUDOCODE` (Task 2).
- Produces:
  - `function OperationForm(props: { onSubmit: (operation: Operation, value: number) => void }): ReactElement`
  - `function PseudocodePanel(props: { operation: Operation; activeLine: number }): ReactElement`

- [ ] **Step 1: Tulis test form dan panel yang gagal**

`src/components/OperationForm.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { OperationForm } from './OperationForm'

describe('OperationForm', () => {
  it('mengirim operasi dan nilai valid', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/nilai/i), '42')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).toHaveBeenCalledWith('insert', 42)
  })

  it('menolak input kosong', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/masukkan/i)
  })

  it('menolak desimal dan di luar rentang', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    const input = screen.getByLabelText(/nilai/i)
    await user.type(input, '4.5')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/bilangan bulat/i)
    await user.clear(input)
    await user.type(input, '1000')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/-999/)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('meneruskan operasi delete', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.selectOptions(screen.getByLabelText(/operasi/i), 'delete')
    await user.type(screen.getByLabelText(/nilai/i), '7')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).toHaveBeenCalledWith('delete', 7)
  })
})
```

`src/components/PseudocodePanel.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PseudocodePanel } from './PseudocodePanel'
import { PSEUDOCODE } from '../engine/pseudocode'

describe('PseudocodePanel', () => {
  it('menyorot baris aktif', () => {
    render(<PseudocodePanel operation="insert" activeLine={1} />)
    const lines = screen.getAllByRole('listitem')
    expect(lines).toHaveLength(PSEUDOCODE.insert.length)
    expect(lines[1]).toHaveAttribute('aria-current', 'step')
    expect(lines[0]).not.toHaveAttribute('aria-current')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/components/OperationForm.test.tsx src/components/PseudocodePanel.test.tsx`
Expected: FAIL karena komponen belum ada.

- [ ] **Step 3: Implementasi kedua komponen**

`OperationForm`: `<form>` dengan `<select aria-label="Operasi">` berisi insert/search/delete, `<input aria-label="Nilai" inputMode="numeric">`, tombol "Terapkan". Validasi: kosong → "Masukkan nilai terlebih dahulu."; bukan integer (`/^-?\d+$/`) → "Nilai harus bilangan bulat."; di luar -999..999 → "Nilai harus antara -999 dan 999.". Error dirender dengan `role="alert"`. Sukses memanggil `onSubmit` dan tidak mereset input.

`PseudocodePanel`: `<ol>` dengan satu `<li>` per baris `PSEUDOCODE[operation]`; baris aktif mendapat `aria-current="step"` dan class `pseudocode__line--active`.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/components/OperationForm.test.tsx src/components/PseudocodePanel.test.tsx`
Expected: PASS 5 test.

- [ ] **Step 5: Commit**

```bash
git add src/components
git commit -m "feat: operation form and pseudocode panel"
```

---

### Task 9: Kontrol playback

**Files:**
- Create: `src/components/Controls.tsx`, `src/components/Controls.test.tsx`

**Interfaces:**
- Consumes: —
- Produces:

```ts
export interface ControlsProps {
  index: number
  total: number
  isPlaying: boolean
  speed: number
  onPrev(): void
  onPlay(): void
  onPause(): void
  onNext(): void
  onSpeedChange(ms: number): void
}

export function Controls(props: ControlsProps): ReactElement
```

- [ ] **Step 1: Tulis test Controls yang gagal**

`src/components/Controls.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Controls } from './Controls'

const base = {
  index: 1,
  total: 5,
  isPlaying: false,
  speed: 700,
  onPrev: vi.fn(),
  onPlay: vi.fn(),
  onPause: vi.fn(),
  onNext: vi.fn(),
  onSpeedChange: vi.fn(),
}

describe('Controls', () => {
  beforeEach(() => vi.clearAllMocks())

  it('menampilkan posisi langkah', () => {
    render(<Controls {...base} />)
    expect(screen.getByText(/langkah 2 \/ 5/i)).toBeInTheDocument()
  })

  it('menonaktifkan prev di awal dan next di akhir', () => {
    const { rerender } = render(<Controls {...base} index={0} />)
    expect(screen.getByRole('button', { name: /sebelumnya/i })).toBeDisabled()
    rerender(<Controls {...base} index={4} />)
    expect(screen.getByRole('button', { name: /berikutnya/i })).toBeDisabled()
  })

  it('memanggil handler tombol', async () => {
    const user = userEvent.setup()
    render(<Controls {...base} />)
    await user.click(screen.getByRole('button', { name: /sebelumnya/i }))
    await user.click(screen.getByRole('button', { name: /putar/i }))
    await user.click(screen.getByRole('button', { name: /berikutnya/i }))
    expect(base.onPrev).toHaveBeenCalledOnce()
    expect(base.onPlay).toHaveBeenCalledOnce()
    expect(base.onNext).toHaveBeenCalledOnce()
  })

  it('mengubah kecepatan', async () => {
    const user = userEvent.setup()
    render(<Controls {...base} />)
    await user.selectOptions(screen.getByLabelText(/kecepatan/i), '350')
    expect(base.onSpeedChange).toHaveBeenCalledWith(350)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/components/Controls.test.tsx`
Expected: FAIL karena komponen belum ada.

- [ ] **Step 3: Implementasi `Controls`**

Tombol dengan teks/aria-label: "Langkah sebelumnya", "Putar", "Jeda", "Langkah berikutnya". Putar tampil saat `!isPlaying`, Jeda saat `isPlaying`. Prev disabled saat `index === 0`, next disabled saat `index >= total - 1`, keduanya disabled saat `total === 0`. Select "Kecepatan" berisi 1200 (Lambat), 700 (Normal), 350 (Cepat). Teks posisi: `Langkah ${index + 1} / ${total}`; saat total 0 tampilkan `Langkah 0 / 0`.

- [ ] **Step 4: Jalankan test**

Run: `npm test -- src/components/Controls.test.tsx`
Expected: PASS 4 test.

- [ ] **Step 5: Commit**

```bash
git add src/components
git commit -m "feat: playback controls"
```

---

### Task 10: Rangkaian App, styling, dan integration test

**Files:**
- Modify: `src/App.tsx`, `src/index.css`, `src/App.test.tsx`, `index.html`
- Create: `src/App.integration.test.tsx`

**Interfaces:**
- Consumes: `Bst` (Task 2–4), `usePlayback` (Task 6), `TreeView` (Task 7), `OperationForm`, `PseudocodePanel` (Task 8), `Controls` (Task 9).
- Produces: aplikasi lengkap.

- [ ] **Step 1: Tulis integration test yang gagal**

`src/App.integration.test.tsx`:

```tsx
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const finishPlayback = () => {
    for (let i = 0; i < 10; i++) {
      act(() => vi.advanceTimersByTime(700))
    }
  }

  it('menyisipkan tiga nilai dan menampilkannya di pohon', async () => {
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
    const { container } = render(<App />)
    const input = screen.getByLabelText(/nilai/i)
    for (const value of ['50', '30', '70']) {
      await user.clear(input)
      await user.type(input, value)
      await user.click(screen.getByRole('button', { name: /terapkan/i }))
      finishPlayback()
    }
    expect(container.querySelectorAll('[data-node-id]')).toHaveLength(3)
    expect(screen.getByText('50')).toBeInTheDocument()
  })

  it('menampilkan pesan langkah terakhir setelah delete', async () => {
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
    render(<App />)
    const input = screen.getByLabelText(/nilai/i)
    for (const value of ['50', '30', '70']) {
      await user.clear(input)
      await user.type(input, value)
      await user.click(screen.getByRole('button', { name: /terapkan/i }))
      finishPlayback()
    }
    await user.selectOptions(screen.getByLabelText(/operasi/i), 'delete')
    await user.clear(input)
    await user.type(input, '30')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    finishPlayback()
    expect(screen.getByText(/dihapus/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- src/App.integration.test.tsx`
Expected: FAIL karena App masih placeholder.

- [ ] **Step 3: Implementasi `App`**

- `const [bst] = useState(() => new Bst())` agar instance stabil.
- `const playback = usePlayback()`.
- `const [operation, setOperation] = useState<Operation>('insert')`.
- Handler submit: `const steps = bst[op](value); setOperation(op); playback.load(steps)`.
- Render: `<header>` dengan `<h1>Visualisasi BST</h1>` dan satu baris penjelasan; `<main>` dua kolom (form + pseudocode di kiri, pohon di kanan, kontrol di bawah).
- `TreeView` menerima `playback.step?.state ?? bst.getState()` dan `playback.step?.highlighted ?? []`.
- `PseudocodePanel` menerima `operation` dan `playback.step?.activeLine ?? 0`.
- Pesan langkah dirender di `<p aria-live="polite">{playback.step?.message ?? 'Pilih operasi untuk memulai.'}</p>`.
- `Controls` menerima state dan handler dari `playback`.
- Di `index.html`: set `<html lang="id">`, `<title>Visualisasi BST</title>`, dan hapus link favicon Vite yang sudah dihapus di Task 1.

- [ ] **Step 4: Styling**

`src/index.css`: dark slate (`#0f172a` background, `#e2e8f0` text), panel `#1e293b`, node normal `#334155` dengan stroke `#94a3b8`, node sorot `#f59e0b` dengan teks `#0f172a`, transisi `fill 150ms`. Grid dua kolom di atas 900px, satu kolom di bawahnya. SVG `width: 100%`, `max-height: 60vh`. Tambahkan `:focus-visible` outline untuk input/tombol dan `@media (prefers-reduced-motion: reduce)` untuk mematikan transisi.

- [ ] **Step 5: Jalankan semua test**

Run: `npm test`
Expected: PASS seluruh test (smoke, engine, layout, playback, komponen, integrasi).

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: wire bst visualizer app"
```

---

### Task 11: Verifikasi akhir dan README

**Files:**
- Create: `README.md`
- Modify: `package.json` (jika perlu metadata)

**Interfaces:**
- Consumes: seluruh aplikasi.
- Produces: repo siap dipublikasikan.

- [ ] **Step 1: Verifikasi build dan test**

Run: `npm test`
Expected: semua PASS.

Run: `npm run build`
Expected: sukses; folder `dist/` terbentuk.

Run: `npm run preview`
Manual check: buka URL preview, lalu:
1. Insert 50, 30, 70 → tiga node tampil, pesan dan pseudocode berubah.
2. Search 30 → jalur disorot, pesan "ditemukan".
3. Delete 50 → successor menggantikan root, urutan in-order tetap benar.
4. Play/pause/next/prev dan pilihan kecepatan bekerja.
5. Perkecil lebar browser ke ±375px → layout satu kolom, tidak ada horizontal scroll.

- [ ] **Step 2: Tulis README**

Isi wajib: judul, deskripsi satu paragraf, fitur, stack, cara menjalankan (`npm install`, `npm run dev`, `npm test`, `npm run build`), struktur folder singkat, roadmap (graph BFS/DFS, AVL), dan bagian "Deploy" berisi instruksi manual Vercel/Netlify/GitHub Pages.

- [ ] **Step 3: Commit**

```bash
git add README.md package.json
git commit -m "docs: add readme and usage guide"
```

- [ ] **Step 4 (opsional, butuh konfirmasi pengguna): publikasikan ke GitHub**

```bash
gh repo create strukdat-visualizer --public --source=. --remote=origin --push
```

Jangan jalankan langkah ini tanpa persetujuan pengguna.

---

## Catatan Eksekusi

- Urutan task ketat: engine dulu (Task 2–6), lalu UI (Task 7–10). UI bergantung pada signature engine.
- Setiap task harus hijau sebelum lanjut; jangan menumpuk beberapa task dalam satu commit.
- Lingkungan NTFS sudah diverifikasi: `npm install` dengan `bin-links=false`, `npm run dev`, `npm test`, dan `npm run build` bekerja. Jangan menghapus `.npmrc`.
- Jangan memakai `npx` untuk vitest/vite/tsc; panggil lewat script npm yang sudah diarahkan ke `node_modules`.
- Jika test playback berkedip karena timer, pastikan `vi.useFakeTimers()` dipasang sebelum `renderHook` dan semua advance dibungkus `act`.
- Jangan menambah graph/AVL di MVP; itu roadmap, bukan scope.
