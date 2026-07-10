/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KbcTopic {
  id: string;
  name: string;
  tujuan: string[];
  materi: string[];
}

export interface CapaianPembelajaran {
  id: string;
  elemen: "Nilai Agama dan Budi Pekerti" | "Jati Diri" | "Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni";
  text: string;
  mappedKbcTopics: string[]; // references to KbcTopic.id
}

export interface RpphDocument {
  id: string;
  title: string; // generated or custom
  fase: string; // e.g. "Fondasi (Usia 4-6 tahun)"
  kelompokUsia: string; // e.g. "Usia 4-5 Tahun" or "Usia 5-6 Tahun"
  topik: string; // e.g. "Kebutuhan Tubuhku"
  subTopik: string; // e.g. "Buah Kesukaanku"
  selectedKbcTopics: string[]; // array of topic ids
  materiInsersi: string[];
  alokasiWaktu: string; // e.g. "2 x 30 menit"
  selectedCps: string[]; // array of cp ids
  
  // Section A: Tujuan Pembelajaran & IKTP
  tujuanPembelajaran: string;
  iktp: string[];
  
  // Section B: Kegiatan Pembelajaran
  kegiatanPendahuluan: {
    durasi: string; // e.g., "10 menit"
    kegiatan: string[];
  };
  kegiatanInti: {
    durasi: string; // e.g., "40 menit"
    ragamMain: Array<{
      judul: string;
      deskripsi: string;
      alatBahan: string;
    }>;
  };
  kegiatanPenutup: {
    durasi: string; // e.g., "10 menit"
    kegiatan: string[];
  };
  
  // Section C: Asesmen dan Evaluasi
  asesmenFormatif: string;
  asesmenSumatif: Array<{
    iktpText: string;
    muncul: boolean;
    catatan: string;
  }>;

  // New Section: Pendekatan Pembelajaran Mendalam (Deep Learning)
  deepLearning?: DeepLearningData;

  createdAt: string;
}

export interface AnalisisCP {
  id: string;
  elemen: string;
  text: string;
  fase: string;
  selected: boolean;
}

export interface AnalisisTP {
  id: string;
  cpId: string; // Relational reference to AnalisisCP.id
  text: string;
  selected: boolean;
  kompetensi?: string;
  materi?: string;
  temaKbc?: string;
  nilaiCinta?: string;
  prinsipDeepLearning?: string;
  dimensiDeepLearning?: string;
  estimasiAlokasi?: string;
  createdAt?: string;
  updatedAt?: string;
  status?: "Draft" | "Tersimpan" | "Diubah" | "Sinkron";
}

export interface AnalisisATP {
  id: string;
  tpId?: string; // Relational reference to AnalisisTP.id (for single-TP backward compatibility)
  tpIds?: string[]; // Multiple TPs associated with this ATP
  urutan?: number;
  text?: string;
  selected?: boolean;
  
  // New requested fields
  kodeAtp?: string;
  namaAtp?: string;
  kompetensi?: string;
  materi?: string;
  temaKbc?: string;
  nilaiCinta?: string;
  prinsipDeepLearning?: string;
  dimensiDeepLearning?: string;
  pengalamanBelajar?: string;
  estimasiMinggu?: string;
  estimasiPertemuan?: string;
  rekomendasiTeknikAsesmen?: string;
  status?: "Draft" | "Tersimpan" | "Diubah" | "Sinkron";
  createdAt?: string;
  updatedAt?: string;
}

export interface AnalisisKKTP {
  id: string;
  atpId: string; // Relational reference to AnalisisATP.id
  kriteria: string;
  metodeAsesmen: string;
  selected: boolean;
}

export interface DeepLearningPrinsip {
  mindful: string;
  meaningful: string;
  joyful: string;
}

export interface DeepLearningDimensi {
  nama: string;
  deskripsi: string;
}

export interface DeepLearningKeterkaitanIktp {
  iktpText: string;
  pembelajaranMendalam: string[];
}

export interface DeepLearningActivityInfo {
  prinsip: string[];
  dimensi: string[];
}

export interface DeepLearningAsesmenItem {
  aspek: string;
  muncul: boolean;
  catatan: string;
}

export interface DeepLearningData {
  prinsip: DeepLearningPrinsip;
  pengalamanBelajar: string[];
  dimensi: DeepLearningDimensi[];
  integrasiKbc: {
    pilihanTema: string;
    penjelasan: string;
  };
  keterkaitanIktp: DeepLearningKeterkaitanIktp[];
  kegiatanPendahuluan: DeepLearningActivityInfo;
  kegiatanInti: DeepLearningActivityInfo;
  kegiatanPenutup: DeepLearningActivityInfo;
  asesmen: DeepLearningAsesmenItem[];
}

