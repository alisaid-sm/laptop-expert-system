<script setup>

import { useRouter } from 'vue-router'
import { umum, khusus } from './router'
import Halaman from './Halaman.vue'
import DataAdmin from './DataAdmin.vue'
import { supabase, muat, status } from './store'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Login from './Login.vue'
import Dashboard from './Dashboard.vue'
import Crud from './Crud.vue'
import Konsultasi from './Konsultasi.vue'

const route = useRoute()
const halaman = computed(() => route.name ?? 'beranda')
muat()

const router = useRouter()
const areaAdmin = computed(() => route.path.startsWith('/admin'))
const menu = computed(() => !areaAdmin.value ? umum : halaman.value === 'login' ? {} : khusus)

// pindah halaman setelah login atau logout
supabase.auth.onAuthStateChange(event => {
  if (event === 'SIGNED_IN' && halaman.value === 'login') router.replace({ name: 'dashboard' })
  if (event === 'SIGNED_OUT' && areaAdmin.value) router.replace({ name: 'login' })
})
const keluar = () => supabase.auth.signOut()
</script>

<template>
  <div class="min-h-screen md:flex">
    <nav class="sidebar">
      <b class="brand">Pakar Laptop</b>
      <RouterLink v-for="(label, k) in menu" :key="k" :to="{ name: k }" :class="{ aktif: halaman === k }">
        {{ label }}
      </RouterLink>
      <RouterLink v-if="!areaAdmin" to="/admin" class="keluar">Admin</RouterLink>
      <RouterLink v-else-if="halaman === 'login'" to="/" class="keluar">Kembali ke situs</RouterLink>
      <a v-else href="#" class="keluar" @click.prevent="keluar">Keluar</a>
    </nav>

    <main class="flex-1 min-w-0 w-full">
      <h1>{{ { ...umum, ...khusus }[halaman] ?? 'Login Admin' }}</h1>
      <p v-if="status" class="box pesan">{{ status }}</p>
      <Konsultasi v-else-if="halaman === 'konsultasi'" />
      <Halaman v-else-if="halaman in umum" :nama="halaman" />
      <Login v-else-if="halaman === 'login'" />
      <Dashboard v-else-if="halaman === 'dashboard'" />
      <DataAdmin v-else-if="halaman.startsWith('data-')" :key="halaman" :jenis="halaman" />
      <Crud v-else :key="halaman" :tabel="halaman" />
    </main>
  </div>
</template>
