import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import * as MediaLibrary from "expo-media-library/legacy";
import { captureRef } from "react-native-view-shot";

interface WeatherInfo {
  temperature: number;
  weatherLabel: string;
}

interface Meta {
  locationText: string;
  coordsText: string;
  weather: WeatherInfo | null;
}

interface Snapshot extends Meta {
  date: Date;
}

function mapWeatherCode(code: number): string {
  if (code === 0) return "Cerah";
  if ([1, 2].includes(code)) return "Cerah Berawan";
  if (code === 3) return "Berawan";
  if ([45, 48].includes(code)) return "Berkabut";
  if ([51, 53, 55, 56, 57].includes(code)) return "Gerimis";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Hujan";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Salju";
  if ([95, 96, 99].includes(code)) return "Badai Petir";
  return "Tidak Diketahui";
}

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const pad = (n: number) => String(n).padStart(2, "0");

// Format manual agar konsisten di semua perangkat (tidak bergantung pada Intl)
function formatDateTime(d: Date): string {
  return `${HARI[d.getDay()]}, ${pad(d.getDate())} ${BULAN[d.getMonth()]} ${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function StampCard({ date, meta, loading }: { date: Date; meta: Meta; loading?: boolean }) {
  return (
    <View style={styles.stampCard}>
      <Text style={styles.stampTime}>🕒 {formatDateTime(date)}</Text>
      <Text style={styles.stampLocation}>📍 {meta.locationText}</Text>
      {!!meta.coordsText && <Text style={styles.stampCoords}>🧭 {meta.coordsText}</Text>}
      <Text style={styles.stampWeather}>
        {loading
          ? "⏳ Memuat cuaca..."
          : meta.weather
          ? `🌡️ ${meta.weather.temperature}°C • ☁️ ${meta.weather.weatherLabel}`
          : "🌡️ Cuaca tidak tersedia"}
      </Text>
    </View>
  );
}

export default function App() {
  const cameraRef = useRef<CameraView | null>(null);
  const stampedPhotoRef = useRef<React.ComponentRef<typeof View>>(null);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions({
    writeOnly: true,
  });

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoRatio, setPhotoRatio] = useState<number>(3 / 4);
  const [area, setArea] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [now, setNow] = useState<Date>(new Date());
  const [meta, setMeta] = useState<Meta>({
    locationText: "Mengambil lokasi...",
    coordsText: "",
    weather: null,
  });
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [taking, setTaking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [facing, setFacing] = useState<"back" | "front">("back");

  const fetchLocationAndWeather = useCallback(async () => {
    setLoadingMeta(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setMeta({ locationText: "Izin lokasi ditolak", coordsText: "", weather: null });
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = pos.coords;
      const coordsText = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

      let locationText = "Lokasi Terdeteksi";
      try {
        const places = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (places.length > 0) {
          const p = places[0];
          const parts = [p.street, p.district || p.subregion, p.city || p.region]
            .filter(Boolean)
            .slice(0, 3);
          if (parts.length) locationText = parts.join(", ");
        }
      } catch {
        // reverse geocoding gagal: tetap pakai koordinat
      }

      setMeta((prev) => ({ ...prev, locationText, coordsText }));

      // Open-Meteo (tanpa API key)
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,weather_code&timezone=auto`;
      const res = await fetch(url);
      const data = await res.json();

      const weather: WeatherInfo | null = data?.current
        ? {
            temperature: Math.round(data.current.temperature_2m),
            weatherLabel: mapWeatherCode(data.current.weather_code),
          }
        : null;

      setMeta({ locationText, coordsText, weather });
    } catch (err) {
      console.error(err);
      setMeta((prev) => ({ ...prev, locationText: "Gagal memuat lokasi/cuaca" }));
    } finally {
      setLoadingMeta(false);
    }
  }, []);

  // Ambil lokasi & cuaca sekali saat aplikasi dibuka
  useEffect(() => {
    fetchLocationAndWeather();
  }, [fetchLocationAndWeather]);

  // Jam berjalan hanya saat mode kamera (tidak mengambil ulang lokasi)
  useEffect(() => {
    if (photoUri) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [photoUri]);

  const handleTakePhoto = async () => {
    if (!cameraRef.current || taking) return;
    try {
      setTaking(true);
      const takenAt = new Date();
      const metaSnapshot = meta; // bekukan info saat tombol ditekan
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (picture?.uri) {
        await new Promise<void>((resolve) => {
          Image.getSize(
            picture.uri,
            (w, h) => {
              if (w && h) setPhotoRatio(w / h);
              resolve();
            },
            () => resolve()
          );
        });
        setSnapshot({ ...metaSnapshot, date: takenAt });
        setPhotoUri(picture.uri);
      }
    } catch {
      Alert.alert("Error", "Gagal mengambil foto.");
    } finally {
      setTaking(false);
    }
  };

  const handleSaveStampedPhoto = async () => {
    if (!stampedPhotoRef.current) return;
    try {
      setSaving(true);
      if (!mediaPermission?.granted) {
        const res = await requestMediaPermission();
        if (!res.granted) {
          Alert.alert("Izin Diperlukan", "Izinkan akses galeri untuk menyimpan foto.");
          return;
        }
      }
      const uri = await captureRef(stampedPhotoRef, {
        format: "jpg",
        quality: 0.92,
        result: "tmpfile",
      });
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Berhasil", "Foto beserta jam, lokasi, dan cuaca tersimpan ke galeri.");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Gagal menyimpan foto.");
    } finally {
      setSaving(false);
    }
  };

  let frameW = area.w;
  let frameH = area.w / photoRatio;
  if (frameH > area.h) {
    frameH = area.h;
    frameW = area.h * photoRatio;
  }

  if (!cameraPermission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Aplikasi membutuhkan izin kamera.</Text>
        <TouchableOpacity style={styles.btn} onPress={requestCameraPermission}>
          <Text style={styles.btnText}>Berikan Izin Kamera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {!photoUri ? (
        <View style={styles.cameraWrapper}>
          <View style={styles.cameraFrame}>
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} />
            <View style={styles.overlay} pointerEvents="box-none">
              <View style={styles.topBar}>
                <TouchableOpacity
                  style={styles.smallBtn}
                  onPress={() => setFacing((p) => (p === "back" ? "front" : "back"))}
                >
                  <Text style={styles.smallBtnText}>Ganti Kamera</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smallBtn} onPress={fetchLocationAndWeather}>
                  <Text style={styles.smallBtnText}>Refresh Info</Text>
                </TouchableOpacity>
              </View>

              <StampCard date={now} meta={meta} loading={loadingMeta} />
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.captureBtn, taking && { opacity: 0.5 }]}
              onPress={handleTakePhoto}
              disabled={taking}
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.previewContainer}>
          {/* Area yang di-capture menjadi foto ber-watermark */}
          <View
            style={styles.previewArea}
            onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
          >
            {area.w > 0 && (
              <View
                ref={stampedPhotoRef}
                collapsable={false}
                style={[styles.stampedFrame, { width: frameW, height: frameH }]}
              >
                <Image
                  source={{ uri: photoUri }}
                  style={{ position: "absolute", top: 0, left: 0, width: frameW, height: frameH }}
                  resizeMode="cover"
                />
                {snapshot && <StampCard date={snapshot.date} meta={snapshot} />}
              </View>
            )}
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.retakeBtn]}
              onPress={() => {
                setPhotoUri(null);
                setSnapshot(null);
              }}
              disabled={saving}
            >
              <Text style={styles.btnText}>Ulangi</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.saveBtn]}
              onPress={handleSaveStampedPhoto}
              disabled={saving}
            >
              <Text style={styles.btnText}>{saving ? "Menyimpan..." : "Simpan ke Galeri"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  permText: { color: "#fff", fontSize: 16, marginBottom: 16, textAlign: "center" },
  cameraWrapper: { flex: 1 },
  cameraFrame: { flex: 1, backgroundColor: "#000" },
  overlay: { ...StyleSheet.absoluteFill, justifyContent: "space-between", padding: 16 },
  topBar: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  smallBtn: {
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  smallBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  stampCard: {
    backgroundColor: "rgba(15, 23, 42, 0.78)",
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#38bdf8",
    gap: 4,
  },
  stampTime: { color: "#f8fafc", fontSize: 14, fontWeight: "700" },
  stampLocation: { color: "#e2e8f0", fontSize: 13 },
  stampCoords: { color: "#94a3b8", fontSize: 11 },
  stampWeather: { color: "#7dd3fc", fontSize: 13, fontWeight: "600" },
  controls: {
    height: 100,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  captureBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: "#fff" },
  previewContainer: { flex: 1, padding: 12 },
  previewArea: { flex: 1, alignItems: "center", justifyContent: "center" },
  stampedFrame: {
    borderRadius: 14,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 14,
    backgroundColor: "#000",
  },
  previewImage: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  actionRow: { flexDirection: "row", gap: 12, paddingTop: 16 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  retakeBtn: { backgroundColor: "#334155" },
  saveBtn: { backgroundColor: "#0284c7" },
  btn: {
    backgroundColor: "#0284c7",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});