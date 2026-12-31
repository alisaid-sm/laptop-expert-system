// Koneksi Supabase dan data yang dipakai semua halaman
import { createClient } from '@supabase/supabase-js'
import { reactive, ref } from 'vue'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY)
export const db = reactive({ kerusakan: [], gejala: [], aturan: [] })
export const status = ref('Memuat data...')

export const riwayat = reactive((() => {
  try { return JSON.parse(localStorage.getItem('riwayat')) || [] } catch { return [] }
})())

export async function muat() {
  const hasil = await Promise.all(['kerusakan', 'gejala', 'aturan'].map(t => supabase.from(t).select('*')))
  const gagal = hasil.find(h => h.error)
  if (gagal) return (status.value = 'Gagal memuat data: ' + gagal.error.message)
  const [k, g, a] = hasil.map(h => h.data)
  const urut = (x, y) => x.kode.localeCompare(y.kode, undefined, { numeric: true })
  db.kerusakan = k.map(r => ({ id: r.id_kerusakan, kode: r.kode_kerusakan, nama: r.nama_kerusakan, deskripsi: r.deskripsi, solusi: r.solusi })).sort(urut)
  db.gejala = g.map(r => ({ id: r.id_gejala, kode: r.kode_gejala, nama: r.nama_gejala })).sort(urut)
  db.aturan = a.map(r => ({ id: r.id_aturan, kode: 'R' + String(r.id_aturan).padStart(2, '0'),
    gejala_kode: db.gejala.find(x => x.id === r.id_gejala).kode,
    kerusakan_kode: db.kerusakan.find(x => x.id === r.id_kerusakan).kode, cf_pakar: r.cf_pakar })).sort(urut)
  status.value = ''
}
