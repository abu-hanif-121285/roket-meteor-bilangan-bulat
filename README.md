# ROKET METEOR BILANGAN BULAT

**Hitung Angkanya, Hindari Meteornya, Taklukkan Galaksi!**

Game edukasi operasi bilangan bulat berbasis React, TypeScript, Vite, dan Tailwind CSS. Desain galaksi terinspirasi dari referensi, dengan papan kotak zigzag, astronaut kartun berwarna, roket, meteor, dan audio sintetis. Seluruh permainan dikelola secara lokal: tidak membutuhkan akun, backend, server multiplayer, API key, atau database online.

**Created by Wiyanto Abu Hanif**

## Instalasi dan menjalankan

Persyaratan: Node.js 20.19+ atau 22.12+ dan npm.

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

## Build produksi

```bash
npm run build
npm run preview
```

Hasil produksi berada di `dist/`. Plugin single-file menyatukan JavaScript dan CSS ke `dist/index.html`. Gambar (WebP) dan font ikut tertanam di berkas itu, sehingga tidak ada aset yang hilang ketika dipindahkan. Service worker disalin dari `public/sw.js`.

## Hosting GitHub Pages

Proyek ini dapat di-host sebagai website statis di GitHub Pages. Tidak memerlukan backend, database, maupun API key.

### Deploy otomatis (disarankan)

1. Buat repository GitHub baru.
2. Ekstrak ZIP ini, lalu unggah **seluruh isi folder proyek** ke root repository (pastikan `package.json`, `index.html`, `src/`, dan `.github/` berada langsung di root).
3. Push ke branch `main`.
4. Buka **Settings → Pages** pada repository.
5. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
6. Buka tab **Actions** dan tunggu workflow **Deploy Roket Meteor Bilangan Bulat to GitHub Pages** selesai dengan status berhasil.
7. Buka URL GitHub Pages yang ditampilkan pada deployment.

Workflow `.github/workflows/deploy.yml` akan menjalankan `npm ci`, membangun aplikasi dengan `npm run build`, lalu menerbitkan folder `dist/`. Konfigurasi Vite menggunakan path relatif agar file JavaScript, CSS, gambar, dan service worker tetap dapat ditemukan pada URL proyek GitHub Pages (misalnya `https://username.github.io/nama-repository/`).

### Build dan jalankan secara lokal

```bash
npm ci
npm run dev
```

Untuk menguji hasil build produksi:

```bash
npm run build
npm run preview
```

Folder hasil build berada di `dist/`. Jangan mengunggah `node_modules/`; GitHub Actions akan memasang dependensi dari `package-lock.json`.

## Cara bermain

1. Klik **Mainkan Game**.
2. Pilih 2–10 pemain. Isi nama dan pilih warna, lalu klik gambar astronaut untuk mengganti karakter laki-laki/perempuan.
3. Klik **MULAI PERMAINAN**. Semua astronaut mulai di angka 0 dengan 5 nyawa.
4. Setiap giliran: **ACAK OPERASI** → **AMBIL KARTU** → hitung → **JAWAB**.
5. Operasi + dan − diacak independen dengan peluang 50:50. Nilai kartu diacak independen dari −15…−1 dan +1…+15, masing-masing 1/30. Kartu boleh muncul berulang dan tidak ada kartu nol.
6. Jawaban benar menggerakkan astronaut sesuai hasil perhitungan. Jawaban salah mengurangi satu nyawa. Jawaban hanya dapat dikirim satu kali per giliran.
7. Berhenti tepat pada roket untuk naik. Berhenti tepat pada meteor untuk mundur tanpa kehilangan nyawa.
8. Hasil di luar −100…+100 tidak menggerakkan astronaut. Nol diperbolehkan.
9. Klik **GILIRAN BERIKUTNYA** dan berikan perangkat kepada pemain berikutnya. Pemain gugur otomatis dilewati.
10. Menang dengan mencapai tepat +100, atau menjadi satu-satunya astronaut yang masih aktif.

## Roket dan meteor

| Roket (jet biru) | Tujuan | Meteor (api oranye) | Tujuan |
|---|---|---|---|
| 85 | +100 | 95 | +75 |
| 50 | +76 | 66 | +46 |
| −5 | +15 | 35 | +15 |
| −31 | −11 | 10 | −3 |
| −45 | −25 | −6 | −26 |
| | | −56 | −76 |
| | | −70 | −90 |

Titik awal tidak saling berbagi. Titik akhir tidak menjadi titik awal efek lain, sehingga tidak ada rantai atau siklus efek tak berujung.

## Papan dan navigasi

- 201 kotak unik, −100 sampai +100, dalam 10 kolom.
- Angka 0 adalah bilah lebar di tengah: 10 baris positif zigzag ke atas, 10 baris negatif zigzag ke bawah.
- Bilangan negatif biru, positif hijau, nol putih, dan +100 emas.
- Klik kotak untuk melihat informasi dan tujuan roket/meteor.
- Di layar lebar seluruh permainan tampil dalam satu layar 16:9. Di ponsel, papan bisa digeser dan diperbesar/diperkecil.
- Semua astronaut yang berada pada kotak yang sama ditampilkan dalam susunan mini tanpa saling menutupi.
- Klik kartu pemain untuk melihat status dan statistik misi.

## Materi dan evaluasi

Menu **Belajar Bilangan Bulat** berisi 10 modul: positif, negatif, nol, garis bilangan, penjumlahan positif/negatif, pengurangan, pengurangan negatif, operasi campuran, dan hasil positif/negatif/nol. Simulasi garis bilangan dapat dijalankan dengan posisi, operasi, dan nilai kartu bebas. Tersedia 5 soal latihan cepat dengan pembahasan.

Menu **Statistik** menampilkan permainan, kemenangan, kekalahan, benar, salah, akurasi, operasi, kartu, roket, meteor, dan insight belajar per pemain. Data dapat diekspor ke CSV. **Hasil Permainan** berisi riwayat misi yang selesai.

## Penyimpanan dan offline

- Autosave menggunakan `localStorage` dengan kunci `rocket-meteor-adventure-v1`.
- Misi tersimpan mencakup pemain, avatar, posisi, nyawa, giliran, operasi, kartu, hasil, dan riwayat jawaban.
- Setelah refresh, misi aktif langsung dipulihkan. Tombol **LANJUTKAN** tersedia di setup dan pengaturan.
- Tombol **SIMPAN PERMAINAN** di Pengaturan menyimpan secara eksplisit dan menampilkan konfirmasi.
- Reset misi memerlukan konfirmasi dan tidak menghapus statistik lama.
- Statistik disimpan berdasarkan nama pemain, tidak bergantung pada akun.
- Service worker meng-cache halaman produksi setelah kunjungan pertama. Setelah aplikasi dimuat, game dapat dimainkan tanpa koneksi. Font ikut tertanam, jadi tampilan offline sama.
- Audio menggunakan Web Audio API: musik sintetis dan efek operasi, kartu, benar, salah, roket, meteor, dan kemenangan. Tidak ada file audio eksternal.

## Struktur proyek

```text
src/
  App.tsx                  Aplikasi utama dan navigasi
  game.ts                  Mesin permainan dan reducer murni
  game.test.ts             Pengujian aturan matematika dan giliran
  data.ts                  Warna astronaut dan materi pembelajaran
  audio.ts                 Musik dan efek suara sintetis
  index.css                Gaya jendela (materi, statistik, dll.)
  stage.css                Gaya layar permainan utama
  useStage.ts              Skala layar 16:9 / susunan ponsel
  assets/                  Gambar WebP siap pakai
  main.tsx                 Entry point dan registrasi service worker
  components/
    Board.tsx              Papan 201 kotak, zoom, astronaut
    Controls.tsx           Panel operasi, kartu, jawaban, pemain
    Modal.tsx              Dialog aksesibel dengan fokus keyboard
    SpaceArt.tsx           Gambar astronaut, roket, meteor, logo, latar
    NavIcons.tsx           Ikon menu
  pages/
    Setup.tsx              Setup 2–10 pemain dan avatar
    Learn.tsx              Materi, simulasi, latihan cepat
    Stats.tsx              Statistik, insight, riwayat, ekspor CSV
    Info.tsx               Petunjuk, pengaturan, kemenangan, splash
public/
  sw.js                    Cache offline
art/                       Gambar sumber (latar hijau)
scripts/
  process-art.mjs          Membuat ulang src/assets dari art/
  browser-check.mjs        Pengujian browser dan screenshot
```

## Pengujian

```bash
npx tsc --noEmit
npx tsx --test src/game.test.ts
npx playwright install chromium
npx playwright install-deps chromium
npm run dev
# Terminal lain:
node scripts/browser-check.mjs
```

Suite aturan menguji 201 kotak unik, 2/5/10 pemain, pengacakan independen, seluruh 60 kombinasi operasi/kartu, contoh bilangan negatif, nol, jawaban benar/salah, nyawa, eliminasi, roket, meteor, batas papan, kemenangan, pergantian giliran, dan statistik. Pemeriksaan browser menguji setup, pengacakan, jawaban, transisi, save/resume, simulasi, statistik, serta layout desktop dan mobile.

## Kredit

**ROCKET & METEOR – INTEGER ADVENTURE**  
**Hitung Angkanya, Hindari Meteornya, Taklukkan Galaksi!**  
**Created by Wiyanto Abu Hanif**
