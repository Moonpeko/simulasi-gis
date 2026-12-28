const locations = [
    // ========================
    // BANGKALAN
    // ========================
    {
        id: 1,
        name: "Gardu Induk Bangkalan (Simulasi)",
        district: "Bangkalan",
        category: "Gardu Induk",
        status: "Normal",
        description: "Data simulasi titik Gardu Induk area Bangkalan Kota untuk kebutuhan pengujian Web GIS.",
        lat: -7.0455,
        lng: 112.7351
    },
    {
        id: 2,
        name: "Gardu Distribusi Kamal GD-01",
        district: "Bangkalan",
        category: "Gardu Distribusi",
        status: "Pemeliharaan",
        description: "Data simulasi pemeliharaan rutin gardu distribusi di sekitar area Kamal.",
        lat: -7.1632,
        lng: 112.7189
    },
    {
        id: 3,
        name: "Penyulang JTM Tanah Merah",
        district: "Bangkalan",
        category: "JTM / Penyulang",
        status: "Normal",
        description: "Data simulasi titik monitoring jaringan tegangan menengah koridor Tanah Merah.",
        lat: -7.0785,
        lng: 112.8782
    },

    // ========================
    // SAMPANG
    // ========================
    {
        id: 4,
        name: "Gardu Induk Sampang (Simulasi)",
        district: "Sampang",
        category: "Gardu Induk",
        status: "Normal",
        description: "Data simulasi titik Gardu Induk area Sampang untuk pengujian tampilan peta.",
        lat: -7.1904,
        lng: 113.2498
    },
    {
        id: 5,
        name: "Gardu Distribusi Torjun GD-04",
        district: "Sampang",
        category: "Gardu Distribusi",
        status: "Gangguan",
        description: "Data simulasi laporan gangguan jaringan distribusi di wilayah Kecamatan Torjun.",
        lat: -7.1965,
        lng: 113.1820
    },
    {
        id: 6,
        name: "Titik JTR Ketapang",
        district: "Sampang",
        category: "Jaringan JTR",
        status: "Simulasi",
        description: "Data simulasi jalur jaringan tegangan rendah di pesisir utara Kabupaten Sampang.",
        lat: -6.8980,
        lng: 113.2665
    },

    // ========================
    // PAMEKASAN
    // ========================
    {
        id: 7,
        name: "Kantor Area UP3 Madura (Simulasi)",
        district: "Pamekasan",
        category: "Kantor / ULP",
        status: "Normal",
        description: "Data simulasi titik pusat monitoring jaringan area Pamekasan.",
        lat: -7.1614,
        lng: 113.4825
    },
    {
        id: 8,
        name: "Gardu Distribusi Pademawu GD-07",
        district: "Pamekasan",
        category: "Gardu Distribusi",
        status: "Pemeliharaan",
        description: "Data simulasi jadwal pemeliharaan trafo dan panel distribusi area Pademawu.",
        lat: -7.1852,
        lng: 113.5260
    },
    {
        id: 9,
        name: "Penyulang JTM Waru",
        district: "Pamekasan",
        category: "JTM / Penyulang",
        status: "Normal",
        description: "Data simulasi titik pantau penyulang wilayah utara Pamekasan.",
        lat: -6.9245,
        lng: 113.5558
    },

    // ========================
    // SUMENEP
    // ========================
    {
        id: 10,
        name: "Gardu Induk Sumenep (Simulasi)",
        district: "Sumenep",
        category: "Gardu Induk",
        status: "Normal",
        description: "Data simulasi titik Gardu Induk untuk wilayah Kabupaten Sumenep.",
        lat: -7.0112,
        lng: 113.8615
    },
    {
        id: 11,
        name: "Gardu Distribusi Kalianget GD-12",
        district: "Sumenep",
        category: "Gardu Distribusi",
        status: "Gangguan",
        description: "Data simulasi gangguan penyaluran sementara di sekitar kawasan pelabuhan Kalianget.",
        lat: -7.0548,
        lng: 113.9242
    },
    {
        id: 12,
        name: "Titik Monitoring Ambunten",
        district: "Sumenep",
        category: "JTM / Penyulang",
        status: "Simulasi",
        description: "Data simulasi titik pengujian jaringan di wilayah utara Kabupaten Sumenep.",
        lat: -6.8856,
        lng: 113.7364
    }
];