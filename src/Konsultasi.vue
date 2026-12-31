<script setup>
import { ref } from 'vue'
import { db, supabase, riwayat } from './store'
import { diagnosa } from './cf'

const skala = [[0, 'Tidak dialami / tidak yakin'], [0.2, 'Sedikit yakin'], [0.4, 'Cukup yakin'],
  [0.6, 'Yakin'], [0.8, 'Sangat yakin'], [1, 'Pasti']]
const fakta = ref({})
const output = ref(null)
const pesan = ref('')

const contoh = {
  'Kasus 1: RAM': { G01: 0.6, G02: 0.8, G03: 1 },
  'Kasus 2: Majemuk': { G06: 0.4, G10: 0.8, G11: 0.6, G12: 0.8, G13: 0.6, G14: 0.4 }
}
function isiOtomatis(nilai) {
  fakta.value = { ...nilai }
  pesan.value = ''
}

function proses() {
  if (!db.gejala.some(g => fakta.value[g.kode])) return (pesan.value = 'Pilih minimal satu gejala.')
  pesan.value = ''
  output.value = diagnosa(fakta.value, db.aturan)
  scrollTo(0, 0)
  catat(output.value.hasil)
}

// simpan ke database dan ke riwayat perangkat ini
async function catat(hasil) {
  if (!hasil.length) return
  riwayat.unshift({ waktu: Date.now(), hasil: hasil.map(h => ({ nama: cari('kerusakan', h.kode).nama, persen: (h.nilai * 100).toFixed(2) })) })
  riwayat.splice(20)
  try { localStorage.setItem('riwayat', JSON.stringify(riwayat)) } catch {}
  const { error } = await supabase.rpc('simpan_konsultasi', {
    p_detail: db.gejala.filter(g => fakta.value[g.kode]).map(g => ({ id_gejala: g.id, cf_user: fakta.value[g.kode] })),
    p_hasil: hasil.map(h => ({ id_kerusakan: cari('kerusakan', h.kode).id, cf_akhir: +h.nilai.toFixed(6) }))
  })
  if (error) pesan.value = 'Hasil tampil, tetapi gagal disimpan: ' + error.message
}
function ulang() { fakta.value = {}; output.value = null }
const cari = (t, kode) => db[t].find(x => x.kode === kode)
const persen = v => (v * 100).toFixed(2) + '%'
</script>

<template>
  <form v-if="!output" class="box" @submit.prevent="proses">
    <p v-if="pesan" class="pesan">{{ pesan }}</p>
    <p>
      Isi otomatis:
      <button class="mr-1" v-for="(nilai, nama) in contoh" :key="nama" type="button" @click="isiOtomatis(nilai)">
        {{ nama }}
      </button>
      <button type="button" @click="isiOtomatis({})">Kosongkan</button>
    </p>
    <table>
      <tr><th>Gejala yang dialami</th><th>Tingkat keyakinan</th></tr>
      <tr v-for="g in db.gejala" :key="g.kode">
        <td>{{ g.kode }} - {{ g.nama }}</td>
        <td><select v-model="fakta[g.kode]">
          <option :value="undefined">Pilih jika dialami</option>
          <option v-for="[v, label] in skala" :key="v" :value="v">{{ label }}</option>
        </select></td>
      </tr>
    </table>
    <p><button>Lihat diagnosis</button></p>
  </form>

  <template v-else>
    <p v-if="pesan" class="box pesan">{{ pesan }}</p>
    <div v-if="!output.hasil.length" class="box">Diagnosis tidak dapat ditentukan.</div>
    <template v-else>
      <div class="box pesan">
        <h2>{{ cari('kerusakan', output.hasil[0].kode).nama }} ({{ persen(output.hasil[0].nilai) }})</h2>
        <p><b>Penanganan awal:</b> {{ cari('kerusakan', output.hasil[0].kode).solusi }}</p>
        <small>Hasil ini perlu dikonfirmasi lewat pemeriksaan teknisi.</small>
      </div>
      <div class="box">
        <h3>Semua kemungkinan</h3>
        <table>
          <tr v-for="h in output.hasil" :key="h.kode">
            <td>{{ h.kode }} - {{ cari('kerusakan', h.kode).nama }}</td>
            <td><meter :value="h.nilai"></meter></td><td>{{ persen(h.nilai) }}</td>
          </tr>
        </table>
      </div>
      <div class="box">
        <h3>Rincian perhitungan</h3>
        <table>
          <tr><th>Aturan</th><th>Gejala</th><th>Kerusakan</th><th>CF pakar</th><th>CF user</th><th>CF gejala</th></tr>
          <tr v-for="r in output.rincian" :key="r.kode">
            <td>{{ r.kode }}</td><td>{{ r.gejala_kode }} - {{ cari('gejala', r.gejala_kode).nama }}</td>
            <td>{{ r.kerusakan_kode }}</td><td>{{ r.cf_pakar }}</td><td>{{ r.cf_user }}</td><td>{{ +r.cf_gejala.toFixed(4) }}</td>
          </tr>
        </table>
      </div>
    </template>
    <button class="mt-1" @click="ulang">Konsultasi lagi</button>
  </template>
</template>
