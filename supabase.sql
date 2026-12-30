-- Jalankan sekali di Supabase: SQL Editor
create table kerusakan (kode text primary key, nama text not null, solusi text not null);
create table gejala (kode text primary key, nama text not null);
create table aturan (
  kode text primary key,
  gejala_kode text not null references gejala(kode) on update cascade,
  kerusakan_kode text not null references kerusakan(kode) on update cascade,
  cf_pakar numeric(3,2) not null check (cf_pakar between 0 and 1),
  unique (gejala_kode, kerusakan_kode)
);

insert into kerusakan (kode,nama,solusi) values
('K01','Kerusakan RAM','Matikan laptop, lepas dan pasang ulang modul RAM, bersihkan bagian kontaknya dengan cara yang sesuai, lalu uji modul satu per satu.'),
('K02','Kerusakan Motherboard dan IC Power','Periksa adaptor dan baterai, serta pastikan sumber daya berfungsi. Jika laptop tetap mati total, bawa ke teknisi untuk pemeriksaan lebih lanjut.'),
('K03','Kerusakan Layar LCD/GPU','Hubungkan laptop ke monitor eksternal untuk membedakan masalah pada layar atau GPU. Jika masalah berlanjut, periksakan di tempat servis.'),
('K04','Kerusakan Sistem Pendingin (Cooling System)','Bersihkan ventilasi dan kipas, gunakan laptop pada permukaan datar, serta pertimbangkan pemeriksaan kipas dan penggantian thermal paste oleh teknisi.'),
('K05','Kerusakan Media Penyimpanan (HDD/SSD)','Segera cadangkan data penting, periksa kondisi media penyimpanan (misalnya informasi S.M.A.R.T.), dan hindari penggunaan berat sampai drive diperiksa.');

insert into gejala (kode,nama) values
('G01','Laptop menyala, tetapi gagal melakukan proses booting atau masuk ke sistem'),
('G02','Muncul layar biru (blue screen/BSOD)'),
('G03','Bunyi beep berulang saat laptop dinyalakan'),
('G04','Laptop mati total (no power)'),
('G05','Indikator charger tidak merespons'),
('G06','Laptop sering mati mendadak'),
('G07','Laptop menyala dan proses booting berjalan, tetapi layar tidak menampilkan gambar'),
('G08','Garis horizontal atau vertikal pada layar'),
('G09','Tampilan layar pecah (artifact)'),
('G10','Bodi laptop sangat panas'),
('G11','Suara kipas bising'),
('G12','Laptop mengalami shutdown otomatis akibat panas berlebih'),
('G13','Proses booting sangat lambat'),
('G14','Sistem sering mengalami freezing atau hang'),
('G15','Drive atau partisi gagal terbaca');

insert into aturan (kode,gejala_kode,kerusakan_kode,cf_pakar) values
('R01','G01','K01',0.6),
('R02','G02','K01',0.6),
('R03','G03','K01',0.8),
('R04','G04','K02',0.8),
('R05','G05','K02',0.6),
('R06','G06','K02',0.4),
('R07','G07','K03',0.6),
('R08','G08','K03',0.8),
('R09','G09','K03',0.8),
('R10','G10','K04',0.6),
('R11','G11','K04',0.4),
('R12','G12','K04',0.8),
('R13','G13','K05',0.4),
('R14','G14','K05',0.6),
('R15','G15','K05',0.8);

-- Semua orang boleh membaca, hanya admin yang login boleh mengubah
alter table kerusakan enable row level security;
grant select on kerusakan to anon;
grant select, insert, update, delete on kerusakan to authenticated;
create policy "baca kerusakan" on kerusakan for select using (true);
create policy "kelola kerusakan" on kerusakan for all to authenticated using (true) with check (true);
alter table gejala enable row level security;
grant select on gejala to anon;
grant select, insert, update, delete on gejala to authenticated;
create policy "baca gejala" on gejala for select using (true);
create policy "kelola gejala" on gejala for all to authenticated using (true) with check (true);
alter table aturan enable row level security;
grant select on aturan to anon;
grant select, insert, update, delete on aturan to authenticated;
create policy "baca aturan" on aturan for select using (true);
create policy "kelola aturan" on aturan for all to authenticated using (true) with check (true);
