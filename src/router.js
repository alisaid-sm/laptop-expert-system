import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from './store'

const kosong = { render: () => null }
export const umum = { beranda: 'Beranda', informasi: 'Informasi Kerusakan', konsultasi: 'Konsultasi', riwayat: 'Riwayat Konsultasi' }
export const khusus = { dashboard: 'Dashboard', kerusakan: 'Kerusakan', gejala: 'Gejala', aturan: 'Aturan',
  'data-konsultasi': 'Data Konsultasi', 'data-hasil': 'Data Hasil Diagnosis' }

const rute = (name, path) => ({ name, path, component: kosong })

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...Object.keys(umum).map(n => rute(n, n === 'beranda' ? '/' : `/${n}`)),
    rute('login', '/admin/login'),
    ...Object.keys(khusus).map(n => rute(n, n === 'dashboard' ? '/admin' : `/admin/${n}`)),
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

// semua halaman /admin wajib login
router.beforeEach(async to => {
  if (!to.path.startsWith('/admin')) return
  const { data } = await supabase.auth.getSession()
  if (!data.session && to.name !== 'login') return { name: 'login' }
  if (data.session && to.name === 'login') return { name: 'dashboard' }
})

export default router
