import { createRouter, createWebHistory } from 'vue-router'

const kosong = { render: () => null }
const nama = ['dashboard', 'kerusakan', 'gejala', 'aturan', 'konsultasi']

export default createRouter({
  history: createWebHistory(),
  routes: [
    ...nama.map(n => ({ path: n === 'dashboard' ? '/' : `/${n}`, name: n, component: kosong })),
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
