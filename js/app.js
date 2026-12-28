const API_BASE = "http://127.0.0.1:8000/api";

const map = L.map("map").setView([-7.05, 113.45], 9);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
}).addTo(map);

const markerLayer = L.layerGroup().addTo(map);

const totalLocations = document.getElementById("totalLocations");
const locationList = document.getElementById("locationList");

const searchInput = document.getElementById("searchInput");
const districtFilter = document.getElementById("districtFilter");

const excelUpload = document.getElementById("excelUpload");
const uploadBtn = document.getElementById("uploadBtn");
const resetDataBtn = document.getElementById("resetDataBtn");
const uploadStatus = document.getElementById("uploadStatus");

// Data aktif yang ditampilkan
let activeLocations = [...locations];

// Konfigurasi warna berdasarkan status
const STATUS_CONFIG = {
    Normal: { color: "#16a34a", bg: "#dcfce7", text: "#15803d" },
    Pemeliharaan: { color: "#f59e0b", bg: "#fef3c7", text: "#b45309" },
    Gangguan: { color: "#dc2626", bg: "#fee2e2", text: "#b91c1c" },
    Simulasi: { color: "#0077b6", bg: "#e0f2fe", text: "#0369a1" }
};

function getStatusConfig(status) {
    return STATUS_CONFIG[status] || STATUS_CONFIG.Simulasi;
}

function createStatusMarker(status) {
    const cfg = getStatusConfig(status);
    return L.divIcon({
        className: "custom-marker-wrapper",
        html: `<div class="custom-marker" style="background:${cfg.color};"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -10]
    });
}

// Ambil data dari backend FastAPI (fallback ke data.js kalau offline)
async function loadLocationsFromAPI() {
    try {
        const res = await fetch(`${API_BASE}/locations`);
        if (!res.ok) throw new Error("Gagal mengambil data dari API");

        const data = await res.json();
        activeLocations = data;
        renderLocations();

        uploadStatus.textContent = `Terhubung ke database (${data.length} lokasi).`;
        uploadStatus.style.color = "#15803d";
    } catch (err) {
        console.warn("Backend offline, pakai data lokal data.js:", err);
        activeLocations = [...locations];
        renderLocations();

        uploadStatus.textContent = "Mode offline (data.js). Nyalakan backend untuk simpan permanen.";
        uploadStatus.style.color = "#b45309";
    }
}

// Menampilkan informasi lokasi
function showLocation(location) {
    const cfg = getStatusConfig(location.status);

    document.getElementById("locationName").textContent =
        location.name;

    document.getElementById("locationDescription").textContent =
        location.description;

    document.getElementById("locationDistrict").textContent =
        location.district;

    document.getElementById("locationCategory").textContent =
        location.category;

    const statusEl = document.getElementById("locationStatus");
    statusEl.innerHTML = `<span class="status-badge" style="background:${cfg.bg}; color:${cfg.text};">${location.status}</span>`;

    document.getElementById("locationCoordinates").textContent =
        `${location.lat}, ${location.lng}`;
}

// Menampilkan data pada peta dan daftar
function renderLocations() {
    const keyword = searchInput.value.toLowerCase().trim();
    const district = districtFilter.value;

    const filteredLocations = activeLocations.filter(location => {
        const matchesSearch =
            location.name.toLowerCase().includes(keyword) ||
            location.district.toLowerCase().includes(keyword);

        const matchesDistrict =
            district === "all" || location.district.toLowerCase() === district.toLowerCase();

        return matchesSearch && matchesDistrict;
    });

    markerLayer.clearLayers();
    locationList.innerHTML = "";

    totalLocations.textContent = filteredLocations.length;

    if (filteredLocations.length === 0) {
        locationList.innerHTML =
            '<p class="empty-state">Lokasi tidak ditemukan.</p>';
        return;
    }

    filteredLocations.forEach(location => {
        const cfg = getStatusConfig(location.status);

        const marker = L.marker([location.lat, location.lng], {
            icon: createStatusMarker(location.status)
        }).addTo(markerLayer);

        marker.bindPopup(`
            <strong>${location.name}</strong><br>
            ${location.district}<br>
            <span class="status-badge" style="background:${cfg.bg}; color:${cfg.text}; margin-top:6px;">${location.status}</span>
        `);

        marker.on("click", () => {
            showLocation(location);
        });

        const button = document.createElement("button");
        button.className = "location-item";

        const headerRow = document.createElement("div");
        headerRow.className = "location-item-top";

        const name = document.createElement("strong");
        name.textContent = location.name;

        const dot = document.createElement("span");
        dot.className = "status-dot-inline";
        dot.style.background = cfg.color;
        dot.title = location.status;

        headerRow.appendChild(name);
        headerRow.appendChild(dot);

        const districtName = document.createElement("span");
        districtName.textContent = `${location.district} • ${location.status}`;

        button.appendChild(headerRow);
        button.appendChild(districtName);

        button.addEventListener("click", () => {
            map.flyTo([location.lat, location.lng], 13);
            marker.openPopup();
            showLocation(location);
        });

        locationList.appendChild(button);
    });
}

// ======================================
// IMPORT EXCEL / CSV KE BACKEND (SQLITE)
// ======================================
uploadBtn.addEventListener("click", () => {
    excelUpload.click();
});

excelUpload.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    uploadStatus.textContent = "Mengunggah ke database...";
    uploadStatus.style.color = "#0369a1";

    try {
        const res = await fetch(`${API_BASE}/locations/upload`, {
            method: "POST",
            body: formData
        });

        const result = await res.json();
        if (!res.ok) {
            throw new Error(result.detail || "Gagal mengunggah file");
        }

        await loadLocationsFromAPI();
        searchInput.value = "";
        districtFilter.value = "all";

        if (activeLocations.length > 0) {
            const group = L.featureGroup(
                activeLocations.map(loc => L.marker([loc.lat, loc.lng]))
            );
            map.fitBounds(group.getBounds(), { padding: [30, 30] });
        }

        uploadStatus.textContent = `Tersimpan permanen: ${result.count} lokasi dari "${file.name}".`;
        uploadStatus.style.color = "#15803d";
        resetDataBtn.hidden = false;

    } catch (err) {
        console.error("Upload error:", err);
        uploadStatus.textContent = err.message;
        uploadStatus.style.color = "#dc2626";
    }

    excelUpload.value = "";
});

resetDataBtn.addEventListener("click", async () => {
    searchInput.value = "";
    districtFilter.value = "all";
    await loadLocationsFromAPI();
    map.setView([-7.05, 113.45], 9);
    resetDataBtn.hidden = true;
});

// Legenda status di pojok kanan bawah peta
const legend = L.control({ position: "bottomright" });

legend.onAdd = function() {
    const div = L.DomUtil.create("div", "map-legend");
    div.innerHTML = `
        <div class="legend-title">Status Lokasi</div>
        <div class="legend-item"><span style="background:#16a34a"></span>Normal</div>
        <div class="legend-item"><span style="background:#f59e0b"></span>Pemeliharaan</div>
        <div class="legend-item"><span style="background:#dc2626"></span>Gangguan</div>
        <div class="legend-item"><span style="background:#0077b6"></span>Simulasi</div>
    `;
    return div;
};

legend.addTo(map);

// Event pencarian dan filter
searchInput.addEventListener("input", renderLocations);
districtFilter.addEventListener("change", renderLocations);

// Inisialisasi: ambil dari backend FastAPI
loadLocationsFromAPI();