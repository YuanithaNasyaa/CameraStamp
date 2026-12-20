# 📸 CameraStamp

Aplikasi kamera berbasis **React Native (Expo)** yang otomatis menempelkan **jam, lokasi, koordinat, suhu, dan kondisi cuaca** langsung ke hasil foto, lalu menyimpannya sebagai satu gambar utuh ke galeri.

Cocok untuk dokumentasi lapangan, laporan kegiatan, absensi foto, atau bukti kunjungan.

> **Penjelasan**: Proyek ini dibuat sebagai sarana belajar pemrograman mobile menggunakan Expo, TypeScript, dan beberapa API perangkat (kamera, GPS, galeri).

---

## ✨ Fitur

- 📷 Ambil foto dengan kamera belakang atau depan (tombol **Ganti Kamera**)
- 🕒 Stempel jam dan tanggal (jam berjalan langsung di layar kamera)
- 📍 Nama lokasi (jalan, kecamatan, kota) lewat *reverse geocoding*
- 🧭 Koordinat GPS (latitude, longitude)
- 🌡️ Suhu dan kondisi cuaca real-time dari **Open-Meteo** (gratis, **tanpa API key**)
- 🔄 Tombol **Refresh Info** untuk memperbarui lokasi dan cuaca
- 🖼️ Pratinjau hasil sebelum disimpan, dengan pilihan **Ulangi** atau **Simpan ke Galeri**
- 💾 Foto dan stempel digabung menjadi **satu gambar utuh** (bukan sekadar overlay)

---

## 🛠️ Teknologi

| Kebutuhan | Library |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Bahasa | TypeScript |
| Kamera | `expo-camera` |
| Lokasi dan reverse geocoding | `expo-location` |
| Simpan ke galeri | `expo-media-library` (API *legacy*) |
| Menggabungkan foto + stempel jadi satu gambar | `react-native-view-shot` |
| Area aman layar | `react-native-safe-area-context` |
| Data cuaca | [Open-Meteo API](https://open-meteo.com/) |

---

## ⚙️ Cara Kerja

1. Aplikasi meminta izin **kamera** dan **lokasi**.
2. Saat dibuka, aplikasi mengambil koordinat GPS, lalu mencari nama lokasi dan cuaca.
3. Saat tombol shutter ditekan, **jam, lokasi, dan cuaca dibekukan** (snapshot) agar sesuai dengan waktu pemotretan.
4. Foto ditampilkan di dalam `<View>` bersama kartu stempel.
5. Saat menekan **Simpan ke Galeri**, `react-native-view-shot` menangkap `<View>` tersebut menjadi satu file JPG, lalu `expo-media-library` menyimpannya ke galeri.

### Kode cuaca (Open-Meteo)

| Kode WMO | Label di aplikasi |
| --- | --- |
| 0 | Cerah |
| 1, 2 | Cerah Berawan |
| 3 | Berawan |
| 45, 48 | Berkabut |
| 51, 53, 55, 56, 57 | Gerimis |
| 61, 63, 65, 66, 67, 80, 81, 82 | Hujan |
| 71, 73, 75, 77, 85, 86 | Salju |
| 95, 96, 99 | Badai Petir |

---

## 📋 Prasyarat

- [Node.js](https://nodejs.org/) versi LTS
- [VS Code](https://code.visualstudio.com/) (disarankan)
- Aplikasi **Expo Go** di HP (Android atau iOS)
- HP dan laptop terhubung ke **WiFi yang sama**
- Koneksi internet (untuk nama lokasi dan cuaca)

---

## 🚀 Cara Menjalankan

```sh
# 1. Clone repository
git clone https://github.com/YuanithaNasyaa/CameraStamp.git
cd CameraStamp

# 2. Install dependency
npm install

# 3. Jalankan Metro / Expo
npx expo start
```

Setelah QR code muncul di terminal:

- **Android**: buka Expo Go, pilih **Scan QR code**, lalu scan.
- **iOS**: scan dengan app Kamera bawaan, lalu buka lewat Expo Go.

Jika HP tidak bisa terhubung, gunakan mode tunnel:

```sh
npx expo start --tunnel
```

### Mengubah kode

Buka `App.tsx` di VS Code, ubah, lalu simpan. Aplikasi akan memuat ulang otomatis lewat *Fast Refresh*.

---

## 🔐 Izin yang Digunakan

Izin dikonfigurasi di `app.json` lewat plugin Expo:

| Izin | Fungsi |
| --- | --- |
| Kamera | Mengambil foto |
| Lokasi (saat aplikasi digunakan) | Mengambil koordinat, nama lokasi, dan cuaca |
| Galeri (simpan foto) | Menyimpan hasil foto ke galeri |

---

## 📁 Struktur Project

```
CameraStamp/
├── App.tsx            # Seluruh logika dan tampilan aplikasi
├── index.ts           # Entry point Expo
├── app.json           # Konfigurasi Expo dan izin
├── package.json       # Dependency
├── tsconfig.json
├── assets/            # Ikon dan splash screen
└── .vscode/           # Rekomendasi ekstensi VS Code
```

---

## 🖼️ Screenshot Aplikasi

<table>
  <tr>
    <td align="center" valign="top">
      <img src="https://github.com/user-attachments/assets/5ee51226-f9ad-46a0-953c-3d129718277f" width="200" alt="Layar Kamera" /><br />
      <sub><b>Layar Kamera</b></sub>
    </td>
    <td align="center" valign="top">
      <img src="https://github.com/user-attachments/assets/1a5daa3d-b833-4cb2-9c35-e3576fc87700" width="200" alt="Pratinjau Hasil" /><br />
      <sub><b>Pratinjau Hasil</b></sub>
    </td>
    <td align="center" valign="top">
      <img src="https://github.com/user-attachments/assets/54d58ef9-799a-4421-959d-6c5672c45871" width="200" alt="Berhasil Disimpan" /><br />
      <sub><b>Berhasil Disimpan</b></sub>
    </td>
    <td align="center" valign="top">
      <img src="https://github.com/user-attachments/assets/ea2efcee-395a-417a-9d9f-36eb48e07ca5" width="200" alt="Hasil di Galeri" /><br />
      <sub><b>Hasil di Galeri</b></sub>
    </td>
  </tr>
</table>

---

## 🧩 Masalah yang Pernah Ditemui dan Solusinya

| Masalah | Penyebab | Solusi |
| --- | --- | --- |
| Tombol dan stempel tidak muncul di layar kamera | Di Expo SDK 58, isi di dalam `<CameraView>` tidak ditampilkan | Overlay ditaruh di `<View>` terpisah dengan posisi absolut di atas kamera |
| "Gagal menyimpan foto" | `saveToLibraryAsync` dari `expo-media-library` dihentikan di SDK 58 | Import dari `expo-media-library/legacy` |
| Cuaca tidak pernah muncul | URL salah (`api.openmeteo.com`) | Gunakan `api.open-meteo.com` |
| Stempel keluar dari batas foto / ada strip hitam | Ukuran gambar dan bingkai tidak sama | Ukuran bingkai dihitung dari rasio asli foto, lalu gambar diberi ukuran yang sama |
| Lokasi diambil ulang tiap pindah layar | `useEffect` bergantung pada `photoUri` | Pengambilan lokasi dan jam dipisah ke efek berbeda |

---

## ⚠️ Keterbatasan

- Nama jalan dan cuaca membutuhkan **internet**. Tanpa sinyal, stempel menampilkan "Cuaca tidak tersedia" atau hanya koordinat.
- Lokasi dan cuaca diambil saat aplikasi dibuka. Setelah berpindah tempat, tekan **Refresh Info** sebelum memotret.
- Di **Expo Go Android**, izin penyimpanan ke galeri bisa dibatasi. Jika gagal, gunakan *development build*:
  ```sh
  npx expo run:android
  ```
- Fitur kamera tidak berjalan di browser (`expo start --web`).
- Akurasi lokasi memakai `Accuracy.Balanced`. Ubah ke `Location.Accuracy.High` di `App.tsx` jika butuh koordinat lebih presisi di luar ruangan.

---

## 🎨 Kustomisasi

- **Posisi stempel**: ubah `justifyContent` pada style `stampedFrame` dan `overlay` di `App.tsx` (misalnya `flex-start` untuk pojok atas).
- **Warna dan transparansi**: ubah `stampCard` (`backgroundColor`, `borderLeftColor`).
- **Isi stempel**: edit komponen `StampCard` untuk menambah teks, misalnya nama pengguna atau nama proyek.
- **Format tanggal**: edit fungsi `formatDateTime`.

---

## 📦 Membuat File APK / Aplikasi Mandiri (Opsional)

Untuk memasang aplikasi di HP tanpa Expo Go dan tanpa laptop, gunakan [EAS Build](https://docs.expo.dev/build/introduction/):

```sh
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Untuk iOS, dibutuhkan akun Apple Developer berbayar.

---

## 📝 Kesimpulan

CameraStamp menunjukkan bagaimana beberapa API perangkat (kamera, GPS, galeri) dan satu API web gratis (Open-Meteo) dapat digabung menjadi aplikasi yang berguna dengan kode yang ringkas, tanpa API key dan tanpa biaya. Tujuan repository ini adalah sebagai sarana belajar pemrograman mobile dengan Expo dan React Native.

---


## 🙏 Kredit

- [Expo](https://expo.dev/) dan [React Native](https://reactnative.dev/)
- [Open-Meteo](https://open-meteo.com/) untuk data cuaca gratis
- [react-native-view-shot](https://github.com/gre/react-native-view-shot)

## Author : Yuanitha Nasya Arthanti
