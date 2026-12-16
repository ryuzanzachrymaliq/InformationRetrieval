/**
 * NusaTrip IR Engine (Client-Side JavaScript)
 * Implements core Information Retrieval algorithms (KMTI21132):
 * 1. Corpus & Document Representation
 * 2. 5-Stage Indonesian Text Preprocessing Pipeline (with Sastrawi-style stemming)
 * 3. Ranked Retrieval (TF-IDF + Vector Space Model + L2 Normalization + Cosine Similarity)
 * 4. Boolean Retrieval (AND, OR, NOT / AND NOT) & Inverted Term-Document Index
 * 5. Corpus Statistics & Zipf's Law
 * 6. IR Evaluation Metrics (Precision@k, Recall@k, F1, AP, MAP)
 * 7. Grounded RAG Summary Generator (zero-hallucination citations)
 */

// Daftar Stop Words Bahasa Indonesia
export const INDONESIAN_STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'adalah', 'dengan',
  'ini', 'itu', 'atau', 'juga', 'dalam', 'oleh', 'sebagai', 'karena',
  'agar', 'supaya', 'bagi', 'tentang', 'serta', 'namun', 'tetapi', 'tapi',
  'melainkan', 'sedangkan', 'jika', 'bila', 'kalau', 'maka', 'sehingga',
  'telah', 'sudah', 'akan', 'sedang', 'masih', 'belum', 'tidak', 'tak',
  'bukan', 'jangan', 'harus', 'dapat', 'bisa', 'boleh', 'mau', 'ingin',
  'ada', 'berada', 'menjadi', 'merupakan', 'yaitu', 'yakni', 'ialah',
  'antara', 'seperti', 'hingga', 'sampai', 'sejak', 'selama', 'sebelum',
  'sesudah', 'setelah', 'ketika', 'saat', 'waktu', 'bahwa', 'pun', 'lah',
  'kah', 'tah', 'saja', 'hanya', 'cuma', 'lebih', 'paling', 'sangat',
  'amat', 'sekali', 'terlalu', 'cukup', 'kurang', 'banyak', 'sedikit',
  'semua', 'seluruh', 'segala', 'setiap', 'tiap', 'beberapa', 'para',
  'berbagai', 'satu', 'dua', 'tiga', 'empat', 'lima', 'saya', 'aku',
  'kami', 'kita', 'kamu', 'anda', 'engkau', 'dia', 'ia', 'mereka',
  'beliau', 'nya', 'ku', 'mu', 'sini', 'situ', 'sana', 'mana', 'apa',
  'siapa', 'kapan', 'mengapa', 'kenapa', 'bagaimana', 'berapa', 'ya',
  'oh', 'dll', 'dsb', 'dst', 'hal', 'pun', 'tersebut', 'terhadap',
  'kepada', 'bersama', 'lain', 'lainnya', 'lagi', 'pula', 'pun'
]);

// Kamus kata dasar & kata benda khusus domain pariwisata Indonesia (untuk mencegah over-stemming ala Sastrawi)
const ROOT_LEXICON = new Set([
  'wisata', 'pantai', 'taman', 'museum', 'candi', 'pulau', 'pasar', 'gunung',
  'curug', 'hutan', 'kampung', 'kebun', 'kebon', 'benteng', 'monumen', 'tugu',
  'masjid', 'gereja', 'klenteng', 'galeri', 'pustaka', 'sehat', 'didik',
  'juang', 'kemah', 'tari', 'hibur', 'makan', 'minum', 'indah', 'sejuk',
  'alam', 'kuliner', 'keluarga', 'anak', 'air', 'batu', 'goa', 'gua', 'danau',
  'waduk', 'telaga', 'rawa', 'kota', 'desa', 'jakarta', 'yogyakarta', 'jogja',
  'bandung', 'semarang', 'surabaya', 'sejarah', 'budaya', 'seni', 'bunga',
  'buah', 'bukit', 'batik', 'bahari', 'balai', 'bambu', 'bank', 'baruna',
  'basoeki', 'pelangi', 'bidadari', 'beringharjo', 'merapi', 'tebing', 'terjun',
  'keraton', 'selatan', 'utara', 'timur', 'barat', 'sembilan', 'sepuluh',
  'kenjeran', 'serang', 'perangko', 'pecenongan', 'perawan', 'petak', 'pesona',
  'pendem', 'pengger', 'mangunan', 'menteng', 'marina', 'malioboro', 'malela',
  'keputran', 'keputih', 'kalibiru', 'kaliadem', 'kaliurang', 'katedral',
  'tekstil', 'tembelan', 'templek', 'teras', 'tematik', 'drini', 'djadhoel',
  'muda', 'tua', 'indah', 'main', 'daki', 'renang', 'belanja', 'foto', 'santai',
  'jalan', 'pancing', 'kunjung', 'nikmat', 'pandang', 'inap', 'tinggal', 'tulis',
  'baca', 'lukis', 'keramik', 'kramik', 'wayang', 'layang', 'sumpah', 'proklamasi',
  'istiqlal', 'monas', 'ancol', 'tidung', 'pari', 'pramuka', 'prambanan',
  'borobudur', 'parangtritis', 'indrayanti', 'nglambor', 'sundak', 'krakal',
  'pindul', 'breksi', 'sari', 'mangrove', 'cikole', 'rancabali', 'tangkuban',
  'perahu', 'papandayan', 'kawah', 'putih', 'angkung', 'angklung', 'udjo',
  'sate', 'lawang', 'sewu', 'ambarawa', 'kereta', 'kapal', 'selam', 'pahlawan',
  'sampoerna', 'bungkul', 'wonorejo', 'patung', 'buaya', 'sura', 'runcing',
  'siola', 'tantular', 'agro', 'edukasi', 'edukatif', 'pinus', 'teh', 'kopi',
  'durian', 'bakau', 'sungai', 'jurang', 'lava', 'bunker', 'kastil', 'castle',
  'waterpark', 'waterboom', 'aquarium', 'safari', 'zoo', 'binatang', 'mall',
  'plaza', 'cafe', 'park', 'garden', 'studio', 'rainbow', 'floating', 'market',
  'glamping', 'lakeside', 'canyon', 'brown', 'chinatown', 'heritage', 'temple',
  'contemporary', 'modern', 'art', 'library', 'ocean', 'ecopark', 'snowbay'
]);

function isRootWord(word) {
  return ROOT_LEXICON.has(word);
}

function hasVowel(word) {
  return /[aiueo]/.test(word);
}

/**
 * Step 5: Stemming Bahasa Indonesia berbasis aturan morfologi (ala Sastrawi / Nazief-Adriani)
 * Menghapus partikel (-lah, -kah, -tah, -pun), kata ganti milik (-ku, -mu, -nya),
 * awalan umum (di-, ke-, se-, me-, ber-, be-, ter-, te-, pe-, per-), dan akhiran (-kan, -an, -i).
 */
export function stemIndonesian(rawWord) {
  if (!rawWord || typeof rawWord !== 'string') return '';
  let word = rawWord.toLowerCase().trim();
  if (word.length <= 3 || isRootWord(word)) return word;

  const original = word;

  // 1. Hapus partikel (-lah, -kah, -tah, -pun)
  if (word.length > 5 && /(lah|kah|tah|pun)$/.test(word)) {
    const candidate = word.replace(/(lah|kah|tah|pun)$/, '');
    if (candidate.length >= 3 && hasVowel(candidate)) {
      word = candidate;
      if (isRootWord(word)) return word;
    }
  }

  // 2. Hapus kata ganti milik (-ku, -mu, -nya)
  if (word.length > 4) {
    if (word.endsWith('nya') && word.length > 5) {
      const candidate = word.slice(0, -3);
      if (candidate.length >= 3 && hasVowel(candidate)) {
        word = candidate;
        if (isRootWord(word)) return word;
      }
    } else if ((word.endsWith('ku') || word.endsWith('mu')) && word.length > 4) {
      const candidate = word.slice(0, -2);
      if (candidate.length >= 3 && hasVowel(candidate)) {
        word = candidate;
        if (isRootWord(word)) return word;
      }
    }
  }

  // Helper untuk mencoba hapus akhiran derivasional (-kan, -an, -i)
  const stripSuffix = (w, allowI = true) => {
    if (w.length <= 4) return w;
    if (w.endsWith('kan') && w.length > 5) {
      const cand = w.slice(0, -3);
      if (cand.length >= 3 && hasVowel(cand)) return cand;
    }
    if (w.endsWith('an') && w.length > 4) {
      const cand = w.slice(0, -2);
      if (cand.length >= 3 && hasVowel(cand)) return cand;
    }
    if (allowI && w.endsWith('i') && !w.endsWith('ai') && !w.endsWith('ei') && !w.endsWith('ui') && !w.endsWith('oi') && w.length > 4) {
      const cand = w.slice(0, -1);
      if (cand.length >= 3 && hasVowel(cand)) return cand;
    }
    return w;
  };

  // Helper untuk menghapus awalan derivasional (me-, ber-, ter-, di-, ke-, pe-, se-)
  const stripPrefix = (w) => {
    if (w.length <= 4 || isRootWord(w)) return { word: w, prefix: null };

    // Awalan kompleks: memper-, diper-, keber-, keter-, berke-, pele-
    if (w.startsWith('memper') && w.length > 8) {
      return { word: w.slice(6), prefix: 'me' };
    }
    if (w.startsWith('diper') && w.length > 7) {
      return { word: w.slice(5), prefix: 'di' };
    }

    // di-, ke-, se-
    if (/^(di|ke|se)/.test(w) && w.length > 4) {
      const cand = w.slice(2);
      if (cand.length >= 3 && hasVowel(cand)) {
        return { word: cand, prefix: w.slice(0, 2) };
      }
    }

    // ber-, bel-, be-
    if (w.startsWith('ber') && w.length > 5) {
      const cand = w.slice(3);
      if (cand.length >= 3 && hasVowel(cand)) {
        return { word: cand, prefix: 'ber' };
      }
    }
    if (w.startsWith('belajar')) {
      return { word: 'ajar', prefix: 'ber' };
    }
    if (w.startsWith('be') && w.length > 5 && /^be[bcdfghjklmnpqrstvwxyz]er/.test(w)) {
      const cand = w.slice(2);
      if (cand.length >= 3 && hasVowel(cand)) {
        return { word: cand, prefix: 'ber' };
      }
    }

    // ter-, te-
    if (w.startsWith('ter') && w.length > 5) {
      const cand = w.slice(3);
      if (cand.length >= 3 && hasVowel(cand)) {
        return { word: cand, prefix: 'ter' };
      }
    }

    // me-, meng-, meny-, mem-, men-
    if (w.startsWith('meng') && w.length > 6) {
      const after = w.slice(4);
      if (isRootWord('k' + after)) return { word: 'k' + after, prefix: 'me' };
      if (isRootWord(after)) return { word: after, prefix: 'me' };
      if (/^[aiueo]/.test(after)) {
        return { word: after, prefix: 'me' };
      }
      return { word: after, prefix: 'me' };
    }
    if (w.startsWith('meny') && w.length > 6) {
      const cand = 's' + w.slice(4);
      if (hasVowel(cand)) return { word: cand, prefix: 'me' };
    }
    if (w.startsWith('mem') && w.length > 5) {
      const after = w.slice(3);
      if (isRootWord('p' + after)) return { word: 'p' + after, prefix: 'me' };
      if (isRootWord(after)) return { word: after, prefix: 'me' };
      if (/^[aiueo]/.test(after)) {
        return { word: 'p' + after, prefix: 'me' };
      }
      return { word: after, prefix: 'me' };
    }
    if (w.startsWith('men') && w.length > 5) {
      const after = w.slice(3);
      if (isRootWord('t' + after)) return { word: 't' + after, prefix: 'me' };
      if (isRootWord(after)) return { word: after, prefix: 'me' };
      if (/^[aiueo]/.test(after)) {
        return { word: 't' + after, prefix: 'me' };
      }
      return { word: after, prefix: 'me' };
    }
    if (w.startsWith('me') && w.length > 4 && /^me[lmnrwy]/.test(w)) {
      const cand = w.slice(2);
      if (cand.length >= 3 && hasVowel(cand)) return { word: cand, prefix: 'me' };
    }

    // pe-, peng-, peny-, pem-, pen-, per-
    if (w.startsWith('peng') && w.length > 6) {
      const after = w.slice(4);
      if (isRootWord('k' + after)) return { word: 'k' + after, prefix: 'pe' };
      if (isRootWord(after)) return { word: after, prefix: 'pe' };
      return { word: after, prefix: 'pe' };
    }
    if (w.startsWith('peny') && w.length > 6) {
      const cand = 's' + w.slice(4);
      if (hasVowel(cand)) return { word: cand, prefix: 'pe' };
    }
    if (w.startsWith('pem') && w.length > 5) {
      const after = w.slice(3);
      if (isRootWord('p' + after)) return { word: 'p' + after, prefix: 'pe' };
      if (isRootWord(after)) return { word: after, prefix: 'pe' };
      if (/^[aiueo]/.test(after)) return { word: 'p' + after, prefix: 'pe' };
      return { word: after, prefix: 'pe' };
    }
    if (w.startsWith('pen') && w.length > 5) {
      const after = w.slice(3);
      if (isRootWord('t' + after)) return { word: 't' + after, prefix: 'pe' };
      if (isRootWord(after)) return { word: after, prefix: 'pe' };
      if (/^[aiueo]/.test(after)) return { word: 't' + after, prefix: 'pe' };
      return { word: after, prefix: 'pe' };
    }
    if (w.startsWith('per') && w.length > 5) {
      const cand = w.slice(3);
      if (cand.length >= 3 && hasVowel(cand)) return { word: cand, prefix: 'per' };
    }
    if (w.startsWith('pe') && w.length > 4 && /^pe[lmnrwy]/.test(w)) {
      const cand = w.slice(2);
      if (cand.length >= 3 && hasVowel(cand)) return { word: cand, prefix: 'pe' };
    }

    return { word: w, prefix: null };
  };

  // Cek bentuk dasar sebelum/sesudah pengupasan afiks
  // Strategi Nazief-Adriani: coba hapus prefix lalu suffix, atau suffix dulu jika prefix berpasangan
  const { word: afterPrefix, prefix } = stripPrefix(word);

  if (isRootWord(afterPrefix)) {
    return afterPrefix;
  }

  // Cek aturan kombinasi prefix-suffix yang diperbolehkan
  // be- ... -i, ke- ... -i, di- ... -an, pe- ... -i, se- ... -i umumnya tidak valid kecuali bentuk khusus
  const allowSuffixI = !['ber', 'ke', 'se', 'pe'].includes(prefix);
  const afterPrefixAndSuffix = stripSuffix(afterPrefix, allowSuffixI);

  if (isRootWord(afterPrefixAndSuffix)) {
    return afterPrefixAndSuffix;
  }

  // Coba hapus suffix dari word langsung (misal: makanan -> makan, hiburan -> hibur)
  const afterSuffixOnly = stripSuffix(word, true);
  if (isRootWord(afterSuffixOnly)) {
    return afterSuffixOnly;
  }

  // Jika setelah prefix & suffix hasilnya masih layak (>= 3 huruf & punya vokal)
  if (prefix && afterPrefixAndSuffix.length >= 3 && hasVowel(afterPrefixAndSuffix)) {
    // Jika ada prefix kedua (misal: ber-per-...), kupas sekali lagi bila cocok
    const secondPass = stripPrefix(afterPrefixAndSuffix);
    if (isRootWord(secondPass.word)) return secondPass.word;
    return afterPrefixAndSuffix;
  }

  if (afterSuffixOnly.length >= 3 && hasVowel(afterSuffixOnly)) {
    return afterSuffixOnly;
  }

  return original;
}

/**
 * Pipeline Preprocessing Teks Lengkap (Identik untuk Dokumen & Query)
 * Mengembalikan jejak setiap tahapan untuk inspeksi di IR Lab.
 */
export function preprocessWithTrace(text) {
  const original = String(text ?? '');

  // Step 1: Case Folding
  const caseFolded = original.toLowerCase();

  // Step 2: Cleaning (HTML tags, URLs, angka, tanda baca, spasi berlebih)
  const cleaned = caseFolded
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+|www\.\S+/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Step 3: Tokenization
  const tokens = cleaned ? cleaned.split(' ') : [];

  // Step 4: Stop Word Removal
  const removedStopwords = [];
  const withoutStopwords = [];
  for (const tok of tokens) {
    if (INDONESIAN_STOPWORDS.has(tok)) {
      removedStopwords.push(tok);
    } else if (tok.length > 0) {
      withoutStopwords.push(tok);
    }
  }

  // Step 5: Stemming Bahasa Indonesia
  const stemPairs = withoutStopwords.map((tok) => {
    const stem = stemIndonesian(tok);
    return {
      before: tok,
      after: stem,
      changed: tok !== stem,
    };
  });

  const stemmed = stemPairs.map((pair) => pair.after).filter(Boolean);

  return {
    original,
    caseFolded,
    cleaned,
    tokens,
    removedStopwords,
    withoutStopwords,
    stemPairs,
    stemmed,
  };
}

/**
 * Helper pembersih nama destinasi dari artefak CSV (misal awalan "| " atau spasi ganda)
 */
export function cleanPlaceName(value) {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/^\s*\|\s*/, '').replace(/\s+/g, ' ').trim();
  if (!str || str.toLowerCase() === 'nan' || str.toLowerCase() === 'null') return '';
  return str;
}

/**
 * Klasifikasi tema destinasi untuk Category Strip & visual kartu
 */
export function inferPackageThemes(places) {
  const text = places.join(' ').toLowerCase();
  const themes = new Set();

  if (/(pantai|pulau|bahari|ancol|kenjeran|mangrove|ocean|laut)/.test(text)) {
    themes.add('Pantai');
  }
  if (/(museum|candi|monumen|tugu|benteng|keraton|galeri|sejarah|proklamasi|sumpah|kota tua|kota lama|klenteng|masjid|gereja|katedral|pustaka|perpustakaan|budaya|batik)/.test(text)) {
    themes.add('Museum & Sejarah');
  }
  if (/(taman|hutan|gunung|curug|air terjun|bukit|tebing|kebun|kawah|goa|gua|pinus|alam|waduk|danau|situ|agro|rancabali|breksi|kalibiru|merapi)/.test(text)) {
    themes.add('Taman & Alam');
  }
  if (/(pasar|kuliner|food|cafe|kopi|floating market|chinatown|pecenongan|malioboro|batik|mall|plaza)/.test(text)) {
    themes.add('Kuliner & Pasar');
  }
  if (/(waterpark|waterboom|aquarium|safari|zoo|binatang|theme park|studio|rainbow|kota mini|dreampark|atlantis|edupark|saloka|snowbay|pelangi)/.test(text)) {
    themes.add('Wahana & Keluarga');
  }

  if (themes.size === 0) themes.add('Taman & Alam');
  return Array.from(themes);
}

/**
 * Membangun Korpus Dokumen, Inverted Index, & Statistik TF-IDF (VSM)
 */
export function buildIRCorpus(rawRows) {
  const documents = [];
  const invertedIndex = new Map(); // term -> { term, df, totalFreq, postings: Map<docId, { docId, tf, positions }> }
  const surfaceFreq = new Map(); // kata asli non-stopword -> total kemunculan
  const placeSet = new Set(); // nama destinasi unik untuk autocomplete

  for (const row of rawRows) {
    if (!row || row.Package === undefined || row.Package === null || row.Package === '') continue;

    const docId = Number(row.Package);
    const city = cleanPlaceName(row.City);
    const places = [
      row.Place_Tourism1,
      row.Place_Tourism2,
      row.Place_Tourism3,
      row.Place_Tourism4,
      row.Place_Tourism5,
    ]
      .map(cleanPlaceName)
      .filter(Boolean);

    if (!city || places.length === 0) continue;

    const rawText = `${city} ${places.join(' ')}`;
    const trace = preprocessWithTrace(rawText);
    const themes = inferPackageThemes(places);

    // Kumpulkan kata permukaan asli & nama tempat untuk koreksi ejaan & autocomplete
    for (const p of places) {
      placeSet.add(p);
    }
    const NOISE_CONNECTORS = new Set(['and', 'the', 'for', 'with', 'from', 'into', 'park']);
    for (const rawTok of trace.withoutStopwords) {
      if (rawTok.length >= 3 && !NOISE_CONNECTORS.has(rawTok)) {
        surfaceFreq.set(rawTok, (surfaceFreq.get(rawTok) || 0) + 1);
      }
    }

    // Hitung TF per dokumen
    const tfMap = new Map();
    trace.stemmed.forEach((term, pos) => {
      tfMap.set(term, (tfMap.get(term) || 0) + 1);

      if (!invertedIndex.has(term)) {
        invertedIndex.set(term, {
          term,
          df: 0,
          totalFreq: 0,
          postings: new Map(),
        });
      }
      const entry = invertedIndex.get(term);
      entry.totalFreq += 1;

      if (!entry.postings.has(docId)) {
        entry.postings.set(docId, { docId, tf: 0, positions: [] });
        entry.df += 1;
      }
      const posting = entry.postings.get(docId);
      posting.tf += 1;
      posting.positions.push(pos);
    });

    documents.push({
      docId,
      city,
      places,
      stopCount: places.length,
      themes,
      primaryTheme: themes[0],
      rawText,
      trace,
      tokens: trace.stemmed,
      tfMap,
      tfidfWeights: new Map(), // diisi setelah IDF dihitung
      norm: 0,
      normalizedVector: new Map(),
    });
  }

  const N = documents.length;
  const idfMap = new Map();

  // Hitung smoothed IDF: IDF(t) = ln((1 + N) / (1 + df(t))) + 1
  for (const [term, entry] of invertedIndex.entries()) {
    const idf = Math.log((1 + N) / (1 + entry.df)) + 1;
    idfMap.set(term, idf);
  }

  // Hitung vektor bobot TF-IDF & L2 Normalization untuk setiap dokumen
  for (const doc of documents) {
    let sumSq = 0;
    for (const [term, tf] of doc.tfMap.entries()) {
      const idf = idfMap.get(term) || 0;
      const weight = tf * idf;
      doc.tfidfWeights.set(term, weight);
      sumSq += weight * weight;
    }
    doc.norm = Math.sqrt(sumSq);

    if (doc.norm > 0) {
      for (const [term, weight] of doc.tfidfWeights.entries()) {
        doc.normalizedVector.set(term, weight / doc.norm);
      }
    }
  }

  // Bangun array Inverted Index yang terurut & mudah dirender UI
  const invertedIndexList = Array.from(invertedIndex.values())
    .map((entry) => ({
      term: entry.term,
      df: entry.df,
      idf: idfMap.get(entry.term),
      totalFreq: entry.totalFreq,
      docIds: Array.from(entry.postings.keys()).sort((a, b) => a - b),
      postings: Array.from(entry.postings.values()).sort((a, b) => a.docId - b.docId),
    }))
    .sort((a, b) => b.df - a.df || a.term.localeCompare(b.term));

  // Statistik Korpus & Hukum Zipf
  const zipfTable = computeZipfStats(invertedIndexList);

  const cities = Array.from(new Set(documents.map((d) => d.city)));
  const surfaceVocab = Array.from(surfaceFreq.entries())
    .map(([word, freq]) => ({ word, freq, stem: stemIndonesian(word) }))
    .sort((a, b) => b.freq - a.freq || a.word.localeCompare(b.word));

  const placeSuggestions = Array.from(placeSet).sort((a, b) => a.localeCompare(b));

  return {
    N,
    documents,
    docMap: new Map(documents.map((d) => [d.docId, d])),
    cities,
    invertedIndex,
    invertedIndexList,
    idfMap,
    zipfTable,
    surfaceFreq,
    surfaceVocab,
    placeSuggestions,
    vocabSize: invertedIndex.size,
    totalTokenCount: documents.reduce((acc, d) => acc + d.tokens.length, 0),
  };
}

/**
 * Menghitung tabel distribusi frekuensi & Hukum Zipf (k = freq * rank)
 */
export function computeZipfStats(invertedIndexList) {
  const sorted = [...invertedIndexList].sort(
    (a, b) => b.totalFreq - a.totalFreq || a.term.localeCompare(b.term)
  );
  const topFreq = sorted.length > 0 ? sorted[0].totalFreq : 0;

  return sorted.map((item, idx) => {
    const rank = idx + 1;
    const freq = item.totalFreq;
    return {
      rank,
      term: item.term,
      freq,
      df: item.df,
      zipfK: freq * rank,
      idealZipfFreq: Number((topFreq / rank).toFixed(2)),
    };
  });
}

/**
 * Model 1: Ranked Retrieval (TF-IDF + Vector Space Model + Cosine Similarity)
 */
export function searchRankedTFIDF(corpus, queryText) {
  const queryTrace = preprocessWithTrace(queryText);
  const queryTerms = queryTrace.stemmed;

  if (queryTerms.length === 0) {
    return {
      queryTrace,
      queryTerms: [],
      queryVector: [],
      queryNorm: 0,
      results: [],
    };
  }

  // Hitung TF pada query
  const qTfMap = new Map();
  for (const term of queryTerms) {
    qTfMap.set(term, (qTfMap.get(term) || 0) + 1);
  }

  // Hitung bobot TF-IDF query
  const qWeights = new Map();
  let qSumSq = 0;
  for (const [term, tf] of qTfMap.entries()) {
    // Jika term ada di korpus pakai idfMap, jika OOV gunakan smoothed IDF dengan df=0
    const df = corpus.invertedIndex.has(term) ? corpus.invertedIndex.get(term).df : 0;
    const idf = corpus.idfMap.get(term) ?? (Math.log((1 + corpus.N) / (1 + df)) + 1);
    const w = tf * idf;
    qWeights.set(term, { term, tf, df, idf, weight: w });
    qSumSq += w * w;
  }

  const queryNorm = Math.sqrt(qSumSq);
  const qNormalized = new Map();
  for (const [term, info] of qWeights.entries()) {
    const normW = queryNorm > 0 ? info.weight / queryNorm : 0;
    info.normWeight = normW;
    qNormalized.set(term, normW);
  }

  // Hitung Cosine Similarity terhadap semua dokumen
  const results = [];
  for (const doc of corpus.documents) {
    let dotProductRaw = 0;
    let cosineScore = 0;
    const matchedTerms = [];

    for (const [term, qInfo] of qWeights.entries()) {
      if (doc.tfMap.has(term)) {
        const tfDoc = doc.tfMap.get(term);
        const wDoc = doc.tfidfWeights.get(term) || 0;
        const normDocW = doc.normalizedVector.get(term) || 0;
        const rawContrib = qInfo.weight * wDoc;
        const normContrib = qInfo.normWeight * normDocW;

        dotProductRaw += rawContrib;
        cosineScore += normContrib;

        matchedTerms.push({
          term,
          tfQuery: qInfo.tf,
          tfDoc,
          df: qInfo.df,
          idf: qInfo.idf,
          weightQuery: qInfo.weight,
          weightDoc: wDoc,
          normQuery: qInfo.normWeight,
          normDoc: normDocW,
          rawContribution: rawContrib,
          contribution: normContrib,
        });
      }
    }

    if (cosineScore > 0) {
      matchedTerms.sort((a, b) => b.contribution - a.contribution);
      results.push({
        doc,
        score: cosineScore,
        matchType: 'ranked',
        breakdown: {
          queryNorm,
          docNorm: doc.norm,
          dotProductRaw,
          cosineScore,
          matchedTerms,
          queryVector: Array.from(qWeights.values()),
        },
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.doc.docId - b.doc.docId);

  return {
    queryTrace,
    queryTerms,
    queryVector: Array.from(qWeights.values()),
    queryNorm,
    results,
  };
}

/**
 * Tokenizer ekspresi Boolean (mendukung AND, OR, NOT, AND NOT, OR NOT, tanda kurung)
 */
function tokenizeBooleanQuery(rawQuery) {
  const spaced = String(rawQuery || '')
    .replace(/\(/g, ' ( ')
    .replace(/\)/g, ' ) ')
    .trim();

  if (!spaced) return [];

  const rawTokens = spaced.split(/\s+/);
  const tokens = [];

  for (let i = 0; i < rawTokens.length; i++) {
    const tok = rawTokens[i];
    const upper = tok.toUpperCase();

    if (upper === 'AND' || upper === 'OR' || upper === 'NOT' || tok === '(' || tok === ')') {
      tokens.push({ type: upper === '(' || upper === ')' ? upper : 'OP', value: upper });
    } else {
      // Token kata biasa -> preprocess sesuai pipeline
      const trace = preprocessWithTrace(tok);
      if (trace.stemmed.length > 0) {
        for (const stem of trace.stemmed) {
          tokens.push({ type: 'TERM', value: stem, original: tok });
        }
      }
    }
  }

  // Sisipkan operator AND implisit di antara dua TERM berurutan, atau TERM diikuti NOT / '('
  const normalized = [];
  for (let i = 0; i < tokens.length; i++) {
    const curr = tokens[i];
    const prev = normalized[normalized.length - 1];

    if (prev) {
      const prevProducesSet = prev.type === 'TERM' || prev.value === ')';
      const currNeedsLeft = curr.type === 'TERM' || curr.value === '(' || curr.value === 'NOT';
      if (prevProducesSet && currNeedsLeft) {
        normalized.push({ type: 'OP', value: 'AND' });
      }
    }
    normalized.push(curr);
  }

  return normalized;
}

/**
 * Model 2: Boolean Retrieval menggunakan Inverted Index
 */
export function searchBoolean(corpus, queryText) {
  const allDocIds = new Set(corpus.documents.map((d) => d.docId));
  const tokens = tokenizeBooleanQuery(queryText);

  if (tokens.length === 0) {
    return {
      tokens: [],
      rpn: [],
      matchedTerms: [],
      results: [],
      error: null,
    };
  }

  // Shunting-yard ke Reverse Polish Notation (RPN)
  const precedence = { NOT: 3, AND: 2, OR: 1 };
  const rightAssoc = { NOT: true };
  const output = [];
  const opStack = [];

  for (const tok of tokens) {
    if (tok.type === 'TERM') {
      output.push(tok);
    } else if (tok.type === 'OP') {
      while (opStack.length > 0) {
        const top = opStack[opStack.length - 1];
        if (
          top.type === 'OP' &&
          ((!rightAssoc[tok.value] && precedence[tok.value] <= precedence[top.value]) ||
            (rightAssoc[tok.value] && precedence[tok.value] < precedence[top.value]))
        ) {
          output.push(opStack.pop());
        } else {
          break;
        }
      }
      opStack.push(tok);
    } else if (tok.value === '(') {
      opStack.push(tok);
    } else if (tok.value === ')') {
      while (opStack.length > 0 && opStack[opStack.length - 1].value !== '(') {
        output.push(opStack.pop());
      }
      if (opStack.length > 0 && opStack[opStack.length - 1].value === '(') {
        opStack.pop();
      }
    }
  }

  while (opStack.length > 0) {
    const op = opStack.pop();
    if (op.value !== '(' && op.value !== ')') {
      output.push(op);
    }
  }

  // Evaluasi RPN terhadap Inverted Index
  const evalStack = [];
  const queryTermsUsed = [];
  let syntaxError = null;

  for (const tok of output) {
    if (tok.type === 'TERM') {
      queryTermsUsed.push(tok);
      const entry = corpus.invertedIndex.get(tok.value);
      const postingSet = entry ? new Set(entry.postings.keys()) : new Set();
      evalStack.push(postingSet);
    } else if (tok.value === 'NOT') {
      if (evalStack.length < 1) {
        syntaxError = 'Operator NOT membutuhkan 1 term setelahnya (contoh: museum AND NOT monas).';
        break;
      }
      const a = evalStack.pop();
      const diff = new Set();
      for (const id of allDocIds) {
        if (!a.has(id)) diff.add(id);
      }
      evalStack.push(diff);
    } else if (tok.value === 'AND') {
      if (evalStack.length < 2) {
        syntaxError = 'Operator AND membutuhkan term di sisi kiri dan kanan (contoh: taman AND museum).';
        break;
      }
      const b = evalStack.pop();
      const a = evalStack.pop();
      const inter = new Set();
      for (const id of a) {
        if (b.has(id)) inter.add(id);
      }
      evalStack.push(inter);
    } else if (tok.value === 'OR') {
      if (evalStack.length < 2) {
        syntaxError = 'Operator OR membutuhkan term di sisi kiri dan kanan (contoh: pantai OR gunung).';
        break;
      }
      const b = evalStack.pop();
      const a = evalStack.pop();
      const union = new Set(a);
      for (const id of b) union.add(id);
      evalStack.push(union);
    }
  }

  if (syntaxError) {
    return {
      tokens,
      rpn: output,
      matchedTerms: [],
      results: [],
      error: syntaxError,
    };
  }

  const finalSet = evalStack.pop() || new Set();
  const uniquePositiveTerms = Array.from(new Set(queryTermsUsed.map((t) => t.value)));

  const results = Array.from(finalSet)
    .sort((a, b) => a - b)
    .map((docId) => {
      const doc = corpus.docMap.get(docId);
      const matchedTerms = uniquePositiveTerms
        .filter((t) => doc.tfMap.has(t))
        .map((t) => ({
          term: t,
          tfDoc: doc.tfMap.get(t),
          df: corpus.invertedIndex.get(t)?.df || 0,
          idf: corpus.idfMap.get(t) || 0,
          weightDoc: doc.tfidfWeights.get(t) || 0,
        }));

      return {
        doc,
        score: 1,
        matchType: 'boolean',
        breakdown: {
          booleanExpression: tokens.map((t) => t.value).join(' '),
          rpnExpression: output.map((t) => t.value).join(' '),
          matchedTerms,
        },
      };
    });

  return {
    tokens,
    rpn: output,
    matchedTerms: uniquePositiveTerms,
    results,
    error: null,
  };
}

/**
 * Evaluasi Metrik Information Retrieval pada Top-k berdasarkan Relevance Judgment
 */
export function computeIRMetrics({ retrievedDocIds, relevantDocIds, k, totalRelevantOverride = null }) {
  const effectiveK = Math.min(Math.max(1, k), retrievedDocIds.length);
  const topKDocs = retrievedDocIds.slice(0, effectiveK);

  let tp = 0;
  let sumPrecisionAtRelevant = 0;
  const rankTimeline = [];

  topKDocs.forEach((docId, idx) => {
    const rank = idx + 1;
    const isRelevant = relevantDocIds.has(docId);
    if (isRelevant) {
      tp += 1;
      const precAtR = tp / rank;
      sumPrecisionAtRelevant += precAtR;
      rankTimeline.push({ rank, docId, isRelevant: true, precisionAtRank: precAtR });
    } else {
      rankTimeline.push({ rank, docId, isRelevant: false, precisionAtRank: tp / rank });
    }
  });

  // Total dokumen relevan R di korpus: minimal sebanyak TP yang sudah ditemukan
  const totalMarkedRelevant = relevantDocIds.size;
  const R =
    totalRelevantOverride && totalRelevantOverride > 0
      ? Math.max(tp, totalRelevantOverride)
      : totalMarkedRelevant;

  const precision = retrievedDocIds.length > 0 && effectiveK > 0 ? tp / effectiveK : 0;
  const recall = R > 0 ? tp / R : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const ap = R > 0 ? sumPrecisionAtRelevant / R : 0;

  return {
    k: retrievedDocIds.length > 0 ? effectiveK : k,
    tp,
    R,
    precision,
    recall,
    f1,
    ap,
    rankTimeline,
  };
}

/**
 * Menghitung Mean Average Precision (MAP) dari kumpulan query evaluasi
 */
export function computeMAP(evaluatedQueries) {
  if (!evaluatedQueries || evaluatedQueries.length === 0) return 0;
  const sum = evaluatedQueries.reduce((acc, item) => acc + (item.ap || 0), 0);
  return sum / evaluatedQueries.length;
}

/**
 * Grounded Recommendation Generator (Anti-Halusinasi dengan gaya asisten perjalanan natural)
 * Menyusun ringkasan rekomendasi hanya berdasarkan fakta Top-k hasil pencarian + sitasi paket.
 */
export function generateGroundedRAGSummary({ query, mode, results, topK = 3, error = null }) {
  if (!query || !query.trim()) return null;

  if (error) {
    return {
      found: false,
      message: 'Format pencarian belum lengkap.',
      subtext: error,
      citations: [],
    };
  }

  if (!results || results.length === 0) {
    return {
      found: false,
      message: 'Belum ada paket wisata yang cocok dengan pencarian Anda.',
      subtext: `Kami belum menemukan rute untuk "${query.trim()}". Coba gunakan kata kunci destinasi populer seperti pantai, candi, taman, museum, atau pilih kota lain.`,
      citations: [],
    };
  }

  const topResults = results.slice(0, topK);
  const citations = topResults.map((r) => ({
    docId: r.doc.docId,
    city: r.doc.city,
    places: r.doc.places,
    score: r.score,
    matchType: r.matchType,
  }));

  const uniqueCities = Array.from(new Set(topResults.map((r) => r.doc.city)));

  const sentences = topResults.map((item) => {
    const samplePlaces = item.doc.places.slice(0, 3).join(', ');
    const extraCount = item.doc.places.length > 3 ? ` (+${item.doc.places.length - 3} destinasi lainnya)` : '';
    return {
      docId: item.doc.docId,
      city: item.doc.city,
      text: `Rute ${item.doc.city} mengunjungi ${samplePlaces}${extraCount}`,
    };
  });

  return {
    found: true,
    leadText: `Kami menemukan ${results.length} pilihan paket wisata di ${uniqueCities.join(', ')} yang sesuai dengan pencarian Anda.`,
    sentences,
    citations,
  };
}

/**
 * Damerau-Levenshtein Edit Distance (mendukung typo ketikan: sisip, hapus, ganti, tukar huruf berdekatan)
 */
export function damerauLevenshtein(a, b) {
  const s1 = String(a || '');
  const s2 = String(b || '');
  const len1 = s1.length;
  const len2 = s2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  const dp = Array.from({ length: len1 + 1 }, () => new Array(len2 + 1).fill(0));
  for (let i = 0; i <= len1; i++) dp[i][0] = i;
  for (let j = 0; j <= len2; j++) dp[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && s1[i - 1] === s2[j - 2] && s1[i - 2] === s2[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[len1][len2];
}

function isSubsequence(shortStr, longStr) {
  let i = 0;
  for (let j = 0; j < longStr.length && i < shortStr.length; j++) {
    if (shortStr[i] === longStr[j]) i++;
  }
  return i === shortStr.length;
}

/**
 * Mencari koreksi ejaan & prefix matching untuk 1 kata (ala Google "Maksud Anda mungkin...")
 */
export function suggestCorrection(rawToken, corpus) {
  const token = String(rawToken || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!token || token.length < 2 || !corpus?.surfaceVocab) {
    return { exact: true, best: token, candidates: [] };
  }

  // Jika kata persis ada di kamus kata asli atau inverted index
  const stemmed = stemIndonesian(token);
  if (corpus.surfaceFreq?.has(token) || corpus.invertedIndex?.has(stemmed)) {
    return { exact: true, best: token, candidates: [] };
  }

  const scored = [];
  for (const entry of corpus.surfaceVocab) {
    const cand = entry.word;
    const isPrefix = token.length >= 3 && cand.startsWith(token);
    const sameFirst = token[0] === cand[0];
    const subseq = isSubsequence(token, cand);
    const dist = damerauLevenshtein(token, cand);

    const maxAllowedDist =
      token.length <= 3
        ? isPrefix || (sameFirst && subseq)
          ? 2
          : 1
        : token.length === 4
        ? sameFirst && subseq
          ? 2
          : 1
        : 2;

    if (!isPrefix && dist > maxAllowedDist) continue;
    // Hindari kata yang terlalu pendek atau selisih panjang ekstrem
    if (!isPrefix && Math.abs(cand.length - token.length) > 3) continue;

    let penalty = dist * 3.0;
    if (isPrefix) penalty -= 8.0;
    if (sameFirst) penalty -= 1.5;
    if (subseq) penalty -= 2.0;
    // Bonus frekuensi term di korpus (kata populer lebih diprioritaskan)
    penalty -= Math.log1p(entry.freq) * 0.6;

    scored.push({
      word: cand,
      freq: entry.freq,
      dist,
      isPrefix,
      penalty,
    });
  }

  scored.sort((a, b) => a.penalty - b.penalty || b.freq - a.freq);

  const uniqueCandidates = [];
  const seen = new Set();
  for (const item of scored) {
    if (!seen.has(item.word)) {
      seen.add(item.word);
      uniqueCandidates.push(item.word);
    }
    if (uniqueCandidates.length >= 4) break;
  }

  return {
    exact: false,
    best: uniqueCandidates[0] || token,
    candidates: uniqueCandidates,
  };
}

/**
 * Autocomplete & rekomendasi pencarian real-time (ala Google Search Dropdown)
 */
export function getAutocompleteSuggestions(corpus, inputText, limit = 6) {
  if (!corpus) return [];
  const raw = String(inputText || '').trim().toLowerCase();
  if (!raw) return [];

  const suggestions = [];
  const seen = new Set();

  const pushUnique = (text, type, hint) => {
    const key = text.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push({ text, type, hint });
  };

  // 1. Cek kecocokan kata terakhir dengan typo/prefix
  const words = raw.split(/\s+/).filter(Boolean);
  const lastWord = words[words.length - 1] || '';
  const prefixWords = words.slice(0, -1).join(' ');

  if (lastWord.length >= 2) {
    const corr = suggestCorrection(lastWord, corpus);
    if (!corr.exact && corr.candidates.length > 0) {
      for (const cand of corr.candidates.slice(0, 3)) {
        const full = prefixWords ? `${prefixWords} ${cand}` : cand;
        pushUnique(full, 'correction', 'Saran ejaan');
      }
    }
  }

  // 2. Kecocokan kota
  for (const city of corpus.cities) {
    if (city.toLowerCase().includes(raw)) {
      pushUnique(city, 'city', 'Kota tujuan');
    }
  }

  // 3. Kecocokan kata populer di korpus (prefix / substring)
  for (const entry of corpus.surfaceVocab) {
    if (entry.word.startsWith(raw) && entry.freq >= 3) {
      pushUnique(entry.word, 'keyword', `${entry.freq} destinasi`);
    }
    if (suggestions.length >= limit) break;
  }

  // 4. Kecocokan nama tempat wisata spesifik
  if (suggestions.length < limit) {
    for (const place of corpus.placeSuggestions || []) {
      if (place.toLowerCase().includes(raw)) {
        pushUnique(place, 'place', 'Destinasi wisata');
      }
      if (suggestions.length >= limit) break;
    }
  }

  return suggestions.slice(0, limit);
}

/**
 * Smart Consumer Search:
 * - Mendukung query natural & Boolean diam-diam
 * - Toleran terhadap typo & potongan kata (pntai, pnti, pant -> pantai)
 * - Mengembalikan koreksi "Maksud Anda mungkin..." beserta hasil yang tetap tampil
 */
export function searchSmartIR(corpus, queryText) {
  const raw = String(queryText || '').trim();
  if (!raw || !corpus) {
    return {
      results: [],
      queryTokens: [],
      didYouMean: null,
      alternateSuggestions: [],
      usedCorrectedQuery: false,
      effectiveQuery: raw,
      booleanError: null,
    };
  }

  // Jika pengguna mengetik operator Boolean eksplisit
  if (/\b(AND|OR|NOT)\b/.test(raw)) {
    const boolOut = searchBoolean(corpus, raw);
    return {
      results: boolOut.results,
      queryTokens: boolOut.matchedTerms,
      didYouMean: null,
      alternateSuggestions: [],
      usedCorrectedQuery: false,
      effectiveQuery: raw,
      booleanError: boolOut.error,
    };
  }

  // Coba pencarian Ranked TF-IDF asli terlebih dahulu
  const exactOut = searchRankedTFIDF(corpus, raw);

  // Periksa tiap token apakah ada typo atau potongan kata (prefix)
  const cleanTokens = raw
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let hasCorrection = false;
  const correctedTokens = [];
  const altSet = new Set();

  for (const tok of cleanTokens) {
    if (INDONESIAN_STOPWORDS.has(tok)) {
      correctedTokens.push(tok);
      continue;
    }
    const corr = suggestCorrection(tok, corpus);
    if (!corr.exact && corr.best && corr.best !== tok) {
      hasCorrection = true;
      correctedTokens.push(corr.best);
      corr.candidates.slice(1, 3).forEach((alt) => altSet.add(alt));
    } else {
      correctedTokens.push(tok);
    }
  }

  const correctedQuery = correctedTokens.join(' ').trim();

  if (hasCorrection && correctedQuery && correctedQuery !== raw.toLowerCase()) {
    const correctedOut = searchRankedTFIDF(corpus, correctedQuery);

    // Jika hasil exact kosong atau lebih sedikit, tampilkan hasil dari koreksi typo (ala Google!)
    if (exactOut.results.length === 0 || correctedOut.results.length > exactOut.results.length) {
      return {
        results: correctedOut.results,
        queryTokens: correctedOut.queryTerms,
        didYouMean: correctedQuery,
        alternateSuggestions: Array.from(altSet).slice(0, 3),
        usedCorrectedQuery: true,
        effectiveQuery: correctedQuery,
        booleanError: null,
      };
    }

    return {
      results: exactOut.results,
      queryTokens: exactOut.queryTerms,
      didYouMean: correctedQuery,
      alternateSuggestions: Array.from(altSet).slice(0, 3),
      usedCorrectedQuery: false,
      effectiveQuery: raw,
      booleanError: null,
    };
  }

  return {
    results: exactOut.results,
    queryTokens: exactOut.queryTerms,
    didYouMean: null,
    alternateSuggestions: [],
    usedCorrectedQuery: false,
    effectiveQuery: raw,
    booleanError: null,
  };
}
