import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getDatabase, ref, onChildAdded, onChildChanged, remove } 
from "https://www.gstatic.com/firebasejs/12.9.0/firebase-database.js";

// ===== Firebase config =====
const firebaseConfig = {
  apiKey: "AIzaSyDBQ2Yz4PR_kFs4vVt8R4ZJ8F5f2tFcq30",
  authDomain: "siagadesaku.firebaseapp.com",
  databaseURL: "https://siagadesaku-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "siagadesaku",
  storageBucket: "siagadesaku.appspot.com",
  messagingSenderId: "941122631649",
  appId: "1:941122631649:web:217132b7b1d2bfee0384a0"
};

// ===== Inisialisasi Firebase =====
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ===== Map =====
const map = L.map('map').setView([-7.923,114.212], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

// ===== Variabel =====
const laporanRef = ref(db,"laporan");
const markers = {};
const listDiv = document.getElementById("listLaporan");
const alarmAudio = document.getElementById("alarmAudio");

// ===== Suara alarm per kondisi =====
const suaraKondisi = {
  "Pencurian": "audio/pencurian.mp3",
  "Banjir": "audio/banjir.mp3",
  "Longsor": "audio/longsor.mp3",
  "Kebakaran": "audio/kebakaran.mp3",
  "Kecelakaan": "audio/kecelakaan.mp3",
  "Lainnya": "audio/lainnya.mp3"
};

// ===== Unlock audio browser =====
document.body.addEventListener("click", () => {
  alarmAudio.play().then(()=>alarmAudio.pause()).catch(()=>{});
}, {once:true});

// ===== CSS untuk marker berkedip =====
const style = document.createElement('style');
style.innerHTML = `
.blink-marker {
  width: 20px;
  height: 20px;
  background: red;
  border-radius: 50%;
  border: 2px solid white;
  animation: blink 1s infinite;
}
@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0; }
}
`;
document.head.appendChild(style);

// ===== Listener laporan baru =====
onChildAdded(laporanRef, snapshot => {
  const lap = snapshot.val();
  const id = snapshot.key;

  const lat = Number(lap.lat);
  const lon = Number(lap.lon);

  // ===== Marker berkedip =====
  if(!markers[id]){
    const blinkIcon = L.divIcon({ className: "blink-marker" });
    const marker = L.marker([lat, lon], { icon: blinkIcon }).addTo(map)
      .bindPopup(`<b>${lap.kondisi}</b><br>Nama: ${lap.nama}<br>RT/RW: ${lap.rt}/${lap.rw}<br>Dusun/Desa: ${lap.dusun}/${lap.desa}<br>Tanggal/Jam: ${lap.tanggal} ${lap.jam}<br>Keterangan: ${lap.keterangan}<br>Status: ${lap.status}`);
    markers[id] = marker;
    map.setView([lat, lon],16);
    marker.openPopup();
  }

  // Mainkan suara alarm
  if(suaraKondisi[lap.kondisi]){
    alarmAudio.src = suaraKondisi[lap.kondisi];
    alarmAudio.play().catch(()=>{});
  }

  // Tambahkan ke list dashboard
  const div = document.createElement("div");
  div.className = "laporan";
  div.id = `lap-${id}`;
  div.innerHTML = `
    <b>${lap.kondisi}</b><br>
    Nama: ${lap.nama}<br>
    RT/RW: ${lap.rt}/${lap.rw}<br>
    Dusun/Desa: ${lap.dusun}/${lap.desa}<br>
    Tanggal/Jam: ${lap.tanggal} ${lap.jam}<br>
    Keterangan: ${lap.keterangan}<br>
    Status: <span id="status-${id}">${lap.status}</span><br>
    Tindak Lanjut: <span id="ket-${id}">${lap.tindakLanjut || '-'}</span>
  `;
  listDiv.prepend(div);
});

// ===== Listener update realtime =====
onChildChanged(laporanRef, snapshot => {
  const lap = snapshot.val();
  const id = snapshot.key;
  const statusEl = document.getElementById(`status-${id}`);
  const ketEl = document.getElementById(`ket-${id}`);
  if(statusEl) statusEl.innerText = lap.status;
  if(ketEl) ketEl.innerText = lap.tindakLanjut || '-';
});

// ===== Hapus semua laporan =====
document.getElementById("hapusSemuaBtn").addEventListener("click",()=>{
  if(confirm("Yakin hapus semua laporan lama?")){
    remove(laporanRef).then(()=>{listDiv.innerHTML=""; alert("Berhasil dihapus")});
  }
});

// ===== Jam digital =====
const clockLED = document.getElementById("digitalClockLED");
function updateClockLED(){
  const now = new Date();
  clockLED.innerText = now.toLocaleTimeString('id-ID');
}
setInterval(updateClockLED,1000);
updateClockLED();
