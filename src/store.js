// Koneksi Supabase dan data yang dipakai semua halaman
import { createClient } from '@supabase/supabase-js'
import { reactive, ref } from 'vue'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY)
export const db = reactive({ kerusakan: [], gejala: [], aturan: [] })
export const status = ref('Memuat data...')

export async function muat() {
  for (const t in db) {
    const { data, error } = await supabase.from(t).select('*').order('kode')
    if (error) return (status.value = 'Gagal memuat data: ' + error.message)
    db[t] = data
  }
  status.value = ''
}
