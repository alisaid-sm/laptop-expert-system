<script setup>
import { db, riwayat } from './store'
defineProps({ nama: String })
</script>

<template>
  <div v-if="nama === 'beranda'" class="box">
    <p>Sistem pakar ini membantu diagnosis awal kerusakan hardware laptop dengan metode Forward Chaining dan Certainty Factor.</p>
    <RouterLink class="btn" to="/konsultasi">Mulai konsultasi</RouterLink>
  </div>
  <template v-else-if="nama === 'informasi'">
    <div v-for="k in db.kerusakan" :key="k.id" class="box">
      <h3>{{ k.kode }} - {{ k.nama }}</h3><p>{{ k.deskripsi }}</p><p><b>Penanganan awal:</b> {{ k.solusi }}</p>
    </div>
  </template>
  <template v-else>
    <div v-if="!riwayat.length" class="box">Belum ada konsultasi di perangkat ini.</div>
    <div v-for="r in riwayat" :key="r.waktu" class="box">
      <h3>{{ new Date(r.waktu).toLocaleString('id-ID') }}</h3>
      <p v-for="h in r.hasil" :key="h.nama">{{ h.nama }}: <b>{{ h.persen }}%</b></p>
    </div>
  </template>
</template>
