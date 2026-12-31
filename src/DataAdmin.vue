<script setup>
import { ref } from 'vue'
import { supabase } from './store'
const props = defineProps({ jenis: String })
const hasil = props.jenis === 'data-hasil'
const kepala = ['ID', 'Tanggal', ...(hasil ? ['Kerusakan', 'CF akhir', 'Persentase'] : ['Gejala', 'CF user', 'CF gejala'])]
const baris = ref([])
const pesan = ref('Memuat data...')

supabase.from(hasil ? 'hasil_diagnosa' : 'detail_konsultasi')
  .select('*, konsultasi(tanggal_konsultasi), ' + (hasil ? 'kerusakan(nama_kerusakan)' : 'gejala(kode_gejala, nama_gejala)'))
  .order('id_konsultasi', { ascending: false }).limit(200)
  .then(({ data, error }) => {
    pesan.value = error ? error.message : data.length ? '' : 'Belum ada data.'
    baris.value = (data || []).map(d => [d.id_konsultasi, new Date(d.konsultasi.tanggal_konsultasi).toLocaleString('id-ID'),
      ...(hasil ? [d.kerusakan.nama_kerusakan, d.cf_akhir, d.persentase + '%']
        : [`${d.gejala.kode_gejala} - ${d.gejala.nama_gejala}`, d.cf_user, d.cf_gejala])])
  })
</script>

<template>
  <div class="box">
    <p v-if="pesan">{{ pesan }}</p>
    <table v-else>
      <tr><th v-for="k in kepala" :key="k">{{ k }}</th></tr>
      <tr v-for="(b, i) in baris" :key="i"><td v-for="(v, j) in b" :key="j">{{ v }}</td></tr>
    </table>
  </div>
</template>
