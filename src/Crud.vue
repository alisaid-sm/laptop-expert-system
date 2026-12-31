<script setup>
import { ref } from 'vue'
import { db, supabase, muat } from './store'
const props = defineProps({ tabel: String })

const skema = {
  kerusakan: { kode: 'Kode', nama: 'Jenis kerusakan', deskripsi: 'Deskripsi', solusi: 'Solusi' },
  gejala: { kode: 'Kode', nama: 'Gejala' },
  aturan: { gejala_kode: 'Gejala (IF)', kerusakan_kode: 'Kerusakan (THEN)', cf_pakar: 'CF pakar (0 - 1)' }
}
const relasi = { gejala_kode: 'gejala', kerusakan_kode: 'kerusakan' }
const kolom = skema[props.tabel]
const form = ref({})
const lama = ref('')
const pesan = ref('')

function batal() { form.value = {}; lama.value = '' }
function edit(r) { form.value = { ...r }; lama.value = r.id; pesan.value = ''; scrollTo(0, 0) }

// kirim perubahan ke Supabase, lalu muat ulang data
async function kirim(query, sukses) {
  const { data, error } = await query.select()
  if (error) pesan.value = { 23505: 'Kode atau pasangan gejala dan kerusakan sudah ada.',
    23503: 'Data masih dipakai di aturan atau riwayat konsultasi.' }[error.code] || error.message
  else if (!data.length) pesan.value = 'Tidak ada data yang berubah. Coba login ulang.'
  else { await muat(); batal(); pesan.value = sukses }
}

const idDari = (t, kode) => db[t].find(x => x.kode === kode)?.id
const kunci = 'id_' + props.tabel

// ubah isian form menjadi nama kolom di database
function baris(d) {
  if (props.tabel === 'aturan')
    return { id_gejala: idDari('gejala', d.gejala_kode), id_kerusakan: idDari('kerusakan', d.kerusakan_kode), cf_pakar: d.cf_pakar }
  const b = { ['kode_' + props.tabel]: d.kode, ['nama_' + props.tabel]: d.nama }
  return props.tabel === 'kerusakan' ? { ...b, deskripsi: d.deskripsi, solusi: d.solusi } : b
}

function simpan() {
  const data = { ...form.value }
  for (const k in kolom) if (typeof data[k] === 'string') data[k] = data[k].trim()
  if (Object.keys(kolom).some(k => data[k] === undefined || data[k] === ''))
    return (pesan.value = 'Semua kolom wajib diisi.')
  const t = supabase.from(props.tabel)
  if (lama.value) kirim(t.update(baris(data)).eq(kunci, lama.value), 'Data diperbarui.')
  else kirim(t.insert(baris(data)), 'Data ditambahkan.')
}

function hapus(r) {
  if (confirm(`Hapus data ${r.kode}?`))
    kirim(supabase.from(props.tabel).delete().eq(kunci, r.id), 'Data dihapus.')
}
</script>

<template>
  <div v-if="pesan" class="box pesan">{{ pesan }}</div>
  <form class="box" @submit.prevent="simpan">
    <h3>{{ lama ? 'Edit data' : 'Tambah data' }}</h3>
    <label v-for="(label, k) in kolom" :key="k">{{ label }}
      <select v-if="relasi[k]" v-model="form[k]" required>
        <option v-for="o in db[relasi[k]]" :key="o.kode" :value="o.kode">{{ o.kode }} - {{ o.nama }}</option>
      </select>
      <textarea v-else-if="k === 'solusi' || k === 'deskripsi'" v-model="form[k]" rows="3" required></textarea>
      <input v-else-if="k === 'cf_pakar'" v-model.number="form[k]" type="number" min="0" max="1" step="0.01" required>
      <input v-else v-model="form[k]" required>
    </label>
    <button>Simpan</button> <button v-if="lama" type="button" @click="batal">Batal</button>
  </form>
  <div class="box">
    <table>
      <tr><th v-for="label in kolom" :key="label">{{ label }}</th><th>Aksi</th></tr>
      <tr v-for="r in db[tabel]" :key="r.kode">
        <td v-for="(label, k) in kolom" :key="k">{{ r[k] }}</td>
        <td style="white-space:nowrap"><button @click="edit(r)">Edit</button> <button class="hapus" @click="hapus(r)">Hapus</button></td>
      </tr>
    </table>
  </div>
</template>
