import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  Check,
  Search,
  Filter,
  Layers,
  Award,
  ListOrdered,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  Info,
  X,
  RefreshCw,
  Sparkles,
  Copy,
  ChevronUp,
  ChevronDown,
  FileText,
  Activity
} from "lucide-react";
import { CAPAIAN_PEMBELAJARAN } from "../data/kbcData";
import { AnalisisCP, AnalisisTP, AnalisisATP, AnalisisKKTP } from "../types";
import { generateAnalisisWord, generateAnalisisPlainText, saveAnalisisToGoogleDrive } from "../lib/exportAnalisisUtils";
import { exportToPDF } from "../lib/exportUtils";
import { googleSignIn, getAccessToken } from "../lib/firebaseAuth";

// Helper: Get smart auto-filled values based on CP description and elements
function getAutoValuesForCp(cpId: string, text: string = "", elemen: string = "") {
  const normText = (text || "").toLowerCase() + " " + (elemen || "").toLowerCase();
  
  let temaKbc = "Cinta Diri dan Sesama Manusia";
  let nilaiCinta = "Cinta kepada Sesama";
  let dimensiDeepLearning = "Kesadaran Diri";
  let prinsipDeepLearning = "Menggembirakan (Joyful)";
  let kompetensi = "Mempraktikkan";
  let materi = "Perilaku Baik";
  let teknikAsesmen = "Observasi & Catatan Anekdot";

  if (normText.includes("agama") || normText.includes("budi pekerti") || normText.includes("allah") || normText.includes("ibadah") || normText.includes("rasul") || normText.includes("nabi") || normText.includes("qur’an")) {
    temaKbc = "Cinta Allah Swt. dan Rasul-Nya";
    nilaiCinta = "Cinta kepada Pencipta";
    dimensiDeepLearning = "Kesadaran Diri (Mindful)";
    prinsipDeepLearning = "Berkesadaran (Mindful)";
    kompetensi = "Mengenal & Meneladani";
    materi = "Nilai Agama & Keimanan";
    teknikAsesmen = "Unjuk Kerja & Percakapan";
  } else if (normText.includes("merawat") || normText.includes("alam") || normText.includes("tanaman") || normText.includes("binatang") || normText.includes("lingkungan") || normText.includes("bumi") || normText.includes("sampah")) {
    temaKbc = "Cinta Lingkungan";
    nilaiCinta = "Peduli Alam Sekitar";
    dimensiDeepLearning = "Kolaborasi (Peduli Lingkungan)";
    prinsipDeepLearning = "Bermakna (Meaningful)";
    kompetensi = "Merawat & Menjaga";
    materi = "Ekosistem & Keindahan Alam";
    teknikAsesmen = "Observasi & Hasil Karya";
  } else if (normText.includes("sains") || normText.includes("matematika") || normText.includes("literasi") || normText.includes("teknologi") || normText.includes("rekayasa") || normText.includes("seni") || normText.includes("kritis") || normText.includes("kreatif")) {
    temaKbc = "Cinta Ilmu";
    nilaiCinta = "Cinta kepada Kebenaran & Ilmu";
    dimensiDeepLearning = "Berpikir Kritis & Kreatif";
    prinsipDeepLearning = "Bermakna (Meaningful)";
    kompetensi = "Mengamati & Mengeksplorasi";
    materi = "Sains Sederhana & Eksperimen";
    teknikAsesmen = "Hasil Karya & Unjuk Kerja";
  } else if (normText.includes("jati diri") || normText.includes("motorik") || normText.includes("gerak") || normText.includes("emosi") || normText.includes("sosial")) {
    temaKbc = "Cinta Diri dan Sesama Manusia";
    nilaiCinta = "Menghargai Diri Sendiri";
    dimensiDeepLearning = "Sosial-Emosional";
    prinsipDeepLearning = "Menggembirakan (Joyful)";
    kompetensi = "Mengelola Emosi & Motorik";
    materi = "Keseimbangan Fisik & Mental";
    teknikAsesmen = "Observasi Langsung";
  } else if (normText.includes("negara") || normText.includes("indonesia") || normText.includes("pancasila") || normText.includes("tanah air")) {
    temaKbc = "Cinta Tanah Air";
    nilaiCinta = "Nasionalisme Penuh Kasih";
    dimensiDeepLearning = "Kebinekaan Global";
    prinsipDeepLearning = "Menggembirakan (Joyful)";
    kompetensi = "Mengenal & Menghargai";
    materi = "Budaya & Lambang Negara";
    teknikAsesmen = "Percakapan & Catatan Anekdot";
  }

  // Refine kompetensi and materi based on actual words
  if (text) {
    const verbs = ["mengenal", "memahami", "mempraktikkan", "membiasakan", "meneladani", "berpartisipasi", "menghargai", "mengenali", "mensesuaikan", "menggunakan", "menunjukkan", "mengekspresikan", "mengomunikasikan"];
    const foundVerb = verbs.find(v => text.toLowerCase().includes(v));
    if (foundVerb) {
      kompetensi = foundVerb.charAt(0).toUpperCase() + foundVerb.slice(1);
    }

    const nouns = [
      { key: "allah", val: "Keimanan kepada Allah Swt." },
      { key: "al-asma’ al-husna", val: "Asmaul Husna" },
      { key: "al-qur’an", val: "Al-Qur'an dan Al-Hadis" },
      { key: "ibadah", val: "Ibadah Sehari-hari" },
      { key: "akhlak", val: "Akhlakul Karimah" },
      { key: "nabi muhammad", val: "Sirah Nabawiyah" },
      { key: "bahasa arab", val: "Kosakata Bahasa Arab" },
      { key: "kebersihan", val: "Kesehatan dan Kebersihan Diri" },
      { key: "merawat", val: "Pelestarian Alam" },
      { key: "emosi", val: "Pengelolaan Emosi Diri" },
      { key: "sosial", val: "Hubungan Sosial Sehat" },
      { key: "aturan", val: "Aturan dan Norma" },
      { key: "motorik", val: "Fungsi Gerak Motorik" },
      { key: "informasi", val: "Dasar Literasi dan Bahasa" },
      { key: "matematika", val: "Pramatematika Sederhana" },
      { key: "berpikir kritis", val: "Kemampuan Berpikir Kritis" },
      { key: "observasi", val: "Eksplorasi Lingkungan" },
      { key: "seni", val: "Apresiasi Karya Seni" }
    ];
    const foundNoun = nouns.find(n => text.toLowerCase().includes(n.key));
    if (foundNoun) {
      materi = foundNoun.val;
    }
  }

  return { temaKbc, nilaiCinta, dimensiDeepLearning, prinsipDeepLearning, kompetensi, materi, teknikAsesmen };
}

function autoCompleteTp(tp: AnalisisTP, cps: AnalisisCP[]): AnalisisTP {
  const parentCp = cps.find(c => c.id === tp.cpId);
  const defaults = getAutoValuesForCp(tp.cpId, parentCp?.text || "", parentCp?.elemen || "");
  
  const isValEmpty = (v: any) => !v || v === "—" || v === "" || v === undefined;

  return {
    ...tp,
    kompetensi: isValEmpty(tp.kompetensi) ? defaults.kompetensi : tp.kompetensi,
    materi: isValEmpty(tp.materi) ? defaults.materi : tp.materi,
    temaKbc: isValEmpty(tp.temaKbc) ? defaults.temaKbc : tp.temaKbc,
    nilaiCinta: isValEmpty(tp.nilaiCinta) ? defaults.nilaiCinta : tp.nilaiCinta,
    prinsipDeepLearning: isValEmpty(tp.prinsipDeepLearning) ? defaults.prinsipDeepLearning : tp.prinsipDeepLearning,
    dimensiDeepLearning: isValEmpty(tp.dimensiDeepLearning) ? defaults.dimensiDeepLearning : tp.dimensiDeepLearning,
    estimasiAlokasi: isValEmpty(tp.estimasiAlokasi) ? "2 Pertemuan" : tp.estimasiAlokasi
  };
}

function autoCompleteAtp(atp: AnalisisATP, tps: AnalisisTP[], cps: AnalisisCP[]): AnalisisATP {
  const relatedTpIds = atp.tpIds || (atp.tpId ? [atp.tpId] : []);
  const relatedTp = tps.find(t => relatedTpIds.includes(t.id));
  
  let defaults;
  if (relatedTp) {
    const parentCp = cps.find(c => c.id === relatedTp.cpId);
    defaults = {
      kompetensi: relatedTp.kompetensi || "Mengeksplorasi",
      materi: relatedTp.materi || "Materi Esensial",
      temaKbc: relatedTp.temaKbc || "Cinta Diri dan Sesama Manusia",
      nilaiCinta: relatedTp.nilaiCinta || "Cinta Sesama",
      prinsipDeepLearning: relatedTp.prinsipDeepLearning || "Menggembirakan (Joyful)",
      dimensiDeepLearning: relatedTp.dimensiDeepLearning || "Kesadaran Diri",
      teknikAsesmen: "Observasi Langsung & Percakapan"
    };
  } else {
    defaults = getAutoValuesForCp("", atp.namaAtp || atp.text || "", "");
  }

  const isValEmpty = (v: any) => !v || v === "—" || v === "" || v === undefined;

  return {
    ...atp,
    kompetensi: isValEmpty(atp.kompetensi) ? defaults.kompetensi : atp.kompetensi,
    materi: isValEmpty(atp.materi) ? defaults.materi : atp.materi,
    temaKbc: isValEmpty(atp.temaKbc) ? defaults.temaKbc : atp.temaKbc,
    nilaiCinta: isValEmpty(atp.nilaiCinta) ? defaults.nilaiCinta : atp.nilaiCinta,
    prinsipDeepLearning: isValEmpty(atp.prinsipDeepLearning) ? defaults.prinsipDeepLearning : atp.prinsipDeepLearning,
    dimensiDeepLearning: isValEmpty(atp.dimensiDeepLearning) ? defaults.dimensiDeepLearning : atp.dimensiDeepLearning,
    pengalamanBelajar: isValEmpty(atp.pengalamanBelajar) ? `Anak mengeksplorasi ${atp.namaAtp || atp.text} secara aktif.` : atp.pengalamanBelajar,
    estimasiMinggu: isValEmpty(atp.estimasiMinggu) ? "1 Minggu" : atp.estimasiMinggu,
    estimasiPertemuan: isValEmpty(atp.estimasiPertemuan) ? "2 Pertemuan" : atp.estimasiPertemuan,
    rekomendasiTeknikAsesmen: isValEmpty(atp.rekomendasiTeknikAsesmen) ? defaults.teknikAsesmen : atp.rekomendasiTeknikAsesmen
  };
}

const generateKktpForAtp = (atp: AnalisisATP): AnalisisKKTP => {
  return {
    id: "kktp-auto-" + atp.id + "-" + Date.now() + "-" + Math.random().toString(36).substring(2, 5),
    atpId: atp.id,
    kriteria: `Anak menunjukkan pemahaman dan kemampuan utama tentang ${atp.namaAtp || atp.text} dengan baik secara mandiri.`,
    metodeAsesmen: atp.rekomendasiTeknikAsesmen || "Observasi & Tanya Jawab",
    selected: true
  };
};

export default function AnalisisPembelajaranComponent() {
  // Database States
  const [cps, setCps] = useState<AnalisisCP[]>([]);
  const [tps, setTps] = useState<AnalisisTP[]>([]);
  const [atps, setAtps] = useState<AnalisisATP[]>([]);
  const [kktps, setKktps] = useState<AnalisisKKTP[]>([]);
  const [selectedCP, setSelectedCP] = useState<string[]>([]);

  // Export States
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportDocType, setExportDocType] = useState<"cp" | "tp" | "atp" | "kktp" | "lengkap">("lengkap");
  const [exportLoading, setExportLoading] = useState(false);
  const [exportStatus, setExportStatus] = useState("");

  // Validation & Auto-Completion States
  const [isWarningsExpanded, setIsWarningsExpanded] = useState(false);
  const [isExportErrorOpen, setIsExportErrorOpen] = useState(false);
  const [exportErrors, setExportErrors] = useState<any[]>([]);
  const [pendingExportFn, setPendingExportFn] = useState<(() => void) | null>(null);

  // Navigation & Filtering States
  const [activeSubTab, setActiveSubTab] = useState<"cp" | "tp" | "atp" | "kktp">("cp");
  const [searchQuery, setSearchQuery] = useState("");
  const [parentFilter, setParentFilter] = useState(""); // Filter children by parent ID
  const [statusFilter, setStatusFilter] = useState(""); // Filter TPs by status (Draft, Tersimpan, Diubah, etc.)

  // Activity Logs state
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  const syncActivityLogs = (logs: any[]) => {
    setActivityLogs(logs);
    localStorage.setItem("analisis_tp_logs", JSON.stringify(logs));
  };

  const addLog = (action: string, details: string) => {
    const newLog = {
      id: "log-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
      action,
      details
    };
    const updated = [newLog, ...activityLogs].slice(0, 50); // Keep last 50 logs
    syncActivityLogs(updated);
  };

  // Form Editing States (null means creating new, else holding the ID of the item being edited)
  const [editingCpId, setEditingCpId] = useState<string | null>(null);
  const [editingTpId, setEditingTpId] = useState<string | null>(null);
  const [editingAtpId, setEditingAtpId] = useState<string | null>(null);
  const [editingKktpId, setEditingKktpId] = useState<string | null>(null);

  // Form Fields
  const [cpElemen, setCpElemen] = useState("Nilai Agama dan Budi Pekerti");
  const [cpText, setCpText] = useState("");
  const [cpFase, setCpFase] = useState("Fondasi (Usia 4-6 tahun)");

  const [tpCpId, setTpCpId] = useState("");
  const [tpText, setTpText] = useState("");
  const [tpKompetensi, setTpKompetensi] = useState("");
  const [tpMateri, setTpMateri] = useState("");
  const [tpTemaKbc, setTpTemaKbc] = useState("");
  const [tpNilaiCinta, setTpNilaiCinta] = useState("");
  const [tpPrinsipDeepLearning, setTpPrinsipDeepLearning] = useState("");
  const [tpDimensiDeepLearning, setTpDimensiDeepLearning] = useState("");
  const [tpEstimasiAlokasi, setTpEstimasiAlokasi] = useState("");
  const [isGeneratingTp, setIsGeneratingTp] = useState(false);
  const [isGeneratingAtp, setIsGeneratingAtp] = useState(false);

  const [atpTpId, setAtpTpId] = useState("");
  const [atpUrutan, setAtpUrutan] = useState<number>(1);
  const [atpText, setAtpText] = useState("");

  const [atpKode, setAtpKode] = useState("");
  const [atpNama, setAtpNama] = useState("");
  const [atpTpIds, setAtpTpIds] = useState<string[]>([]);
  const [atpKompetensi, setAtpKompetensi] = useState("");
  const [atpMateri, setAtpMateri] = useState("");
  const [atpTemaKbc, setAtpTemaKbc] = useState("");
  const [atpNilaiCinta, setAtpNilaiCinta] = useState("");
  const [atpPrinsipDeepLearning, setAtpPrinsipDeepLearning] = useState("");
  const [atpDimensiDeepLearning, setAtpDimensiDeepLearning] = useState("");
  const [atpPengalamanBelajar, setAtpPengalamanBelajar] = useState("");
  const [atpEstimasiMinggu, setAtpEstimasiMinggu] = useState("1 Minggu");
  const [atpEstimasiPertemuan, setAtpEstimasiPertemuan] = useState("2 Pertemuan");

  const [kktpAtpId, setKktpAtpId] = useState("");
  const [kktpKriteria, setKktpKriteria] = useState("");
  const [kktpMetodeAsesmen, setKktpMetodeAsesmen] = useState("Observasi & Tanya Jawab");

  // Notifications
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ type, message });
  };

  // Validation functions
  const getValidationWarnings = () => {
    const warnings: Array<{
      type: "empty_field" | "missing_relation";
      message: string;
      tab: "cp" | "tp" | "atp" | "kktp";
      itemId?: string;
    }> = [];

    // 1. CP tanpa TP
    cps.forEach(cp => {
      const hasTp = tps.some(tp => tp.cpId === cp.id);
      if (!hasTp) {
        warnings.push({
          type: "missing_relation",
          message: `CP ${cp.id.toUpperCase()} tidak memiliki Tujuan Pembelajaran (TP) terhubung.`,
          tab: "tp",
          itemId: cp.id
        });
      }
    });

    // 2. TP tanpa ATP
    tps.forEach(tp => {
      const hasAtp = atps.some(a => (a.tpIds || [a.tpId || ""]).includes(tp.id));
      if (!hasAtp) {
        warnings.push({
          type: "missing_relation",
          message: `TP ${tp.id.toUpperCase()} belum dipetakan ke dalam Alur Tujuan (ATP).`,
          tab: "atp",
          itemId: tp.id
        });
      }
    });

    // 3. ATP tanpa KKTP
    atps.forEach(atp => {
      const hasKktp = kktps.some(k => k.atpId === atp.id);
      if (!hasKktp) {
        warnings.push({
          type: "missing_relation",
          message: `ATP ${atp.kodeAtp || atp.id} belum memiliki Kriteria Ketercapaian (KKTP).`,
          tab: "kktp",
          itemId: atp.id
        });
      }
    });

    // 4. TP Data check (Tema KBC, Nilai, Dimensi)
    tps.forEach(tp => {
      const isValEmpty = (v: any) => !v || v === "—" || v === "" || v === undefined;
      if (isValEmpty(tp.temaKbc) || isValEmpty(tp.nilaiCinta) || isValEmpty(tp.dimensiDeepLearning)) {
        warnings.push({
          type: "empty_field",
          message: `TP ${tp.id.toUpperCase()} memiliki data KBC atau Deep Learning yang belum lengkap.`,
          tab: "tp",
          itemId: tp.id
        });
      }
    });

    // 5. ATP Data check (Tema KBC, Nilai, Dimensi)
    atps.forEach(atp => {
      const isValEmpty = (v: any) => !v || v === "—" || v === "" || v === undefined;
      if (isValEmpty(atp.temaKbc) || isValEmpty(atp.nilaiCinta) || isValEmpty(atp.dimensiDeepLearning)) {
        warnings.push({
          type: "empty_field",
          message: `ATP ${atp.kodeAtp || atp.id} memiliki data KBC atau Deep Learning yang belum lengkap.`,
          tab: "atp",
          itemId: atp.id
        });
      }
    });

    return warnings;
  };

  const handleAutoFixAll = () => {
    // 1. Autofill all TPs
    const completedTps = tps.map(tp => autoCompleteTp(tp, cps));
    syncTpToStorage(completedTps);

    // 2. Autofill all ATPs
    const completedAtps = atps.map(atp => autoCompleteAtp(atp, completedTps, cps));
    syncAtpToStorage(completedAtps);

    // 3. Ensure each ATP has at least one KKTP
    let completedKktps = [...kktps];
    let createdCount = 0;
    completedAtps.forEach(atp => {
      const hasKktp = completedKktps.some(k => k.atpId === atp.id);
      if (!hasKktp) {
        completedKktps.push(generateKktpForAtp(atp));
        createdCount++;
      }
    });
    if (createdCount > 0) {
      syncKktpToStorage(completedKktps);
    }

    showToast(`✓ Berhasil melengkapi seluruh data TP, ATP, dan membuat ${createdCount} KKTP otomatis.`, "success");
    addLog("Sistem melengkapi otomatis.", "Seluruh data kosong dan KKTP yang kurang berhasil dilengkapi oleh AI.");
  };

  const triggerExportWithValidation = (exportFn: () => void) => {
    const warnings = getValidationWarnings();
    if (warnings.length > 0) {
      setExportErrors(warnings);
      setIsExportErrorOpen(true);
      setPendingExportFn(() => exportFn);
      return;
    }
    exportFn();
  };

  const calculateCompletionPercentage = () => {
    let totalFields = 0;
    let filledFields = 0;

    const isValEmpty = (v: any) => !v || v === "—" || v === "" || v === undefined;

    tps.forEach(tp => {
      const fields = [tp.temaKbc, tp.nilaiCinta, tp.dimensiDeepLearning, tp.prinsipDeepLearning, tp.kompetensi, tp.materi];
      fields.forEach(f => {
        totalFields++;
        if (!isValEmpty(f)) filledFields++;
      });
    });

    atps.forEach(atp => {
      const fields = [atp.temaKbc, atp.nilaiCinta, atp.dimensiDeepLearning, atp.prinsipDeepLearning, atp.kompetensi, atp.materi, atp.pengalamanBelajar, atp.rekomendasiTeknikAsesmen];
      fields.forEach(f => {
        totalFields++;
        if (!isValEmpty(f)) filledFields++;
      });
    });

    atps.forEach(atp => {
      totalFields++;
      const hasK = kktps.some(k => k.atpId === atp.id);
      if (hasK) filledFields++;
    });

    if (totalFields === 0) return 100;
    return Math.round((filledFields / totalFields) * 100);
  };

  // Load and Seed Database on Mount
  useEffect(() => {
    // 1. CP
    let storedCps = localStorage.getItem("analisis_cp");
    let currentCps: AnalisisCP[] = [];
    if (storedCps) {
      currentCps = JSON.parse(storedCps);
    } else {
      // Seed from CAPAIAN_PEMBELAJARAN
      currentCps = CAPAIAN_PEMBELAJARAN.map(cp => ({
        id: cp.id,
        elemen: cp.elemen,
        text: cp.text,
        fase: "Fondasi (Usia 4-6 tahun)",
        selected: false
      }));
      localStorage.setItem("analisis_cp", JSON.stringify(currentCps));
    }
    setCps(currentCps);

    const nowStr = new Date().toISOString();

    // 2. TP
    let storedTps = localStorage.getItem("analisis_tp");
    let currentTps: AnalisisTP[] = [];
    if (storedTps) {
      currentTps = JSON.parse(storedTps);
      // Ensure existing TPs have default status/createdAt/updatedAt to prevent compatibility issues
      let migrated = false;
      currentTps = currentTps.map(tp => {
        let updatedTp = { ...tp };
        if (!updatedTp.status) {
          updatedTp.status = "Tersimpan";
          migrated = true;
        }
        if (!updatedTp.createdAt) {
          updatedTp.createdAt = nowStr;
          migrated = true;
        }
        if (!updatedTp.updatedAt) {
          updatedTp.updatedAt = nowStr;
          migrated = true;
        }
        return updatedTp;
      });
      if (migrated) {
        localStorage.setItem("analisis_tp", JSON.stringify(currentTps));
      }
    } else {
      // Seed some default TPs
      currentTps = [
        { id: "tp-1", cpId: "cp-1", text: "Anak dapat mengidentifikasi berbagai ciptaan Allah Swt. di sekitarnya.", selected: true, status: "Tersimpan", createdAt: nowStr, updatedAt: nowStr, kompetensi: "Mengidentifikasi", materi: "Makhluk Hidup", temaKbc: "Aku Sayang Bumi" },
        { id: "tp-2", cpId: "cp-1", text: "Anak dapat menunjukkan rasa syukur melalui ucapan Alhamdulillah atas nikmat-Nya.", selected: false, status: "Tersimpan", createdAt: nowStr, updatedAt: nowStr, kompetensi: "Menunjukkan rasa syukur", materi: "Adab dan Doa" },
        { id: "tp-3", cpId: "cp-4", text: "Anak mampu menyebutkan identitas diri sendiri and menghargai perbedaan teman.", selected: true, status: "Tersimpan", createdAt: nowStr, updatedAt: nowStr, kompetensi: "Menyebutkan dan menghargai", materi: "Identitas Diri" },
        { id: "tp-4", cpId: "cp-12", text: "Anak terbiasa mencuci tangan sebelum makan secara mandiri.", selected: false, status: "Tersimpan", createdAt: nowStr, updatedAt: nowStr, kompetensi: "Membiasakan diri", materi: "Kesehatan dan Kebersihan" }
      ];
      localStorage.setItem("analisis_tp", JSON.stringify(currentTps));
    }

    // 5. Activity Logs
    let storedLogs = localStorage.getItem("analisis_tp_logs");
    let currentLogs: any[] = [];
    if (storedLogs) {
      currentLogs = JSON.parse(storedLogs);
    } else {
      currentLogs = [
        { id: "log-seed-1", timestamp: nowStr, action: "TP dibuat.", details: "Sistem menginisialisasi Tujuan Pembelajaran awal." }
      ];
      localStorage.setItem("analisis_tp_logs", JSON.stringify(currentLogs));
    }
    setActivityLogs(currentLogs);

    // 3. ATP
    let storedAtps = localStorage.getItem("analisis_atp");
    let currentAtps: AnalisisATP[] = [];
    if (storedAtps) {
      currentAtps = JSON.parse(storedAtps);
      let migrated = false;
      currentAtps = currentAtps.map(atp => {
        let updatedAtp = { ...atp };
        if (!updatedAtp.tpIds && updatedAtp.tpId) {
          updatedAtp.tpIds = [updatedAtp.tpId];
          migrated = true;
        }
        if (!updatedAtp.kodeAtp) {
          updatedAtp.kodeAtp = `ATP-${updatedAtp.id.replace("atp-", "").replace("atp-custom-", "")}`;
          migrated = true;
        }
        if (!updatedAtp.namaAtp) {
          updatedAtp.namaAtp = updatedAtp.text || "Alur Tujuan Pembelajaran";
          migrated = true;
        }
        if (!updatedAtp.status) {
          updatedAtp.status = "Tersimpan";
          migrated = true;
        }
        if (!updatedAtp.createdAt) {
          updatedAtp.createdAt = nowStr;
          migrated = true;
        }
        if (!updatedAtp.updatedAt) {
          updatedAtp.updatedAt = nowStr;
          migrated = true;
        }
        return updatedAtp;
      });
      if (migrated) {
        localStorage.setItem("analisis_atp", JSON.stringify(currentAtps));
      }
    } else {
      // Seed some default ATPs matching the new structure
      currentAtps = [
        {
          id: "atp-1",
          tpId: "tp-1",
          tpIds: ["tp-1"],
          urutan: 1,
          text: "Mengamati tanaman hias di taman sekolah menggunakan kaca pembesar.",
          kodeAtp: "ATP-1.1",
          namaAtp: "Eksplorasi Keanekaragaman Flora Sekitar",
          kompetensi: "Mengamati, Mengelompokkan",
          materi: "Tanaman Hias Ciptaan Allah",
          temaKbc: "Aku Sayang Bumi",
          nilaiCinta: "Cinta kepada Lingkungan",
          prinsipDeepLearning: "Berkesadaran (Mindful)",
          dimensiDeepLearning: "Berpikir Kritis",
          pengalamanBelajar: "Anak memegang tanah, menyiram kelopak bunga melati, dan mengamati warnanya dengan kaca pembesar.",
          estimasiMinggu: "1 Minggu",
          estimasiPertemuan: "2 Pertemuan",
          status: "Tersimpan",
          createdAt: nowStr,
          updatedAt: nowStr,
          selected: true
        },
        {
          id: "atp-2",
          tpId: "tp-1",
          tpIds: ["tp-1", "tp-2"],
          urutan: 2,
          text: "Mengelompokkan buah ciptaan Allah dan mainan buatan manusia.",
          kodeAtp: "ATP-1.2",
          namaAtp: "Pilah Benda Alam dan Benda Buatan",
          kompetensi: "Memilah, Mengklasifikasikan",
          materi: "Makhluk Hidup vs Benda Mati",
          temaKbc: "Aku Sayang Bumi",
          nilaiCinta: "Cinta kepada Ilmu",
          prinsipDeepLearning: "Bermakna (Meaningful)",
          dimensiDeepLearning: "Kolaborasi",
          pengalamanBelajar: "Anak bersama teman sekelompok memilah buah asli (pisang, jeruk) ke wadah hijau dan buah plastik ke wadah merah.",
          estimasiMinggu: "1 Minggu",
          estimasiPertemuan: "2 Pertemuan",
          status: "Tersimpan",
          createdAt: nowStr,
          updatedAt: nowStr,
          selected: true
        },
        {
          id: "atp-3",
          tpId: "tp-3",
          tpIds: ["tp-3"],
          urutan: 3,
          text: "Memperkenalkan diri secara bergantian dalam lingkaran bercerita.",
          kodeAtp: "ATP-2.1",
          namaAtp: "Sosialisasi Diri dan Menghargai Teman",
          kompetensi: "Menceritakan, Mendengarkan",
          materi: "Identitas Diri",
          temaKbc: "Aku Sayang Teman",
          nilaiCinta: "Cinta kepada Sesama",
          prinsipDeepLearning: "Menggembirakan (Joyful)",
          dimensiDeepLearning: "Kesadaran Diri",
          pengalamanBelajar: "Anak bergantian maju ke tengah lingkaran menyebutkan nama lengkap, warna kesukaan, dan memeluk boneka kesayangan.",
          estimasiMinggu: "1 Minggu",
          estimasiPertemuan: "2 Pertemuan",
          status: "Tersimpan",
          createdAt: nowStr,
          updatedAt: nowStr,
          selected: false
        }
      ];
      localStorage.setItem("analisis_atp", JSON.stringify(currentAtps));
    }

    // 4. KKTP
    let storedKktps = localStorage.getItem("analisis_kktp");
    let currentKktps: AnalisisKKTP[] = [];
    if (storedKktps) {
      currentKktps = JSON.parse(storedKktps);
    } else {
      // Seed some default KKTPs
      currentKktps = [
        { id: "kktp-1", atpId: "atp-2", kriteria: "Anak mampu memilah buah asli dan replika plastik dengan akurasi 100%.", metodeAsesmen: "Observasi Langsung", selected: true },
        { id: "kktp-2", atpId: "atp-2", kriteria: "Anak menceritakan rasa syukur saat meraba tekstur buah.", metodeAsesmen: "Catatan Anekdot", selected: false }
      ];
      localStorage.setItem("analisis_kktp", JSON.stringify(currentKktps));
    }

    // Auto-complete loaded TPs & ATPs if anything is empty based on parent CP
    let tpChanged = false;
    const completedTps = currentTps.map(tp => {
      const completed = autoCompleteTp(tp, currentCps);
      if (JSON.stringify(completed) !== JSON.stringify(tp)) {
        tpChanged = true;
      }
      return completed;
    });

    let atpChanged = false;
    const completedAtps = currentAtps.map(atp => {
      const completed = autoCompleteAtp(atp, completedTps, currentCps);
      if (JSON.stringify(completed) !== JSON.stringify(atp)) {
        atpChanged = true;
      }
      return completed;
    });

    if (tpChanged) {
      localStorage.setItem("analisis_tp", JSON.stringify(completedTps));
    }
    if (atpChanged) {
      localStorage.setItem("analisis_atp", JSON.stringify(completedAtps));
    }

    const finalCps = currentCps.map(cp => ({
      ...cp,
      selected: completedTps.some(tp => tp.cpId === cp.id)
    }));
    setCps(finalCps);
    const initialSelectedCps = finalCps.filter(cp => cp.selected).map(cp => cp.id);
    setSelectedCP(initialSelectedCps);
    localStorage.setItem("analisis_cp", JSON.stringify(finalCps));

    setTps(completedTps);
    setAtps(completedAtps);
    setKktps(currentKktps);
  }, []);

  // Save changes to localStorage on any database change
  const syncCpToStorage = (data: AnalisisCP[]) => {
    setCps(data);
    localStorage.setItem("analisis_cp", JSON.stringify(data));
  };

  const syncTpToStorage = (data: AnalisisTP[]) => {
    setTps(data);
    localStorage.setItem("analisis_tp", JSON.stringify(data));
    
    // Automatically recalculate CP statuses
    const updatedCps = cps.map(cp => ({
      ...cp,
      selected: data.some(tp => tp.cpId === cp.id)
    }));
    setCps(updatedCps);
    localStorage.setItem("analisis_cp", JSON.stringify(updatedCps));
  };

  const syncAtpToStorage = (data: AnalisisATP[]) => {
    setAtps(data);
    localStorage.setItem("analisis_atp", JSON.stringify(data));
  };

  const syncKktpToStorage = (data: AnalisisKKTP[]) => {
    setKktps(data);
    localStorage.setItem("analisis_kktp", JSON.stringify(data));
  };

  // Reset filter when subtab changes
  useEffect(() => {
    setParentFilter("");
    setSearchQuery("");
  }, [activeSubTab]);

  // Set default form dropdowns when lists load
  useEffect(() => {
    if (cps.length > 0 && !tpCpId) setTpCpId(cps[0].id);
  }, [cps]);

  useEffect(() => {
    if (tps.length > 0 && !atpTpId) setAtpTpId(tps[0].id);
  }, [tps]);

  useEffect(() => {
    if (atps.length > 0 && !kktpAtpId) setKktpAtpId(atps[0].id);
  }, [atps]);

  // ==========================================
  // Handlers for Exporting
  // ==========================================
  const handleExportWord = async () => {
    setExportLoading(true);
    setExportStatus("Menyiapkan dokumen Word...");
    try {
      const recalculatedCps = cps.map(cp => ({
        ...cp,
        selected: tps.some(tp => tp.cpId === cp.id)
      }));
      const blob = await generateAnalisisWord(exportDocType, { cps: recalculatedCps, tps, atps, kktps });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Analisis_Pembelajaran_${exportDocType}_${Date.now()}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Dokumen Word (.docx) berhasil diunduh.");
    } catch (err: any) {
      console.error(err);
      showToast("Gagal mengunduh dokumen Word.", "error");
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportPlainText = async () => {
    setExportLoading(true);
    setExportStatus("Menyalin teks...");
    try {
      const recalculatedCps = cps.map(cp => ({
        ...cp,
        selected: tps.some(tp => tp.cpId === cp.id)
      }));
      const text = generateAnalisisPlainText(exportDocType, { cps: recalculatedCps, tps, atps, kktps });
      await navigator.clipboard.writeText(text);
      showToast("Berhasil menyalin hasil analisis ke clipboard!");
    } catch (err: any) {
      console.error(err);
      showToast("Gagal menyalin teks ke clipboard.", "error");
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportPDF = async () => {
    setExportLoading(true);
    setExportStatus("Mereset tampilan print...");
    try {
      const fileName = `Analisis_Pembelajaran_${exportDocType}_${Date.now()}.pdf`;
      setExportStatus("Merender dokumen PDF...");
      await exportToPDF("analisis-print-area", fileName);
      showToast("Dokumen PDF berhasil dibuka di tab baru.");
    } catch (err: any) {
      console.error(err);
      showToast("Gagal mengekspor PDF. Pastikan data lengkap.", "error");
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportDrive = async () => {
    setExportLoading(true);
    setExportStatus("Menghubungkan ke Google Drive...");
    try {
      let token = await getAccessToken();
      if (!token) {
        setExportStatus("Membuka login Google...");
        const authResult = await googleSignIn();
        if (!authResult) {
          throw new Error("Login dibatalkan oleh pengguna.");
        }
        token = authResult.accessToken;
      }

      setExportStatus("Menyiapkan dokumen Word...");
      const recalculatedCps = cps.map(cp => ({
        ...cp,
        selected: tps.some(tp => tp.cpId === cp.id)
      }));
      const wordBlob = await generateAnalisisWord(exportDocType, { cps: recalculatedCps, tps, atps, kktps });
      const fileName = `Analisis_Pembelajaran_${exportDocType}_${Date.now()}.docx`;

      setExportStatus("Menyimpan ke Google Drive...");
      await saveAnalisisToGoogleDrive(
        wordBlob,
        fileName,
        token,
        (progressStatus) => {
          setExportStatus(progressStatus);
        }
      );

      showToast("Analisis berhasil disimpan di Google Drive!");
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("popup_closed_by_user") || err.message?.includes("dibatalkan")) {
        showToast("Autentikasi Google Drive dibatalkan.", "error");
      } else {
        showToast("Gagal menyimpan ke Google Drive: " + (err.message || err), "error");
      }
    } finally {
      setExportLoading(false);
    }
  };

  // ==========================================
  // CRUD Operations - CP (Capaian Pembelajaran)
  // ==========================================
  const handleSaveCp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpText.trim()) {
      showToast("Teks CP tidak boleh kosong!", "error");
      return;
    }

    if (editingCpId) {
      const updated = cps.map(cp =>
        cp.id === editingCpId
          ? { ...cp, elemen: cpElemen, text: cpText.trim(), fase: cpFase }
          : cp
      );
      syncCpToStorage(updated);
      showToast("Berhasil memperbarui Capaian Pembelajaran!");
      setEditingCpId(null);
    } else {
      const newCp: AnalisisCP = {
        id: "cp-custom-" + Date.now(),
        elemen: cpElemen,
        text: cpText.trim(),
        fase: cpFase,
        selected: false
      };
      syncCpToStorage([...cps, newCp]);
      showToast("Berhasil menambahkan Capaian Pembelajaran baru!");
    }
    setCpText("");
  };

  const handleEditCp = (cp: AnalisisCP) => {
    setEditingCpId(cp.id);
    setCpElemen(cp.elemen);
    setCpText(cp.text);
    setCpFase(cp.fase);
  };

  const handleDeleteCp = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus CP ini? Semua TP terkait akan kehilangan relasi.")) {
      const filtered = cps.filter(cp => cp.id !== id);
      syncCpToStorage(filtered);
      showToast("Berhasil menghapus Capaian Pembelajaran.");
    }
  };

  const handleToggleSelectCp = (id: string) => {
    console.log(`[DEBUG] handleToggleSelectCp triggered for CP ID: ${id}`);

    // Update selectedCP using an immutable updater function
    setSelectedCP((prevSelected) => {
      const isSelected = prevSelected.includes(id);
      const newSelected = isSelected
        ? prevSelected.filter((item) => item !== id)
        : [...prevSelected, id];
      console.log(`[DEBUG] Updating selectedCP state. Prev:`, prevSelected, `New:`, newSelected);
      return newSelected;
    });

    // Update cps state using an immutable updater function to keep selected flags in sync
    setCps((prevCps) => {
      const updatedCps = prevCps.map((cp) => {
        if (cp.id === id) {
          const newSelectedStatus = !cp.selected;
          console.log(`[DEBUG] Updating CP ${cp.id} selection status. Prev: ${cp.selected}, New: ${newSelectedStatus}`);
          return {
            ...cp,
            selected: newSelectedStatus,
          };
        }
        return cp;
      });

      // Save updated CPs to localStorage
      localStorage.setItem("analisis_cp", JSON.stringify(updatedCps));
      console.log(`[DEBUG] Saved updated cps to localStorage.`);
      return updatedCps;
    });

    showToast("Berhasil mengubah status pilihan Capaian Pembelajaran.");
  };

  // ==========================================
  // CRUD Operations - TP (Tujuan Pembelajaran)
  // ==========================================
  const handleSaveTp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tpText.trim()) {
      showToast("Gagal menyimpan: Teks Tujuan Pembelajaran (TP) tidak boleh kosong!", "error");
      return;
    }
    if (!tpCpId) {
      showToast("Pilih Capaian Pembelajaran induk terlebih dahulu!", "error");
      return;
    }

    // Validasi: Tidak ada CP induk kosong atau tidak ada
    const parentCpExists = cps.some(c => c.id === tpCpId);
    if (!parentCpExists) {
      showToast("Gagal menyimpan: CP induk tidak valid atau tidak ditemukan!", "error");
      return;
    }

    // Validasi: Tidak ada TP duplikat (teks sama persis / case-insensitive)
    const normalizedText = tpText.trim().toLowerCase();
    const isDuplicate = tps.some(tp => 
      tp.text.trim().toLowerCase() === normalizedText && tp.id !== editingTpId
    );
    if (isDuplicate) {
      showToast("Gagal menyimpan: Tujuan Pembelajaran ini sudah ada (duplikat)!", "error");
      return;
    }

    const nowStr = new Date().toISOString();

    if (editingTpId) {
      const originalTp = tps.find(t => t.id === editingTpId);
      const isMoved = originalTp && originalTp.cpId !== tpCpId;

      const rawTp: AnalisisTP = {
        id: editingTpId,
        cpId: tpCpId,
        text: tpText.trim(),
        selected: originalTp ? originalTp.selected : false,
        kompetensi: tpKompetensi.trim() || undefined,
        materi: tpMateri.trim() || undefined,
        temaKbc: tpTemaKbc.trim() || undefined,
        nilaiCinta: tpNilaiCinta.trim() || undefined,
        prinsipDeepLearning: tpPrinsipDeepLearning.trim() || undefined,
        dimensiDeepLearning: tpDimensiDeepLearning.trim() || undefined,
        estimasiAlokasi: tpEstimasiAlokasi.trim() || undefined,
        updatedAt: nowStr,
        status: "Tersimpan" as const
      };
      const completedTp = autoCompleteTp(rawTp, cps);

      const updated = tps.map(tp =>
        tp.id === editingTpId ? completedTp : tp
      );
      syncTpToStorage(updated);
      showToast("Berhasil memperbarui Tujuan Pembelajaran!");
      
      // Log aktivitas
      if (isMoved) {
        addLog("TP dipindahkan.", `Memindahkan TP (${editingTpId}) ke CP (${tpCpId}).`);
      } else {
        addLog("TP diedit.", `Mengubah rincian TP (${editingTpId}).`);
      }

      setEditingTpId(null);
    } else {
      const cpIndex = cps.findIndex(c => c.id === tpCpId);
      const cpNum = cpIndex !== -1 ? (cpIndex + 1) : 1;
      const countForCp = tps.filter(t => t.cpId === tpCpId).length;
      const newId = `tp-${cpNum}.${countForCp + 1}`;

      const rawTp: AnalisisTP = {
        id: newId,
        cpId: tpCpId,
        text: tpText.trim(),
        selected: false,
        kompetensi: tpKompetensi.trim() || undefined,
        materi: tpMateri.trim() || undefined,
        temaKbc: tpTemaKbc.trim() || undefined,
        nilaiCinta: tpNilaiCinta.trim() || undefined,
        prinsipDeepLearning: tpPrinsipDeepLearning.trim() || undefined,
        dimensiDeepLearning: tpDimensiDeepLearning.trim() || undefined,
        estimasiAlokasi: tpEstimasiAlokasi.trim() || undefined,
        createdAt: nowStr,
        updatedAt: nowStr,
        status: "Tersimpan"
      };
      const completedTp = autoCompleteTp(rawTp, cps);
      syncTpToStorage([...tps, completedTp]);
      showToast("Berhasil menambahkan Tujuan Pembelajaran baru!");
      addLog("TP dibuat.", `Membuat TP baru secara manual: "${tpText.trim()}" (ID: ${newId}).`);
    }
    
    // Reset fields
    setTpText("");
    setTpKompetensi("");
    setTpMateri("");
    setTpTemaKbc("");
    setTpNilaiCinta("");
    setTpPrinsipDeepLearning("");
    setTpDimensiDeepLearning("");
    setTpEstimasiAlokasi("");
  };

  const handleEditTp = (tp: AnalisisTP) => {
    // Set status to "Diubah" immediately when the user chooses to edit
    const nowStr = new Date().toISOString();
    const updated = tps.map(t => 
      t.id === tp.id ? { ...t, status: "Diubah" as const, updatedAt: nowStr } : t
    );
    syncTpToStorage(updated);
    addLog("TP diedit.", `Guru mulai mengedit TP (${tp.id}), status diset ke 'Diubah'.`);

    setEditingTpId(tp.id);
    setTpCpId(tp.cpId);
    setTpText(tp.text);
    setTpKompetensi(tp.kompetensi || "");
    setTpMateri(tp.materi || "");
    setTpTemaKbc(tp.temaKbc || "");
    setTpNilaiCinta(tp.nilaiCinta || "");
    setTpPrinsipDeepLearning(tp.prinsipDeepLearning || "");
    setTpDimensiDeepLearning(tp.dimensiDeepLearning || "");
    setTpEstimasiAlokasi(tp.estimasiAlokasi || "");
  };

  const handleDeleteTp = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus TP ini? Alur (ATP) terkait akan kehilangan relasi.")) {
      const filtered = tps.filter(tp => tp.id !== id);
      syncTpToStorage(filtered);
      showToast("Berhasil menghapus Tujuan Pembelajaran.");
      addLog("TP dihapus.", `Menghapus TP (${id}).`);
    }
  };

  const handleToggleSelectTp = (id: string) => {
    const updated = tps.map(tp =>
      tp.id === id ? { ...tp, selected: !tp.selected } : tp
    );
    syncTpToStorage(updated);
  };

  const handleDuplicateTp = (tp: AnalisisTP) => {
    const cpIndex = cps.findIndex(c => c.id === tp.cpId);
    const cpNum = cpIndex !== -1 ? (cpIndex + 1) : 1;
    const countForCp = tps.filter(t => t.cpId === tp.cpId).length;
    const newId = `tp-${cpNum}.${countForCp + 1}`;
    const nowStr = new Date().toISOString();

    const duplicatedTp: AnalisisTP = {
      ...tp,
      id: newId,
      text: `${tp.text} (Duplikat)`,
      selected: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      status: "Tersimpan"
    };
    syncTpToStorage([...tps, duplicatedTp]);
    showToast("Berhasil menduplikasi Tujuan Pembelajaran!");
    addLog("TP dibuat.", `Menduplikasi TP (${tp.id}) menjadi TP baru (${newId}).`);
  };

  const handleMoveTpById = (id: string, direction: "up" | "down") => {
    const index = tps.findIndex(t => t.id === id);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= tps.length) return;

    const updated = [...tps];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    syncTpToStorage(updated);
    showToast("Urutan TP berhasil diubah.");
  };

  const handleSaveTpStatus = (id: string, newStatus: "Draft" | "Tersimpan" | "Diubah" | "Sinkron") => {
    const updated = tps.map(t =>
      t.id === id ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t
    );
    syncTpToStorage(updated);
    showToast(`Status data disimpan sebagai ${newStatus}.`, "success");
    addLog("TP diedit.", `Memperbarui status TP (${id}) menjadi '${newStatus}'.`);
  };

  const handleGenerateTp = async (generateAll: boolean) => {
    let cpsToGenerate = generateAll ? cps : cps.filter(cp => cp.selected);

    if (cpsToGenerate.length === 0) {
      if (generateAll) {
        showToast("Belum ada CP di daftar untuk dianalisis!", "error");
      } else {
        showToast("Silakan pilih minimal satu CP terlebih dahulu di tab '1. Analisis CP'!", "error");
      }
      return;
    }

    setIsGeneratingTp(true);
    showToast("Sedang menganalisis CP dan merumuskan TP via AI...", "success");

    try {
      const response = await fetch("/api/generate-tp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cps: cpsToGenerate.map(cp => ({ id: cp.id, elemen: cp.elemen, text: cp.text })) })
      });

      if (!response.ok) {
        throw new Error("Gagal menyimpan Tujuan Pembelajaran.");
      }

      const data = await response.json();
      if (data && Array.isArray(data.tps)) {
        let updatedTps = [...tps];
        const nowStr = new Date().toISOString();
        let countCreated = 0;

        data.tps.forEach((newTp: any) => {
          const cpId = newTp.cpId;
          const cpIndex = cps.findIndex(c => c.id === cpId);
          if (cpIndex === -1) return; // Ensure no TP without CP induk

          // Ensure no empty text
          if (!(newTp.text || "").trim()) return;

          // Ensure no duplicates
          const isDup = updatedTps.some(t => t.text.trim().toLowerCase() === (newTp.text || "").trim().toLowerCase());
          if (isDup) return;

          const cpNum = cpIndex + 1;
          const countForCp = updatedTps.filter(t => t.cpId === cpId).length;
          const friendlyId = `tp-${cpNum}.${countForCp + 1}`;

          const tpObj: AnalisisTP = {
            id: friendlyId,
            cpId: cpId,
            text: newTp.text || "",
            selected: true, // Auto-select newly generated ones
            kompetensi: newTp.kompetensi || undefined,
            materi: newTp.materi || undefined,
            temaKbc: newTp.temaKbc || undefined,
            nilaiCinta: newTp.nilaiCinta || undefined,
            prinsipDeepLearning: newTp.prinsipDeepLearning || undefined,
            dimensiDeepLearning: newTp.dimensiDeepLearning || undefined,
            estimasiAlokasi: newTp.estimasiAlokasi || undefined,
            createdAt: nowStr,
            updatedAt: nowStr,
            status: "Tersimpan" // Auto-saved
          };

          updatedTps.push(tpObj);
          countCreated++;
        });

        // Auto Save to local storage database
        syncTpToStorage(updatedTps);
        
        // Exact Notification Requirement
        showToast(`✓ ${countCreated} Tujuan Pembelajaran berhasil dibuat. ✓ Seluruh data telah disimpan.`, "success");
        addLog("TP dibuat AI.", `${countCreated} TP berhasil dirumuskan secara otomatis oleh AI dan disimpan.`);
      } else {
        throw new Error("Format respons AI tidak valid.");
      }
    } catch (err: any) {
      console.error(err);
      showToast("Gagal menyimpan Tujuan Pembelajaran. Silakan coba kembali.", "error");
    } finally {
      setIsGeneratingTp(false);
    }
  };

  // ==========================================
  // CRUD Operations - ATP (Alur Tujuan Pembelajaran)
  // ==========================================
  const handleGenerateAtp = async (generateAll: boolean) => {
    // 1. Determine TPs to generate ATP for
    const tpsToUse = generateAll ? tps : tps.filter(t => t.selected);

    if (tpsToUse.length === 0) {
      if (generateAll) {
        showToast("Belum ada Tujuan Pembelajaran (TP) yang tersimpan untuk dianalisis!", "error");
      } else {
        showToast("Silakan pilih minimal satu TP terlebih dahulu dengan mencentangnya di tab '2. Analisis TP'!", "error");
      }
      return;
    }

    setIsGeneratingAtp(true);
    showToast("AI sedang menganalisis TP dan mengurutkannya ke dalam Alur Tujuan Pembelajaran (ATP) logis...", "success");

    try {
      const mappedTps = tpsToUse.map(t => ({
        id: t.id,
        cpId: t.cpId,
        text: t.text,
        kompetensi: t.kompetensi || "",
        materi: t.materi || "",
        temaKbc: t.temaKbc || "",
        nilaiCinta: t.nilaiCinta || "",
        prinsipDeepLearning: t.prinsipDeepLearning || "",
        dimensiDeepLearning: t.dimensiDeepLearning || ""
      }));

      const response = await fetch("/api/generate-atp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tps: mappedTps })
      });

      if (!response.ok) {
        throw new Error("Gagal menyusun Alur Tujuan Pembelajaran.");
      }

      const data = await response.json();
      if (data && Array.isArray(data.atps)) {
        let updatedAtps = [...atps];
        const nowStr = new Date().toISOString();
        let countCreated = 0;

        const currentMaxUrutan = updatedAtps.length > 0 ? Math.max(...updatedAtps.map(a => a.urutan ?? 0)) : 0;

        data.atps.forEach((newAtp: any, idx: number) => {
          // Validations
          if (!(newAtp.namaAtp || "").trim()) return;

          const validTpIds = (newAtp.tpIds || []).filter((id: string) => tpsToUse.some(t => t.id === id));
          if (validTpIds.length === 0) {
            if (tpsToUse[idx % tpsToUse.length]) {
              validTpIds.push(tpsToUse[idx % tpsToUse.length].id);
            } else {
              return;
            }
          }

          // Duplicate checks
          const isDup = updatedAtps.some(a => 
            (a.namaAtp || "").trim().toLowerCase() === (newAtp.namaAtp || "").trim().toLowerCase() ||
            (a.kodeAtp || "").trim().toLowerCase() === (newAtp.kodeAtp || "").trim().toLowerCase()
          );
          if (isDup) return;

          const atpObj: AnalisisATP = {
            id: `atp-${Date.now()}-${idx}`,
            tpId: validTpIds[0],
            tpIds: validTpIds,
            urutan: currentMaxUrutan + idx + 1,
            text: newAtp.namaAtp || "",
            kodeAtp: newAtp.kodeAtp || `ATP-${currentMaxUrutan + idx + 1}`,
            namaAtp: newAtp.namaAtp || "",
            kompetensi: newAtp.kompetensi || "",
            materi: newAtp.materi || "",
            temaKbc: newAtp.temaKbc || "",
            nilaiCinta: newAtp.nilaiCinta || "",
            prinsipDeepLearning: newAtp.prinsipDeepLearning || "",
            dimensiDeepLearning: newAtp.dimensiDeepLearning || "",
            pengalamanBelajar: newAtp.pengalamanBelajar || "",
            estimasiMinggu: newAtp.estimasiMinggu || "1 Minggu",
            estimasiPertemuan: newAtp.estimasiPertemuan || "2 Pertemuan",
            status: "Tersimpan",
            createdAt: nowStr,
            updatedAt: nowStr,
            selected: true
          };

          updatedAtps.push(atpObj);
          countCreated++;
        });

        syncAtpToStorage(updatedAtps);
        showToast(`✓ ${countCreated} Alur Tujuan Pembelajaran (ATP) berhasil disusun oleh AI. ✓ Seluruh data telah disimpan.`, "success");
        addLog("TP dipindahkan.", `${countCreated} ATP berhasil dirumuskan secara otomatis oleh AI dan disimpan.`);
      } else {
        throw new Error("Format respons AI tidak valid.");
      }
    } catch (err: any) {
      console.error(err);
      showToast("Gagal menyusun ATP otomatis. Silakan coba kembali.", "error");
    } finally {
      setIsGeneratingAtp(false);
    }
  };

  const handleSaveAtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!atpNama.trim()) {
      showToast("Nama Alur Pembelajaran tidak boleh kosong!", "error");
      return;
    }
    if (atpTpIds.length === 0) {
      showToast("Pilih minimal satu Tujuan Pembelajaran (TP) terlebih dahulu!", "error");
      return;
    }

    const nowStr = new Date().toISOString();

    if (editingAtpId) {
      const originalAtp = atps.find(a => a.id === editingAtpId);
      const rawAtp: AnalisisATP = {
        id: editingAtpId,
        tpId: atpTpIds[0],
        tpIds: atpTpIds,
        urutan: Number(atpUrutan),
        text: atpNama.trim(),
        kodeAtp: atpKode.trim() || `ATP-${atpUrutan}`,
        namaAtp: atpNama.trim(),
        kompetensi: atpKompetensi.trim(),
        materi: atpMateri.trim(),
        temaKbc: atpTemaKbc.trim(),
        nilaiCinta: atpNilaiCinta.trim(),
        prinsipDeepLearning: atpPrinsipDeepLearning,
        dimensiDeepLearning: atpDimensiDeepLearning,
        pengalamanBelajar: atpPengalamanBelajar.trim(),
        estimasiMinggu: atpEstimasiMinggu,
        estimasiPertemuan: atpEstimasiPertemuan,
        status: "Diubah" as const,
        updatedAt: nowStr,
        selected: originalAtp ? originalAtp.selected : false
      };
      const completedAtp = autoCompleteAtp(rawAtp, tps, cps);

      const updated = atps.map(atp =>
        atp.id === editingAtpId ? completedAtp : atp
      );
      syncAtpToStorage(updated);
      showToast("Berhasil memperbarui Alur Tujuan Pembelajaran!");
      setEditingAtpId(null);
    } else {
      const rawAtp: AnalisisATP = {
        id: "atp-custom-" + Date.now(),
        tpId: atpTpIds[0],
        tpIds: atpTpIds,
        urutan: Number(atpUrutan),
        text: atpNama.trim(),
        kodeAtp: atpKode.trim() || `ATP-${atpUrutan}`,
        namaAtp: atpNama.trim(),
        kompetensi: atpKompetensi.trim(),
        materi: atpMateri.trim(),
        temaKbc: atpTemaKbc.trim(),
        nilaiCinta: atpNilaiCinta.trim(),
        prinsipDeepLearning: atpPrinsipDeepLearning,
        dimensiDeepLearning: atpDimensiDeepLearning,
        pengalamanBelajar: atpPengalamanBelajar.trim(),
        estimasiMinggu: atpEstimasiMinggu,
        estimasiPertemuan: atpEstimasiPertemuan,
        status: "Draft" as const,
        createdAt: nowStr,
        updatedAt: nowStr,
        selected: false
      };
      const completedAtp = autoCompleteAtp(rawAtp, tps, cps);
      syncAtpToStorage([...atps, completedAtp]);
      showToast("Berhasil menambahkan Alur Tujuan Pembelajaran baru!");
    }

    // Reset fields
    setAtpKode("");
    setAtpNama("");
    setAtpTpIds([]);
    setAtpKompetensi("");
    setAtpMateri("");
    setAtpTemaKbc("");
    setAtpNilaiCinta("");
    setAtpPrinsipDeepLearning("");
    setAtpDimensiDeepLearning("");
    setAtpPengalamanBelajar("");
    setAtpEstimasiMinggu("1 Minggu");
    setAtpEstimasiPertemuan("2 Pertemuan");
    setAtpUrutan(prev => prev + 1);
  };

  const handleEditAtp = (atp: AnalisisATP) => {
    setEditingAtpId(atp.id);
    setAtpKode(atp.kodeAtp || "");
    setAtpNama(atp.namaAtp || atp.text || "");
    setAtpTpIds(atp.tpIds || (atp.tpId ? [atp.tpId] : []));
    setAtpUrutan(atp.urutan || 1);
    setAtpKompetensi(atp.kompetensi || "");
    setAtpMateri(atp.materi || "");
    setAtpTemaKbc(atp.temaKbc || "");
    setAtpNilaiCinta(atp.nilaiCinta || "");
    setAtpPrinsipDeepLearning(atp.prinsipDeepLearning || "");
    setAtpDimensiDeepLearning(atp.dimensiDeepLearning || "");
    setAtpPengalamanBelajar(atp.pengalamanBelajar || "");
    setAtpEstimasiMinggu(atp.estimasiMinggu || "1 Minggu");
    setAtpEstimasiPertemuan(atp.estimasiPertemuan || "2 Pertemuan");
  };

  const handleDeleteAtp = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus ATP ini? Kriteria (KKTP) terkait akan kehilangan relasi.")) {
      const filtered = atps.filter(atp => atp.id !== id);
      syncAtpToStorage(filtered);
      showToast("Berhasil menghapus Alur Tujuan Pembelajaran.");
      addLog("TP dihapus.", `Menghapus Alur Tujuan Pembelajaran (${id}).`);
    }
  };

  const handleToggleSelectAtp = (id: string) => {
    const updated = atps.map(atp =>
      atp.id === id ? { ...atp, selected: !atp.selected } : atp
    );
    syncAtpToStorage(updated);
  };

  const handleDuplicateAtp = (atp: AnalisisATP) => {
    const nowStr = new Date().toISOString();
    const newAtp: AnalisisATP = {
      ...atp,
      id: `atp-copy-${Date.now()}`,
      kodeAtp: `${atp.kodeAtp || "ATP"}-DUP`,
      namaAtp: `${atp.namaAtp || "ATP"} (Salinan)`,
      text: `${atp.text || "ATP"} (Salinan)`,
      urutan: (atp.urutan ?? 0) + 1,
      status: "Draft",
      createdAt: nowStr,
      updatedAt: nowStr,
      selected: false
    };

    const updated = atps.map(a => {
      if ((a.urutan ?? 0) > (atp.urutan ?? 0)) {
        return { ...a, urutan: (a.urutan ?? 0) + 1 };
      }
      return a;
    });

    syncAtpToStorage([...updated, newAtp].sort((a,b) => (a.urutan ?? 0) - (b.urutan ?? 0)));
    showToast("Alur Tujuan Pembelajaran diduplikasi sebagai Draft.");
    addLog("TP dibuat.", `Menduplikasi ATP '${atp.kodeAtp}' menjadi salinan baru.`);
  };

  const handleMoveAtp = (id: string, direction: "up" | "down") => {
    const index = atps.findIndex(a => a.id === id);
    if (index === -1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= atps.length) return;

    const updated = [...atps];
    const tempUrutan = updated[index].urutan;
    updated[index].urutan = updated[newIndex].urutan;
    updated[newIndex].urutan = tempUrutan;

    updated.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));

    updated[index].status = "Diubah";
    updated[index].updatedAt = new Date().toISOString();
    updated[newIndex].status = "Diubah";
    updated[newIndex].updatedAt = new Date().toISOString();

    syncAtpToStorage(updated);
    showToast("Urutan ATP berhasil diperbarui.");
    addLog("TP dipindahkan.", `Memindahkan posisi ATP '${updated[index].kodeAtp}'.`);
  };

  const handleSaveAtpStatus = (id: string, newStatus: "Draft" | "Tersimpan" | "Diubah" | "Sinkron") => {
    const updated = atps.map(a =>
      a.id === id ? { ...a, status: newStatus, updatedAt: new Date().toISOString() } : a
    );
    syncAtpToStorage(updated);
    showToast(`✓ Alur Tujuan Pembelajaran (${id}) berhasil disimpan ke database.`, "success");
    addLog("ATP diedit.", `Memperbarui status ATP menjadi '${newStatus}'.`);
  };

  // ==========================================
  // CRUD Operations - KKTP (Kriteria Ketercapaian)
  // ==========================================
  const handleSaveKktp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kktpKriteria.trim()) {
      showToast("Kriteria Ketercapaian tidak boleh kosong!", "error");
      return;
    }
    if (!kktpAtpId) {
      showToast("Pilih Alur Tujuan Pembelajaran (ATP) terlebih dahulu!", "error");
      return;
    }

    if (editingKktpId) {
      const updated = kktps.map(kktp =>
        kktp.id === editingKktpId
          ? { ...kktp, atpId: kktpAtpId, kriteria: kktpKriteria.trim(), metodeAsesmen: kktpMetodeAsesmen }
          : kktp
      );
      syncKktpToStorage(updated);
      showToast("Berhasil memperbarui Kriteria Ketercapaian!");
      setEditingKktpId(null);
    } else {
      const newKktp: AnalisisKKTP = {
        id: "kktp-custom-" + Date.now(),
        atpId: kktpAtpId,
        kriteria: kktpKriteria.trim(),
        metodeAsesmen: kktpMetodeAsesmen,
        selected: false
      };
      syncKktpToStorage([...kktps, newKktp]);
      showToast("Berhasil menambahkan Kriteria Ketercapaian baru!");
    }
    setKktpKriteria("");
  };

  const handleEditKktp = (kktp: AnalisisKKTP) => {
    setEditingKktpId(kktp.id);
    setKktpAtpId(kktp.atpId);
    setKktpKriteria(kktp.kriteria);
    setKktpMetodeAsesmen(kktp.metodeAsesmen);
  };

  const handleDeleteKktp = (id: string) => {
    if (window.confirm("Apakah Anda yakin menghapus kriteria ketercapaian ini?")) {
      const filtered = kktps.filter(kktp => kktp.id !== id);
      syncKktpToStorage(filtered);
      showToast("Berhasil menghapus Kriteria Ketercapaian.");
    }
  };

  const handleToggleSelectKktp = (id: string) => {
    const updated = kktps.map(kktp =>
      kktp.id === id ? { ...kktp, selected: !kktp.selected } : kktp
    );
    syncKktpToStorage(updated);
  };

  // Quick reset to restore original seed data
  const handleResetDatabase = () => {
    if (window.confirm("Apakah Anda yakin ingin mengatur ulang data analisis ke kondisi awal pabrik? Perubahan kustom Anda akan dihapus.")) {
      localStorage.removeItem("analisis_cp");
      localStorage.removeItem("analisis_tp");
      localStorage.removeItem("analisis_atp");
      localStorage.removeItem("analisis_kktp");
      window.location.reload();
    }
  };

  // Filter Helper
  const getFilteredCps = () => {
    return cps.filter(cp => {
      const matchesSearch = cp.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            cp.elemen.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesParent = parentFilter ? cp.elemen === parentFilter : true;
      return matchesSearch && matchesParent;
    });
  };

  const getFilteredTps = () => {
    return tps.filter(tp => {
      const parentCp = cps.find(c => c.id === tp.cpId);
      const parentCpText = parentCp ? parentCp.text : "";
      const parentCpId = tp.cpId;
      const parentCpElemen = parentCp ? parentCp.elemen : "";
      const tpTemaKbc = tp.temaKbc || "";

      // Search by: isi TP, CP induk ID/text, elemen CP, and temaKbc
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ? true : (
        tp.text.toLowerCase().includes(query) ||
        parentCpId.toLowerCase().includes(query) ||
        parentCpText.toLowerCase().includes(query) ||
        parentCpElemen.toLowerCase().includes(query) ||
        tpTemaKbc.toLowerCase().includes(query)
      );

      // Check parent filter
      const matchesParent = parentFilter ? tp.cpId === parentFilter : true;

      // Check status filter (Semua, Draft, Tersimpan, Diubah)
      const tpStatus = tp.status || "Tersimpan";
      const matchesStatus = statusFilter ? tpStatus === statusFilter : true;

      return matchesSearch && matchesParent && matchesStatus;
    });
  };

  const getFilteredAtps = () => {
    return atps.filter(atp => {
      const q = searchQuery.toLowerCase().trim();
      const tpList = tps.filter(t => (atp.tpIds || [atp.tpId]).includes(t.id));
      const cpList = cps.filter(c => tpList.some(t => t.cpId === c.id));
      
      const matchesSearch = !q ? true : (
        (atp.namaAtp || "").toLowerCase().includes(q) ||
        (atp.kodeAtp || "").toLowerCase().includes(q) ||
        (atp.id || "").toLowerCase().includes(q) ||
        (atp.text || "").toLowerCase().includes(q) ||
        (atp.temaKbc || "").toLowerCase().includes(q) ||
        tpList.some(t => t.text.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)) ||
        cpList.some(c => c.text.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      );

      // Filter by CP/TP parent if any parentFilter is selected
      const matchesParent = parentFilter ? (atp.tpIds || [atp.tpId]).includes(parentFilter) || atp.tpId === parentFilter : true;

      // Filter by status (Semua ATP, Draft, Tersimpan, Diubah)
      const atpStatus = atp.status || "Tersimpan";
      const matchesStatus = statusFilter ? atpStatus === statusFilter : true;

      return matchesSearch && matchesParent && matchesStatus;
    }).sort((a, b) => {
      const urutanA = a.urutan ?? 999;
      const urutanB = b.urutan ?? 999;
      return urutanA - urutanB;
    });
  };

  const getFilteredKktps = () => {
    return kktps.filter(kktp => {
      const matchesSearch = kktp.kriteria.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            kktp.metodeAsesmen.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesParent = parentFilter ? kktp.atpId === parentFilter : true;
      return matchesSearch && matchesParent;
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden" id="analisis-container">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold animate-bounce border ${
            toast.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
          id="analisis-toast"
        >
          {toast.type === "success" ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-red-600" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Page Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full uppercase tracking-wider">Kurikulum Merdeka RA</span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" /> Relasional DB Aktif
            </span>
          </div>
          <h1 className="text-lg font-extrabold text-slate-800 mt-1 flex items-center gap-2">
            📚 Analisis Perencanaan Pembelajaran
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola Capaian Pembelajaran (CP) hingga Kriteria Ketercapaian (KKTP) dalam relasi logis menurun.
          </p>
        </div>

        <div className="flex gap-2 items-center self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => triggerExportWithValidation(() => setIsExportOpen(true))}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer border border-emerald-500"
            title="Ekspor analisis pembelajaran ke berbagai format"
            id="btn-export-analisis"
          >
            <FileText className="w-3.5 h-3.5" />
            📄 Export Analisis
          </button>

          <button
            type="button"
            onClick={handleResetDatabase}
            className="px-3.5 py-1.5 border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700 text-slate-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            title="Atur ulang database ke seed awal"
            id="btn-reset-db"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Atur Ulang Data
          </button>
        </div>
      </header>

      {/* Relational Visual Progress Indicator */}
      <div className="bg-slate-900 text-white px-6 py-3 shrink-0 flex items-center gap-3 overflow-x-auto text-[11px] font-semibold border-b border-slate-800">
        <span className="text-slate-400 uppercase tracking-widest text-[9px]">Silsilah Relasi:</span>
        <div className="flex items-center gap-1.5 whitespace-nowrap bg-slate-800 px-2.5 py-1 rounded-lg">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>Capaian Pembelajaran (CP)</span>
          <span className="text-slate-500 text-[10px] bg-slate-900 px-1.5 rounded-md">{cps.length}</span>
        </div>
        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
        <div className="flex items-center gap-1.5 whitespace-nowrap bg-slate-800 px-2.5 py-1 rounded-lg">
          <Award className="w-3.5 h-3.5 text-sky-400" />
          <span>Tujuan Pembelajaran (TP)</span>
          <span className="text-slate-500 text-[10px] bg-slate-900 px-1.5 rounded-md">{tps.length}</span>
        </div>
        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
        <div className="flex items-center gap-1.5 whitespace-nowrap bg-slate-800 px-2.5 py-1 rounded-lg">
          <ListOrdered className="w-3.5 h-3.5 text-amber-400" />
          <span>Alur Tujuan (ATP)</span>
          <span className="text-slate-500 text-[10px] bg-slate-900 px-1.5 rounded-md">{atps.length}</span>
        </div>
        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
        <div className="flex items-center gap-1.5 whitespace-nowrap bg-slate-800 px-2.5 py-1 rounded-lg">
          <Check className="w-3.5 h-3.5 text-pink-400" />
          <span>Kriteria (KKTP)</span>
          <span className="text-slate-500 text-[10px] bg-slate-900 px-1.5 rounded-md">{kktps.length}</span>
        </div>
      </div>

      {/* 📊 DASHBOARD ANALISIS & KOMPETENSI */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 shadow-sm space-y-4">
        {/* Top summary row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Analisis CP</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-xl font-extrabold text-slate-800">{cps.length}</span>
              <span className="text-[10px] text-emerald-600 font-bold">
                ({cps.filter(c => tps.some(t => t.cpId === c.id)).length} Aktif)
              </span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Tujuan Pembelajaran</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-xl font-extrabold text-slate-800">{tps.length}</span>
              <span className="text-[10px] text-slate-500 font-medium">TP Terdaftar</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Alur Tujuan (ATP)</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-xl font-extrabold text-slate-800">{atps.length}</span>
              <span className="text-[10px] text-slate-500 font-medium">Langkah Alur</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Kriteria (KKTP)</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-xl font-extrabold text-slate-800">{kktps.length}</span>
              <span className="text-[10px] text-slate-500 font-medium">Asesmen Terkait</span>
            </div>
          </div>

          <div className="bg-emerald-50/50 rounded-2xl p-3 border border-emerald-100/50 flex flex-col justify-between col-span-2 md:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-800 uppercase">Kelengkapan</span>
              <span className="text-xs font-black text-emerald-700">{calculateCompletionPercentage()}%</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${calculateCompletionPercentage()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Real-time Warnings / Auto-complete Banner */}
        {getValidationWarnings().length > 0 ? (
          <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center animate-pulse">
                  <Info className="w-3 h-3 text-amber-600" />
                </div>
                <span className="text-xs font-bold text-amber-900">
                  ⚠️ Ditemukan {getValidationWarnings().length} data belum lengkap / relasi terputus
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsWarningsExpanded(!isWarningsExpanded)}
                  className="text-[11px] font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                >
                  {isWarningsExpanded ? "Sembunyikan Rincian" : "Lihat Rincian"}
                </button>
                <button
                  type="button"
                  onClick={handleAutoFixAll}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition-all cursor-pointer shadow-sm shadow-amber-600/15"
                >
                  <Sparkles className="w-3 h-3" />
                  Lengkapi Otomatis via AI
                </button>
              </div>
            </div>

            {isWarningsExpanded && (
              <div className="bg-white/80 rounded-xl p-3 border border-amber-100/40 text-[11px] text-amber-950 space-y-1.5 max-h-32 overflow-y-auto font-medium">
                {getValidationWarnings().map((w, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <p className="flex-1 text-left">{w.message}</p>
                    <button
                      onClick={() => setActiveSubTab(w.tab)}
                      className="text-[9px] text-amber-700 hover:underline font-bold bg-amber-100/60 px-1.5 rounded ml-1"
                    >
                      Buka Tab
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-emerald-50/40 border border-emerald-100/60 rounded-2xl p-3 flex items-center gap-2">
            <div className="w-5 h-5 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center">
              <Check className="w-3 h-3 text-emerald-600" />
            </div>
            <span className="text-xs font-bold text-emerald-900">
              ✓ Sempurna! Seluruh data analisis pembelajaran terisi lengkap, selaras, dan siap diekspor.
            </span>
          </div>
        )}
      </div>

      {/* Main Grid View */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Navigation Tabs on Left/Sub-side */}
        <div className="w-full md:w-60 bg-white border-r border-slate-200 flex flex-row md:flex-col shrink-0 overflow-x-auto md:overflow-x-visible md:overflow-y-auto" id="subtab-navigation">
          <button
            onClick={() => setActiveSubTab("cp")}
            className={`flex-1 md:flex-initial text-left px-5 py-4 flex items-center justify-between border-b-2 md:border-b-0 md:border-r-4 text-xs font-bold transition-all whitespace-nowrap gap-3 ${
              activeSubTab === "cp"
                ? "border-emerald-600 bg-emerald-50/40 text-emerald-800"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              1. Analisis CP
            </span>
            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 text-[10px] rounded-full hidden sm:inline">
              {cps.filter(c => c.selected).length}/{cps.length} Selected
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab("tp")}
            className={`flex-1 md:flex-initial text-left px-5 py-4 flex items-center justify-between border-b-2 md:border-b-0 md:border-r-4 text-xs font-bold transition-all whitespace-nowrap gap-3 ${
              activeSubTab === "tp"
                ? "border-sky-600 bg-sky-50/40 text-sky-800"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-sky-600" />
              2. Tujuan Pembelajaran (TP)
            </span>
            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 text-[10px] rounded-full hidden sm:inline">
              {tps.filter(t => t.selected).length}/{tps.length} Selected
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab("atp")}
            className={`flex-1 md:flex-initial text-left px-5 py-4 flex items-center justify-between border-b-2 md:border-b-0 md:border-r-4 text-xs font-bold transition-all whitespace-nowrap gap-3 ${
              activeSubTab === "atp"
                ? "border-amber-600 bg-amber-50/40 text-amber-800"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <span className="flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-amber-600" />
              3. Alur Tujuan (ATP)
            </span>
            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 text-[10px] rounded-full hidden sm:inline">
              {atps.filter(a => a.selected).length}/{atps.length} Selected
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab("kktp")}
            className={`flex-1 md:flex-initial text-left px-5 py-4 flex items-center justify-between border-b-2 md:border-b-0 md:border-r-4 text-xs font-bold transition-all whitespace-nowrap gap-3 ${
              activeSubTab === "kktp"
                ? "border-pink-600 bg-pink-50/40 text-pink-800"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-pink-600" />
              4. KKTP
            </span>
            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 text-[10px] rounded-full hidden sm:inline">
              {kktps.filter(k => k.selected).length}/{kktps.length} Selected
            </span>
          </button>

          <div className="hidden md:block p-4 mt-auto">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-[11px] text-slate-500 space-y-1">
              <p className="font-bold text-slate-700 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-emerald-600" /> Info Relasi
              </p>
              <p className="leading-relaxed text-[10px]">
                Semua entitas data terhubung. Menghapus data induk (misal: CP) tidak menghapus data anak secara paksa tetapi membiarkan anak tetap eksis untuk dihubungkan ulang.
              </p>
            </div>
          </div>
        </div>

        {/* Content Panel */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* List Section (Left Inside Content) */}
          <div className="flex-1 flex flex-col border-r border-slate-200 overflow-hidden">
            {/* Filter and Search Bar */}
            <div className="p-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row gap-3 shrink-0">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={
                    activeSubTab === "tp" 
                      ? "Cari isi TP, CP induk, elemen, atau tema KBC..." 
                      : activeSubTab === "atp"
                      ? "Cari Nama ATP, Kode, TP, CP, atau tema KBC..."
                      : "Cari teks/konten..."
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none focus:bg-white text-slate-700"
                />
              </div>

              {/* Dynamic Filter depending on Active Subtab */}
              <div className="flex flex-wrap items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                
                {/* Status Filter for TP and ATP Tabs */}
                {(activeSubTab === "tp" || activeSubTab === "atp") && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700 font-semibold"
                  >
                    <option value="">Semua Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Tersimpan">Tersimpan</option>
                    <option value="Diubah">Diubah</option>
                    {activeSubTab === "tp" && <option value="Sinkron">Sinkron</option>}
                  </select>
                )}

                <select
                  value={parentFilter}
                  onChange={(e) => setParentFilter(e.target.value)}
                  className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700 max-w-[200px] truncate"
                >
                  <option value="">Semua Hubungan</option>
                  {activeSubTab === "cp" && (
                    <>
                      <option value="Nilai Agama dan Budi Pekerti">Agama & Budi Pekerti</option>
                      <option value="Jati Diri">Jati Diri</option>
                      <option value="Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni">Literasi & STEAM</option>
                    </>
                  )}
                  {activeSubTab === "tp" &&
                    cps.map(cp => (
                      <option key={cp.id} value={cp.id}>{cp.id.toUpperCase()}: {cp.text.substring(0, 30)}...</option>
                    ))
                  }
                  {activeSubTab === "atp" &&
                    tps.map(tp => (
                      <option key={tp.id} value={tp.id}>{tp.id.toUpperCase()}: {tp.text.substring(0, 30)}...</option>
                    ))
                  }
                  {activeSubTab === "kktp" &&
                    atps.map(atp => (
                      <option key={atp.id} value={atp.id}>{atp.id.toUpperCase()}: {atp.text.substring(0, 30)}...</option>
                    ))
                  }
                </select>
              </div>
            </div>

            {/* List Data */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
              {/* 1. CP RENDER */}
              {activeSubTab === "cp" && (
                <>
                  {getFilteredCps().map(cp => (
                    <div
                      key={cp.id}
                      className={`p-4 rounded-2xl border transition-all relative group bg-white cursor-pointer ${
                        selectedCP.includes(cp.id)
                          ? "border-emerald-500/60 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/10"
                          : "border-slate-200/80 hover:border-slate-300 hover:shadow-sm"
                      }`}
                      onClick={(e) => {
                        if (
                          e.target instanceof HTMLButtonElement ||
                          e.target instanceof HTMLInputElement ||
                          (e.target as HTMLElement).closest("button") ||
                          (e.target as HTMLElement).closest("input")
                        ) {
                          return;
                        }
                        console.log(`[DEBUG] Card click triggered for CP ID: ${cp.id}`);
                        handleToggleSelectCp(cp.id);
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          id={`checkbox-cp-${cp.id}`}
                          type="checkbox"
                          checked={selectedCP.includes(cp.id)}
                          onChange={(e) => {
                            console.log(`[DEBUG] Checkbox onChange triggered for CP ID: ${cp.id}, checked: ${e.target.checked}`);
                            handleToggleSelectCp(cp.id);
                          }}
                          disabled={exportLoading || isGeneratingTp || isGeneratingAtp}
                          className={`mt-1 rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 shrink-0 cursor-pointer ${
                            (exportLoading || isGeneratingTp || isGeneratingAtp) ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                          title="Pilih Capaian Pembelajaran"
                        />
                        <div className="space-y-1.5 flex-1 pr-14">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{cp.id.toUpperCase()}</span>
                            <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                              {cp.elemen.substring(0, 25)}...
                            </span>
                            <span className="text-[10px] font-medium text-slate-500">{cp.fase}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              tps.some(t => t.cpId === cp.id)
                                ? "bg-emerald-50/80 text-emerald-700 border-emerald-100"
                                : "bg-slate-50/80 text-slate-400 border-slate-200/60"
                            }`}>
                              Status: {tps.some(t => t.cpId === cp.id) ? "Aktif" : "Non-Aktif"}
                            </span>
                            {selectedCP.includes(cp.id) && (
                              <span className="text-[9px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded border border-emerald-100">
                                Terpilih
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed font-medium text-slate-800">{cp.text}</p>

                          {/* Render Related Children count for database audit */}
                          <div className="text-[10px] text-slate-400 font-medium">
                            Relasi TP: {tps.filter(t => t.cpId === cp.id).length} Tujuan terhubung
                          </div>
                        </div>
                      </div>

                      {/* Action buttons (Absolute) */}
                      <div className="absolute right-3 top-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditCp(cp)}
                          className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                          title="Edit CP"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCp(cp.id)}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"
                          title="Hapus CP"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {getFilteredCps().length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-xs italic">
                      Tidak ada Capaian Pembelajaran yang cocok.
                    </div>
                  )}
                </>
              )}

              {/* 2. TP RENDER */}
              {activeSubTab === "tp" && (
                <>
                  {/* AI Generator Control Banner */}
                  <div className="bg-gradient-to-r from-sky-50 to-indigo-50/50 p-4 rounded-2xl border border-sky-100/80 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sky-800 font-bold text-xs">
                        <Sparkles className="w-4 h-4 text-sky-600 animate-pulse" />
                        AI Generator Tujuan Pembelajaran (TP)
                      </div>
                      <p className="text-[11px] text-slate-500 max-w-xl leading-normal">
                        Rumuskan TP terstruktur lengkap dengan Pendekatan Pembelajaran Mendalam (Deep Learning) & Nilai Cinta (KBC). Pilih CP di tab pertama lalu klik tombol di bawah.
                      </p>
                      <div className="text-[10px] text-sky-600 font-semibold bg-sky-100/60 px-2 py-0.5 rounded-md inline-block">
                        CP Terpilih: {cps.filter(c => c.selected).length} dari {cps.length} CP
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                      <button
                        onClick={() => handleGenerateTp(false)}
                        disabled={isGeneratingTp}
                        className={`px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all grow sm:grow-0 ${
                          isGeneratingTp ? "opacity-50 cursor-not-allowed animate-pulse" : ""
                        }`}
                      >
                        {isGeneratingTp ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        Generate TP (Terpilih)
                      </button>
                      <button
                        onClick={() => handleGenerateTp(true)}
                        disabled={isGeneratingTp}
                        className={`px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all grow sm:grow-0 ${
                          isGeneratingTp ? "opacity-50 cursor-not-allowed animate-pulse" : ""
                        }`}
                      >
                        {isGeneratingTp ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <FileText className="w-3.5 h-3.5" />
                        )}
                        Generate Semua TP
                      </button>
                    </div>
                  </div>

                  {getFilteredTps().map(tp => {
                    const parentCp = cps.find(c => c.id === tp.cpId);
                    const tpStatus = tp.status || "Tersimpan";
                    
                    // Style matching for status badge
                    let statusBadgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-100";
                    if (tpStatus === "Draft") {
                      statusBadgeStyle = "bg-slate-50 text-slate-600 border-slate-100";
                    } else if (tpStatus === "Diubah") {
                      statusBadgeStyle = "bg-amber-50 text-amber-700 border-amber-100";
                    } else if (tpStatus === "Sinkron") {
                      statusBadgeStyle = "bg-violet-50 text-violet-700 border-violet-100";
                    }

                    return (
                      <div
                        key={tp.id}
                        className={`p-4 rounded-2xl border transition-all relative group bg-white ${
                          tp.selected
                            ? "border-sky-500/60 shadow-md shadow-sky-500/5 ring-1 ring-sky-500/10"
                            : "border-slate-200/80 hover:border-slate-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={tp.selected}
                            onChange={() => handleToggleSelectTp(tp.id)}
                            className="mt-1 rounded text-sky-600 focus:ring-sky-500 w-4 h-4 shrink-0"
                            title="Pilih Tujuan Pembelajaran"
                          />
                          <div className="space-y-1.5 flex-1 pr-14">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">{tp.id.toUpperCase()}</span>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded max-w-[150px] truncate">
                                CP Hubungan: {tp.cpId.toUpperCase()}
                              </span>
                              
                              {/* Status Badge */}
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${statusBadgeStyle}`}>
                                Status: {tpStatus}
                              </span>

                              {/* Save/Sync back button */}
                              {(tpStatus === "Diubah" || tpStatus === "Draft") && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveTpStatus(tp.id, "Tersimpan")}
                                  className="text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-1.5 py-0.5 rounded transition-all shadow-xs flex items-center gap-0.5"
                                  title="Simpan perubahan status ke Tersimpan"
                                >
                                  ✓ Simpan ke DB
                                </button>
                              )}

                              {tp.selected && (
                                <span className="text-[9px] bg-sky-50 text-sky-700 font-bold px-1.5 py-0.5 rounded border border-sky-100">
                                  Terpilih
                                </span>
                              )}
                            </div>
                            <p className="text-xs leading-relaxed font-semibold text-slate-800">{tp.text}</p>
                            
                            {parentCp && (
                              <p className="text-[10px] text-slate-400 line-clamp-1 italic">
                                CP Induk: "{parentCp.text}"
                              </p>
                            )}

                            {/* Rich TP Attributes */}
                            {(tp.kompetensi || tp.materi || tp.temaKbc || tp.nilaiCinta || tp.prinsipDeepLearning || tp.dimensiDeepLearning || tp.estimasiAlokasi) && (
                              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-[11px] text-slate-600 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                                {tp.kompetensi && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Kompetensi</span>
                                    <span className="font-medium text-slate-800">{tp.kompetensi}</span>
                                  </div>
                                )}
                                {tp.materi && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Materi Esensial</span>
                                    <span className="font-medium text-slate-800">{tp.materi}</span>
                                  </div>
                                )}
                                {tp.temaKbc && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Tema KBC</span>
                                    <span className="font-medium text-emerald-700 font-semibold">{tp.temaKbc}</span>
                                  </div>
                                )}
                                {tp.nilaiCinta && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Nilai Cinta</span>
                                    <span className="font-medium text-rose-600 font-semibold">{tp.nilaiCinta}</span>
                                  </div>
                                )}
                                {tp.prinsipDeepLearning && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Prinsip Deep Learning</span>
                                    <span className="font-medium text-sky-700 font-semibold">{tp.prinsipDeepLearning}</span>
                                  </div>
                                )}
                                {tp.dimensiDeepLearning && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Dimensi Deep Learning</span>
                                    <span className="font-medium text-violet-700 font-semibold">{tp.dimensiDeepLearning}</span>
                                  </div>
                                )}
                                {tp.estimasiAlokasi && (
                                  <div className="sm:col-span-2">
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Estimasi Alokasi Waktu</span>
                                    <span className="font-medium text-slate-800">{tp.estimasiAlokasi}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Relational details & Timestamps */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-50 text-[10px] text-slate-400 font-medium">
                              <div>
                                Relasi ATP: {atps.filter(a => a.tpId === tp.id).length} Alur terhubung
                              </div>
                              <div className="text-[9px] text-slate-400">
                                {tp.createdAt && `Dibuat: ${new Date(tp.createdAt).toLocaleDateString()}`}
                                {tp.updatedAt && tp.updatedAt !== tp.createdAt && ` | Diubah: ${new Date(tp.updatedAt).toLocaleDateString()}`}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="absolute right-3 top-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleMoveTpById(tp.id, "up")}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Pindahkan Ke Atas"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleMoveTpById(tp.id, "down")}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Pindahkan Ke Bawah"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateTp(tp)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Duplikat TP"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleEditTp(tp)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Edit TP"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteTp(tp.id)}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"
                            title="Hapus TP"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {getFilteredTps().length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-xs italic">
                      Tidak ada Tujuan Pembelajaran yang cocok.
                    </div>
                  )}
                </>
              )}

              {/* 3. ATP RENDER */}
              {activeSubTab === "atp" && (
                <>
                  {/* Generate Buttons inside Tab */}
                  <div className="mb-4 bg-amber-50/50 border border-amber-100 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="space-y-0.5 text-left w-full sm:w-auto">
                      <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5 animate-fade-in">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" /> AI Generator Alur Tujuan Pembelajaran
                      </p>
                      <p className="text-[10px] text-amber-700/80 leading-relaxed">
                        Analisis TP, urutkan kompetensi dari sederhana ke kompleks, isi nilai KBC dan pembelajaran mendalam secara otomatis.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        onClick={() => handleGenerateAtp(false)}
                        disabled={isGeneratingAtp}
                        className="text-xs font-semibold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white px-3.5 py-1.5 rounded-xl transition-all shadow-md shadow-amber-600/10 flex items-center gap-1.5"
                      >
                        {isGeneratingAtp ? (
                          <>
                            <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Menyusun...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Generate ATP Terpilih
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGenerateAtp(true)}
                        disabled={isGeneratingAtp}
                        className="text-xs font-semibold bg-white border border-amber-200 hover:bg-amber-50 disabled:opacity-50 text-amber-800 px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5"
                      >
                        {isGeneratingAtp ? "Menyusun..." : "✨ Generate Semua ATP"}
                      </button>
                    </div>
                  </div>

                  {getFilteredAtps().map(atp => {
                    const atpStatus = atp.status || "Tersimpan";
                    let statusBadgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-100";
                    if (atpStatus === "Draft") {
                      statusBadgeStyle = "bg-slate-50 text-slate-600 border-slate-100";
                    } else if (atpStatus === "Diubah") {
                      statusBadgeStyle = "bg-amber-50 text-amber-700 border-amber-100";
                    }

                    // Get TPs that are linked to this ATP
                    const associatedTpIds = atp.tpIds || (atp.tpId ? [atp.tpId] : []);
                    const associatedTps = tps.filter(t => associatedTpIds.includes(t.id));

                    return (
                      <div
                        key={atp.id}
                        className={`p-4 rounded-2xl border transition-all relative group bg-white ${
                          atp.selected
                            ? "border-amber-500/60 shadow-md shadow-amber-500/5 ring-1 ring-amber-500/10"
                            : "border-slate-200/80 hover:border-slate-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={atp.selected}
                            onChange={() => handleToggleSelectAtp(atp.id)}
                            className="mt-1 rounded text-amber-600 focus:ring-amber-500 w-4 h-4 shrink-0"
                            title="Pilih Alur Pembelajaran"
                          />
                          <div className="space-y-2 flex-1 pr-14">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold text-amber-700 uppercase">
                                {atp.kodeAtp || `ATP-${atp.urutan}`}
                              </span>
                              <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-100">
                                Urutan #{atp.urutan}
                              </span>
                              
                              {/* Status Badge */}
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${statusBadgeStyle}`}>
                                Status: {atpStatus}
                              </span>

                              {/* Save/Sync back button */}
                              {(atpStatus === "Diubah" || atpStatus === "Draft") && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveAtpStatus(atp.id, "Tersimpan")}
                                  className="text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-1.5 py-0.5 rounded transition-all shadow-xs flex items-center gap-0.5"
                                  title="Simpan perubahan status ke Tersimpan"
                                >
                                  ✓ Simpan ke DB
                                </button>
                              )}

                              {atp.selected && (
                                <span className="text-[9px] bg-amber-50/50 text-amber-700 font-bold px-1.5 py-0.5 rounded border border-amber-100">
                                  Terpilih
                                </span>
                              )}
                            </div>

                            <p className="text-xs leading-relaxed font-bold text-slate-800">
                              {atp.namaAtp || atp.text}
                            </p>

                            {/* Related TPs List */}
                            {associatedTps.length > 0 && (
                              <div className="space-y-1 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Tujuan Pembelajaran (TP) Terhubung:
                                </span>
                                {associatedTps.map(tp => (
                                  <div key={tp.id} className="text-xs text-slate-600 font-medium flex items-start gap-1.5 leading-relaxed">
                                    <span className="text-[9px] bg-slate-100 px-1 py-0.2 rounded font-bold text-slate-500 uppercase mt-0.5">
                                      {tp.id.toUpperCase()}
                                    </span>
                                    <span>{tp.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Rich ATP Attributes Grid */}
                            {(atp.kompetensi || atp.materi || atp.temaKbc || atp.nilaiCinta || atp.prinsipDeepLearning || atp.dimensiDeepLearning || atp.pengalamanBelajar || atp.estimasiMinggu || atp.estimasiPertemuan) && (
                              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-[11px] text-slate-600 bg-amber-50/20 p-3 rounded-xl border border-amber-50/30">
                                {atp.kompetensi && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Kompetensi</span>
                                    <span className="font-medium text-slate-800">{atp.kompetensi}</span>
                                  </div>
                                )}
                                {atp.materi && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Materi Esensial</span>
                                    <span className="font-medium text-slate-800">{atp.materi}</span>
                                  </div>
                                )}
                                {atp.temaKbc && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Tema KBC</span>
                                    <span className="font-medium text-emerald-700 font-semibold">{atp.temaKbc}</span>
                                  </div>
                                )}
                                {atp.nilaiCinta && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Nilai KBC</span>
                                    <span className="font-medium text-rose-600 font-semibold">{atp.nilaiCinta}</span>
                                  </div>
                                )}
                                {atp.prinsipDeepLearning && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Prinsip Deep Learning</span>
                                    <span className="font-medium text-amber-700 font-semibold">{atp.prinsipDeepLearning}</span>
                                  </div>
                                )}
                                {atp.dimensiDeepLearning && (
                                  <div>
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Dimensi Deep Learning</span>
                                    <span className="font-medium text-violet-700 font-semibold">{atp.dimensiDeepLearning}</span>
                                  </div>
                                )}
                                {atp.pengalamanBelajar && (
                                  <div className="sm:col-span-2">
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Rencana Pengalaman Belajar</span>
                                    <p className="font-medium text-slate-700 leading-relaxed italic">"{atp.pengalamanBelajar}"</p>
                                  </div>
                                )}
                                {(atp.estimasiMinggu || atp.estimasiPertemuan) && (
                                  <div className="sm:col-span-2">
                                    <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider">Estimasi Alokasi Waktu</span>
                                    <span className="font-semibold text-slate-800">
                                      {atp.estimasiMinggu || "1 Minggu"} ({atp.estimasiPertemuan || "2 Pertemuan"})
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Missing KKTP warning & quick generator action */}
                            {kktps.filter(k => k.atpId === atp.id).length === 0 && (
                              <div className="mt-2 p-2 bg-pink-50/50 border border-pink-100 rounded-xl flex items-center justify-between gap-2 text-left">
                                <span className="text-[10px] text-pink-700 font-bold flex items-center gap-1">
                                  ⚠️ ATP ini belum memiliki Kriteria (KKTP)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const generated = generateKktpForAtp(atp);
                                    const updatedKktps = [...kktps, generated];
                                    syncKktpToStorage(updatedKktps);
                                    showToast("✓ KKTP berhasil dibuat otomatis untuk ATP ini!", "success");
                                    addLog("KKTP dibuat otomatis.", `Membuat 1 KKTP baru untuk ATP (${atp.id}).`);
                                  }}
                                  className="px-2 py-0.5 bg-pink-600 hover:bg-pink-700 text-white rounded text-[9px] font-extrabold cursor-pointer transition-all shrink-0"
                                >
                                  ✨ Lengkapi KKTP
                                </button>
                              </div>
                            )}

                            {/* Relational details & Timestamps */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-50 text-[10px] text-slate-400 font-medium">
                              <div>
                                Relasi KKTP: {kktps.filter(k => k.atpId === atp.id).length} Kriteria terukur
                              </div>
                              <div className="text-[9px] text-slate-400">
                                {atp.createdAt && `Dibuat: ${new Date(atp.createdAt).toLocaleDateString()}`}
                                {atp.updatedAt && atp.updatedAt !== atp.createdAt && ` | Diubah: ${new Date(atp.updatedAt).toLocaleDateString()}`}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Hover Actions: Move Up, Move Down, Duplicate, Edit, Delete */}
                        <div className="absolute right-3 top-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleMoveAtp(atp.id, "up")}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Pindahkan Ke Atas"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleMoveAtp(atp.id, "down")}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Pindahkan Ke Bawah"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateAtp(atp)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Duplikat ATP"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleEditAtp(atp)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Edit ATP"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAtp(atp.id)}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"
                            title="Hapus ATP"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {getFilteredAtps().length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-xs italic">
                      Tidak ada Alur Tujuan Pembelajaran yang cocok.
                    </div>
                  )}
                </>
              )}

              {/* 4. KKTP RENDER */}
              {activeSubTab === "kktp" && (
                <>
                  {getFilteredKktps().map(kktp => {
                    const parentAtp = atps.find(a => a.id === kktp.atpId);
                    return (
                      <div
                        key={kktp.id}
                        className={`p-4 rounded-2xl border transition-all relative group bg-white ${
                          kktp.selected
                            ? "border-pink-500/60 shadow-md shadow-pink-500/5 ring-1 ring-pink-500/10"
                            : "border-slate-200/80 hover:border-slate-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={kktp.selected}
                            onChange={() => handleToggleSelectKktp(kktp.id)}
                            className="mt-1 rounded text-pink-600 focus:ring-pink-500 w-4 h-4 shrink-0"
                            title="Pilih Kriteria"
                          />
                          <div className="space-y-1.5 flex-1 pr-14">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">{kktp.id.toUpperCase()}</span>
                              <span className="text-[10px] font-bold bg-pink-50 text-pink-700 px-2 py-0.5 rounded border border-pink-100">
                                {kktp.metodeAsesmen}
                              </span>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                ATP Hubungan: {kktp.atpId.toUpperCase()}
                              </span>
                              {kktp.selected && (
                                <span className="text-[9px] bg-pink-50 text-pink-700 font-bold px-1.5 py-0.5 rounded border border-pink-100">
                                  Terpilih
                                </span>
                              )}
                            </div>
                            <p className="text-xs leading-relaxed font-semibold text-slate-800">{kktp.kriteria}</p>
                            
                            {parentAtp && (
                              <p className="text-[10px] text-slate-400 line-clamp-1 italic">
                                ATP Induk: "{parentAtp.text}"
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="absolute right-3 top-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEditKktp(kktp)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg"
                            title="Edit KKTP"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteKktp(kktp.id)}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"
                            title="Hapus KKTP"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {getFilteredKktps().length === 0 && (
                    <div className="text-center py-12 text-slate-400 text-xs italic">
                      Tidak ada Kriteria Ketercapaian yang cocok.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Form Editor Section (Right Inside Content) */}
          <div className="w-full md:w-80 bg-white p-5 border-t md:border-t-0 md:border-b-0 border-slate-200 overflow-y-auto shrink-0" id="crud-form-side">
            {/* 1. CP FORM */}
            {activeSubTab === "cp" && (
              <form onSubmit={handleSaveCp} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    {editingCpId ? "Edit CP" : "Tambah CP Baru"}
                  </h3>
                  {editingCpId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCpId(null);
                        setCpText("");
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Elemen CP</label>
                  <select
                    value={cpElemen}
                    onChange={(e) => setCpElemen(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700"
                  >
                    <option value="Nilai Agama dan Budi Pekerti">Nilai Agama dan Budi Pekerti</option>
                    <option value="Jati Diri">Jati Diri</option>
                    <option value="Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni">Literasi & STEAM</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Fase Kurikulum</label>
                  <input
                    type="text"
                    value={cpFase}
                    onChange={(e) => setCpFase(e.target.value)}
                    placeholder="e.g. Fondasi (Usia 4-6 tahun)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Deskripsi Teks CP</label>
                  <textarea
                    value={cpText}
                    onChange={(e) => setCpText(e.target.value)}
                    rows={6}
                    placeholder="Tuliskan capaian kompetensi anak..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/10 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingCpId ? "Perbarui CP" : "Simpan CP"}
                </button>
              </form>
            )}

            {/* 2. TP FORM */}
            {activeSubTab === "tp" && (
              <form onSubmit={handleSaveTp} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-sky-600" />
                    {editingTpId ? "Edit TP" : "Tambah TP Baru"}
                  </h3>
                  {editingTpId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTpId(null);
                        setTpText("");
                        setTpKompetensi("");
                        setTpMateri("");
                        setTpTemaKbc("");
                        setTpNilaiCinta("");
                        setTpPrinsipDeepLearning("");
                        setTpDimensiDeepLearning("");
                        setTpEstimasiAlokasi("");
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Pilih CP Induk (Relasi)</label>
                  <select
                    value={tpCpId}
                    onChange={(e) => setTpCpId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700 truncate"
                  >
                    {cps.map(cp => (
                      <option key={cp.id} value={cp.id}>{cp.id.toUpperCase()}: {cp.text.substring(0, 45)}...</option>
                    ))}
                    {cps.length === 0 && <option value="">Belum ada CP induk!</option>}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Deskripsi Tujuan Pembelajaran (TP)</label>
                  <textarea
                    value={tpText}
                    onChange={(e) => setTpText(e.target.value)}
                    rows={4}
                    placeholder="Tuliskan tujuan khusus yang ingin dicapai..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700 leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Kompetensi (Opsional)</label>
                  <input
                    type="text"
                    value={tpKompetensi}
                    onChange={(e) => setTpKompetensi(e.target.value)}
                    placeholder="e.g. Mengenali, bersyukur, menyayangi"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Materi Esensial (Opsional)</label>
                  <input
                    type="text"
                    value={tpMateri}
                    onChange={(e) => setTpMateri(e.target.value)}
                    placeholder="e.g. Asmaul Husna (Ar-Rahman & Ar-Rahim)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tema KBC (Opsional)</label>
                  <input
                    type="text"
                    value={tpTemaKbc}
                    onChange={(e) => setTpTemaKbc(e.target.value)}
                    placeholder="e.g. Aku Sayang Bumi, Aku Cinta Allah"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Nilai Cinta Kasih (Opsional)</label>
                  <input
                    type="text"
                    value={tpNilaiCinta}
                    onChange={(e) => setTpNilaiCinta(e.target.value)}
                    placeholder="e.g. Cinta kepada Allah (Love to God)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Prinsip Deep Learning (Opsional)</label>
                  <input
                    type="text"
                    value={tpPrinsipDeepLearning}
                    onChange={(e) => setTpPrinsipDeepLearning(e.target.value)}
                    placeholder="e.g. Berkesadaran (Mindful)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Dimensi Deep Learning (Opsional)</label>
                  <input
                    type="text"
                    value={tpDimensiDeepLearning}
                    onChange={(e) => setTpDimensiDeepLearning(e.target.value)}
                    placeholder="e.g. Mengalami (Experiencing)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Estimasi Alokasi Waktu (Opsional)</label>
                  <input
                    type="text"
                    value={tpEstimasiAlokasi}
                    onChange={(e) => setTpEstimasiAlokasi(e.target.value)}
                    placeholder="e.g. 2 x 35 Menit (1 Pertemuan)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-sky-500 text-slate-700"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md shadow-sky-600/10 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingTpId ? "Perbarui TP" : "Simpan TP"}
                </button>
              </form>
            )}

            {/* 3. ATP FORM */}
            {activeSubTab === "atp" && (
              <form onSubmit={handleSaveAtp} className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ListOrdered className="w-3.5 h-3.5 text-amber-600" />
                    {editingAtpId ? "Edit Alur (ATP)" : "Tambah Alur Baru"}
                  </h3>
                  {editingAtpId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAtpId(null);
                        setAtpKode("");
                        setAtpNama("");
                        setAtpTpIds([]);
                        setAtpKompetensi("");
                        setAtpMateri("");
                        setAtpTemaKbc("");
                        setAtpNilaiCinta("");
                        setAtpPrinsipDeepLearning("");
                        setAtpDimensiDeepLearning("");
                        setAtpPengalamanBelajar("");
                        setAtpEstimasiMinggu("1 Minggu");
                        setAtpEstimasiPertemuan("2 Pertemuan");
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Kode ATP</label>
                  <input
                    type="text"
                    value={atpKode}
                    onChange={(e) => setAtpKode(e.target.value)}
                    placeholder="e.g. ATP-1.1"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Nama Alur Pembelajaran (ATP)</label>
                  <textarea
                    value={atpNama}
                    onChange={(e) => setAtpNama(e.target.value)}
                    rows={3}
                    placeholder="Tuliskan nama alur pembelajaran..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700 leading-relaxed font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Urutan Alur</label>
                  <input
                    type="number"
                    min="1"
                    value={atpUrutan}
                    onChange={(e) => setAtpUrutan(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                    Pilih TP Terhubung (Satu / Banyak)
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2.5 space-y-2 bg-slate-50/50">
                    {tps.map(tp => {
                      const isChecked = atpTpIds.includes(tp.id);
                      return (
                        <label key={tp.id} className="flex items-start gap-2 text-xs font-medium text-slate-600 cursor-pointer hover:text-slate-950">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setAtpTpIds(atpTpIds.filter(id => id !== tp.id));
                              } else {
                                setAtpTpIds([...atpTpIds, tp.id]);
                              }
                            }}
                            className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 shrink-0"
                          />
                          <span>
                            <strong className="text-slate-400 uppercase text-[9px] block font-bold">{tp.id.toUpperCase()}</strong>
                            {tp.text}
                          </span>
                        </label>
                      );
                    })}
                    {tps.length === 0 && (
                      <p className="text-xs text-slate-400 italic text-center py-2">Belum ada TP induk!</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Kompetensi yang Dikembangkan</label>
                  <input
                    type="text"
                    value={atpKompetensi}
                    onChange={(e) => setAtpKompetensi(e.target.value)}
                    placeholder="e.g. Memilah, Mengelompokkan"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Materi Esensial</label>
                  <input
                    type="text"
                    value={atpMateri}
                    onChange={(e) => setAtpMateri(e.target.value)}
                    placeholder="e.g. Flora Sekitar, Ciptaan Allah"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tema KBC</label>
                  <input
                    type="text"
                    value={atpTemaKbc}
                    onChange={(e) => setAtpTemaKbc(e.target.value)}
                    placeholder="e.g. Aku Sayang Bumi"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Nilai KBC</label>
                  <input
                    type="text"
                    value={atpNilaiCinta}
                    onChange={(e) => setAtpNilaiCinta(e.target.value)}
                    placeholder="e.g. Cinta kepada Lingkungan"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Prinsip Deep Learning</label>
                  <select
                    value={atpPrinsipDeepLearning}
                    onChange={(e) => setAtpPrinsipDeepLearning(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700 font-semibold"
                  >
                    <option value="">-- Pilih Prinsip --</option>
                    <option value="Berkesadaran (Mindful)">Berkesadaran (Mindful)</option>
                    <option value="Bermakna (Meaningful)">Bermakna (Meaningful)</option>
                    <option value="Menggembirakan (Joyful)">Menggembirakan (Joyful)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Dimensi Deep Learning</label>
                  <input
                    type="text"
                    value={atpDimensiDeepLearning}
                    onChange={(e) => setAtpDimensiDeepLearning(e.target.value)}
                    placeholder="e.g. Berpikir Kritis, Kolaborasi"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Rencana Pengalaman Belajar</label>
                  <textarea
                    value={atpPengalamanBelajar}
                    onChange={(e) => setAtpPengalamanBelajar(e.target.value)}
                    rows={4}
                    placeholder="Tuliskan pengalaman belajar konkrit anak..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700 leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Estimasi Minggu</label>
                    <input
                      type="text"
                      value={atpEstimasiMinggu}
                      onChange={(e) => setAtpEstimasiMinggu(e.target.value)}
                      placeholder="e.g. 1 Minggu"
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Estimasi Pertemuan</label>
                    <input
                      type="text"
                      value={atpEstimasiPertemuan}
                      onChange={(e) => setAtpEstimasiPertemuan(e.target.value)}
                      placeholder="e.g. 2 Pertemuan"
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 text-slate-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/10 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingAtpId ? "Perbarui Alur" : "Simpan Alur"}
                </button>
              </form>
            )}

            {/* 4. KKTP FORM */}
            {activeSubTab === "kktp" && (
              <form onSubmit={handleSaveKktp} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-pink-600" />
                    {editingKktpId ? "Edit Kriteria" : "Tambah Kriteria Baru"}
                  </h3>
                  {editingKktpId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingKktpId(null);
                        setKktpKriteria("");
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Pilih Alur Induk (ATP Relasi)</label>
                  <select
                    value={kktpAtpId}
                    onChange={(e) => setKktpAtpId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500 text-slate-700 truncate"
                  >
                    {atps.map(atp => (
                      <option key={atp.id} value={atp.id}>{atp.id.toUpperCase()}: {atp.text.substring(0, 45)}...</option>
                    ))}
                    {atps.length === 0 && <option value="">Belum ada ATP induk!</option>}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Metode Asesmen Pengukuran</label>
                  <select
                    value={kktpMetodeAsesmen}
                    onChange={(e) => setKktpMetodeAsesmen(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500 text-slate-700"
                  >
                    <option value="Observasi Langsung">Observasi Langsung</option>
                    <option value="Catatan Anekdot">Catatan Anekdot</option>
                    <option value="Hasil Karya (Portofolio)">Hasil Karya (Portofolio)</option>
                    <option value="Tanya Jawab Lisan">Tanya Jawab Lisan</option>
                    <option value="Unjuk Kerja">Unjuk Kerja</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Kriteria Ketercapaian</label>
                  <textarea
                    value={kktpKriteria}
                    onChange={(e) => setKktpKriteria(e.target.value)}
                    rows={5}
                    placeholder="Tuliskan indikator detail untuk membuktikan ketercapaian..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500 text-slate-700 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold shadow-md shadow-pink-600/10 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingKktpId ? "Perbarui Kriteria" : "Simpan Kriteria"}
                </button>
              </form>
            )}

            {/* Log Aktivitas Panel */}
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-500" />
                  Log Aktivitas TP
                </h4>
                {activityLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Bersihkan log aktivitas?")) {
                        syncActivityLogs([]);
                      }
                    }}
                    className="text-[9px] text-red-500 hover:underline font-semibold"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {activityLogs.map((log) => {
                  let actionColor = "bg-slate-100 text-slate-700";
                  if (log.action === "TP dibuat AI.") actionColor = "bg-sky-50 text-sky-700 border border-sky-100";
                  else if (log.action === "TP dibuat.") actionColor = "bg-emerald-50 text-emerald-700 border border-emerald-100";
                  else if (log.action === "TP diedit.") actionColor = "bg-amber-50 text-amber-700 border border-amber-100";
                  else if (log.action === "TP dihapus.") actionColor = "bg-red-50 text-red-700 border border-red-100";
                  else if (log.action === "TP dipindahkan.") actionColor = "bg-indigo-50 text-indigo-700 border border-indigo-100";

                  return (
                    <div key={log.id} className="p-2 bg-slate-50 border border-slate-100 rounded-lg space-y-1 text-[10px] leading-normal">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`px-1 py-0.2 rounded font-bold text-[8px] uppercase tracking-wide ${actionColor}`}>
                          {log.action}
                        </span>
                        <span className="text-[8px] text-slate-400">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium">{log.details}</p>
                    </div>
                  );
                })}
                {activityLogs.length === 0 && (
                  <p className="text-center text-[10px] text-slate-400 italic py-4">Belum ada catatan aktivitas.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EXPORT DIALOG MODAL */}
      {isExportOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="modal-export-analisis">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">📄 Export Analisis Pembelajaran</h3>
                  <p className="text-[10px] text-slate-500">Ekspor perencanaan pembelajaran ke format resmi.</p>
                </div>
              </div>
              <button
                onClick={() => setIsExportOpen(false)}
                className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Step 1: Pilih Dokumen */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">1. Pilih Dokumen yang Akan Diekspor</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    onClick={() => setExportDocType("lengkap")}
                    className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      exportDocType === "lengkap"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/10"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-lg mt-0.5">🌟</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold">Dokumen Lengkap Analisis Pembelajaran</p>
                      <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed">
                        Cover, Identitas, Analisis CP, TP, ATP, KKTP, Relasi (CP→TP→ATP→KKTP), Ringkasan, & Tanda Tangan.
                      </p>
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setExportDocType("cp")}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all cursor-pointer ${
                        exportDocType === "cp"
                          ? "bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-sm mt-0.5">1️⃣</div>
                      <div>
                        <p className="text-[11px] font-bold">Analisis CP</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">Daftar CP PAUD/RA</p>
                      </div>
                    </button>

                    <button
                      onClick={() => setExportDocType("tp")}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all cursor-pointer ${
                        exportDocType === "tp"
                          ? "bg-sky-50 border-sky-500 text-sky-950 ring-1 ring-sky-500"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-sm mt-0.5">2️⃣</div>
                      <div>
                        <p className="text-[11px] font-bold">Tujuan Pembelajaran</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">Rumusan TP & KBC</p>
                      </div>
                    </button>

                    <button
                      onClick={() => setExportDocType("atp")}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all cursor-pointer ${
                        exportDocType === "atp"
                          ? "bg-amber-50 border-amber-500 text-amber-950 ring-1 ring-amber-500"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-sm mt-0.5">3️⃣</div>
                      <div>
                        <p className="text-[11px] font-bold">Alur Tujuan (ATP)</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">Silsilah Kronologis</p>
                      </div>
                    </button>

                    <button
                      onClick={() => setExportDocType("kktp")}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all cursor-pointer ${
                        exportDocType === "kktp"
                          ? "bg-pink-50 border-pink-500 text-pink-950 ring-1 ring-pink-500"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-sm mt-0.5">4️⃣</div>
                      <div>
                        <p className="text-[11px] font-bold">KKTP</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">Kriteria & Asesmen</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 2: Pilih Format */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">2. Pilih Format Ekspor & Unduh</label>
                
                {exportLoading ? (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-700">Mengekspor Dokumen...</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">{exportStatus}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleExportWord}
                      className="p-4 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-2xl text-left transition-all flex flex-col gap-2 group cursor-pointer"
                    >
                      <div className="w-9 h-9 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold text-sm group-hover:scale-110 transition-transform">
                        W
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Microsoft Word</p>
                        <p className="text-[8px] text-slate-400">Unduh berkas .docx</p>
                      </div>
                    </button>

                    <button
                      onClick={handleExportPDF}
                      className="p-4 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 rounded-2xl text-left transition-all flex flex-col gap-2 group cursor-pointer"
                    >
                      <div className="w-9 h-9 bg-rose-100 text-rose-700 rounded-xl flex items-center justify-center font-bold text-sm group-hover:scale-110 transition-transform">
                        PDF
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Dokumen PDF</p>
                        <p className="text-[8px] text-slate-400">Ekspor siap cetak A4</p>
                      </div>
                    </button>

                    <button
                      onClick={handleExportPlainText}
                      className="p-4 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-2xl text-left transition-all flex flex-col gap-2 group cursor-pointer"
                    >
                      <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-sm group-hover:scale-110 transition-transform flex items-center justify-center">
                        📋
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Salin Clipboard</p>
                        <p className="text-[8px] text-slate-400">Salin teks analisis</p>
                      </div>
                    </button>

                    <button
                      onClick={handleExportDrive}
                      className="p-4 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-2xl text-left transition-all flex flex-col gap-2 group cursor-pointer"
                    >
                      <div className="w-9 h-9 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center font-bold text-sm group-hover:scale-110 transition-transform">
                        ▲
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Google Drive</p>
                        <p className="text-[8px] text-slate-400">Simpan ke GuruAI</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
              <p className="text-[9px] text-slate-400 font-medium">Format ekspor dirancang rapi sesuai standar administrasi Kemenag RI.</p>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT ERROR WARNING DIALOG MODAL */}
      {isExportErrorOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="modal-export-error">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-amber-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center animate-pulse">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">⚠️ Peringatan Kelengkapan Data</h3>
                  <p className="text-[10px] text-slate-500">Beberapa data analisis pembelajaran belum lengkap.</p>
                </div>
              </div>
              <button
                onClick={() => setIsExportErrorOpen(false)}
                className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Untuk menghasilkan dokumen ekspor yang resmi dan berkualitas tinggi, seluruh data disarankan terisi lengkap dan saling terhubung. Kami menemukan <strong>{exportErrors.length} data</strong> yang perlu perhatian:
              </p>

              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 text-[11px] text-slate-700 space-y-2 max-h-48 overflow-y-auto">
                {exportErrors.map((err, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 border-b border-slate-100/60 pb-1.5 last:border-0 last:pb-0 font-medium">
                    <span className="text-amber-500 font-bold">•</span>
                    <p className="flex-1 text-left">{err.message}</p>
                  </div>
                ))}
              </div>

              <div className="bg-amber-50 border border-amber-100/80 rounded-2xl p-3.5 space-y-2 text-left">
                <p className="text-xs font-bold text-amber-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Solusi Cepat: Auto-Complete via AI
                </p>
                <p className="text-[11px] text-amber-800 leading-normal font-medium">
                  Sistem dapat secara otomatis melengkapi seluruh data kosong (Tema KBC, Nilai KBC, Deep Learning) dan melengkapi KKTP yang kurang menggunakan kecerdasan buatan dalam sekali klik.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsExportErrorOpen(false);
                  handleAutoFixAll();
                  if (pendingExportFn) {
                    setTimeout(() => {
                      pendingExportFn();
                    }, 500);
                  }
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/10 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Lengkapi & Lanjutkan Ekspor
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsExportErrorOpen(false)}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsExportErrorOpen(false);
                    if (pendingExportFn) pendingExportFn();
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Tetap Ekspor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PRINT-READY PREVIEW COMPONENT FOR PDF CAPTURE (OFF-SCREEN)      */}
      {/* ============================================================== */}
      <div
        id="analisis-print-area"
        style={{
          position: "absolute",
          left: "-9999px",
          top: "-9999px",
          width: "794px", // Matches standard A4 width
          backgroundColor: "#ffffff",
          color: "#0f172a", // slate-900
          padding: "48px",
          fontFamily: "'Calibri', 'Inter', sans-serif",
        }}
      >
        {/* COVER PAGE (Only for 'lengkap') */}
        {exportDocType === "lengkap" && (
          <div className="flex flex-col justify-between h-[1000px] text-center border-4 border-slate-900 p-8 mb-12">
            <div className="my-auto space-y-6">
              <span className="text-sm font-bold tracking-widest text-emerald-700 uppercase">
                Kurikulum Merdeka Raudhatul Athfal (RA)
              </span>
              <h1 className="text-3xl font-black text-slate-900 leading-tight">
                DOKUMEN ANALISIS PERENCANAAN PEMBELAJARAN
              </h1>
              <div className="w-24 h-1 bg-emerald-600 mx-auto rounded"></div>
              <p className="text-base text-slate-500 italic max-w-md mx-auto">
                Penyusunan Capaian Pembelajaran, Tujuan Pembelajaran, Alur Tujuan, & KKTP Berbasis Cinta
              </p>
            </div>

            <div className="space-y-4 font-semibold text-slate-800">
              <p className="text-lg text-emerald-700 font-bold">RAUDHATUL ATHFAL (RA) BERBASIS CINTA</p>
              <p className="text-sm">Tahun Pelajaran: 2025/2026</p>
              <p className="text-sm">Disusun Oleh: Dewan Guru RA KBC</p>
            </div>

            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Kementerian Agama Republik Indonesia • 2025
            </div>
          </div>
        )}

        {/* IDENTITAS LEMBAGA */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <h2 className="text-xl font-bold text-center text-slate-900 uppercase">
            ANALISIS PERENCANAAN PEMBELAJARAN RA
          </h2>
          <p className="text-center text-xs text-slate-500 font-bold tracking-wider mt-1">
            RAUDHATUL ATHFAL (RA) KURIKULUM BERBASIS CINTA (KBC)
          </p>
          <div className="grid grid-cols-2 gap-4 text-xs mt-6 font-medium text-slate-700">
            <div>
              <p><span className="font-bold">Lembaga:</span> Raudhatul Athfal (RA) KBC</p>
              <p><span className="font-bold">Fase:</span> Fondasi (Usia 4-6 tahun)</p>
              <p><span className="font-bold">Kurikulum:</span> Kurikulum Merdeka RA</p>
            </div>
            <div className="text-right">
              <p><span className="font-bold">Tahun Pelajaran:</span> 2025/2026</p>
              <p><span className="font-bold">Pendekatan:</span> Deep Learning Terintegrasi KBC</p>
              <p><span className="font-bold">Dokumen:</span> Analisis {exportDocType === "lengkap" ? "Lengkap" : exportDocType.toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* I. ANALISIS CP */}
        {(exportDocType === "cp" || exportDocType === "lengkap") && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              I. Analisis Capaian Pembelajaran (CP)
            </h3>
            <table className="w-full text-left border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 font-bold w-[8%] text-center">No</th>
                  <th className="border border-slate-300 p-2 font-bold w-[25%]">Elemen CP</th>
                  <th className="border border-slate-300 p-2 font-bold w-[57%]">Rumusan CP</th>
                  <th className="border border-slate-300 p-2 font-bold w-[10%] text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {cps.map((cp, idx) => (
                  <tr key={cp.id} className="hover:bg-slate-50">
                    <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                    <td className="border border-slate-300 p-2 font-bold">{cp.elemen}</td>
                    <td className="border border-slate-300 p-2">{cp.text}</td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-600">
                      {cp.selected ? "Aktif" : "Non-Aktif"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* II. TUJUAN PEMBELAJARAN (TP) */}
        {(exportDocType === "tp" || exportDocType === "lengkap") && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              II. Rumusan Tujuan Pembelajaran (TP)
            </h3>
            <table className="w-full text-left border-collapse border border-slate-300 text-[10px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 font-bold w-[10%] text-center">ID TP</th>
                  <th className="border border-slate-300 p-2 font-bold w-[20%]">CP Induk</th>
                  <th className="border border-slate-300 p-2 font-bold w-[45%]">Rumusan TP (Kompetensi & Materi)</th>
                  <th className="border border-slate-300 p-2 font-bold w-[25%]">Integrasi KBC & Deep Learning</th>
                </tr>
              </thead>
              <tbody>
                {tps.map((tp) => {
                  const parentCp = cps.find(c => c.id === tp.cpId);
                  return (
                    <tr key={tp.id} className="hover:bg-slate-50">
                      <td className="border border-slate-300 p-2 font-mono text-center font-bold">{tp.id}</td>
                      <td className="border border-slate-300 p-2 font-semibold text-slate-600">
                        {parentCp ? parentCp.elemen : tp.cpId}
                      </td>
                      <td className="border border-slate-300 p-2 space-y-1">
                        <p className="font-bold text-slate-800">{tp.text}</p>
                        <p className="text-[9px] text-slate-500">
                          <span className="font-semibold text-slate-600">Kompetensi:</span> {tp.kompetensi || "—"} | <span className="font-semibold text-slate-600">Materi:</span> {tp.materi || "—"}
                        </p>
                      </td>
                      <td className="border border-slate-300 p-2 text-slate-600 text-[9px] leading-relaxed">
                        <p><span className="font-semibold text-slate-700">Tema KBC:</span> {tp.temaKbc || "—"}</p>
                        <p><span className="font-semibold text-slate-700">Nilai:</span> {tp.nilaiCinta || "—"}</p>
                        <p><span className="font-semibold text-slate-700">Dimensi:</span> {tp.dimensiDeepLearning || "—"}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* III. ALUR TUJUAN PEMBELAJARAN (ATP) */}
        {(exportDocType === "atp" || exportDocType === "lengkap") && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              III. Alur Tujuan Pembelajaran (ATP)
            </h3>
            <table className="w-full text-left border-collapse border border-slate-300 text-[10px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 font-bold w-[15%] text-center">Kode / Urutan</th>
                  <th className="border border-slate-300 p-2 font-bold w-[35%]">Nama Alur (ATP)</th>
                  <th className="border border-slate-300 p-2 font-bold w-[15%] text-center">TP Terkait</th>
                  <th className="border border-slate-300 p-2 font-bold w-[35%]">Rencana Pembelajaran Mendalam</th>
                </tr>
              </thead>
              <tbody>
                {atps.map((atp) => {
                  const relatedTpIds = atp.tpIds || (atp.tpId ? [atp.tpId] : []);
                  return (
                    <tr key={atp.id} className="hover:bg-slate-50">
                      <td className="border border-slate-300 p-2 text-center">
                        <span className="font-bold text-emerald-700">{atp.kodeAtp || "—"}</span>
                        <p className="text-[9px] text-slate-400">Urutan: {atp.urutan || "—"}</p>
                      </td>
                      <td className="border border-slate-300 p-2 font-bold text-slate-800">
                        {atp.namaAtp || atp.text}
                      </td>
                      <td className="border border-slate-300 p-2 text-center font-mono font-bold text-slate-500">
                        {relatedTpIds.join(", ")}
                      </td>
                      <td className="border border-slate-300 p-2 text-slate-600 text-[9px] leading-relaxed">
                        <p><span className="font-semibold text-slate-700">Pengalaman:</span> {atp.pengalamanBelajar || "—"}</p>
                        <p><span className="font-semibold text-slate-700">Prinsip:</span> {atp.prinsipDeepLearning || "—"}</p>
                        <p><span className="font-semibold text-slate-700">Durasi:</span> {atp.estimasiMinggu || "—"} ({atp.estimasiPertemuan || "—"})</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* IV. KKTP */}
        {(exportDocType === "kktp" || exportDocType === "lengkap") && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              IV. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)
            </h3>
            <table className="w-full text-left border-collapse border border-slate-300 text-[10px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 font-bold w-[10%] text-center">No</th>
                  <th className="border border-slate-300 p-2 font-bold w-[30%]">Alur Tujuan Terkait (ATP)</th>
                  <th className="border border-slate-300 p-2 font-bold w-[45%]">Kriteria Ketercapaian Kompetensi</th>
                  <th className="border border-slate-300 p-2 font-bold w-[15%] text-center">Metode Asesmen</th>
                </tr>
              </thead>
              <tbody>
                {kktps.map((kktp, idx) => {
                  const relatedAtp = atps.find(a => a.id === kktp.atpId);
                  return (
                    <tr key={kktp.id} className="hover:bg-slate-50">
                      <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                      <td className="border border-slate-300 p-2 font-semibold text-slate-600">
                        {relatedAtp ? `[${relatedAtp.kodeAtp}] ${relatedAtp.namaAtp}` : kktp.atpId}
                      </td>
                      <td className="border border-slate-300 p-2 font-bold text-slate-800">
                        {kktp.kriteria}
                      </td>
                      <td className="border border-slate-300 p-2 text-center font-semibold text-slate-600">
                        {kktp.metodeAsesmen}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* V. MAP RELASI (Only for 'lengkap') */}
        {exportDocType === "lengkap" && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              V. Peta Relasi Alur Pengembangan (CP → TP → ATP → KKTP)
            </h3>
            <table className="w-full text-left border-collapse border border-slate-300 text-[9px] leading-relaxed">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-2 font-bold w-[20%]">Elemen CP</th>
                  <th className="border border-slate-300 p-2 font-bold w-[30%]">Tujuan Pembelajaran (TP)</th>
                  <th className="border border-slate-300 p-2 font-bold w-[25%]">Alur Tujuan (ATP)</th>
                  <th className="border border-slate-300 p-2 font-bold w-[25%]">Kriteria (KKTP)</th>
                </tr>
              </thead>
              <tbody>
                {cps.filter(cp => cp.selected).map((cp) => {
                  const childTps = tps.filter(t => t.cpId === cp.id);
                  if (childTps.length === 0) {
                    return (
                      <tr key={cp.id}>
                        <td className="border border-slate-300 p-1.5 font-bold">{cp.elemen}</td>
                        <td className="border border-slate-300 p-1.5 text-slate-400 italic">— Belum dirumuskan —</td>
                        <td className="border border-slate-300 p-1.5 text-slate-400 italic">—</td>
                        <td className="border border-slate-300 p-1.5 text-slate-400 italic">—</td>
                      </tr>
                    );
                  }

                  return childTps.map((tp, tpIdx) => {
                    const childAtps = atps.filter(a => (a.tpIds || [a.tpId]).includes(tp.id));
                    if (childAtps.length === 0) {
                      return (
                        <tr key={tp.id}>
                          <td className="border border-slate-300 p-1.5 font-bold">{tpIdx === 0 ? cp.elemen : ""}</td>
                          <td className="border border-slate-300 p-1.5"><span className="font-bold font-mono text-slate-500">[{tp.id}]</span> {tp.text}</td>
                          <td className="border border-slate-300 p-1.5 text-slate-400 italic">— Belum disusun —</td>
                          <td className="border border-slate-300 p-1.5 text-slate-400 italic">—</td>
                        </tr>
                      );
                    }

                    return childAtps.map((atp, atpIdx) => {
                      const childKktps = kktps.filter(k => k.atpId === atp.id);
                      if (childKktps.length === 0) {
                        return (
                          <tr key={atp.id}>
                            <td className="border border-slate-300 p-1.5 font-bold">{(tpIdx === 0 && atpIdx === 0) ? cp.elemen : ""}</td>
                            <td className="border border-slate-300 p-1.5">{atpIdx === 0 ? <><span className="font-bold font-mono text-slate-500">[{tp.id}]</span> {tp.text}</> : ""}</td>
                            <td className="border border-slate-300 p-1.5 font-semibold text-emerald-800">[{atp.kodeAtp}] {atp.namaAtp}</td>
                            <td className="border border-slate-300 p-1.5 text-slate-400 italic">— Belum ditetapkan —</td>
                          </tr>
                        );
                      }

                      return childKktps.map((kktp, kktpIdx) => (
                        <tr key={kktp.id} className="hover:bg-slate-50/50">
                          <td className="border border-slate-300 p-1.5 font-bold">{(tpIdx === 0 && atpIdx === 0 && kktpIdx === 0) ? cp.elemen : ""}</td>
                          <td className="border border-slate-300 p-1.5">{(atpIdx === 0 && kktpIdx === 0) ? <><span className="font-bold font-mono text-slate-500">[{tp.id}]</span> {tp.text}</> : ""}</td>
                          <td className="border border-slate-300 p-1.5 font-semibold text-slate-700">{kktpIdx === 0 ? `[${atp.kodeAtp}] ${atp.namaAtp}` : ""}</td>
                          <td className="border border-slate-300 p-1.5 text-slate-600">• {kktp.kriteria}</td>
                        </tr>
                      ));
                    });
                  });
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* VI. RINGKASAN & TANDA TANGAN */}
        {exportDocType === "lengkap" && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-emerald-800 border-b border-emerald-100 pb-1 mb-3 uppercase tracking-wider">
              VI. Ringkasan Data Analisis
            </h3>
            <div className="grid grid-cols-4 gap-4 text-center text-xs">
              <div className="border border-slate-200 p-3 rounded-lg bg-slate-50">
                <span className="block text-xl font-bold text-slate-800">{cps.filter(c => c.selected).length}</span>
                <span className="text-[10px] uppercase font-bold text-slate-500">CP Aktif</span>
              </div>
              <div className="border border-slate-200 p-3 rounded-lg bg-slate-50">
                <span className="block text-xl font-bold text-slate-800">{tps.length}</span>
                <span className="text-[10px] uppercase font-bold text-slate-500">TP Dirumuskan</span>
              </div>
              <div className="border border-slate-200 p-3 rounded-lg bg-slate-50">
                <span className="block text-xl font-bold text-slate-800">{atps.length}</span>
                <span className="text-[10px] uppercase font-bold text-slate-500">ATP Disusun</span>
              </div>
              <div className="border border-slate-200 p-3 rounded-lg bg-slate-50">
                <span className="block text-xl font-bold text-slate-800">{kktps.length}</span>
                <span className="text-[10px] uppercase font-bold text-slate-500">KKTP Ditetapkan</span>
              </div>
            </div>
          </div>
        )}

        {/* SIGNATURE SECTION */}
        <div className="mt-16 grid grid-cols-2 gap-12 text-xs font-semibold text-slate-800">
          <div className="text-center space-y-12">
            <div className="space-y-1">
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala Raudhatul Athfal</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold">__________________________</p>
              <p className="text-[10px] text-slate-500">NIP. ______________________</p>
            </div>
          </div>
          <div className="text-center space-y-12">
            <div className="space-y-1">
              <p>Jakarta, {new Date().toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <p className="font-bold">Guru Kelas / Mata Pelajaran</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold">__________________________</p>
              <p className="text-[10px] text-slate-500">NIP. ______________________</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
