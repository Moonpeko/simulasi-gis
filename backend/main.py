import io
import sqlite3
from pathlib import Path
from typing import Optional

import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Web GIS Madura API")

# Izinkan akses dari Live Server (127.0.0.1:5500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = Path(__file__).parent / "gis_madura.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS locations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                district TEXT NOT NULL,
                category TEXT NOT NULL,
                status TEXT NOT NULL,
                description TEXT NOT NULL,
                lat REAL NOT NULL,
                lng REAL NOT NULL
            )
            """
        )

        count = conn.execute("SELECT COUNT(*) FROM locations").fetchone()[0]
        if count == 0:
            seed = [
                ("Gardu Induk Bangkalan (Simulasi)", "Bangkalan", "Gardu Induk", "Normal", "Data simulasi titik Gardu Induk area Bangkalan Kota.", -7.0455, 112.7351),
                ("Gardu Distribusi Kamal GD-01", "Bangkalan", "Gardu Distribusi", "Pemeliharaan", "Data simulasi pemeliharaan rutin area Kamal.", -7.1632, 112.7189),
                ("Gardu Induk Sampang (Simulasi)", "Sampang", "Gardu Induk", "Normal", "Data simulasi titik Gardu Induk area Sampang.", -7.1904, 113.2498),
                ("Gardu Distribusi Torjun GD-04", "Sampang", "Gardu Distribusi", "Gangguan", "Data simulasi gangguan jaringan di Kecamatan Torjun.", -7.1965, 113.1820),
                ("Kantor Area UP3 Madura (Simulasi)", "Pamekasan", "Kantor / ULP", "Normal", "Data simulasi titik pusat monitoring area Pamekasan.", -7.1614, 113.4825),
                ("Gardu Distribusi Pademawu GD-07", "Pamekasan", "Gardu Distribusi", "Pemeliharaan", "Data simulasi jadwal pemeliharaan area Pademawu.", -7.1852, 113.5260),
                ("Gardu Induk Sumenep (Simulasi)", "Sumenep", "Gardu Induk", "Normal", "Data simulasi titik Gardu Induk wilayah Sumenep.", -7.0112, 113.8615),
                ("Gardu Distribusi Kalianget GD-12", "Sumenep", "Gardu Distribusi", "Gangguan", "Data simulasi gangguan sementara kawasan Kalianget.", -7.0548, 113.9242),
            ]
            conn.executemany(
                """
                INSERT INTO locations (name, district, category, status, description, lat, lng)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                seed,
            )


init_db()


def pick_col(row: dict, candidates: list[str], default: str = "") -> str:
    lower_map = {str(k).strip().lower(): k for k in row.keys()}
    for name in candidates:
        key = lower_map.get(name.lower())
        if key is not None:
            val = row[key]
            if pd.notna(val) and str(val).strip() != "":
                return str(val).strip()
    return default


class StatusUpdate(BaseModel):
    status: str
    description: Optional[str] = None


@app.get("/api/locations")
def list_locations(district: Optional[str] = None):
    with get_conn() as conn:
        if district and district.lower() != "all":
            rows = conn.execute(
                "SELECT * FROM locations WHERE LOWER(district) = LOWER(?)",
                (district,),
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM locations").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/locations/upload")
async def upload_locations(file: UploadFile = File(...), replace: bool = True):
    filename = (file.filename or "").lower()
    content = await file.read()

    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Format file harus .xlsx, .xls, atau .csv")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Gagal membaca file: {e}")

    records = []
    for idx, row in enumerate(df.to_dict(orient="records"), start=1):
        raw_lat = pick_col(row, ["lat", "latitude", "y", "lintang"]).replace(",", ".")
        raw_lng = pick_col(row, ["lng", "lon", "long", "longitude", "x", "bujur"]).replace(",", ".")
        try:
            lat = float(raw_lat)
            lng = float(raw_lng)
        except ValueError:
            continue

        records.append(
            (
                pick_col(row, ["name", "nama", "nama_lokasi", "nama lokasi", "nama_gardu", "gardu"], f"Lokasi {idx}"),
                pick_col(row, ["district", "kabupaten", "wilayah", "kota"], "Madura"),
                pick_col(row, ["category", "kategori", "jenis", "tipe"], "Data Excel"),
                pick_col(row, ["status", "kondisi"], "Simulasi"),
                pick_col(row, ["description", "deskripsi", "keterangan", "alamat"], f"Diimpor dari {file.filename}"),
                lat,
                lng,
            )
        )

    if not records:
        raise HTTPException(status_code=400, detail="Tidak ada koordinat valid ditemukan (cek kolom lat & lng).")

    with get_conn() as conn:
        if replace:
            conn.execute("DELETE FROM locations")
        conn.executemany(
            """
            INSERT INTO locations (name, district, category, status, description, lat, lng)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            records,
        )

    return {"message": "Berhasil disimpan ke database", "count": len(records)}


@app.patch("/api/locations/{location_id}")
def update_status(location_id: int, payload: StatusUpdate):
    with get_conn() as conn:
        existing = conn.execute("SELECT id FROM locations WHERE id = ?", (location_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Lokasi tidak ditemukan")

        if payload.description is not None:
            conn.execute(
                "UPDATE locations SET status = ?, description = ? WHERE id = ?",
                (payload.status, payload.description, location_id),
            )
        else:
            conn.execute(
                "UPDATE locations SET status = ? WHERE id = ?",
                (payload.status, location_id),
            )

    return {"id": location_id, "status": payload.status}