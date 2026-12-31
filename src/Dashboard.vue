<script setup>
import { db } from './store'
const kartu = { kerusakan: 'Jenis kerusakan', gejala: 'Gejala', aturan: 'Aturan IF-THEN' }
</script>

<template>
  <div class="stats">
    <div class="box" v-for="(label, t) in kartu" :key="t">
      <strong>{{ db[t].length }}</strong>{{ label }}<br><RouterLink :to="'/admin/' + t">Kelola data</RouterLink>
    </div>
  </div>
  <div class="box">
    <p>Sistem pakar diagnosis kerusakan hardware laptop dengan Forward Chaining dan Certainty Factor.</p>
    <RouterLink class="btn" to="/konsultasi">Mulai konsultasi</RouterLink>
  </div>
</template>
