// Mesin inferensi: Forward Chaining + Certainty Factor
// fakta = { kode_gejala: cf_user }
export function diagnosa(fakta, aturan) {
  const total = {};
  const rincian = [];
  for (const r of [...aturan].sort((a, b) => a.kode.localeCompare(b.kode))) {
    // Forward Chaining: aturan aktif jika premisnya ada di fakta
    const cfUser = fakta[r.gejala_kode];
    if (!cfUser) continue;

    // CF gejala = CF pakar x CF user
    const cf = r.cf_pakar * cfUser;

    // CF kombinasi = CF1 + CF2 x (1 - CF1)
    const lama = total[r.kerusakan_kode] ?? 0;
    total[r.kerusakan_kode] = lama + cf * (1 - lama);

    rincian.push({ ...r, cf_user: cfUser, cf_gejala: cf });
  }
  // nilai tertinggi = diagnosis utama
  const hasil = Object.entries(total)
    .map(([kode, nilai]) => ({ kode, nilai }))
    .sort((a, b) => b.nilai - a.nilai);
  return { hasil, rincian };
}
