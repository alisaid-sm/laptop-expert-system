<script setup>
import { ref } from 'vue'
import { supabase, muat, status } from './store'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Login from './Login.vue'
import Dashboard from './Dashboard.vue'
import Crud from './Crud.vue'
import Konsultasi from './Konsultasi.vue'

const menu = { dashboard: 'Dashboard', kerusakan: 'Kerusakan', gejala: 'Gejala', aturan: 'Aturan', konsultasi: 'Konsultasi' }
const route = useRoute()
const halaman = computed(() => route.name ?? 'dashboard')
muat()

const admin = ref(false)
supabase.auth.onAuthStateChange((_, sesi) => (admin.value = !!sesi))
const keluar = () => supabase.auth.signOut()
</script>

<template>
  <div class="min-h-screen md:flex">
    <nav class="sidebar">
      <b class="brand">Pakar Laptop</b>
      <RouterLink v-for="(label, k) in menu" :key="k" :to="{ name: k }" :class="{ aktif: halaman === k }">
        {{ label }}
      </RouterLink>
      <RouterLink v-if="admin" to="/" class="keluar" @click="keluar">Keluar</RouterLink>
    </nav>

    <main class="flex-1 min-w-0 w-full">
      <h1>{{ menu[halaman] }}</h1>
      <p v-if="status" class="box pesan">{{ status }}</p>
      <Dashboard v-else-if="halaman === 'dashboard'" />
      <Konsultasi v-else-if="halaman === 'konsultasi'" />
      <Login v-else-if="!admin" />
      <Crud v-else :key="halaman" :tabel="halaman" />
    </main>
  </div>
</template>
