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
