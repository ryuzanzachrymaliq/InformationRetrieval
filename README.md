<div align="center">

# 🧭 NusaTrip — Smart Indonesia Tourism Search Engine

**Platform Pencarian & Eksplorasi Paket Wisata Indonesia berbasis Client-Side Information Retrieval**

[![React](https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=111827)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PapaParse](https://img.shields.io/badge/PapaParse-5.5-FF385C?style=for-the-badge)](https://www.papaparse.com/)
[![Client-Side IR](https://img.shields.io/badge/Engine-Client--Side_IR-222222?style=for-the-badge)](#arsitektur-ir-engine)

*Tampilan produk perjalanan modern ala Airbnb & Google Search di depan — mesin **Information Retrieval (KMTI21132)** lengkap berjalan 100% di browser tanpa backend.*

[✨ Fitur Utama](#-fitur-utama) · [🧠 Arsitektur IR Engine](#-arsitektur-ir-engine) · [📐 Rumus & Algoritma](#-bedah-rumus--algoritma-ir) · [🧪 Uji Coba Typo](#-uji-coba-toleransi-typo--pencarian) · [🚀 Menjalankan Proyek](#-cara-menjalankan-proyek)

</div>

---

## 📖 Tentang Aplikasi

**NusaTrip** adalah aplikasi web pencarian dan kurasi paket wisata Indonesia yang memadukan pengalaman pengguna (*Consumer Travel UI*) dengan implementasi nyata algoritma **Information Retrieval** di sisi klien (`src/utils/irEngine.js`).

Alih-alih menampilkan antarmuka teknis seperti tugas kuliah, NusaTrip dirancang agar terasa seperti platform wisata sungguhan yang siap dipakai wisatawan:
- Pengunjung cukup mengetik tujuan atau aktivitas (bahkan saat salah ketik seperti `pntai`, `pnti`, `pant`, `musum`, atau `bndung`).
- Mesin IR di balik layar memproses teks Bahasa Indonesia, menghitung kemiripan vektor **TF-IDF + Cosine Similarity**, menjalankan **Tolerant Retrieval** (*Damerau-Levenshtein & Prefix Matching*), dan menyajikan rekomendasi faktual langsung dari dataset **`package_tourism.csv`**.

> **Zero-Backend & Zero-Latency:** Seluruh korpus (**100 paket wisata** di **5 kota**, **512 term unik**, **1.288 token terindeks**) diparsing langsung di browser menggunakan PapaParse dan diindeks dalam hitungan milidetik.

---

## ✨ Fitur Utama

| Pengalaman Pengguna (Front-End) | Mesin IR di Balik Layar (`irEngine.js`) |
| :--- | :--- |
| 🔍 **Google-Style Autocomplete & Typo Suggestion** (*"Maksud Anda mungkin: pantai"*) | **Damerau-Levenshtein Edit Distance** + **Prefix Matching** pada kamus kata permukaan & indeks korpus |
| ⚡ **Pencarian Cerdas Seketika** (ketik sebagian kata atau frasa bebas) | **5-Stage Indonesian Preprocessing** + **Ranked TF-IDF** + **Cosine Similarity (L2 Normalized)** |
| 🧩 **Pencarian Logika Tersembunyi** (mendukung `AND`, `OR`, `NOT` otomatis) | **Inverted Term-Document Index** + Parser **Shunting-Yard (RPN)** |
| 💡 **Rekomendasi NusaTrip** dengan tautan paket yang bisa diklik | **Grounded Summary Generator** anti-halusinasi berbasis Top-$k$ dokumen korpus |
| 🏙️ **Eksplorasi Kota Populer & Kategori Tema** (Pantai, Sejarah, Alam, Kuliner, Keluarga) | Klasifikasi tema multi-label & agregasi dokumen per kota (`Jakarta`, `Yogyakarta`, `Bandung`, `Semarang`, `Surabaya`) |
| ❤️ **Favorit & Perencana Perjalanan** (simpan rute, atur peserta, salin itinerary) | Persistensi `localStorage` & rekonstruksi rute 3–5 destinasi (`Place_Tourism1..5`) |

---

## 🧠 Arsitektur IR Engine

Seluruh alur pencarian diproses secara sinkron di browser oleh fungsi utama **`searchSmartIR()`** pada [`src/utils/irEngine.js`](src/utils/irEngine.js).

```mermaid
flowchart TD
    A["Input Kueri Pengguna<br/>(misal: 'pntai jogya' atau 'museum AND NOT monas')"] --> B{"Mengandung Operator<br/>AND / OR / NOT?"}

    B -- Ya --> C["Boolean Tokenizer & Shunting-Yard -> RPN"]
    C --> D["Evaluasi Himpunan pada Inverted Index"]
    D --> H["Filter Kota, Tema & Jumlah Rute"]

    B -- Tidak --> E["5-Stage Preprocessing Pipeline<br/>(Identik Dokumen & Kueri)"]
    E --> F["Ranked Retrieval<br/>(TF-IDF VSM + L2 Norm + Cosine Similarity)"]
    E --> G["Tolerant Retrieval<br/>(Prefix + Damerau-Levenshtein Edit Distance)"]

    F --> I{"Hasil Eksak Kosong atau<br/>Ada Koreksi Ejaan Lebih Kuat?"}
    G --> I

    I -- Ya --> J["Gunakan Hasil Kueri Terkoreksi +<br/>Tampilkan Banner 'Maksud Anda mungkin...'"]
    I -- Tidak --> K["Gunakan Hasil Ranked Eksak"]

    J --> H
    K --> H
    H --> L["Grounded Recommendation Banner +<br/>Grid Kartu Paket Wisata"]
```

### Pipeline Preprocessing Teks Bahasa Indonesia (5 Tahap)

Setiap baris pada `public/data/package_tourism.csv` dan setiap kueri pengguna melewati fungsi **`preprocessWithTrace()`** secara identik:

```mermaid
flowchart LR
    S0["Teks Mentah<br/>(Kota + Destinasi 1..5)"] --> S1["1. Case Folding<br/>toLowerCase()"]
    S1 --> S2["2. Cleaning<br/>Hapus HTML, URL, Angka, Simbol"]
    S2 --> S3["3. Tokenization<br/>Pecah per Kata"]
    S3 --> S4["4. Stop Word Removal<br/>110+ Stopword Indonesia"]
    S4 --> S5["5. Stemming Ala Sastrawi<br/>Partikel, Milik, Awalan & Akhiran"]
```

---

## 📐 Bedah Rumus & Algoritma IR

Klik bagian di bawah ini untuk melihat detail matematis dan implementasi masing-masing modul pada `irEngine.js`:

<details>
<summary><strong>1. Ranked Retrieval — TF-IDF, Normalisasi L2 & Cosine Similarity</strong></summary>

1. **Term Frequency ($\text{TF}$):**
   $$\text{TF}(t, d) = \text{jumlah kemunculan term } t \text{ hasil stemming pada dokumen } d$$
2. **Smoothed Inverse Document Frequency ($\text{IDF}$):**
   $$\text{IDF}(t) = \ln\left(\frac{1 + N}{1 + \text{df}(t)}\right) + 1$$
   dengan $N = 100$ dokumen paket wisata.
3. **Pembobotan & Normalisasi L2:**
   $$w_{t,d} = \text{TF}(t, d) \times \text{IDF}(t), \qquad \hat{w}_{t,d} = \frac{w_{t,d}}{\|\vec{d}\|_2}$$
4. **Cosine Similarity:**
   $$\cos(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \, \|\vec{d}\|} = \sum_{t \in q \cap d} \hat{w}_{t,q} \cdot \hat{w}_{t,d}$$
   Dokumen dengan skor $> 0$ diurutkan menurun dari relevansi tertinggi.

</details>

<details>
<summary><strong>2. Tolerant Retrieval (Google-Style Spelling Correction & Prefix Search)</strong></summary>

Untuk menangani salah ketik (*typo*) maupun kata yang belum selesai diketik:
- **Damerau-Levenshtein Distance (`damerauLevenshtein`):** Menghitung jarak edit minimum dengan mempertimbangkan operasi *insertion*, *deletion*, *substitution*, dan *adjacent transposition* (misal `panati` → `pantai`, `musuem` → `museum`).
- **Adaptive Edit Budget & Subsequence Bonus:** Kata pendek dengan huruf awal sama & pola subsekuens cocok (misal `pnti` → `pantai`, jarak edit 2) tetap dikenali akurat tanpa memicu koreksi liar pada kata yang benar-benar asing (seperti `astronot`).
- **Prefix Matching (`pant` → `pantai`):** Jika panjang token $\ge 3$ dan cocok dengan awalan kata pada kamus korpus (`surfaceVocab`), saran dan hasil langsung ditampilkan seketika.
- **Live Autocomplete (`getAutocompleteSuggestions`):** Menggabungkan saran koreksi ejaan, nama kota, kata kunci populer, dan nama destinasi spesifik secara *real-time* di bawah Search Bar.

</details>

<details>
<summary><strong>3. Stemming Bahasa Indonesia ala Sastrawi (Nazief-Adriani)</strong></summary>

Fungsi `stemIndonesian(word)` menerapkan pengupasan afiks bertahap dengan penjagaan kamus kata dasar domain pariwisata (`ROOT_LEXICON`) agar nama tempat/kota tidak mengalami *over-stemming*:
- **Partikel:** `-lah`, `-kah`, `-tah`, `-pun`
- **Kata ganti milik:** `-ku`, `-mu`, `-nya`
- **Awalan derivasional & alomorf nasal:** `di-`, `ke-`, `se-`, `ber-`/`be-`, `ter-`, `me-`/`meng-`/`meny-`/`mem-`/`men-`, `pe-`/`peng-`/`peny-`/`pem-`/`pen-`/`per-`
- **Akhiran derivasional:** `-kan`, `-an`, `-i` (dengan validasi kombinasi afiks yang dilarang)

</details>

<details>
<summary><strong>4. Boolean Retrieval, Hukum Zipf & Evaluasi Metrik (Tersedia di Engine)</strong></summary>

Selain dipakai oleh antarmuka utama, `src/utils/irEngine.js` (beserta modul inspeksi [`IRLabView.jsx`](src/components/IRLabView.jsx) & [`EvaluationView.jsx`](src/components/EvaluationView.jsx)) juga mengimplementasikan:
- **Boolean Retrieval (`searchBoolean`):** Operator `AND` (irisan), `OR` (gabungan), `NOT` / `AND NOT` (selisih), tanda kurung, dan *implicit AND*.
- **Statistik Korpus & Hukum Zipf (`computeZipfStats`):** Menghitung `freq`, `df`, `rank`, serta konstanta Zipf $k = \text{freq} \times \text{rank}$.
- **Evaluasi IR (`computeIRMetrics` & `computeMAP`):** Menghitung $\text{Precision}(k) = \frac{TP}{k}$, $\text{Recall}(k) = \frac{TP}{R}$, $\text{F1-Score}$, $\text{Average Precision (AP)}$, dan $\text{Mean Average Precision (MAP)}$.

</details>

---

## 🧪 Uji Coba Toleransi Typo & Pencarian

Pengujian langsung terhadap [`irEngine.js`](src/utils/irEngine.js) pada korpus `package_tourism.csv` menghasilkan keluaran berikut:

<details open>
<summary><strong>Lihat Hasil Benchmark Pencarian & Typo Tolerance</strong></summary>

| Kueri Input | Deteksi Koreksi (*Maksud Anda mungkin*) | Jumlah Paket Ditemukan | Perilaku Sistem |
| :--- | :--- | :---: | :--- |
| `pntai` | `pantai` | **8 paket** | Auto-tampil paket pantai + banner koreksi |
| `pnti` | `pantai` | **8 paket** | Auto-tampil paket pantai (subsequence + edit distance 2) |
| `pant` | `pantai` | **8 paket** | Prefix matching + dropdown 6 saran destinasi |
| `musum` | `museum` | **24 paket** | Auto-tampil paket museum & sejarah |
| `pntai jogya` | `pantai jogja` | **12 paket** | Koreksi multi-kata otomatis |
| `bndung` | `bandung` | **20 paket** | Koreksi nama kota otomatis |
| `astronot mars` | `null` | **0 paket** | Guardrail anti-halusinasi: tampil pesan tidak ditemukan |

</details>

---

## 📂 Struktur Proyek

```text
NusaTrip/
├── public/
│   └── data/
│       └── package_tourism.csv        # Korpus 100 paket wisata Indonesia (5 kota)
├── src/
│   ├── components/
│   │   ├── Navbar.jsx                 # Navigasi responsif (Jelajahi, Kota Populer, Favorit)
│   │   ├── SearchBar.jsx              # Pill search bar + Google-style autocomplete dropdown
│   │   ├── CategoryStrip.jsx          # Filter cepat tema destinasi wisata
│   │   ├── RagInsightBanner.jsx       # Banner "Maksud Anda mungkin" & Rekomendasi NusaTrip
│   │   ├── PackageCard.jsx            # Kartu paket wisata dengan animasi staggered & hover lift
│   │   ├── PackageDetailModal.jsx     # Modal timeline itinerary & salin rencana perjalanan
│   │   ├── PopularCitiesView.jsx      # Halaman kurasi kota tujuan wisata
│   │   ├── IRLabView.jsx              # Modul laboratorium preprocessing, Inverted Index & Zipf
│   │   └── EvaluationView.jsx         # Modul simulasi Relevance Judgment & MAP
│   ├── utils/
│   │   ├── irEngine.js                # Core Information Retrieval Engine (client-side)
│   │   └── themeVisuals.js            # Kurasi palet kota & ikon tema destinasi
│   ├── App.jsx                        # Orkestrasi state pencarian, filter, & wishlist
│   ├── index.css                      # Tailwind CSS v4 + keyframe animasi GPU-friendly
│   └── main.jsx                       # Entry point React
├── index.html
├── package.json
└── vite.config.js                     # Konfigurasi Vite + Tailwind + tunnel-ready host
```

---

## 🚀 Cara Menjalankan Proyek

Pastikan **Node.js** (disarankan v18+) dan **npm** sudah terpasang.

```bash
# 1. Clone repositori
git clone https://github.com/ryuzanzachrymaliq/InformationRetrieval.git
cd InformationRetrieval

# 2. Instal dependensi
npm install

# 3. Jalankan development server
npm run dev

# 4. Build versi produksi
npm run build
```

---

## 📊 Ringkasan Dataset (`package_tourism.csv`)

- **Total Paket:** 100 paket wisata terkurasi
- **Cakupan Kota:** Jakarta (20), Yogyakarta (20), Bandung (20), Semarang (20), Surabaya (20)
- **Destinasi per Paket:** 3 hingga 5 objek wisata (`Place_Tourism1` – `Place_Tourism5`) dengan penanganan aman untuk kolom bernilai kosong
- **Statistik Indeks IR:** 512 term unik (*vocabulary*) dan 1.288 total token terindeks

---

<div align="center">

Dibangun dengan ❤️ menggunakan **React + Vite + Tailwind CSS v4** · Ditenagai oleh **Client-Side Information Retrieval Engine**

</div>
