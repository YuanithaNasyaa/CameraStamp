# CameraStamp

Foto otomatis dengan stempel jam, lokasi, suhu, dan cuaca (Open-Meteo, tanpa API key).

## Menjalankan
1. Buka folder ini di VS Code (File > Open Folder), lalu buka Terminal (Ctrl+`).
2. `npm install`
3. `npx expo start`
4. Install **Expo Go** di HP (Android/iOS), lalu scan QR yang muncul. HP dan laptop harus satu WiFi.

Kalau QR tidak terhubung: `npx expo start --tunnel`.

## Catatan
- Di Expo Go Android, menyimpan ke galeri bisa dibatasi izinnya. Jika gagal, pakai development build: `npx expo run:android`.
- Fitur kamera tidak berjalan di emulator tanpa kamera virtual atau di browser (web).
