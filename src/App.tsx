import React, { useState, useEffect } from "react";
import {
  KBC_TOPICS,
  CAPAIAN_PEMBELAJARAN,
  SAMPLE_RPPH_LIST
} from "./data/kbcData";
import { RpphDocument, KbcTopic, CapaianPembelajaran, AnalisisATP, AnalisisTP, AnalisisKKTP } from "./types";
import KbcReference from "./components/KbcReference";
import AnalisisPembelajaranComponent from "./components/AnalisisPembelajaran";
import KalenderPerangkat from "./components/KalenderPerangkat";
import { Calendar } from "lucide-react";
import {
  Heart,
  BookOpen,
  Sparkles,
  FileText,
  Printer,
  Download,
  Plus,
  Trash2,
  Edit,
  Save,
  Check,
  ChevronRight,
  Info,
  Layers,
  Clock,
  BookMarked,
  UserCheck,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Copy,
  Cloud,
  Share2,
  X,
  ExternalLink,
  Loader2,
  Folder
} from "lucide-react";
import { initAuth, googleSignIn, getAccessToken } from "./lib/firebaseAuth";
import {
  RpphExportData,
  copyToClipboard,
  generateWordDocument,
  exportToPDF,
  saveToGoogleDrive,
  shareDocument,
  isShareSupported
} from "./lib/exportUtils";

export default function App() {
  // Top-level active menu navigation
  const [currentMenu, setCurrentMenu] = useState<"analisis" | "kalender" | "rpph">("analisis");

  // Loaded Analisis CP, TP, ATP, KKTP states for linking
  const [atps, setAtps] = useState<AnalisisATP[]>([]);
  const [tps, setTps] = useState<AnalisisTP[]>([]);
  const [cps, setCps] = useState<any[]>([]);
  const [kktps, setKktps] = useState<AnalisisKKTP[]>([]);

  // Saved documents in localStorage
  const [savedDocs, setSavedDocs] = useState<RpphDocument[]>([]);
  
  // Current active editing document ID
  const [activeId, setActiveId] = useState<string>("sample-buah-kesukaanku");

  // State for form fields (actively edited doc)
  const [fase, setFase] = useState("Fondasi (Usia 4-6 tahun)");
  const [kelompokUsia, setKelompokUsia] = useState("Usia 5-6 tahun");
  const [topik, setTopik] = useState("Kebutuhan Tubuhku");
  const [subTopik, setSubTopik] = useState("Buah Kesukaanku");
  const [alokasiWaktu, setAlokasiWaktu] = useState("2 x 30 menit");
  const [title, setTitle] = useState("RPPH Buah Kesukaanku");

  // Selected KBC Topics and CP
  const [selectedKbcIds, setSelectedKbcIds] = useState<string[]>(["cinta-allah-rasul", "cinta-diri-sesama"]);
  const [selectedCpIds, setSelectedCpIds] = useState<string[]>(["cp-1", "cp-4", "cp-12", "cp-16"]);
  
  // Custom or suggested materials to insert
  const [materiInsersi, setMateriInsersi] = useState<string[]>([
    "Keimanan kepada Allah Swt. (Mensyukuri ciptaan-Nya berupa buah-buahan)",
    "Adab kepada sesama (Bermain bersama teman yang berbeda)"
  ]);
  const [newMateriItem, setNewMateriItem] = useState("");

  // Section A
  const [tujuanPembelajaran, setTujuanPembelajaran] = useState(
    "Setelah mengikuti pembelajaran, anak dapat mengenal benda-benda ciptaan Allah Swt. yang ada di sekitarnya dan dapat bermain bersama teman yang berbeda (gender, ras, suku, agama)."
  );
  const [iktpList, setIktpList] = useState<string[]>([
    "Membedakan ciptaan Allah Swt. dan buatan manusia.",
    "Membuat karya bersama teman."
  ]);
  const [newIktp, setNewIktp] = useState("");

  // Section B
  const [pendahuluanDurasi, setPendahuluanDurasi] = useState("10 menit");
  const [pendahuluanKegiatan, setPendahuluanKegiatan] = useState<string[]>([
    "Mengucapkan salam dan doa bersama sebelum pembelajaran dimulai.",
    "Apersepsi: Membaca buku tentang buah-buahan yang ada di Indonesia.",
    "Menampilkan video/foto tentang buah-buahan yang ada di Indonesia.",
    "Tanya jawab pengalaman anak tentang buah kesukaan."
  ]);
  const [newPendahuluan, setNewPendahuluan] = useState("");

  const [intiDurasi, setIntiDurasi] = useState("40 menit");
  const [ragamMain, setRagamMain] = useState<Array<{ judul: string; deskripsi: string; alatBahan: string }>>([
    {
      judul: "Mengenal Pertumbuhan Pisang",
      deskripsi: "Mengajak anak mengamati pohon pisang di kebun pisang. Guru membiarkan anak mengeksplorasi tentang tekstur pohon, daun, pelepah. Mengajak anak melihat video YouTube tentang pertumbuhan pisang.",
      alatBahan: "Pohon pisang asli, daun, pelepah, link video"
    },
    {
      judul: "Mengenal Berbagai Macam Pisang",
      deskripsi: "Guru mengenalkan berbagai macam pisang. Anak mengamati berbagai macam pisang yang disediakan. Anak-anak berdiskusi tentang kegiatan yang akan dilakukan (merasakan pisang, bermain playdough membuat buah kesukaan, menggambar buah, mengukur buah).",
      alatBahan: "Pisang kepok, pisang raja, pisang ambon, playdough, kertas, krayon"
    },
    {
      judul: "Membangun Toko Buah",
      deskripsi: "Alat dan bahan yang diperlukan: balok, berbagai asesoris yang telah dibuat anak dari playdough, loosepart biji-bijian, kertas, pensil, spidol, gunting.",
      alatBahan: "Balok, playdough, loosepart biji-bijian, kertas, pensil, spidol"
    },
    {
      judul: "Bermain Peran Menjual Buah-Buahan",
      deskripsi: "Alat dan bahan yang diperlukan: berbagai miniatur buah, timbangan, kertas, playdough, biji-bijian.",
      alatBahan: "Miniatur buah, timbangan, playdough, biji-bijian"
    }
  ]);
  const [newRagamJudul, setNewRagamJudul] = useState("");
  const [newRagamDeskripsi, setNewRagamDeskripsi] = useState("");
  const [newRagamAlatBahan, setNewRagamAlatBahan] = useState("");

  const [penutupDurasi, setPenutupDurasi] = useState("10 menit");
  const [penutupKegiatan, setPenutupKegiatan] = useState<string[]>([
    "Membereskan area kegiatan main.",
    "Menguatkan konsep yang telah dibangun anak selama bermain sesuai dengan tujuan pembelajaran.",
    "Memberikan apresiasi/penghargaan atas perilaku positif yang telah dilakukan anak.",
    "Memberikan kesempatan kepada anak untuk mengomunikasikan hasil karya atau pengalaman mainnya kepada teman dan juga guru.",
    "Membuat refleksi bersama anak mengenai keberhasilan atau hal positif yang telah dilakukan dirinya atau teman lain."
  ]);
  const [newPenutup, setNewPenutup] = useState("");

  // Section C
  const [asesmenFormatif, setAsesmenFormatif] = useState("Tanya jawab tentang buah ciptaan Allah Swt. yang ada di sekitar.");
  const [asesmenSumatif, setAsesmenSumatif] = useState<Array<{ iktpText: string; muncul: boolean; catatan: string }>>([
    { iktpText: "Membedakan ciptaan Allah Swt. dan buatan manusia", muncul: false, catatan: "" },
    { iktpText: "Membuat karya bersama teman", muncul: false, catatan: "" },
    { iktpText: "Berkomentar, bercerita menggunakan kosakata yang diingatnya dari bacaan", muncul: false, catatan: "" },
    { iktpText: "Menuliskan ide-ide yang bermakna menggunakan berbagai media (kolase, diorama, maupun loose part)", muncul: false, catatan: "" },
    { iktpText: "Mampu meneladani sifat-sifat para nabi (makan dengan tangan kanan dan duduk)", muncul: false, catatan: "" }
  ]);

  // Deep Learning States
  const [deepMindful, setDeepMindful] = useState("");
  const [deepMeaningful, setDeepMeaningful] = useState("");
  const [deepJoyful, setDeepJoyful] = useState("");
  const [deepPengalamanBelajar, setDeepPengalamanBelajar] = useState<string[]>([]);
  const [deepDimensi, setDeepDimensi] = useState<Array<{ nama: string; deskripsi: string }>>([]);
  const [deepIntegrasiKbcTema, setDeepIntegrasiKbcTema] = useState("");
  const [deepIntegrasiKbcPenjelasan, setDeepIntegrasiKbcPenjelasan] = useState("");
  const [deepKeterkaitanIktp, setDeepKeterkaitanIktp] = useState<Array<{ iktpText: string; pembelajaranMendalam: string[] }>>([]);
  const [deepKegiatanPendahuluanPrinsip, setDeepKegiatanPendahuluanPrinsip] = useState<string[]>([]);
  const [deepKegiatanPendahuluanDimensi, setDeepKegiatanPendahuluanDimensi] = useState<string[]>([]);
  const [deepKegiatanIntiPrinsip, setDeepKegiatanIntiPrinsip] = useState<string[]>([]);
  const [deepKegiatanIntiDimensi, setDeepKegiatanIntiDimensi] = useState<string[]>([]);
  const [deepKegiatanPenutupPrinsip, setDeepKegiatanPenutupPrinsip] = useState<string[]>([]);
  const [deepKegiatanPenutupDimensi, setDeepKegiatanPenutupDimensi] = useState<string[]>([]);
  const [deepAsesmen, setDeepAsesmen] = useState<Array<{ aspek: string; muncul: boolean; catatan: string }>>([]);

  // UI state
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"editor" | "guide">("editor");
  const [showPreview, setShowPreview] = useState(false);

  // Cascading selections states for RPPH Generator connected to Analisis Pembelajaran
  const [rpphSelectedSemester, setRpphSelectedSemester] = useState("Semester 1");
  const [rpphSelectedCpId, setRpphSelectedCpId] = useState("");
  const [rpphSelectedTpId, setRpphSelectedTpId] = useState("");
  const [rpphSelectedAtpId, setRpphSelectedAtpId] = useState("");

  // Validation warning modal state
  const [validationModal, setValidationModal] = useState<{
    isOpen: boolean;
    messages: string[];
    onConfirm: () => void;
  } | null>(null);

  // Export states
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const [driveSuccess, setDriveSuccess] = useState<{ fileId?: string; webViewLink: string; fileName: string } | null>(null);
  const [shareSupported, setShareSupported] = useState(false);

  // Load documents from localStorage on mount
  useEffect(() => {
    setShareSupported(isShareSupported());
    initAuth(
      (user, token) => {
        console.log("User terautentikasi Google Drive:", user.email);
      },
      () => {
        console.log("Pengguna belum terautentikasi Google Drive");
      }
    );

    try {
      const stored = localStorage.getItem("rpph_ra_docs");
      if (stored) {
        const parsed = JSON.parse(stored) as RpphDocument[];
        if (parsed.length > 0) {
          setSavedDocs(parsed);
          // Set sample if not exists
          const hasSample = parsed.some(d => d.id === "sample-buah-kesukaanku");
          if (!hasSample) {
            const updated = [SAMPLE_RPPH_LIST[0], ...parsed];
            setSavedDocs(updated);
            localStorage.setItem("rpph_ra_docs", JSON.stringify(updated));
          }
        } else {
          setSavedDocs(SAMPLE_RPPH_LIST);
          localStorage.setItem("rpph_ra_docs", JSON.stringify(SAMPLE_RPPH_LIST));
        }
      } else {
        setSavedDocs(SAMPLE_RPPH_LIST);
        localStorage.setItem("rpph_ra_docs", JSON.stringify(SAMPLE_RPPH_LIST));
      }
    } catch (e) {
      console.error("Error loading localStorage", e);
      setSavedDocs(SAMPLE_RPPH_LIST);
    }
  }, []);

  // Sync Analisis CP, TP, ATP, KKTP whenever currentMenu is 'rpph' or on mount
  useEffect(() => {
    try {
      const storedAtps = localStorage.getItem("analisis_atp");
      if (storedAtps) setAtps(JSON.parse(storedAtps));

      const storedTps = localStorage.getItem("analisis_tp");
      if (storedTps) setTps(JSON.parse(storedTps));

      const storedCps = localStorage.getItem("analisis_cp");
      if (storedCps) setCps(JSON.parse(storedCps));

      const storedKktps = localStorage.getItem("analisis_kktp");
      if (storedKktps) setKktps(JSON.parse(storedKktps));
    } catch (e) {
      console.error("Gagal memuat data analisis pembelajaran", e);
    }
  }, [currentMenu]);

  // Sync state when activeId changes or when a document is selected
  const loadDocIntoState = (doc: RpphDocument) => {
    setTitle(doc.title);
    setFase(doc.fase);
    setKelompokUsia(doc.kelompokUsia);
    setTopik(doc.topik);
    setSubTopik(doc.subTopik);
    setAlokasiWaktu(doc.alokasiWaktu);
    setSelectedKbcIds(doc.selectedKbcTopics);
    setSelectedCpIds(doc.selectedCps);
    setMateriInsersi(doc.materiInsersi);
    setTujuanPembelajaran(doc.tujuanPembelajaran);
    setIktpList(doc.iktp);
    setPendahuluanDurasi(doc.kegiatanPendahuluan.durasi);
    setPendahuluanKegiatan(doc.kegiatanPendahuluan.kegiatan);
    setIntiDurasi(doc.kegiatanInti.durasi);
    setRagamMain(doc.kegiatanInti.ragamMain);
    setPenutupDurasi(doc.kegiatanPenutup.durasi);
    setPenutupKegiatan(doc.kegiatanPenutup.kegiatan);
    setAsesmenFormatif(doc.asesmenFormatif);
    setAsesmenSumatif(doc.asesmenSumatif);

    // Deep Learning fields loader with robust context-aware fallbacks
    const dl = doc.deepLearning || {
      prinsip: {
        mindful: "Anak-anak diajak memusatkan perhatian pada kegiatan secara tenang, menyadari emosi mereka, dan melakukan pembiasaan baik.",
        meaningful: `Menghubungkan kegiatan ${doc.subTopik || "pembelajaran"} dengan kehidupan nyata anak sehari-hari di rumah atau lingkungan RA.`,
        joyful: "Menciptakan suasana bermain yang menyenangkan, aktif, kreatif, aman, serta memantik rasa ingin tahu alami anak."
      },
      pengalamanBelajar: [
        `Anak mengamati objek terkait ${doc.subTopik || "topik"} secara langsung.`,
        "Anak mengeksplorasi alat dan bahan bermain yang bervariasi.",
        "Anak mencoba, berdiskusi, dan menceritakan pengalaman belajarnya."
      ],
      dimensi: [
        { nama: "Kesadaran Diri", deskripsi: "Anak mengenali perasaan dan mengekspresikan karyanya dengan penuh percaya diri." },
        { nama: "Komunikasi", deskripsi: "Anak menceritakan kembali ide atau hasil karyanya kepada teman dan guru." }
      ],
      integrasiKbc: {
        pilihanTema: "Cinta kepada Allah",
        penjelasan: `Mengarahkan anak untuk bersyukur atas nikmat keindahan lingkungan terkait ${doc.subTopik || "materi"} ciptaan Allah Swt.`
      },
      keterkaitanIktp: (doc.iktp || []).map(text => ({
        iktpText: text,
        pembelajaranMendalam: [
          "Berkesadaran melalui fokus pengerjaan kegiatan.",
          "Komunikasi / Kreativitas dalam merefleksikan hasil belajar."
        ]
      })),
      kegiatanPendahuluan: { prinsip: ["Berkesadaran", "Menggembirakan"], dimensi: ["Kesadaran Diri", "Komunikasi"] },
      kegiatanInti: { prinsip: ["Bermakna", "Menggembirakan"], dimensi: ["Kreativitas", "Kolaborasi", "Berpikir Kritis"] },
      kegiatanPenutup: { prinsip: ["Berkesadaran"], dimensi: ["Refleksi", "Regulasi Diri"] },
      asesmen: [
        { aspek: "Kesadaran diri", muncul: false, catatan: "" },
        { aspek: "Komunikasi", muncul: false, catatan: "" },
        { aspek: "Kolaborasi", muncul: false, catatan: "" },
        { aspek: "Berpikir kritis", muncul: false, catatan: "" },
        { aspek: "Kreativitas", muncul: false, catatan: "" },
        { aspek: "Empati", muncul: false, catatan: "" },
        { aspek: "Regulasi diri", muncul: false, catatan: "" }
      ]
    };

    setDeepMindful(dl.prinsip.mindful);
    setDeepMeaningful(dl.prinsip.meaningful);
    setDeepJoyful(dl.prinsip.joyful);
    setDeepPengalamanBelajar(dl.pengalamanBelajar || []);
    setDeepDimensi(dl.dimensi || []);
    setDeepIntegrasiKbcTema(dl.integrasiKbc.pilihanTema);
    setDeepIntegrasiKbcPenjelasan(dl.integrasiKbc.penjelasan);
    setDeepKeterkaitanIktp(dl.keterkaitanIktp || []);
    setDeepKegiatanPendahuluanPrinsip(dl.kegiatanPendahuluan.prinsip || []);
    setDeepKegiatanPendahuluanDimensi(dl.kegiatanPendahuluan.dimensi || []);
    setDeepKegiatanIntiPrinsip(dl.kegiatanInti.prinsip || []);
    setDeepKegiatanIntiDimensi(dl.kegiatanInti.dimensi || []);
    setDeepKegiatanPenutupPrinsip(dl.kegiatanPenutup.prinsip || []);
    setDeepKegiatanPenutupDimensi(dl.kegiatanPenutup.dimensi || []);
    setDeepAsesmen(dl.asesmen || []);
  };

  useEffect(() => {
    const doc = savedDocs.find(d => d.id === activeId);
    if (doc) {
      loadDocIntoState(doc);
    }
  }, [activeId, savedDocs]);

  // Quick suggestion of CPs and Materi Insersi based on checked KBC Topics
  useEffect(() => {
    // If user changes KBC topics, we can show matching materials, but let's make it fully interactive!
  }, [selectedKbcIds]);

  // Handle Save
  const saveCurrentDocument = () => {
    const updatedDoc: RpphDocument = {
      id: activeId,
      title,
      fase,
      kelompokUsia,
      topik,
      subTopik,
      alokasiWaktu,
      selectedKbcTopics: selectedKbcIds,
      selectedCps: selectedCpIds,
      materiInsersi,
      tujuanPembelajaran,
      iktp: iktpList,
      kegiatanPendahuluan: {
        durasi: pendahuluanDurasi,
        kegiatan: pendahuluanKegiatan
      },
      kegiatanInti: {
        durasi: intiDurasi,
        ragamMain: ragamMain
      },
      kegiatanPenutup: {
        durasi: penutupDurasi,
        kegiatan: penutupKegiatan
      },
      asesmenFormatif,
      asesmenSumatif,
      deepLearning: {
        prinsip: {
          mindful: deepMindful,
          meaningful: deepMeaningful,
          joyful: deepJoyful
        },
        pengalamanBelajar: deepPengalamanBelajar,
        dimensi: deepDimensi,
        integrasiKbc: {
          pilihanTema: deepIntegrasiKbcTema,
          penjelasan: deepIntegrasiKbcPenjelasan
        },
        keterkaitanIktp: deepKeterkaitanIktp,
        kegiatanPendahuluan: {
          prinsip: deepKegiatanPendahuluanPrinsip,
          dimensi: deepKegiatanPendahuluanDimensi
        },
        kegiatanInti: {
          prinsip: deepKegiatanIntiPrinsip,
          dimensi: deepKegiatanIntiDimensi
        },
        kegiatanPenutup: {
          prinsip: deepKegiatanPenutupPrinsip,
          dimensi: deepKegiatanPenutupDimensi
        },
        asesmen: deepAsesmen
      },
      createdAt: new Date().toISOString()
    };

    const newDocs = savedDocs.map(d => d.id === activeId ? updatedDoc : d);
    
    // If it's a new unsaved one
    if (!savedDocs.some(d => d.id === activeId)) {
      newDocs.push(updatedDoc);
    }

    setSavedDocs(newDocs);
    localStorage.setItem("rpph_ra_docs", JSON.stringify(newDocs));
    showSuccessToast("Dokumen RPPH berhasil disimpan!");
  };

  // Helper toasts
  const showSuccessToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const showErrorToast = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  // Handler to link ATP to RPPH and auto-fill all required data fields
  const handleSelectAtpForRpph = (atpId: string) => {
    if (!atpId) return;
    const selectedAtp = atps.find(a => a.id === atpId);
    if (!selectedAtp) return;

    // 1. Set Identitas
    if (selectedAtp.temaKbc) setTopik(selectedAtp.temaKbc);
    if (selectedAtp.namaAtp || selectedAtp.text) {
      setSubTopik(selectedAtp.namaAtp || selectedAtp.text || "");
      setTitle(`RPPH ${selectedAtp.namaAtp || selectedAtp.text}`);
    }
    
    // 2. Set Alokasi Waktu
    if (selectedAtp.estimasiMinggu && selectedAtp.estimasiPertemuan) {
      setAlokasiWaktu(`${selectedAtp.estimasiMinggu} (${selectedAtp.estimasiPertemuan})`);
    }

    // 3. Match KBC Topics (using our intelligent matcher)
    const matchedKbc = [];
    const textToSearch = `${selectedAtp.nilaiCinta || ""} ${selectedAtp.temaKbc || ""} ${selectedAtp.materi || ""}`.toLowerCase();
    if (textToSearch.includes("lingkungan") || textToSearch.includes("bumi") || textToSearch.includes("alam")) {
      matchedKbc.push("cinta-lingkungan");
    }
    if (textToSearch.includes("allah") || textToSearch.includes("rasul") || textToSearch.includes("iman") || textToSearch.includes("ibadah") || textToSearch.includes("agama") || textToSearch.includes("syukur")) {
      matchedKbc.push("cinta-allah-rasul");
    }
    if (textToSearch.includes("ilmu") || textToSearch.includes("belajar") || textToSearch.includes("pikir") || textToSearch.includes("literasi") || textToSearch.includes("teknologi")) {
      matchedKbc.push("cinta-ilmu");
    }
    if (textToSearch.includes("diri") || textToSearch.includes("sesama") || textToSearch.includes("teman") || textToSearch.includes("sosial") || textToSearch.includes("orang") || textToSearch.includes("adab")) {
      matchedKbc.push("cinta-diri-sesama");
    }
    if (textToSearch.includes("tanah air") || textToSearch.includes("bangsa") || textToSearch.includes("negara") || textToSearch.includes("budaya") || textToSearch.includes("suku")) {
      matchedKbc.push("cinta-tanah-air");
    }
    const finalKbcs = matchedKbc.length > 0 ? matchedKbc : ["cinta-allah-rasul", "cinta-diri-sesama"];
    setSelectedKbcIds(finalKbcs);

    // 4. Set Materi KBC Insersi
    const newMateri = [];
    if (selectedAtp.nilaiCinta) newMateri.push(selectedAtp.nilaiCinta);
    if (selectedAtp.materi) newMateri.push(`Materi: ${selectedAtp.materi}`);
    if (selectedAtp.kompetensi) newMateri.push(`Kompetensi: ${selectedAtp.kompetensi}`);
    setMateriInsersi(newMateri.length > 0 ? newMateri : ["Nilai KBC: Cinta kepada Lingkungan"]);

    // 5. Match and set CPs based on associated TPs
    const linkedTpIds = selectedAtp.tpIds || (selectedAtp.tpId ? [selectedAtp.tpId] : []);
    const associatedCpsSet = new Set<string>();
    linkedTpIds.forEach(tpId => {
      const tp = tps.find(t => t.id === tpId);
      if (tp && tp.cpId) {
        associatedCpsSet.add(tp.cpId);
      }
    });
    const matchedCps = Array.from(associatedCpsSet);
    setSelectedCpIds(matchedCps.length > 0 ? matchedCps : ["cp-1"]);

    // 6. Set Tujuan Pembelajaran
    setTujuanPembelajaran(selectedAtp.text || selectedAtp.namaAtp || "");

    // 7. Map KKTP to IKTP
    const associatedKktpList = kktps.filter(k => k.atpId === selectedAtp.id).map(k => k.kriteria);
    let finalIktps: string[] = [];
    if (associatedKktpList.length > 0) {
      finalIktps = associatedKktpList;
    } else {
      const defaultIktp = [];
      if (selectedAtp.kompetensi) defaultIktp.push(`Anak mampu menunjukkan kompetensi: ${selectedAtp.kompetensi}`);
      if (selectedAtp.materi) defaultIktp.push(`Anak dapat mengeksplorasi materi: ${selectedAtp.materi}`);
      finalIktps = defaultIktp.length > 0 ? defaultIktp : ["Mampu berpartisipasi aktif dalam kegiatan bermain."];
    }
    setIktpList(finalIktps);
    setAsesmenSumatif(finalIktps.map(item => ({
      iktpText: item,
      muncul: false,
      catatan: ""
    })));

    // 8. Set Deep Learning
    const mindfulDetail = selectedAtp.prinsipDeepLearning === "Berkesadaran (Mindful)" && selectedAtp.pengalamanBelajar
      ? `Anak melakukan kegiatan dengan kesadaran penuh (mindful) melalui: ${selectedAtp.pengalamanBelajar}`
      : "Anak diajak memusatkan perhatian pada kegiatan secara tenang, menyadari emosi mereka, dan melakukan pembiasaan baik.";
    setDeepMindful(mindfulDetail);

    const meaningfulDetail = selectedAtp.prinsipDeepLearning === "Bermakna (Meaningful)" && selectedAtp.pengalamanBelajar
      ? `Pembelajaran bermakna (meaningful) diimplementasikan melalui: ${selectedAtp.pengalamanBelajar}`
      : `Menghubungkan kegiatan ${selectedAtp.namaAtp || "pembelajaran"} dengan kehidupan nyata anak sehari-hari di rumah atau lingkungan RA.`;
    setDeepMeaningful(meaningfulDetail);

    const joyfulDetail = selectedAtp.prinsipDeepLearning === "Menggembirakan (Joyful)" && selectedAtp.pengalamanBelajar
      ? `Pembelajaran menggembirakan (joyful) diimplementasikan melalui: ${selectedAtp.pengalamanBelajar}`
      : "Menciptakan suasana bermain yang menyenangkan, aktif, kreatif, aman, serta memantik rasa ingin tahu alami anak.";
    setDeepJoyful(joyfulDetail);

    if (selectedAtp.pengalamanBelajar) {
      setDeepPengalamanBelajar([selectedAtp.pengalamanBelajar]);
    } else {
      setDeepPengalamanBelajar([
        `Anak mengamati objek terkait ${selectedAtp.namaAtp || "topik"} secara langsung.`,
        "Anak mengeksplorasi alat dan bahan bermain yang bervariasi."
      ]);
    }

    const dimensiNama = selectedAtp.dimensiDeepLearning || "Berpikir Kritis";
    setDeepDimensi([
      { nama: dimensiNama, deskripsi: `Mendorong anak mengembangkan kemampuan ${dimensiNama.toLowerCase()} melalui kegiatan bermain eksploratif.` }
    ]);

    setDeepIntegrasiKbcTema(selectedAtp.temaKbc || "");
    setDeepIntegrasiKbcPenjelasan(selectedAtp.nilaiCinta ? `Mengarahkan anak untuk meneladani nilai cinta: ${selectedAtp.nilaiCinta}` : "");

    // 9. Update current active document immediately
    const doc = savedDocs.find(d => d.id === activeId);
    if (doc) {
      const updatedDoc: RpphDocument = {
        ...doc,
        topik: selectedAtp.temaKbc || topik,
        subTopik: selectedAtp.namaAtp || selectedAtp.text || subTopik,
        title: `RPPH ${selectedAtp.namaAtp || selectedAtp.text}`,
        alokasiWaktu: selectedAtp.estimasiMinggu && selectedAtp.estimasiPertemuan ? `${selectedAtp.estimasiMinggu} (${selectedAtp.estimasiPertemuan})` : alokasiWaktu,
        selectedKbcTopics: finalKbcs,
        materiInsersi: newMateri.length > 0 ? newMateri : ["Nilai KBC: Cinta kepada Lingkungan"],
        selectedCps: matchedCps.length > 0 ? matchedCps : ["cp-1"],
        tujuanPembelajaran: selectedAtp.text || selectedAtp.namaAtp || "",
        iktp: finalIktps,
        deepLearning: {
          prinsip: {
            mindful: mindfulDetail,
            meaningful: meaningfulDetail,
            joyful: joyfulDetail
          },
          pengalamanBelajar: selectedAtp.pengalamanBelajar ? [selectedAtp.pengalamanBelajar] : [
            `Anak mengamati objek terkait ${selectedAtp.namaAtp || "topik"} secara langsung.`,
            "Anak mengeksplorasi alat dan bahan bermain yang bervariasi."
          ],
          dimensi: [
            { nama: dimensiNama, deskripsi: `Mendorong anak mengembangkan kemampuan ${dimensiNama.toLowerCase()} melalui kegiatan bermain eksploratif.` }
          ],
          integrasiKbc: {
            pilihanTema: selectedAtp.temaKbc || "",
            penjelasan: selectedAtp.nilaiCinta ? `Mengarahkan anak untuk meneladani nilai cinta: ${selectedAtp.nilaiCinta}` : ""
          },
          keterkaitanIktp: finalIktps.map(text => ({
            iktpText: text,
            pembelajaranMendalam: [
              "Berkesadaran melalui fokus pengerjaan kegiatan.",
              "Komunikasi / Kreativitas dalam merefleksikan hasil belajar."
            ]
          })),
          kegiatanPendahuluan: { prinsip: ["Berkesadaran", "Menggembirakan"], dimensi: ["Kesadaran Diri", "Komunikasi"] },
          kegiatanInti: { prinsip: ["Bermakna", "Menggembirakan"], dimensi: ["Kreativitas", "Kolaborasi", "Berpikir Kritis"] },
          kegiatanPenutup: { prinsip: ["Berkesadaran"], dimensi: ["Refleksi", "Regulasi Diri"] },
          asesmen: [
            { aspek: "Kesadaran diri", muncul: false, catatan: "" },
            { aspek: "Komunikasi", muncul: false, catatan: "" },
            { aspek: "Kolaborasi", muncul: false, catatan: "" },
            { aspek: "Berpikir kritis", muncul: false, catatan: "" },
            { aspek: "Kreativitas", muncul: false, catatan: "" },
            { aspek: "Empati", muncul: false, catatan: "" },
            { aspek: "Regulasi diri", muncul: false, catatan: "" }
          ]
        }
      };
      const newDocs = savedDocs.map(d => d.id === activeId ? updatedDoc : d);
      setSavedDocs(newDocs);
      localStorage.setItem("rpph_ra_docs", JSON.stringify(newDocs));
    }

    showSuccessToast("🔌 Berhasil memuat data dari Alur Tujuan Pembelajaran (ATP) hasil Analisis!");
  };

  // Create a brand new document template
  const createNewRpph = () => {
    const newId = "rpph-" + Date.now();
    const newDoc: RpphDocument = {
      id: newId,
      title: "RPPH Baru - " + new Date().toLocaleDateString("id-ID"),
      fase: "Fondasi (Usia 4-6 tahun)",
      kelompokUsia: "Usia 5-6 tahun",
      topik: "Alam Semesta",
      subTopik: "Benda Langit",
      alokasiWaktu: "2 x 30 menit",
      selectedKbcTopics: ["cinta-allah-rasul"],
      selectedCps: ["cp-1"],
      materiInsersi: ["Keimanan dan ketakwaan kepada Allah Swt."],
      tujuanPembelajaran: "Setelah mengikuti pembelajaran, anak dapat mengenal ciptaan Allah Swt. dan menyebutkan benda-benda di langit.",
      iktp: ["Menyebutkan benda langit ciptaan Allah Swt.", "Menggambar bentuk bintang sederhana."],
      kegiatanPendahuluan: {
        durasi: "10 menit",
        kegiatan: [
          "Salam hangat dan doa sebelum belajar.",
          "Menyanyikan lagu 'Bintang Kecil' bersama.",
          "Apersepsi foto pemandangan langit malam."
        ]
      },
      kegiatanInti: {
        durasi: "40 menit",
        ragamMain: [
          {
            judul: "Kolase Bintang Kejora",
            deskripsi: "Anak-anak menempelkan bahan alam/loose parts seperti biji jagung atau potongan kertas emas pada pola bintang.",
            alatBahan: "Kertas gambar pola bintang, lem, biji jagung, loose parts kuning"
          }
        ]
      },
      kegiatanPenutup: {
        durasi: "10 menit",
        kegiatan: [
          "Beres-beres bersama.",
          "Refleksi perasaan anak saat menyusun bintang.",
          "Doa penutup majelis."
        ]
      },
      asesmenFormatif: "Tanya jawab lisan tentang bintang ciptaan siapa.",
      asesmenSumatif: [
        { iktpText: "Menyebutkan benda langit ciptaan Allah Swt.", muncul: false, catatan: "" },
        { iktpText: "Menggambar bentuk bintang sederhana", muncul: false, catatan: "" }
      ],
      createdAt: new Date().toISOString()
    };

    const updated = [newDoc, ...savedDocs];
    setSavedDocs(updated);
    localStorage.setItem("rpph_ra_docs", JSON.stringify(updated));
    setActiveId(newId);
    showSuccessToast("Draft baru berhasil dibuat!");
  };

  // Delete a document
  const deleteRpph = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Apakah Anda yakin ingin menghapus draft RPPH ini?")) {
      const filtered = savedDocs.filter(d => d.id !== id);
      setSavedDocs(filtered);
      localStorage.setItem("rpph_ra_docs", JSON.stringify(filtered));
      if (activeId === id) {
        if (filtered.length > 0) {
          setActiveId(filtered[0].id);
        } else {
          // If empty, restore defaults
          setSavedDocs(SAMPLE_RPPH_LIST);
          localStorage.setItem("rpph_ra_docs", JSON.stringify(SAMPLE_RPPH_LIST));
          setActiveId(SAMPLE_RPPH_LIST[0].id);
        }
      }
      showSuccessToast("RPPH berhasil dihapus.");
    }
  };

  // Auto generate with Gemini API server route or local fallback if service is unavailable
  const generateWithAi = async () => {
    if (!topik || !subTopik) {
      showErrorToast("Harap isi nama Topik dan Sub Topik terlebih dahulu.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);

    // Fallback generator function
    const generateLocalFallback = () => {
      const hasAllahRasul = selectedKbcIds.includes("cinta-allah-rasul");
      const hasIlmu = selectedKbcIds.includes("cinta-ilmu");
      const hasLingkungan = selectedKbcIds.includes("cinta-lingkungan");
      const hasDiriSesama = selectedKbcIds.includes("cinta-diri-sesama");
      const hasTanahAir = selectedKbcIds.includes("cinta-tanah-air");

      const tujuan = `Setelah mengikuti pembelajaran dengan topik ${topik} (${subTopik}), anak dapat mengenal kebesaran Allah Swt. melalui ciptaan-Nya, mengeksplorasi kegiatan main secara kreatif, dan membiasakan perilaku kasih sayang sesuai nilai Kurikulum Berbasis Cinta.`;

      const iktps = [
        `Menunjukkan rasa ingin tahu tentang topik ${subTopik} melalui eksplorasi aktif.`,
        `Bekerja sama membuat karya kreatif bersama teman dengan sikap saling menghargai.`
      ];
      if (hasAllahRasul) {
        iktps.unshift(`Mengenal dan menyayangi makhluk hidup ciptaan Allah Swt. dalam kegiatan sehari-hari.`);
      } else if (hasLingkungan) {
        iktps.unshift(`Menunjukkan sikap peduli dan menjaga kebersihan lingkungan main bersama-sama.`);
      }

      const pendahuluan = [
        "Mengucapkan salam hangat, berdoa bersama sebelum belajar, dan membiasakan pembacaan Asmaul Husna.",
        `Apersepsi: Guru mengajak anak berdiskusi tentang ${subTopik} menggunakan media nyata atau gambar menarik.`,
        `Tanya jawab pemantik tentang pengalaman anak berkaitan dengan ${subTopik}.`,
        "Ice breaking interaktif (bernyanyi lagu bertema kasih sayang atau melakukan tepuk ceria)."
      ];

      const ragam = [];

      ragam.push({
        judul: `Eksplorasi Saintifik: Mengamati ${subTopik}`,
        deskripsi: `Anak diajak mengamati secara langsung, menyentuh, merasakan tekstur, atau mencium bau dari ${subTopik}. Guru menstimulasi nalar kritis anak dengan mengajukan pertanyaan terbuka (mengapa, bagaimana).`,
        alatBahan: `${subTopik} asli atau miniatur gambar detail, kaca pembesar anak, baki eksplorasi.`
      });

      ragam.push({
        judul: `Sentra Seni: Kreasi Karya ${subTopik}`,
        deskripsi: `Anak bebas mengekspresikan karyanya dengan membuat replika atau gambar ${subTopik} menggunakan playdough, krayon warna-warni, atau menempel bahan-bahan alam (kolase).`,
        alatBahan: `Kertas gambar berpola, lem ramah anak, krayon, playdough non-toksik, pasir warna.`
      });

      ragam.push({
        judul: `Area Balok & Loose Parts: Konstruksi Kreatif`,
        deskripsi: `Anak diajak bekerja sama dengan temannya menggunakan balok kayu atau aneka loose parts untuk membuat kandang, kebun, atau tempat penyimpanan objek ${subTopik}.`,
        alatBahan: `Balok kayu warna-warni, ruji kayu, biji-bijian loose parts, daun kering, kepingan batu kecil.`
      });

      if (hasDiriSesama) {
        ragam.push({
          judul: `Bermain Peran: Saling Berbagi ${subTopik}`,
          deskripsi: `Anak memainkan peran (misal sebagai pedagang, pembeli, atau sahabat) yang berbagi hasil karya ${subTopik} secara santun, mengantre giliran, dan menggunakan kata tolong & terima kasih.`,
          alatBahan: `Kostum peran mini, timbangan plastik mainan, keranjang buah/mainan, uang mainan kertas.`
        });
      } else {
        ragam.push({
          judul: `Sains Eksperimen: Keajaiban Warna ${subTopik}`,
          deskripsi: `Anak melakukan percobaan warna atau perubahan zat sederhana yang terinspirasi dari warna atau sifat ${subTopik} untuk membangkitkan pemikiran kreatif.`,
          alatBahan: `Gelas plastik bening, air bersih, pewarna makanan, kuas, pipet tetes plastik.`
        });
      }

      const penutup = [
        "Membereskan area main bersama-sama sebagai bentuk tanggung jawab pribadi dan sosial.",
        `Guru memberikan penguatan materi tentang ${subTopik} yang telah ditemukan anak saat bermain.`,
        "Apresiasi penuh kasih sayang terhadap karya seni dan perilaku positif seluruh anak.",
        "Refleksi perasaan anak: mempersilakan anak menceritakan bagian main yang paling disukainya.",
        "Membaca doa penutup majelis bersama-sama dan diakhiri dengan salam hangat."
      ];

      const formatif = `Tanya jawab lisan santai mengenai ciptaan Allah Swt. ${subTopik} dan observasi langsung adab kasih sayang selama anak bermain.`;

      const sumatif = iktps.map(text => ({
        iktpText: text,
        muncul: false,
        catatan: ""
      }));

      const localDl = {
        prinsip: {
          mindful: `Anak-anak diajak mengamati ${subTopik} secara fokus, menyentuh dan merasakan keunikan fisiknya dengan tenang, serta mengagumi keindahan ciptaan Allah Swt.`,
          meaningful: `Mengaitkan materi ${subTopik} dengan pengalaman makan, melihat, atau beraktivitas bersama keluarga di rumah sehingga pembelajaran lebih aplikatif.`,
          joyful: `Menyanyi lagu ceria bertema ${subTopik}, mengeksplorasi ragam main dengan bebas, gembira, kolaboratif, serta tanpa rasa takut salah.`
        },
        pengalamanBelajar: [
          `Anak mengamati wujud fisik ${subTopik} menggunakan seluruh panca indra.`,
          `Anak meraba, mengukur, atau membandingkan karakteristik ${subTopik} dengan benda lain.`,
          `Anak merancang karya kreatif terinspirasi dari bentuk atau fungsi ${subTopik}.`,
          `Anak berdiskusi santun dan saling membagi bahan bermain saat menyelesaikan tantangan kelompok.`,
          `Anak mengungkapkan perasaannya selama kegiatan bermain secara percaya diri.`
        ],
        dimensi: [
          { nama: "Kesadaran Diri", deskripsi: "Anak menyadari perasaannya dan dengan mandiri memilih alat main sesuai kesukaannya." },
          { nama: "Kolaborasi", deskripsi: "Anak bergotong-royong dengan teman dalam kelompok untuk menyelesaikan aktivitas ragam main." },
          { nama: "Berpikir Kritis", deskripsi: "Anak membandingkan perbedaan warna, bentuk, atau tekstur dari objek eksplorasi." }
        ],
        integrasiKbc: {
          pilihanTema: selectedKbcIds.map(id => KBC_TOPICS.find(t => t.id === id)?.name).filter(Boolean).join(", ") || "Cinta kepada Allah",
          penjelasan: `Membiasakan sikap peduli, santun, dan rasa syukur atas manfaat ${subTopik} dalam kehidupan sehari-hari sebagai bukti kasih sayang Sang Pencipta.`
        },
        keterkaitanIktp: iktps.map(text => ({
          iktpText: text,
          pembelajaranMendalam: [
            "Berkesadaran melalui kegiatan fokus menyimak penjelasan guru dan aktif menyentuh objek pengamatan asli.",
            "Berpikir Kritis melalui perbandingan sifat fisik dan penyampaian kesimpulan sederhana."
          ]
        })),
        kegiatanPendahuluan: { prinsip: ["Berkesadaran", "Menggembirakan"], dimensi: ["Kesadaran Diri", "Komunikasi"] },
        kegiatanInti: { prinsip: ["Bermakna", "Menggembirakan"], dimensi: ["Kreativitas", "Kolaborasi", "Berpikir Kritis"] },
        kegiatanPenutup: { prinsip: ["Berkesadaran"], dimensi: ["Refleksi", "Regulasi Diri"] },
        asesmen: [
          { aspek: "Kesadaran diri", muncul: false, catatan: "" },
          { aspek: "Komunikasi", muncul: false, catatan: "" },
          { aspek: "Kolaborasi", muncul: false, catatan: "" },
          { aspek: "Berpikir kritis", muncul: false, catatan: "" },
          { aspek: "Kreativitas", muncul: false, catatan: "" },
          { aspek: "Empati", muncul: false, catatan: "" },
          { aspek: "Regulasi diri", muncul: false, catatan: "" }
        ]
      };

      setTujuanPembelajaran(tujuan);
      setIktpList(iktps);
      setPendahuluanDurasi("10 menit");
      setPendahuluanKegiatan(pendahuluan);
      setIntiDurasi("40 menit");
      setRagamMain(ragam);
      setPenutupDurasi("10 menit");
      setPenutupKegiatan(penutup);
      setAsesmenFormatif(formatif);
      setAsesmenSumatif(sumatif);

      setDeepMindful(localDl.prinsip.mindful);
      setDeepMeaningful(localDl.prinsip.meaningful);
      setDeepJoyful(localDl.prinsip.joyful);
      setDeepPengalamanBelajar(localDl.pengalamanBelajar);
      setDeepDimensi(localDl.dimensi);
      setDeepIntegrasiKbcTema(localDl.integrasiKbc.pilihanTema);
      setDeepIntegrasiKbcPenjelasan(localDl.integrasiKbc.penjelasan);
      setDeepKeterkaitanIktp(localDl.keterkaitanIktp);
      setDeepKegiatanPendahuluanPrinsip(localDl.kegiatanPendahuluan.prinsip);
      setDeepKegiatanPendahuluanDimensi(localDl.kegiatanPendahuluan.dimensi);
      setDeepKegiatanIntiPrinsip(localDl.kegiatanInti.prinsip);
      setDeepKegiatanIntiDimensi(localDl.kegiatanInti.dimensi);
      setDeepKegiatanPenutupPrinsip(localDl.kegiatanPenutup.prinsip);
      setDeepKegiatanPenutupDimensi(localDl.kegiatanPenutup.dimensi);
      setDeepAsesmen(localDl.asesmen);

      setShowPreview(true);
    };

    try {
      const response = await fetch("/api/generate-rpph", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fase,
          kelompokUsia,
          topik,
          subTopik,
          selectedKbcTopics: selectedKbcIds.map(id => KBC_TOPICS.find(t => t.id === id)?.name || id),
          materiInsersi,
          selectedCps: selectedCpIds.map(id => CAPAIAN_PEMBELAJARAN.find(cp => cp.id === id)?.text || id),
          alokasiWaktu,
          tujuanPembelajaran,
          iktp: iktpList,
          deepLearningPrinsip: {
            mindful: deepMindful,
            meaningful: deepMeaningful,
            joyful: deepJoyful
          },
          deepLearningPengalamanBelajar: deepPengalamanBelajar,
          deepLearningDimensi: deepDimensi
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Gagal menyusun dari server.");
      }

      const data = await response.json();

      // Update state with Gemini suggestions
      setTujuanPembelajaran(data.tujuanPembelajaran);
      setIktpList(data.iktp || []);
      setPendahuluanDurasi(data.kegiatanPendahuluan?.durasi || "10 menit");
      setPendahuluanKegiatan(data.kegiatanPendahuluan?.kegiatan || []);
      setIntiDurasi(data.kegiatanInti?.durasi || "40 menit");
      setRagamMain(data.kegiatanInti?.ragamMain || []);
      setPenutupDurasi(data.kegiatanPenutup?.durasi || "10 menit");
      setPenutupKegiatan(data.kegiatanPenutup?.kegiatan || []);
      setAsesmenFormatif(data.asesmenFormatif || "");
      setAsesmenSumatif(data.asesmenSumatif || []);

      const aiDl = data.deepLearning || {
        prinsip: {
          mindful: `Anak-anak diajak mengamati ${subTopik} secara fokus, menyentuh dan merasakan keunikan fisiknya dengan tenang, serta mengagumi keindahan ciptaan Allah Swt.`,
          meaningful: `Mengaitkan materi ${subTopik} dengan pengalaman makan, melihat, atau beraktivitas bersama keluarga di rumah sehingga pembelajaran lebih aplikatif.`,
          joyful: `Menyanyi lagu ceria bertema ${subTopik}, mengeksplorasi ragam main dengan bebas, gembira, kolaboratif, serta tanpa rasa takut salah.`
        },
        pengalamanBelajar: [
          `Anak mengamati wujud fisik ${subTopik} menggunakan seluruh panca indra.`,
          `Anak meraba, mengukur, atau membandingkan karakteristik ${subTopik} dengan benda lain.`,
          `Anak merancang karya kreatif terinspirasi dari bentuk atau fungsi ${subTopik}.`,
          `Anak berdiskusi santun dan saling membagi bahan bermain saat menyelesaikan tantangan kelompok.`,
          `Anak mengungkapkan perasaannya selama kegiatan bermain secara percaya diri.`
        ],
        dimensi: [
          { nama: "Kesadaran Diri", deskripsi: "Anak menyadari perasaannya dan dengan mandiri memilih alat main sesuai kesukaannya." },
          { nama: "Kolaborasi", deskripsi: "Anak bergotong-royong dengan teman dalam kelompok untuk menyelesaikan aktivitas ragam main." },
          { nama: "Berpikir Kritis", deskripsi: "Anak membandingkan perbedaan warna, bentuk, atau tekstur dari objek eksplorasi." }
        ],
        integrasiKbc: {
          pilihanTema: selectedKbcIds.map(id => KBC_TOPICS.find(t => t.id === id)?.name).filter(Boolean).join(", ") || "Cinta kepada Allah",
          penjelasan: `Membiasakan sikap peduli, santun, dan rasa syukur atas manfaat ${subTopik} dalam kehidupan sehari-hari sebagai bukti kasih sayang Sang Pencipta.`
        },
        keterkaitanIktp: (data.iktp || []).map((text: string) => ({
          iktpText: text,
          pembelajaranMendalam: [
            "Berkesadaran melalui fokus pengerjaan kegiatan.",
            "Berpikir Kritis melalui perbandingan sifat fisik."
          ]
        })),
        kegiatanPendahuluan: { prinsip: ["Berkesadaran", "Menggembirakan"], dimensi: ["Kesadaran Diri", "Komunikasi"] },
        kegiatanInti: { prinsip: ["Bermakna", "Menggembirakan"], dimensi: ["Kreativitas", "Kolaborasi", "Berpikir Kritis"] },
        kegiatanPenutup: { prinsip: ["Berkesadaran"], dimensi: ["Refleksi", "Regulasi Diri"] },
        asesmen: [
          { aspek: "Kesadaran diri", muncul: false, catatan: "" },
          { aspek: "Komunikasi", muncul: false, catatan: "" },
          { aspek: "Kolaborasi", muncul: false, catatan: "" },
          { aspek: "Berpikir kritis", muncul: false, catatan: "" },
          { aspek: "Kreativitas", muncul: false, catatan: "" },
          { aspek: "Empati", muncul: false, catatan: "" },
          { aspek: "Regulasi diri", muncul: false, catatan: "" }
        ]
      };

      setDeepMindful(aiDl.prinsip?.mindful || "Anak-anak diajak memusatkan perhatian pada kegiatan secara tenang.");
      setDeepMeaningful(aiDl.prinsip?.meaningful || `Menghubungkan kegiatan ${subTopik} dengan kehidupan nyata anak.`);
      setDeepJoyful(aiDl.prinsip?.joyful || "Menciptakan suasana bermain yang menyenangkan dan aman.");
      setDeepPengalamanBelajar(aiDl.pengalamanBelajar || []);
      setDeepDimensi(aiDl.dimensi || []);
      setDeepIntegrasiKbcTema(aiDl.integrasiKbc?.pilihanTema || "Cinta kepada Allah");
      setDeepIntegrasiKbcPenjelasan(aiDl.integrasiKbc?.penjelasan || "");
      setDeepKeterkaitanIktp(aiDl.keterkaitanIktp || []);
      setDeepKegiatanPendahuluanPrinsip(aiDl.kegiatanPendahuluan?.prinsip || []);
      setDeepKegiatanPendahuluanDimensi(aiDl.kegiatanPendahuluan?.dimensi || []);
      setDeepKegiatanIntiPrinsip(aiDl.kegiatanInti?.prinsip || []);
      setDeepKegiatanIntiDimensi(aiDl.kegiatanInti?.dimensi || []);
      setDeepKegiatanPenutupPrinsip(aiDl.kegiatanPenutup?.prinsip || []);
      setDeepKegiatanPenutupDimensi(aiDl.kegiatanPenutup?.dimensi || []);
      setDeepAsesmen(aiDl.asesmen || [
        { aspek: "Kesadaran diri", muncul: false, catatan: "" },
        { aspek: "Komunikasi", muncul: false, catatan: "" },
        { aspek: "Kolaborasi", muncul: false, catatan: "" },
        { aspek: "Berpikir kritis", muncul: false, catatan: "" },
        { aspek: "Kreativitas", muncul: false, catatan: "" },
        { aspek: "Empati", muncul: false, catatan: "" },
        { aspek: "Regulasi diri", muncul: false, catatan: "" }
      ]);

      setShowPreview(true);
      showSuccessToast("Penyusunan dengan AI selesai! Silakan periksa hasil pratinjau.");
    } catch (err: any) {
      console.warn("AI generation failed, launching smart local fallback:", err);
      // Execute the high-quality local generator fallback
      generateLocalFallback();
      showSuccessToast("Model AI sedang sibuk (Permintaan Tinggi). Penyusun Cerdas Lokal telah berhasil menyusun draf RPPH berkualitas tinggi untuk Anda!");
    } finally {
      setIsGenerating(false);
    }
  };

  // Add Item Helpers
  const addMateriItem = () => {
    if (newMateriItem.trim()) {
      setMateriInsersi([...materiInsersi, newMateriItem.trim()]);
      setNewMateriItem("");
    }
  };

  const removeMateriItem = (idx: number) => {
    setMateriInsersi(materiInsersi.filter((_, i) => i !== idx));
  };

  const addIktpItem = () => {
    if (newIktp.trim()) {
      const text = newIktp.trim();
      setIktpList([...iktpList, text]);
      // Sync into sumatif
      setAsesmenSumatif([...asesmenSumatif, { iktpText: text, muncul: false, catatan: "" }]);
      setNewIktp("");
    }
  };

  const removeIktpItem = (idx: number) => {
    const textToRemove = iktpList[idx];
    setIktpList(iktpList.filter((_, i) => i !== idx));
    setAsesmenSumatif(asesmenSumatif.filter(item => item.iktpText !== textToRemove));
  };

  const addPendahuluanItem = () => {
    if (newPendahuluan.trim()) {
      setPendahuluanKegiatan([...pendahuluanKegiatan, newPendahuluan.trim()]);
      setNewPendahuluan("");
    }
  };

  const removePendahuluanItem = (idx: number) => {
    setPendahuluanKegiatan(pendahuluanKegiatan.filter((_, i) => i !== idx));
  };

  const addPenutupItem = () => {
    if (newPenutup.trim()) {
      setPenutupKegiatan([...penutupKegiatan, newPenutup.trim()]);
      setNewPenutup("");
    }
  };

  const removePenutupItem = (idx: number) => {
    setPenutupKegiatan(penutupKegiatan.filter((_, i) => i !== idx));
  };

  const addRagamMainItem = () => {
    if (newRagamJudul.trim() && newRagamDeskripsi.trim()) {
      setRagamMain([
        ...ragamMain,
        {
          judul: newRagamJudul.trim(),
          deskripsi: newRagamDeskripsi.trim(),
          alatBahan: newRagamAlatBahan.trim() || "Sesuai kebutuhan"
        }
      ]);
      setNewRagamJudul("");
      setNewRagamDeskripsi("");
      setNewRagamAlatBahan("");
    }
  };

  const removeRagamMainItem = (idx: number) => {
    setRagamMain(ragamMain.filter((_, i) => i !== idx));
  };

  // Toggle KBC checkbox
  const toggleKbc = (id: string) => {
    let next: string[];
    if (selectedKbcIds.includes(id)) {
      next = selectedKbcIds.filter(x => x !== id);
    } else {
      next = [...selectedKbcIds, id];
    }
    setSelectedKbcIds(next);

    // Auto-select some logical mapped CP if not selected yet
    const relatedCps = CAPAIAN_PEMBELAJARAN.filter(cp => 
      cp.mappedKbcTopics.some(t => next.includes(t))
    ).map(cp => cp.id);

    // Filter down to only check what's reasonable or let user select
  };

  const toggleCp = (id: string) => {
    if (selectedCpIds.includes(id)) {
      setSelectedCpIds(selectedCpIds.filter(x => x !== id));
    } else {
      setSelectedCpIds([...selectedCpIds, id]);
    }
  };

  const handleSumatifToggle = (index: number) => {
    const updated = [...asesmenSumatif];
    updated[index].muncul = !updated[index].muncul;
    setAsesmenSumatif(updated);
  };

  const handleSumatifCatatan = (index: number, val: string) => {
    const updated = [...asesmenSumatif];
    updated[index].catatan = val;
    setAsesmenSumatif(updated);
  };

  // Helper to parse time allocations into total minutes
  const parseAlokasiWaktuToMinutes = (text: string): number => {
    if (!text) return 0;
    const multiplierRegex = /(\d+)\s*[xX*]\s*(\d+)/;
    const matchMult = text.match(multiplierRegex);
    if (matchMult) {
      return parseInt(matchMult[1]) * parseInt(matchMult[2]);
    }
    const minutesRegex = /(\d+)\s*(menit|minutes|jp|JP)/i;
    const matchMin = text.match(minutesRegex);
    if (matchMin) {
      return parseInt(matchMin[1]);
    }
    const onlyNumber = text.match(/(\d+)/);
    if (onlyNumber) {
      return parseInt(onlyNumber[1]);
    }
    return 0;
  };

  // Pre-print validation to check for data sync & time compliance
  const validateRpph = (): { isSynced: boolean; messages: string[] } => {
    const warnings: string[] = [];
    
    // If an ATP is selected, validate form fields against database
    if (rpphSelectedAtpId) {
      const dbAtp = atps.find(a => a.id === rpphSelectedAtpId);
      if (dbAtp) {
        // 1. TP Sama dengan TP pada Analisis
        const dbTpText = dbAtp.text || dbAtp.namaAtp || "";
        if (tujuanPembelajaran.trim() !== dbTpText.trim()) {
          warnings.push("Tujuan Pembelajaran di form RPPH tidak sinkron dengan data Tujuan Pembelajaran (TP) pada Analisis Pembelajaran.");
        }

        // 2. Tema KBC konsisten
        const dbTemaKbc = dbAtp.temaKbc || "";
        const selectedKbcNames = selectedKbcIds.map(id => KBC_TOPICS.find(t => t.id === id)?.name || id);
        const hasKbcMatch = dbTemaKbc ? selectedKbcNames.some(name => name.toLowerCase().includes(dbTemaKbc.toLowerCase()) || dbTemaKbc.toLowerCase().includes(name.toLowerCase())) : true;
        if (!hasKbcMatch) {
          warnings.push(`Tema KBC di RPPH tidak konsisten dengan Tema KBC dari ATP database: "${dbTemaKbc}".`);
        }

        // 3. Materi Esensial konsisten
        const dbMateri = dbAtp.materi || "";
        const hasMateriMatch = dbMateri ? materiInsersi.some(m => m.toLowerCase().includes(dbMateri.toLowerCase())) : true;
        if (!hasMateriMatch) {
          warnings.push(`Materi Esensial di RPPH tidak konsisten (Materi Esensial ATP database "${dbMateri}" tidak tercakup dalam materi insersi).`);
        }

        // 4. IKTP sama dengan KKTP
        const dbKktpList = kktps.filter(k => k.atpId === dbAtp.id).map(k => k.kriteria);
        const iktpMatches = iktpList.length === dbKktpList.length && iktpList.every(item => dbKktpList.includes(item));
        if (!iktpMatches) {
          warnings.push("Daftar Indikator (IKTP) di RPPH tidak sama dengan Kriteria Ketercapaian (KKTP) dari ATP database.");
        }
      }
    }

    // 5. Alokasi waktu sesuai input guru & jumlah menit tidak melebihi alokasi
    const maxMinutes = parseAlokasiWaktuToMinutes(alokasiWaktu);
    const pendahuluanMin = parseAlokasiWaktuToMinutes(pendahuluanDurasi);
    const intiMin = parseAlokasiWaktuToMinutes(intiDurasi);
    const penutupMin = parseAlokasiWaktuToMinutes(penutupDurasi);
    const totalMin = pendahuluanMin + intiMin + penutupMin;

    if (maxMinutes > 0 && totalMin > maxMinutes) {
      warnings.push(`Jumlah total menit kegiatan (${totalMin} menit) melebihi batas alokasi waktu program yang ditetapkan (${maxMinutes} menit).`);
    }

    return {
      isSynced: warnings.length === 0,
      messages: warnings
    };
  };

  // Validated trigger for printing
  const handlePrintWithValidation = () => {
    const valResult = validateRpph();
    if (!valResult.isSynced) {
      setValidationModal({
        isOpen: true,
        messages: valResult.messages,
        onConfirm: () => {
          setValidationModal(null);
          handlePrint();
        }
      });
    } else {
      handlePrint();
    }
  };

  // Validated trigger for PDF Download
  const handleDownloadPDFWithValidation = () => {
    const valResult = validateRpph();
    if (!valResult.isSynced) {
      setValidationModal({
        isOpen: true,
        messages: valResult.messages,
        onConfirm: () => {
          setValidationModal(null);
          handleDownloadPDF();
        }
      });
    } else {
      handleDownloadPDF();
    }
  };

  // Validated trigger for Drive Save
  const handleSaveToDriveWithValidation = () => {
    const valResult = validateRpph();
    if (!valResult.isSynced) {
      setValidationModal({
        isOpen: true,
        messages: valResult.messages,
        onConfirm: () => {
          setValidationModal(null);
          handleSaveToDrive();
        }
      });
    } else {
      handleSaveToDrive();
    }
  };

  // Print view handler
  const handlePrint = () => {
    const printContent = document.getElementById("rpph-print-area");
    if (!printContent) return;

    const originalContent = document.body.innerHTML;
    const printWindow = window.open("", "", "width=900,height=650");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              body {
                font-family: 'Times New Roman', Times, serif;
                padding: 40px;
                color: #000;
                line-height: 1.5;
                font-size: 14px;
              }
              h2, h3 {
                text-align: center;
                margin: 5px 0;
                text-transform: uppercase;
              }
              .header-meta {
                margin: 20px 0;
                border-bottom: 2px solid #000;
                padding-bottom: 10px;
              }
              .meta-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 10px;
              }
              .section-title {
                font-weight: bold;
                text-transform: uppercase;
                background-color: #f3f4f6;
                padding: 6px;
                margin-top: 20px;
                border: 1px solid #000;
              }
              .list-items {
                margin-left: 20px;
                padding-left: 0;
              }
              .list-items li {
                margin-bottom: 5px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
              }
              th, td {
                border: 1px solid #000;
                padding: 8px;
                text-align: left;
                font-size: 13px;
              }
              th {
                background-color: #f3f4f6;
              }
              .signature-section {
                margin-top: 40px;
                display: flex;
                justify-content: space-between;
              }
              .signature-col {
                text-align: center;
                width: 40%;
              }
              .space-sig {
                height: 70px;
              }
              .no-print {
                display: none;
              }
              .ragam-main-card {
                border: 1px solid #ccc;
                padding: 10px;
                margin-bottom: 10px;
                border-radius: 4px;
              }
              .ragam-title {
                font-weight: bold;
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Helper untuk mengumpulkan data RPPH untuk diekspor
  const getExportData = (): RpphExportData => {
    const selectedKbcNames = selectedKbcIds
      .map((id) => KBC_TOPICS.find((t) => t.id === id)?.name)
      .filter((n): n is string => !!n);

    const selectedCps = selectedCpIds
      .map((id) => CAPAIAN_PEMBELAJARAN.find((c) => c.id === id)?.text)
      .filter((t): t is string => !!t);

    return {
      title,
      fase,
      kelompokUsia,
      topik,
      subTopik,
      alokasiWaktu,
      selectedKbcNames,
      materiInsersi,
      selectedCps,
      tujuanPembelajaran,
      iktp: iktpList,
      kegiatanPendahuluan: {
        durasi: pendahuluanDurasi,
        kegiatan: pendahuluanKegiatan,
      },
      kegiatanInti: {
        durasi: intiDurasi,
        ragamMain: ragamMain,
      },
      kegiatanPenutup: {
        durasi: penutupDurasi,
        kegiatan: penutupKegiatan,
      },
      asesmenFormatif,
      asesmenSumatif,
      deepMindful,
      deepMeaningful,
      deepJoyful,
      deepPengalamanBelajar,
      deepDimensi,
      deepIntegrasiKbcTema,
      deepIntegrasiKbcPenjelasan,
      deepKeterkaitanIktp,
      deepKegiatanPendahuluanPrinsip,
      deepKegiatanPendahuluanDimensi,
      deepKegiatanIntiPrinsip,
      deepKegiatanIntiDimensi,
      deepKegiatanPenutupPrinsip,
      deepKegiatanPenutupDimensi,
      deepAsesmen,
    };
  };

  // Helper untuk membuat nama file ekspor aman
  const getExportFileName = (ext: string): string => {
    const sanitizedTema = topik.replace(/[^a-zA-Z0-9]/g, "_") || "RPPH";
    const dateStr = new Date().toISOString().split("T")[0];
    return `RPPH_${sanitizedTema}_${dateStr}.${ext}`;
  };

  // Handler Salin ke Clipboard
  const handleCopyToClipboard = async () => {
    setShowExportDropdown(false);
    setExportLoading(true);
    setExportStatus("Menyalin isi dokumen...");
    try {
      const data = getExportData();
      const success = await copyToClipboard(data);
      if (success) {
        showSuccessToast("Dokumen berhasil disalin.");
      } else {
        showErrorToast("Gagal menyalin dokumen.");
      }
    } catch (err) {
      showErrorToast("Terjadi kesalahan saat menyalin dokumen.");
    } finally {
      setExportLoading(false);
    }
  };

  // Handler Download Word (.docx)
  const handleDownloadWord = async () => {
    setShowExportDropdown(false);
    setExportLoading(true);
    setExportStatus("Menyusun file Word (.docx)...");
    try {
      const data = getExportData();
      const blob = await generateWordDocument(data);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = getExportFileName("docx");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccessToast("Dokumen Word berhasil diunduh.");
    } catch (err: any) {
      console.error(err);
      showErrorToast("Gagal mendownload Word: " + (err.message || err));
    } finally {
      setExportLoading(false);
    }
  };

  // Handler Download PDF
  const handleDownloadPDF = async () => {
    setShowExportDropdown(false);
    setExportLoading(true);
    setExportStatus("Menyusun file PDF...");
    try {
      const fileName = getExportFileName("pdf");
      // Memanggil ekspor dengan ID print area untuk menjaga konsistensi tinggi cetak
      await exportToPDF("rpph-print-area", fileName);
      showSuccessToast("Dokumen PDF berhasil diunduh.");
    } catch (err: any) {
      console.error(err);
      showErrorToast("Gagal mendownload PDF. Pastikan data lengkap.");
    } finally {
      setExportLoading(false);
    }
  };

  // Handler Simpan ke Google Drive
  const handleSaveToDrive = async () => {
    setShowExportDropdown(false);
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

      setExportStatus("Menyiapkan file Word...");
      const data = getExportData();
      const wordBlob = await generateWordDocument(data);
      const fileName = getExportFileName("docx");

      const uploadResult = await saveToGoogleDrive(
        wordBlob,
        fileName,
        token,
        (progressStatus) => {
          setExportStatus(progressStatus);
        }
      );

      setDriveSuccess({
        fileId: uploadResult.fileId,
        webViewLink: uploadResult.webViewLink,
        fileName: fileName,
      });
      showSuccessToast("Dokumen berhasil disimpan ke Google Drive.");
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("popup_closed_by_user") || err.message?.includes("dibatalkan")) {
        showErrorToast("Autentikasi Google Drive dibatalkan.");
      } else {
        showErrorToast("Gagal menyimpan ke Google Drive: " + (err.message || err));
      }
    } finally {
      setExportLoading(false);
    }
  };

  // Handler Buka Google Docs
  const handleOpenGoogleDocs = async () => {
    // Jika file sudah disimpan ke Google Drive, buka halaman Google Docs dengan file tersebut langsung
    if (driveSuccess && driveSuccess.fileId) {
      window.open(`https://docs.google.com/document/d/${driveSuccess.fileId}/edit`, "_blank", "referrerpolicy=no-referrer");
      return;
    }

    // Jika belum disimpan, lakukan validasi, login, upload otomatis, lalu buka
    const valResult = validateRpph();
    if (!valResult.isSynced) {
      setValidationModal({
        isOpen: true,
        messages: valResult.messages,
        onConfirm: () => {
          setValidationModal(null);
          executeSaveAndOpenGoogleDocs();
        }
      });
    } else {
      executeSaveAndOpenGoogleDocs();
    }
  };

  const executeSaveAndOpenGoogleDocs = async () => {
    setShowExportDropdown(false);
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

      setExportStatus("Menyiapkan file Word...");
      const data = getExportData();
      const wordBlob = await generateWordDocument(data);
      const fileName = getExportFileName("docx");

      setExportStatus("Menyimpan ke Google Drive...");
      const uploadResult = await saveToGoogleDrive(
        wordBlob,
        fileName,
        token,
        (progressStatus) => {
          setExportStatus(progressStatus);
        }
      );

      setDriveSuccess({
        fileId: uploadResult.fileId,
        webViewLink: uploadResult.webViewLink,
        fileName: fileName,
      });

      showSuccessToast("Dokumen berhasil disimpan ke Google Drive.");
      
      // Buka dokumen langsung di Google Docs editor
      window.open(`https://docs.google.com/document/d/${uploadResult.fileId}/edit`, "_blank", "referrerpolicy=no-referrer");
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("popup_closed_by_user") || err.message?.includes("dibatalkan")) {
        showErrorToast("Autentikasi Google Drive dibatalkan.");
      } else {
        showErrorToast("Gagal membuka Google Docs: " + (err.message || err));
      }
    } finally {
      setExportLoading(false);
    }
  };

  // Handler Bagikan Dokumen
  const handleShareDoc = async () => {
    setShowExportDropdown(false);
    setExportLoading(true);
    setExportStatus("Menyiapkan dokumen...");
    try {
      const data = getExportData();
      const wordBlob = await generateWordDocument(data);
      const fileName = getExportFileName("docx");
      await shareDocument(
        wordBlob,
        fileName,
        `Penyusunan RPPH RA - ${topik}`,
        `Berikut adalah rancangan RPPH RA bertema ${topik} - ${subTopik} Berbasis Cinta.`
      );
      showSuccessToast("Berhasil membagikan dokumen!");
    } catch (err: any) {
      console.error(err);
      showErrorToast("Gagal atau dibatalkan membagikan dokumen.");
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden" id="app-container">
      {/* PERSISTENT LEFT RAIL NAVIGATION */}
      <div className="w-20 bg-slate-950 border-r border-slate-800 flex flex-col items-center py-6 gap-6 shrink-0 z-10" id="main-nav-rail">
        {/* App Logo or Icon */}
        <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md shadow-emerald-500/20">
          KBC
        </div>
        
        <div className="flex-1 flex flex-col gap-4 w-full px-1">
          {/* Analisis Pembelajaran Button */}
          <button
            onClick={() => setCurrentMenu("analisis")}
            className={`w-full py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
              currentMenu === "analisis"
                ? "bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-600/25 scale-105"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
            title="Analisis Pembelajaran"
            id="nav-btn-analisis"
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[9px] text-center font-bold tracking-tight">Analisis</span>
          </button>

          {/* Kalender Akademik Button */}
          <button
            onClick={() => setCurrentMenu("kalender")}
            className={`w-full py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
              currentMenu === "kalender"
                ? "bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-600/25 scale-105"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
            title="Kalender Akademik"
            id="nav-btn-kalender"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[9px] text-center font-bold tracking-tight">Kalender</span>
          </button>

          {/* Penyusun RPPH Button */}
          <button
            onClick={() => setCurrentMenu("rpph")}
            className={`w-full py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
              currentMenu === "rpph"
                ? "bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-600/25 scale-105"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
            title="Penyusun RPPH"
            id="nav-btn-rpph"
          >
            <FileText className="w-5 h-5" />
            <span className="text-[9px] text-center font-bold tracking-tight">RPPH RA</span>
          </button>
        </div>
        
        {/* Footer */}
        <div className="text-[9px] text-slate-600 font-mono text-center font-bold">RA v1.2</div>
      </div>

      {currentMenu === "analisis" ? (
        <AnalisisPembelajaranComponent />
      ) : currentMenu === "kalender" ? (
        <KalenderPerangkat />
      ) : (
        <>
          {/* LEFT SIDEBAR: Saved Docs, Templates & Guides */}
          <aside className="w-80 bg-white border-r border-slate-200 flex flex-col h-full shrink-0" id="sidebar">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-0.5">Penyusun RPPH</h2>
            <p className="text-sm font-semibold text-slate-800">Raudhatul Athfal (RA)</p>
          </div>
          <button
            onClick={createNewRpph}
            className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium border border-emerald-100"
            title="Tambah Rencana Pembelajaran Baru"
            id="btn-new-rpph"
          >
            <Plus className="w-4 h-4" />
            Baru
          </button>
        </div>

        {/* Tab Selection in Sidebar */}
        <div className="flex border-b border-slate-100 text-xs font-semibold uppercase">
          <button
            onClick={() => setActiveTab("editor")}
            className={`flex-1 py-3 text-center transition-colors border-b-2 ${
              activeTab === "editor"
                ? "border-emerald-600 text-emerald-700 bg-emerald-50/20"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
            id="tab-select-editor"
          >
            RPPH Saya ({savedDocs.length})
          </button>
          <button
            onClick={() => setActiveTab("guide")}
            className={`flex-1 py-3 text-center transition-colors border-b-2 ${
              activeTab === "guide"
                ? "border-emerald-600 text-emerald-700 bg-emerald-50/20"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
            id="tab-select-guide"
          >
            Materi KBC
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === "editor" ? (
            <div className="space-y-3" id="saved-docs-list">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">Draft Tersimpan</p>
              {savedDocs.map((doc) => {
                const isActive = doc.id === activeId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setActiveId(doc.id)}
                    className={`group p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                      isActive
                        ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-900/10"
                        : "bg-white border-slate-200/80 hover:bg-slate-50 text-slate-700 hover:border-slate-300"
                    }`}
                    id={`doc-card-${doc.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 pr-6">
                        <p className={`text-xs font-bold font-sans line-clamp-1 ${isActive ? "text-emerald-400" : "text-emerald-600"}`}>
                          {doc.topik} • {doc.subTopik}
                        </p>
                        <h4 className="text-sm font-semibold line-clamp-2 leading-snug">
                          {doc.title}
                        </h4>
                        <p className={`text-[10px] ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                          {doc.kelompokUsia} • {doc.alokasiWaktu}
                        </p>
                      </div>
                      <button
                        onClick={(e) => deleteRpph(doc.id, e)}
                        className={`absolute right-3 top-3.5 p-1 rounded hover:bg-red-500/10 hover:text-red-500 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isActive ? "text-slate-400 hover:text-red-400" : "text-slate-400"
                        }`}
                        title="Hapus RPPH"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-900 space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-amber-600" />
                  Kurikulum Berbasis Cinta (KBC)
                </h4>
                <p className="text-[11px] leading-relaxed">
                  Semua program pembelajaran harian di RA didesain berpusat pada nilai kasih sayang universal 
                  (Cinta Allah, Cinta Ilmu, Cinta Lingkungan, Cinta Diri & Sesama, Cinta Tanah Air).
                </p>
              </div>
              <KbcReference />
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <div className="flex items-center gap-3 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200/60">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <p className="font-semibold text-slate-700">Penyusunan Cepat dengan AI</p>
              <p className="text-[10px]">Gemini 3.5 Flash terintegrasi</p>
            </div>
          </div>
        </div>
      </aside>

      {/* CENTER: Work Space & Interactive Form Editor */}
      <main className="flex-1 flex flex-col min-w-0 h-full border-r border-slate-200 bg-white" id="editor-workspace">
        {/* Workspace Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
              RA
            </div>
            <div className="min-w-0">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-base font-semibold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-emerald-500 focus:outline-none w-full py-0.5 px-1 rounded transition-all"
                placeholder="Judul Dokumen RPPH"
                id="input-document-title"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`px-3.5 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                showPreview
                  ? "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 animate-pulse"
              }`}
              title="Tampilkan atau sembunyikan pratinjau dokumen"
              id="btn-toggle-preview"
            >
              {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPreview ? "Sembunyikan Pratinjau" : "Pratinjau"}
            </button>
            <button
              onClick={saveCurrentDocument}
              className="px-3.5 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
              title="Simpan perubahan ke penyimpanan lokal"
              id="btn-save-rpph"
            >
              <Save className="w-3.5 h-3.5 text-slate-500" />
              Simpan Draf
            </button>
            <button
              disabled
              className="px-3.5 py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed opacity-70"
              title="Fitur ekspor PDF langsung dari browser dinonaktifkan sementara"
              id="btn-print-rpph"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF (Segera Hadir)
            </button>
          </div>
        </header>

        {/* Editor Main Form Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8" id="form-scrollable">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs flex items-start gap-2.5" id="alert-error">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Terjadi Kesalahan</p>
                <p className="mt-0.5 text-red-700 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs flex items-start gap-2.5" id="alert-success">
              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Berhasil</p>
                <p className="mt-0.5 text-emerald-700 leading-relaxed">{successMessage}</p>
              </div>
            </div>
          )}

          {/* SECTION 1: METADATA & AI COMPOSER */}
          <section className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 space-y-6" id="section-meta">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/60">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-slate-500" />
                  Identitas Program & KBC
                </h3>
                <p className="text-xs text-slate-500">Tentukan tema, topik, dan kurikulum dasar pembelajaran.</p>
              </div>
              <button
                onClick={generateWithAi}
                disabled={isGenerating}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-md flex items-center justify-center gap-2 transition-all shrink-0 ${
                  isGenerating
                    ? "bg-emerald-700/60 cursor-not-allowed"
                    : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/10 hover:shadow-emerald-700/20 hover:-translate-y-0.5 active:translate-y-0"
                }`}
                id="btn-ai-generate"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Menyusun Rencana...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-white/20 animate-pulse" />
                    Susun Otomatis dengan AI
                  </>
                )}
              </button>
            </div>

            {/* HUBUNGKAN DENGAN ALUR TUJUAN PEMBELAJARAN (ATP) */}
            <div className="bg-amber-50/50 border border-amber-200/60 p-5 rounded-2xl space-y-4 animate-fade-in">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 border-b border-amber-200 pb-2">
                <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                🔌 Hubungkan dari Alur Tujuan Pembelajaran (ATP) Hasil Analisis CP-TP-ATP
              </div>
              <p className="text-[11px] text-amber-800/80 leading-relaxed">
                Pilih jalur kompetensi di bawah ini secara runtut untuk menyinkronkan data RPPH dari database analisis pembelajaran.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Semester Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-amber-900 uppercase">1. Semester</label>
                  <select
                    value={rpphSelectedSemester}
                    onChange={(e) => {
                      setRpphSelectedSemester(e.target.value);
                    }}
                    className="w-full p-2 bg-white border border-amber-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                  </select>
                </div>

                {/* 2. CP Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-amber-900 uppercase">2. Capaian Pembelajaran (CP)</label>
                  <select
                    value={rpphSelectedCpId}
                    onChange={(e) => {
                      const cpId = e.target.value;
                      setRpphSelectedCpId(cpId);
                      // Auto reset downstream selections
                      setRpphSelectedTpId("");
                      setRpphSelectedAtpId("");
                    }}
                    className="w-full p-2 bg-white border border-amber-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- Pilih Capaian Pembelajaran (CP) --</option>
                    {cps
                      .filter(cp => cp.selected)
                      .map(cp => (
                        <option key={cp.id} value={cp.id}>
                          {cp.elemen} | {cp.text.substring(0, 60)}...
                        </option>
                      ))}
                    {/* Fallback to show all CPs if none selected in Analisis */}
                    {cps.filter(cp => cp.selected).length === 0 && cps.map(cp => (
                      <option key={cp.id} value={cp.id}>
                        {cp.elemen} | {cp.text.substring(0, 60)}...
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. TP Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-amber-900 uppercase">3. Tujuan Pembelajaran (TP)</label>
                  <select
                    value={rpphSelectedTpId}
                    onChange={(e) => {
                      const tpId = e.target.value;
                      setRpphSelectedTpId(tpId);
                      // Auto reset downstream selections
                      setRpphSelectedAtpId("");
                    }}
                    disabled={!rpphSelectedCpId}
                    className="w-full p-2 bg-white border border-amber-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  >
                    <option value="">-- Pilih Tujuan Pembelajaran (TP) --</option>
                    {tps
                      .filter(tp => tp.cpId === rpphSelectedCpId)
                      .map(tp => (
                        <option key={tp.id} value={tp.id}>
                          {tp.text.substring(0, 70)}...
                        </option>
                      ))}
                  </select>
                </div>

                {/* 4. ATP Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-amber-900 uppercase">4. Alur Tujuan Pembelajaran (ATP)</label>
                  <select
                    value={rpphSelectedAtpId}
                    onChange={(e) => {
                      const atpId = e.target.value;
                      setRpphSelectedAtpId(atpId);
                      // Apply ATP to RPPH fields immediately when selected
                      handleSelectAtpForRpph(atpId);
                    }}
                    disabled={!rpphSelectedTpId}
                    className="w-full p-2 bg-white border border-amber-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  >
                    <option value="">-- Pilih Alur Tujuan Pembelajaran (ATP) --</option>
                    {atps
                      .filter(atp => atp.tpId === rpphSelectedTpId || atp.tpIds?.includes(rpphSelectedTpId))
                      .map(atp => (
                        <option key={atp.id} value={atp.id}>
                          {atp.kodeAtp || `ATP-${atp.urutan}`} | {atp.namaAtp || (atp.text ? atp.text.substring(0, 60) + '...' : `Alur #${atp.urutan}`)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* 5. KKTP / IKTP Display */}
              {rpphSelectedAtpId && (
                <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2 mt-2">
                  <div className="text-[10px] font-bold text-amber-900 uppercase flex justify-between items-center">
                    <span>5. KKTP (Akan Diimpor sebagai IKTP)</span>
                    <span className="text-emerald-700 font-semibold text-[9px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Sinkron</span>
                  </div>
                  <div className="space-y-1.5">
                    {kktps
                      .filter(k => k.atpId === rpphSelectedAtpId)
                      .map((kktp) => (
                        <div key={kktp.id} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{kktp.kriteria} <span className="text-[10px] text-slate-400 italic">({kktp.metodeAsesmen})</span></span>
                        </div>
                      ))}
                    {kktps.filter(k => k.atpId === rpphSelectedAtpId).length === 0 && (
                      <p className="text-[10px] text-slate-400 italic">Belum ada KKTP yang diatur untuk ATP ini.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Warning state info */}
              {atps.length === 0 && (
                <div className="text-[10px] text-rose-600 font-bold bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl text-center">
                  Belum ada ATP yang tersimpan di database Analisis! Harap selesaikan Analisis Pembelajaran terlebih dahulu.
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Fase Pembelajaran
                </label>
                <select
                  value={fase}
                  onChange={(e) => setFase(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition-all font-medium text-slate-700"
                  id="select-fase"
                >
                  <option value="Fondasi (Usia 4-6 tahun)">Fondasi (Usia 4-6 tahun)</option>
                  <option value="Fase Awal (Usia 3-4 tahun)">Fase Awal (Usia 3-4 tahun)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Kelompok Usia
                </label>
                <select
                  value={kelompokUsia}
                  onChange={(e) => setKelompokUsia(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition-all font-medium text-slate-700"
                  id="select-kelompok-usia"
                >
                  <option value="Usia 4-5 tahun">Usia 4-5 tahun (Kelompok A)</option>
                  <option value="Usia 5-6 tahun">Usia 5-6 tahun (Kelompok B)</option>
                  <option value="Usia 4-6 tahun">Usia 4-6 tahun (Campuran)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Alokasi Waktu
                </label>
                <input
                  type="text"
                  value={alokasiWaktu}
                  onChange={(e) => setAlokasiWaktu(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition-all text-slate-700 font-medium"
                  placeholder="Misal: 2 x 30 menit"
                  id="input-alokasi-waktu"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Tema Utama / Topik
                </label>
                <input
                  type="text"
                  value={topik}
                  onChange={(e) => setTopik(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition-all text-slate-700 font-medium"
                  placeholder="Misal: Kebutuhan Tubuhku, Alam Semesta"
                  id="input-topik"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Sub Topik Pembelajaran
                </label>
                <input
                  type="text"
                  value={subTopik}
                  onChange={(e) => setSubTopik(e.target.value)}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition-all text-slate-700 font-medium"
                  placeholder="Misal: Buah Kesukaanku, Benda Langit"
                  id="input-subtopik"
                />
              </div>
            </div>

            {/* KBC Topics Multi Selection */}
            <div className="space-y-3 pt-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                Pilih Tema Kurikulum Berbasis Cinta (KBC) yang Diintegrasikan
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {KBC_TOPICS.map((topic) => {
                  const isChecked = selectedKbcIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggleKbc(topic.id)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                        isChecked
                          ? "bg-emerald-50/70 border-emerald-500 text-emerald-950 font-semibold shadow-sm"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                      id={`kbc-select-${topic.id}`}
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs leading-snug">{topic.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Materi Insersi KBC tags */}
            <div className="space-y-3 pt-2 border-t border-slate-200/60">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Materi KBC yang Diinsersikan
                </label>
                <span className="text-[10px] text-slate-400">Tekan enter atau klik tambah</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMateriItem}
                  onChange={(e) => setNewMateriItem(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addMateriItem(); } }}
                  placeholder="Misal: Mengenal Sifat ar-Rahman melalui buah"
                  className="flex-1 p-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700"
                  id="input-materi-insersi"
                />
                <button
                  type="button"
                  onClick={addMateriItem}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all"
                  id="btn-add-materi-insersi"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {materiInsersi.map((mat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-lg border border-emerald-100/50"
                  >
                    {mat}
                    <button
                      type="button"
                      onClick={() => removeMateriItem(idx)}
                      className="text-emerald-500 hover:text-emerald-900 font-bold shrink-0 text-sm"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {materiInsersi.length === 0 && (
                  <p className="text-[11px] text-slate-400 italic">Belum ada materi insersi. Klik "Susun Otomatis dengan AI" atau tambah secara manual.</p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 2: CAPAIAN PEMBELAJARAN MAPPER */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4" id="section-cp">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <BookMarked className="w-4 h-4 text-slate-500" />
                Capaian Pembelajaran (CP) RA Kurikulum Merdeka
              </h3>
              <p className="text-xs text-slate-500">Pilih Capaian Pembelajaran yang relevan untuk dikembangkan dalam RPPH ini.</p>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {["Nilai Agama dan Budi Pekerti", "Jati Diri", "Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni"].map((elem) => {
                const group = CAPAIAN_PEMBELAJARAN.filter(cp => cp.elemen === elem);
                return (
                  <div key={elem} className="p-4 space-y-3 bg-slate-50/30">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{elem}</h4>
                    <div className="space-y-2">
                      {group.map((cp) => {
                        const isChecked = selectedCpIds.includes(cp.id);
                        return (
                          <div
                            key={cp.id}
                            onClick={() => toggleCp(cp.id)}
                            className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-3 ${
                              isChecked
                                ? "bg-white border-emerald-500 text-slate-800 shadow-sm font-medium"
                                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                            }`}
                            id={`cp-row-${cp.id}`}
                          >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 shrink-0 transition-colors ${
                              isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white"
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="leading-relaxed">{cp.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION A: TUJUAN & IKTP */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-6" id="section-tujuan">
            <div className="border-b pb-3 border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">A. Tujuan Pembelajaran & Indikator (IKTP)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Tujuan umum pembelajaran harian serta indikator ketercapaian operasional.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600">Tujuan Pembelajaran</label>
              <textarea
                value={tujuanPembelajaran}
                onChange={(e) => setTujuanPembelajaran(e.target.value)}
                className="w-full min-h-[90px] p-3 text-sm border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700 leading-relaxed bg-slate-50/50"
                placeholder="Setelah mengikuti pembelajaran, anak dapat..."
                id="textarea-tujuan-pembelajaran"
              />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600">Indikator Ketercapaian Tujuan Pembelajaran (IKTP)</label>
                <span className="text-[10px] text-slate-400">Akan ditautkan ke Asesmen Sumatif</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newIktp}
                  onChange={(e) => setNewIktp(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addIktpItem(); } }}
                  placeholder="Misal: Membedakan buah ciptaan Allah dan buatan manusia"
                  className="flex-1 p-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700"
                  id="input-new-iktp"
                />
                <button
                  type="button"
                  onClick={addIktpItem}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all"
                  id="btn-add-iktp"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>

              <div className="space-y-2">
                {iktpList.map((iktp, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                    <span className="text-xs text-slate-700 leading-relaxed font-medium">{idx + 1}. {iktp}</span>
                    <button
                      type="button"
                      onClick={() => removeIktpItem(idx)}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 text-xs font-semibold transition-all shrink-0 ml-4"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                {iktpList.length === 0 && (
                  <p className="text-[11px] text-slate-400 italic">Belum ada indikator (IKTP). Klik "Susun Otomatis dengan AI" untuk mengisi.</p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION D: PENDEKATAN PEMBELAJARAN MENDALAM (DEEP LEARNING) */}
          <section className="bg-emerald-50/30 rounded-2xl p-6 border border-emerald-500/20 space-y-6" id="section-deep-learning">
            <div className="border-b pb-3 border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 block mb-0.5">Baru (Kurikulum Nasional Terbaru)</span>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                  D. Pendekatan Pembelajaran Mendalam (Deep Learning)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Metodologi penguatan kognitif, afektif, dan psikomotorik berpusat pada rasa ingin tahu mendalam anak.</p>
              </div>
            </div>

            {/* 1. Prinsip Pembelajaran */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">1. Prinsip Pembelajaran Mendalam</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold"> Berkesadaran (Mindful)</span>
                  <textarea
                    value={deepMindful}
                    onChange={(e) => setDeepMindful(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 min-h-[90px] focus:outline-none focus:border-emerald-500 leading-relaxed"
                    placeholder="Implementasi prinsip Mindful..."
                  />
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-sky-50 text-sky-700 rounded text-[10px] font-bold"> Bermakna (Meaningful)</span>
                  <textarea
                    value={deepMeaningful}
                    onChange={(e) => setDeepMeaningful(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 min-h-[90px] focus:outline-none focus:border-emerald-500 leading-relaxed"
                    placeholder="Implementasi prinsip Meaningful..."
                  />
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-[10px] font-bold"> Menggembirakan (Joyful)</span>
                  <textarea
                    value={deepJoyful}
                    onChange={(e) => setDeepJoyful(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 min-h-[90px] focus:outline-none focus:border-emerald-500 leading-relaxed"
                    placeholder="Implementasi prinsip Joyful..."
                  />
                </div>
              </div>
            </div>

            {/* 2. Pengalaman Belajar */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">2. Pengalaman Belajar Utama</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tambah pengalaman belajar anak..."
                  className="flex-1 p-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700"
                  id="input-new-pengalaman"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const target = e.currentTarget as HTMLInputElement;
                      if (target.value.trim()) {
                        setDeepPengalamanBelajar([...deepPengalamanBelajar, target.value.trim()]);
                        target.value = "";
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("input-new-pengalaman") as HTMLInputElement;
                    if (el && el.value.trim()) {
                      setDeepPengalamanBelajar([...deepPengalamanBelajar, el.value.trim()]);
                      el.value = "";
                    }
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah
                </button>
              </div>
              <div className="space-y-2">
                {deepPengalamanBelajar.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200/60 text-xs">
                    <span className="text-slate-700 leading-relaxed font-medium">{idx + 1}. {item}</span>
                    <button
                      type="button"
                      onClick={() => setDeepPengalamanBelajar(deepPengalamanBelajar.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold ml-4"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Dimensi Pembelajaran Mendalam */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">3. Dimensi Pembelajaran Mendalam</label>
              <div className="space-y-2">
                {deepDimensi.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200/60 grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-1">
                      <span className="font-bold text-xs text-slate-800 bg-slate-100 px-2 py-1 rounded block text-center truncate">{item.nama}</span>
                    </div>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={item.deskripsi}
                        onChange={(e) => {
                          const next = [...deepDimensi];
                          next[idx].deskripsi = e.target.value;
                          setDeepDimensi(next);
                        }}
                        className="w-full text-xs p-1.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-700 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Integrasi Kurikulum Berbasis Cinta */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">4. Integrasi Kurikulum Berbasis Cinta (KBC)</label>
              <div className="p-4 bg-white rounded-xl border border-emerald-100 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Tema KBC Terpilih</span>
                  <input
                    type="text"
                    value={deepIntegrasiKbcTema}
                    onChange={(e) => setDeepIntegrasiKbcTema(e.target.value)}
                    className="sm:col-span-2 p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
                    placeholder="Tema KBC..."
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <span className="text-xs font-bold text-slate-500 uppercase">Penjelasan Penanaman Nilai</span>
                  <textarea
                    value={deepIntegrasiKbcPenjelasan}
                    onChange={(e) => setDeepIntegrasiKbcPenjelasan(e.target.value)}
                    className="sm:col-span-2 p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 min-h-[70px] focus:outline-none"
                    placeholder="Membiasakan sikap..."
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION B: LANGKAH PEMBELAJARAN */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-8" id="section-langkah">
            <div className="border-b pb-3 border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">B. Rangkaian Kegiatan Pembelajaran</h3>
              <p className="text-xs text-slate-500 mt-0.5">Skenario pembelajaran harian yang terbagi menjadi Pendahuluan, Kegiatan Inti, dan Penutup.</p>
            </div>

            {/* B.1 Pendahuluan */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-dashed border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  1. Kegiatan Pendahuluan
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase text-slate-400">Durasi:</span>
                  <input
                    type="text"
                    value={pendahuluanDurasi}
                    onChange={(e) => setPendahuluanDurasi(e.target.value)}
                    className="w-20 px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs text-center text-slate-700 font-bold"
                    placeholder="10 menit"
                    id="input-pendahuluan-durasi"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPendahuluan}
                  onChange={(e) => setNewPendahuluan(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPendahuluanItem(); } }}
                  placeholder="Misal: Doa bersama sebelum pembelajaran"
                  className="flex-1 p-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700"
                  id="input-new-pendahuluan"
                />
                <button
                  type="button"
                  onClick={addPendahuluanItem}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all"
                  id="btn-add-pendahuluan"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>

              <div className="space-y-2">
                {pendahuluanKegiatan.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50/60 rounded-xl border border-slate-200/50">
                    <span className="text-xs text-slate-700 leading-relaxed">{idx + 1}. {item}</span>
                    <button
                      type="button"
                      onClick={() => removePendahuluanItem(idx)}
                      className="text-slate-400 hover:text-red-500 p-1 shrink-0 ml-4 transition-colors"
                      title="Hapus poin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* B.2 Kegiatan Inti (Ragam Main) */}
            <div className="space-y-5 pt-3 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-dashed border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  2. Kegiatan Inti (Ragam Main / Ragam Sensorik)
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase text-slate-400">Durasi:</span>
                  <input
                    type="text"
                    value={intiDurasi}
                    onChange={(e) => setIntiDurasi(e.target.value)}
                    className="w-20 px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs text-center text-slate-700 font-bold"
                    placeholder="40 menit"
                    id="input-inti-durasi"
                  />
                </div>
              </div>

              {/* Form to add a specific ragam main card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3" id="form-add-ragam-main">
                <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Tambah Pilihan Ragam Main</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Judul Kegiatan</label>
                    <input
                      type="text"
                      value={newRagamJudul}
                      onChange={(e) => setNewRagamJudul(e.target.value)}
                      placeholder="Misal: Membangun Toko Buah"
                      className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
                      id="input-ragam-judul"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Alat & Bahan</label>
                    <input
                      type="text"
                      value={newRagamAlatBahan}
                      onChange={(e) => setNewRagamAlatBahan(e.target.value)}
                      placeholder="Misal: Balok, playdough, biji-bijian"
                      className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
                      id="input-ragam-alatbahan"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Deskripsi Eksplorasi Anak</label>
                    <textarea
                      value={newRagamDeskripsi}
                      onChange={(e) => setNewRagamDeskripsi(e.target.value)}
                      placeholder="Bagaimana anak bermain, meraba, mengamati, dan belajar nilai moral/KBC?"
                      className="w-full h-16 p-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
                      id="input-ragam-deskripsi"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={addRagamMainItem}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all shadow-sm"
                    id="btn-add-ragam-main"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambahkan Kegiatan Main
                  </button>
                </div>
              </div>

              {/* List of active ragam main cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ragamMain.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm relative group">
                    <button
                      type="button"
                      onClick={() => removeRagamMainItem(idx)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Hapus ragam main"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="flex items-center gap-2 pr-6">
                        <span className="w-5 h-5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold flex items-center justify-center border border-emerald-100">
                          {idx + 1}
                        </span>
                        <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{item.judul}</h5>
                      </div>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-4">{item.deskripsi}</p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Alat & Bahan:</p>
                      <p className="text-[11px] text-slate-700 font-medium line-clamp-2 mt-0.5">{item.alatBahan}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* B.3 Penutup */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-dashed border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  3. Kegiatan Penutup (Apresiasi & Refleksi)
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase text-slate-400">Durasi:</span>
                  <input
                    type="text"
                    value={penutupDurasi}
                    onChange={(e) => setPenutupDurasi(e.target.value)}
                    className="w-20 px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs text-center text-slate-700 font-bold"
                    placeholder="10 menit"
                    id="input-penutup-durasi"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPenutup}
                  onChange={(e) => setNewPenutup(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPenutupItem(); } }}
                  placeholder="Misal: Memberikan apresiasi atas karya anak"
                  className="flex-1 p-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700"
                  id="input-new-penutup"
                />
                <button
                  type="button"
                  onClick={addPenutupItem}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition-all"
                  id="btn-add-penutup"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>

              <div className="space-y-2">
                {penutupKegiatan.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50/60 rounded-xl border border-slate-200/50">
                    <span className="text-xs text-slate-700 leading-relaxed">{idx + 1}. {item}</span>
                    <button
                      type="button"
                      onClick={() => removePenutupItem(idx)}
                      className="text-slate-400 hover:text-red-500 p-1 shrink-0 ml-4 transition-colors"
                      title="Hapus poin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION C: ASESMEN DAN EVALUASI */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-6" id="section-asesmen">
            <div className="border-b pb-3 border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">C. Rencana Asesmen dan Evaluasi</h3>
              <p className="text-xs text-slate-500 mt-0.5">Metode penilaian harian formatif dan lembar observasi sumatif.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600">1. Asesmen Formatif (Tanya Jawab / Aktivitas Lisan)</label>
              <input
                type="text"
                value={asesmenFormatif}
                onChange={(e) => setAsesmenFormatif(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-700 leading-relaxed font-medium"
                placeholder="Misal: Tanya jawab santai tentang kesukaan buah ciptaan Allah..."
                id="input-asesmen-formatif"
              />
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[11px] font-bold text-slate-600">2. Lembar Observasi Sumatif (IKTP Checklist)</label>
              <p className="text-[10px] text-slate-500">Isi di bawah ini untuk mengamati ketercapaian secara interaktif atau biarkan kosong untuk dicetak.</p>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                {asesmenSumatif.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50/20 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="max-w-md">
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">{item.iktpText}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.muncul}
                          onChange={() => handleSumatifToggle(idx)}
                          className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4 border-slate-300"
                        />
                        <span className={item.muncul ? "text-emerald-700" : "text-slate-400"}>
                          {item.muncul ? "Muncul" : "Belum Muncul"}
                        </span>
                      </label>
                      <input
                        type="text"
                        value={item.catatan}
                        onChange={(e) => handleSumatifCatatan(idx, e.target.value)}
                        placeholder="Tambahkan catatan khusus..."
                        className="p-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 w-44 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
                {asesmenSumatif.length === 0 && (
                  <p className="p-4 text-[11px] text-slate-400 italic text-center">Belum ada indikator terhubung. Masukkan beberapa IKTP di Section A.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* RIGHT PANEL: Live PDF/A4 Document Preview */}
      <section
        className={`w-[430px] bg-slate-800 border-l border-slate-900 flex flex-col h-full shrink-0 overflow-hidden text-white transition-all duration-300 relative ${
          showPreview ? "translate-x-0" : "hidden"
        }`}
        id="preview-panel"
      >
        {/* Loading Overlay */}
        {exportLoading && (
          <div className="absolute inset-0 bg-slate-900/85 backdrop-blur-xs flex flex-col items-center justify-center z-50 p-6 animate-fade-in" id="export-loading-overlay">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
            <p className="text-sm font-semibold text-white text-center">{exportStatus}</p>
            <p className="text-[10px] text-slate-400 mt-1 text-center">Harap tunggu sebentar...</p>
          </div>
        )}

        {/* Google Drive Success Dialog Overlay */}
        {driveSuccess && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center z-50 p-6 animate-fade-in" id="drive-success-overlay">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 max-w-xs w-full text-center shadow-2xl relative space-y-4">
              <button 
                onClick={() => setDriveSuccess(null)}
                className="absolute top-3.5 right-3.5 text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Check className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">Berhasil Disimpan!</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Dokumen berhasil disimpan ke Google Drive.
                </p>
                <p className="text-[10px] text-emerald-400 font-semibold">
                  Folder: GuruAI/RPPH
                </p>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-850 text-left">
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Nama File</p>
                <p className="text-xs text-slate-300 font-medium truncate mt-0.5">{driveSuccess.fileName}</p>
              </div>
              <div className="flex flex-col gap-2 pt-1 w-full">
                <a
                  href="https://drive.google.com/drive/my-drive"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Folder className="w-3.5 h-3.5" />
                  Buka Folder
                </a>
                <a
                  href={driveSuccess.fileId ? `https://docs.google.com/document/d/${driveSuccess.fileId}/edit` : driveSuccess.webViewLink}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Buka Google Docs
                </a>
                <button
                  onClick={() => setDriveSuccess(null)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="px-5 py-4 bg-slate-900 border-b border-slate-950 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] uppercase tracking-widest font-bold text-slate-300">Pratinjau Dokumen (A4)</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal max-w-2xl">
              * Untuk mencetak PDF, silakan buka file Word menggunakan Microsoft Word atau Google Docs, kemudian pilih Save as PDF atau Download PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* 📄 Download Word (.docx) */}
            <button
              onClick={handleDownloadWord}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all"
              id="btn-export-word"
              title="Unduh dokumen dalam format Microsoft Word (.docx)"
            >
              <span>📄</span> Download Word (.docx)
            </button>

            {/* 📋 Copy Dokumen */}
            <button
              onClick={handleCopyToClipboard}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all"
              id="btn-export-copy"
              title="Salin seluruh isi dokumen ke clipboard"
            >
              <span>📋</span> Copy Dokumen
            </button>
          </div>
        </div>

        {/* Scaled A4 Preview Box */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-800 flex justify-center items-start" id="preview-viewport">
          <div
            className="w-full bg-white text-slate-900 p-8 shadow-2xl rounded-sm text-xs leading-relaxed font-serif"
            id="rpph-print-area"
            style={{ minHeight: "1120px", color: "#000" }}
          >
            {/* Header KBC RA Document */}
            <div className="text-center border-b-2 border-slate-900 pb-3 mb-5">
              <h2 className="text-[13px] font-bold uppercase leading-tight tracking-wider" style={{ fontFamily: "serif" }}>
                Rencana Pelaksanaan Pembelajaran Harian (RPPH)
              </h2>
              <h3 className="text-sm font-black uppercase mt-0.5" style={{ fontFamily: "serif" }}>
                Raudhatul Athfal (RA) Berbasis Cinta
              </h3>
              <p className="text-[9px] italic mt-0.5 text-slate-600" style={{ fontFamily: "serif" }}>
                Tahun Pelajaran 2025/2026
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[10px] mb-5 border-b border-dashed border-slate-300 pb-4">
              <div>
                <span className="font-bold">Fase / Kelompok Usia:</span> {fase} / {kelompokUsia}
              </div>
              <div>
                <span className="font-bold">Topik / Sub-Topik:</span> {topik} / {subTopik}
              </div>
              <div className="col-span-2">
                <span className="font-bold">Tema Kurikulum Berbasis Cinta (KBC):</span>{" "}
                <span className="italic font-medium text-slate-800">
                  {selectedKbcIds.map((id) => KBC_TOPICS.find((t) => t.id === id)?.name).filter(Boolean).join(", ") || "Tidak ada"}
                </span>
              </div>
              <div>
                <span className="font-bold">Alokasi Waktu:</span> {alokasiWaktu}
              </div>
              <div>
                <span className="font-bold">Materi KBC di-Insersikan:</span>{" "}
                <span className="text-[10px] text-slate-700 leading-tight block">
                  {materiInsersi.join("; ") || "Tidak ada"}
                </span>
              </div>
            </div>

             {/* B. Tujuan Pembelajaran */}
            <div className="space-y-1.5 mb-4 break-inside-avoid">
              <h4 className="text-[10px] font-bold bg-slate-100 px-2 py-1 uppercase border border-slate-300">
                B. Tujuan Pembelajaran
              </h4>
              <p className="text-[10px] leading-relaxed text-slate-800 pl-1 font-sans">{tujuanPembelajaran}</p>
            </div>

            {/* C. Indikator Ketercapaian Tujuan Pembelajaran (IKTP) */}
            <div className="space-y-1.5 mb-4 break-inside-avoid">
              <h4 className="text-[10px] font-bold bg-slate-100 px-2 py-1 uppercase border border-slate-300">
                C. Indikator Ketercapaian Tujuan Pembelajaran (IKTP)
              </h4>
              <ul className="list-decimal pl-5 text-[10px] space-y-0.5 text-slate-800 font-sans">
                {iktpList.map((iktp, idx) => (
                  <li key={idx}>{iktp}</li>
                ))}
                {iktpList.length === 0 && <span className="text-slate-400 italic">Belum diisi</span>}
              </ul>
            </div>

            {/* D. Pendekatan Pembelajaran Mendalam (Deep Learning) */}
            <div className="space-y-3 mb-4 break-inside-avoid">
              <h4 className="text-[10px] font-bold bg-slate-100 px-2 py-1 uppercase border border-slate-300">
                D. Pendekatan Pembelajaran Mendalam (Deep Learning)
              </h4>

              {/* 1. Prinsip Pembelajaran */}
              <div className="pl-1">
                <p className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">1. Prinsip Pembelajaran</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-1">
                  <div className="border border-slate-200 p-1.5 rounded bg-slate-50/50">
                    <p className="font-bold text-[9px] text-emerald-800">• Berkesadaran (Mindful)</p>
                    <p className="text-[8.5px] text-slate-700 leading-snug mt-0.5">{deepMindful || "Belum diisi"}</p>
                  </div>
                  <div className="border border-slate-200 p-1.5 rounded bg-slate-50/50">
                    <p className="font-bold text-[9px] text-sky-800">• Bermakna (Meaningful)</p>
                    <p className="text-[8.5px] text-slate-700 leading-snug mt-0.5">{deepMeaningful || "Belum diisi"}</p>
                  </div>
                  <div className="border border-slate-200 p-1.5 rounded bg-slate-50/50">
                    <p className="font-bold text-[9px] text-amber-800">• Menggembirakan (Joyful)</p>
                    <p className="text-[8.5px] text-slate-700 leading-snug mt-0.5">{deepJoyful || "Belum diisi"}</p>
                  </div>
                </div>
              </div>

              {/* 2. Pengalaman Belajar */}
              <div className="pl-1">
                <p className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">2. Pengalaman Belajar Utama</p>
                <ul className="list-disc pl-5 text-[9px] space-y-0.5 text-slate-800 mt-0.5 leading-relaxed font-sans">
                  {deepPengalamanBelajar.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {deepPengalamanBelajar.length === 0 && <span className="text-slate-400 italic">Belum diisi</span>}
                </ul>
              </div>

              {/* 3. Dimensi Pembelajaran Mendalam */}
              <div className="pl-1">
                <p className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">3. Dimensi Pembelajaran Mendalam</p>
                <ul className="list-disc pl-5 text-[9px] space-y-0.5 text-slate-800 mt-0.5 leading-relaxed font-sans">
                  {deepDimensi.map((dim, idx) => (
                    <li key={idx}><span className="font-semibold">{dim.nama}:</span> {dim.deskripsi}</li>
                  ))}
                  {deepDimensi.length === 0 && <span className="text-slate-400 italic">Belum diisi</span>}
                </ul>
              </div>

              {/* 4. Integrasi KBC */}
              <div className="pl-1">
                <p className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">4. Integrasi Kurikulum Berbasis Cinta (KBC)</p>
                <p className="text-[9px] text-slate-800 mt-0.5 font-sans leading-relaxed">
                  <span className="font-bold">Tema KBC:</span> {deepIntegrasiKbcTema || "—"}<br />
                  <span className="font-bold">Penanaman Nilai:</span> {deepIntegrasiKbcPenjelasan || "—"}
                </p>
              </div>

              {/* 5. Keterkaitan IKTP */}
              {deepKeterkaitanIktp && deepKeterkaitanIktp.length > 0 && (
                <div className="pl-1">
                  <p className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">5. Keterkaitan IKTP & Pembelajaran Mendalam</p>
                  <div className="space-y-1.5 mt-1 font-sans">
                    {deepKeterkaitanIktp.map((link, idx) => (
                      <div key={idx} className="border-l-2 border-emerald-500 pl-2 text-[9px] py-0.5">
                        <p className="font-semibold text-slate-950">IKTP: {link.iktpText}</p>
                        <ul className="list-disc pl-4 text-slate-700 text-[8.5px] space-y-0.5 mt-0.5">
                          {link.pembelajaranMendalam.map((sub, sIdx) => (
                            <li key={sIdx}>{sub}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* E. Rangkaian Kegiatan Pembelajaran */}
            <div className="space-y-4 mb-4">
              <h4 className="text-[10px] font-bold bg-slate-100 px-2 py-1 uppercase border border-slate-300">
                E. Rangkaian Kegiatan Pembelajaran
              </h4>

              {/* E.1 Pendahuluan */}
              <div className="pl-1">
                <p className="text-[10px] font-bold flex justify-between items-center bg-slate-50/50 p-1 rounded">
                  <span>1. Pendahuluan</span>
                  <span className="text-slate-500 font-normal">({pendahuluanDurasi})</span>
                </p>
                <div className="flex flex-wrap gap-1 mt-1 mb-1">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Prinsip DL: {deepKegiatanPendahuluanPrinsip.join(", ") || "Berkesadaran, Menggembirakan"}
                  </span>
                  <span className="bg-sky-50 text-sky-800 border border-sky-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Dimensi DL: {deepKegiatanPendahuluanDimensi.join(", ") || "Kesadaran Diri, Komunikasi"}
                  </span>
                </div>
                <ul className="list-disc pl-5 text-[10px] space-y-1 mt-1 text-slate-700">
                  {pendahuluanKegiatan.map((pt, idx) => (
                    <li key={idx} className="leading-relaxed">{pt}</li>
                  ))}
                  {pendahuluanKegiatan.length === 0 && <span className="text-slate-400 italic">Belum diisi</span>}
                </ul>
              </div>

              {/* E.2 Kegiatan Inti (Ragam Main) */}
              <div className="pl-1">
                <p className="text-[10px] font-bold flex justify-between items-center bg-slate-50/50 p-1 rounded mb-2">
                  <span>2. Kegiatan Inti</span>
                  <span className="text-slate-500 font-normal">({intiDurasi})</span>
                </p>
                <div className="flex flex-wrap gap-1 mt-1 mb-2">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Prinsip DL: {deepKegiatanIntiPrinsip.join(", ") || "Bermakna, Menggembirakan"}
                  </span>
                  <span className="bg-sky-50 text-sky-800 border border-sky-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Dimensi DL: {deepKegiatanIntiDimensi.join(", ") || "Kreativitas, Kolaborasi, Berpikir Kritis"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {ragamMain.map((item, idx) => (
                    <div key={idx} className="border border-slate-200 p-2.5 rounded bg-slate-50/40">
                      <p className="font-bold text-[10px] text-slate-900">
                        {idx + 1}. {item.judul}
                      </p>
                      <p className="text-[9.5px] text-slate-700 mt-1 leading-relaxed">{item.deskripsi}</p>
                      <p className="text-[9px] text-slate-500 mt-1 italic">
                        <span className="font-semibold not-italic text-slate-600">Alat & Bahan:</span> {item.alatBahan}
                      </p>
                    </div>
                  ))}
                  {ragamMain.length === 0 && <span className="text-slate-400 italic pl-1 text-[10px]">Belum diisi</span>}
                </div>
              </div>

              {/* E.3 Penutup */}
              <div className="pl-1">
                <p className="text-[10px] font-bold flex justify-between items-center bg-slate-50/50 p-1 rounded">
                  <span>3. Penutup</span>
                  <span className="text-slate-500 font-normal">({penutupDurasi})</span>
                </p>
                <div className="flex flex-wrap gap-1 mt-1 mb-1">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Prinsip DL: {deepKegiatanPenutupPrinsip.join(", ") || "Berkesadaran"}
                  </span>
                  <span className="bg-sky-50 text-sky-800 border border-sky-200/50 rounded px-1.5 py-0.5 text-[8px] font-bold">
                    Dimensi DL: {deepKegiatanPenutupDimensi.join(", ") || "Refleksi, Regulasi Diri"}
                  </span>
                </div>
                <ul className="list-disc pl-5 text-[10px] space-y-1 mt-1 text-slate-700">
                  {penutupKegiatan.map((pt, idx) => (
                    <li key={idx} className="leading-relaxed">{pt}</li>
                  ))}
                  {penutupKegiatan.length === 0 && <span className="text-slate-400 italic">Belum diisi</span>}
                </ul>
              </div>
            </div>

            {/* F. Rencana Asesmen dan Evaluasi */}
            <div className="space-y-4 mb-4 break-inside-avoid">
              <h4 className="text-[10px] font-bold bg-slate-100 px-2 py-1 uppercase border border-slate-300">
                F. Rencana Asesmen dan Evaluasi
              </h4>
              <p className="text-[10px] pl-1">
                <span className="font-bold">Asesmen Formatif:</span> {asesmenFormatif || "-"}
              </p>

              <p className="text-[10px] font-bold pl-1 mt-2">Observasi Sumatif (IKTP Ketercapaian):</p>
              <table className="w-full text-[9px] border-collapse border border-slate-300 mt-1">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-300 p-1.5 font-bold w-1/2">IKTP</th>
                    <th className="border border-slate-300 p-1.5 font-bold text-center w-20">Muncul / Teramati</th>
                    <th className="border border-slate-300 p-1.5 font-bold">Catatan Observasi</th>
                  </tr>
                </thead>
                <tbody>
                  {asesmenSumatif.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-300 p-1.5 leading-snug">{item.iktpText}</td>
                      <td className="border border-slate-300 p-1.5 text-center font-bold">
                        {item.muncul ? "✓ Ya" : "—"}
                      </td>
                      <td className="border border-slate-300 p-1.5 text-slate-700 italic">
                        {item.catatan || "—"}
                      </td>
                    </tr>
                  ))}
                  {asesmenSumatif.length === 0 && (
                    <tr>
                      <td colSpan={3} className="border border-slate-300 p-2 text-center text-slate-400 italic">
                        Belum ada indikator
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <p className="text-[10px] font-bold pl-1 mt-3">Lembar Observasi Aspek Pembelajaran Mendalam (Deep Learning):</p>
              <table className="w-full text-[9px] border-collapse border border-slate-300 mt-1">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-300 p-1.5 font-bold w-1/2">Aspek Pembelajaran Mendalam</th>
                    <th className="border border-slate-300 p-1.5 font-bold text-center w-20">Muncul / Teramati</th>
                    <th className="border border-slate-300 p-1.5 font-bold">Catatan Observasi</th>
                  </tr>
                </thead>
                <tbody>
                  {deepAsesmen.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-300 p-1.5 leading-snug font-medium text-slate-800">{item.aspek}</td>
                      <td className="border border-slate-300 p-1.5 text-center font-bold text-slate-700">
                        {item.muncul ? "✓ Ya" : "—"}
                      </td>
                      <td className="border border-slate-300 p-1.5 text-slate-600 italic">
                        {item.catatan || "—"}
                      </td>
                    </tr>
                  ))}
                  {deepAsesmen.length === 0 && (
                    [
                      { aspek: "Kesadaran diri", m: false, c: "" },
                      { aspek: "Komunikasi", m: false, c: "" },
                      { aspek: "Kolaborasi", m: false, c: "" },
                      { aspek: "Berpikir kritis", m: false, c: "" }
                    ].map((item, idx) => (
                      <tr key={idx} style={{ contentVisibility: "auto" }}>
                        <td className="border border-slate-300 p-1.5 leading-snug font-medium text-slate-800">{item.aspek}</td>
                        <td className="border border-slate-300 p-1.5 text-center font-bold text-slate-400">—</td>
                        <td className="border border-slate-300 p-1.5 text-slate-400 italic">—</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Signatures section matching professional documentation */}
            <div className="signature-section pt-6 mt-10 border-t border-slate-200 grid grid-cols-2 gap-8 text-[10px] text-center font-sans break-inside-avoid">
              <div>
                <p className="text-slate-500">Mengetahui,</p>
                <p className="font-bold">Kepala Raudhatul Athfal</p>
                <div className="h-16"></div>
                <p className="font-bold underline">_________________________</p>
                <p className="text-[9px] text-slate-500">NIP. __________________</p>
              </div>
              <div>
                <p className="text-slate-500">Jakarta, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                <p className="font-bold">Guru Kelas / Mata Pelajaran</p>
                <div className="h-16"></div>
                <p className="font-bold underline">_________________________</p>
                <p className="text-[9px] text-slate-500">NIP. __________________</p>
              </div>
            </div>
          </div>
        </div>
      </section>
        </>
      )}

      {/* VALIDATION WARNING MODAL */}
      {validationModal && validationModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-rose-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="bg-rose-50 p-2.5 rounded-full border border-rose-100">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Peringatan Sinkronisasi RPPH</h3>
                <p className="text-xs text-slate-500">Ditemukan data yang belum sinkron atau tidak konsisten dengan Analisis Pembelajaran.</p>
              </div>
            </div>

            <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4 mb-5 max-h-60 overflow-y-auto space-y-2.5">
              {validationModal.messages.map((msg, index) => (
                <div key={index} className="flex gap-2 text-xs text-slate-700 leading-relaxed">
                  <span className="text-rose-500 font-bold shrink-0">•</span>
                  <span>{msg}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 border-t pt-4 border-slate-100">
              <button
                type="button"
                onClick={() => setValidationModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-xl border border-slate-200 transition-all"
              >
                Batal & Perbaiki
              </button>
              <button
                type="button"
                onClick={validationModal.onConfirm}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-600/10 transition-all"
              >
                Tetap Lanjutkan Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
