import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Plus, 
  Trash, 
  Download, 
  Printer, 
  Check, 
  AlertCircle, 
  CalendarDays, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Settings, 
  Layers, 
  Award,
  ChevronRight,
  Info
} from "lucide-react";
import { AnalisisATP, AnalisisTP, AnalisisCP } from "../types";
import { 
  generateKalenderWord, 
  generateProtaWord, 
  generatePromesWord, 
  generateDistribusiWord, 
  generateRppmWord, 
  generateRpphWord 
} from "../lib/exportKalenderUtils";

// Types for Calendar Settings
interface Holiday {
  id: string;
  tanggal: string;
  nama: string;
}

interface HolidayRange {
  id: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  nama: string;
}

interface CalendarConfig {
  tahunPelajaran: string;
  semester: "Semester 1" | "Semester 2";
  tanggalMulai: string;
  tanggalSelesai: string;
  hariBelajar: string[]; // ["Senin", "Rabu"] etc.
  liburNasional: Holiday[];
  liburSemester: HolidayRange[];
  liburKhususRa: HolidayRange[];
  kegiatanMadrasah: Holiday[];
  asesmen: HolidayRange[];
  phbi: Holiday[];
  phbn: Holiday[];
  classMeeting: HolidayRange[];
  penerimaanRapor: string;
}

// Initial default settings
const DEFAULT_CONFIG: CalendarConfig = {
  tahunPelajaran: "2026/2027",
  semester: "Semester 1",
  tanggalMulai: "2026-07-13",
  tanggalSelesai: "2026-12-18",
  hariBelajar: ["Senin", "Rabu"],
  liburNasional: [
    { id: "ln-1", tanggal: "2026-08-17", nama: "Hari Kemerdekaan RI" },
    { id: "ln-2", tanggal: "2026-10-29", nama: "Maulid Nabi Muhammad SAW" }
  ],
  liburSemester: [
    { id: "ls-1", tanggalMulai: "2026-12-21", tanggalSelesai: "2026-12-31", nama: "Libur Akhir Semester 1" }
  ],
  liburKhususRa: [
    { id: "lk-1", tanggalMulai: "2026-10-12", tanggalSelesai: "2026-10-14", nama: "Hari Guru & Milad RA" }
  ],
  kegiatanMadrasah: [
    { id: "km-1", tanggal: "2026-07-14", nama: "Matsama Hari 2" },
    { id: "km-2", tanggal: "2026-07-15", nama: "Matsama Hari 3" }
  ],
  asesmen: [
    { id: "as-1", tanggalMulai: "2026-11-30", tanggalSelesai: "2026-12-04", nama: "Asesmen Sumatif Semester" }
  ],
  phbi: [
    { id: "pi-1", tanggal: "2026-07-16", nama: "Tahun Baru Islam 1448 H" }
  ],
  phbn: [
    { id: "pn-1", tanggal: "2026-11-10", nama: "Hari Pahlawan" }
  ],
  classMeeting: [
    { id: "cm-1", tanggalMulai: "2026-12-07", tanggalSelesai: "2026-12-11", nama: "Class Meeting RA" },
  ],
  penerimaanRapor: "2026-12-18"
};

// Map Day Name in Indonesian
const INDO_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const INDO_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

// Helper to check if a date is within a range
const isDateInRange = (dateStr: string, startStr: string, endStr: string) => {
  const d = new Date(dateStr).getTime();
  const s = new Date(startStr).getTime();
  const e = new Date(endStr).getTime();
  return d >= s && d <= e;
};

// Helper to format date to Indonesian string
const formatIndoDate = (dateStr: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${INDO_DAYS[d.getDay()]}, ${d.getDate()} ${INDO_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export default function KalenderPerangkat() {
  // Load config from localStorage
  const [config, setConfig] = useState<CalendarConfig>(() => {
    const saved = localStorage.getItem("ra_calendar_config");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_CONFIG;
      }
    }
    return DEFAULT_CONFIG;
  });

  // Database lists
  const [atps, setAtps] = useState<AnalisisATP[]>([]);
  const [tps, setTps] = useState<AnalisisTP[]>([]);
  const [cps, setCps] = useState<AnalisisCP[]>([]);

  // Sub-tabs in the Kalender & Perangkat module
  const [subTab, setSubTab] = useState<"kalender" | "prota" | "promes" | "distribusi" | "rppm" | "rpph">("kalender");

  // Selection states for printing or viewing RPPH
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>("");

  // Input state for custom event additions
  const [newHolidayDate, setNewHolidayDate] = useState("");
  const [newHolidayName, setNewHolidayName] = useState("");
  const [newHolidayType, setNewHolidayType] = useState<"nasional" | "kegiatan" | "phbi" | "phbn">("nasional");

  const [newRangeStart, setNewRangeStart] = useState("");
  const [newRangeEnd, setNewRangeEnd] = useState("");
  const [newRangeName, setNewRangeName] = useState("");
  const [newRangeType, setNewRangeType] = useState<"liburSemester" | "liburKhususRa" | "asesmen" | "classMeeting">("liburSemester");

  // Load ATP, TP, CP from localStorage on mount and when changing tabs
  useEffect(() => {
    try {
      const storedAtps = localStorage.getItem("analisis_atp");
      if (storedAtps) setAtps(JSON.parse(storedAtps));

      const storedTps = localStorage.getItem("analisis_tp");
      if (storedTps) setTps(JSON.parse(storedTps));

      const storedCps = localStorage.getItem("analisis_cp");
      if (storedCps) setCps(JSON.parse(storedCps));
    } catch (e) {
      console.error("Gagal memuat data pendukung", e);
    }
  }, [subTab]);

  // Save config to localStorage
  const saveConfig = (newConfig: CalendarConfig) => {
    setConfig(newConfig);
    localStorage.setItem("ra_calendar_config", JSON.stringify(newConfig));
  };

  // Check if a specific date is a non-effective day
  const getDayStatus = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayName = INDO_DAYS[d.getDay()];

    // 1. Check weekend (Minggu is always holiday)
    if (d.getDay() === 0) {
      return { isEffective: false, label: "Hari Libur (Minggu)", type: "holiday" };
    }

    // Check if it is a configured learning day
    if (!config.hariBelajar.includes(dayName)) {
      return { isEffective: false, label: `Bukan Hari Belajar (${dayName})`, type: "non-learning" };
    }

    // 2. Check national holiday
    const hNasional = config.liburNasional.find(h => h.tanggal === dateStr);
    if (hNasional) return { isEffective: false, label: hNasional.nama, type: "holiday-nasional" };

    // 3. Check PHBI
    const hPhbi = config.phbi.find(h => h.tanggal === dateStr);
    if (hPhbi) return { isEffective: false, label: hPhbi.nama, type: "phbi" };

    // 4. Check PHBN
    const hPhbn = config.phbn.find(h => h.tanggal === dateStr);
    if (hPhbn) return { isEffective: false, label: hPhbn.nama, type: "phbn" };

    // 5. Check Rapor
    if (config.penerimaanRapor === dateStr) {
      return { isEffective: false, label: "Penerimaan Rapor", type: "rapor" };
    }

    // 6. Check semester breaks (range)
    const hSemester = config.liburSemester.find(r => isDateInRange(dateStr, r.tanggalMulai, r.tanggalSelesai));
    if (hSemester) return { isEffective: false, label: hSemester.nama, type: "libur-semester" };

    // 7. Check special RA holidays (range)
    const hKhusus = config.liburKhususRa.find(r => isDateInRange(dateStr, r.tanggalMulai, r.tanggalSelesai));
    if (hKhusus) return { isEffective: false, label: hKhusus.nama, type: "libur-khusus" };

    // 8. Check madrasah activities
    const hKegiatan = config.kegiatanMadrasah.find(h => h.tanggal === dateStr);
    if (hKegiatan) return { isEffective: false, label: hKegiatan.nama, type: "kegiatan-madrasah" };

    // 9. Check assessment periods (range)
    const hAsesmen = config.asesmen.find(r => isDateInRange(dateStr, r.tanggalMulai, r.tanggalSelesai));
    if (hAsesmen) return { isEffective: false, label: hAsesmen.nama, type: "asesmen" };

    // 10. Check Class meeting periods (range)
    const hClassMeeting = config.classMeeting.find(r => isDateInRange(dateStr, r.tanggalMulai, r.tanggalSelesai));
    if (hClassMeeting) return { isEffective: false, label: hClassMeeting.nama, type: "class-meeting" };

    return { isEffective: true, label: "Hari Belajar Efektif", type: "effective" };
  };

  // Generate all days in the academic period
  const generateAcademicCalendar = () => {
    const start = new Date(config.tanggalMulai);
    const end = new Date(config.tanggalSelesai);
    const calendarDays: Array<{
      date: string;
      dayOfWeek: number;
      dayName: string;
      isEffective: boolean;
      label: string;
      type: string;
    }> = [];

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return [];
    }

    const current = new Date(start);
    while (current <= end) {
      const dateStr = current.toISOString().split("T")[0];
      const status = getDayStatus(dateStr);
      calendarDays.push({
        date: dateStr,
        dayOfWeek: current.getDay(),
        dayName: INDO_DAYS[current.getDay()],
        isEffective: status.isEffective,
        label: status.label,
        type: status.type
      });
      current.setDate(current.getDate() + 1);
    }

    return calendarDays;
  };

  const calendarDays = generateAcademicCalendar();

  // Group days into weeks starting from first Monday of or before start date
  const getAcademicWeeks = () => {
    if (calendarDays.length === 0) return [];
    
    const weeks: Array<{
      weekIndex: number;
      label: string;
      days: typeof calendarDays;
      isEffective: boolean;
      effectiveDaysCount: number;
    }> = [];

    // Let's group calendarDays sequentially. We slice them into groups of 7 starting from Monday.
    // To represent realistic school weeks, we find the Monday of each week.
    let currentWeekDays: typeof calendarDays = [];
    let weekCounter = 1;

    calendarDays.forEach((day, index) => {
      currentWeekDays.push(day);
      
      // If it is Sunday, or last day of the list, we wrap up the week
      if (day.dayOfWeek === 0 || index === calendarDays.length - 1) {
        const effectiveCount = currentWeekDays.filter(d => d.isEffective).length;
        weeks.push({
          weekIndex: weekCounter,
          label: `Minggu ${weekCounter}`,
          days: currentWeekDays,
          isEffective: effectiveCount > 0,
          effectiveDaysCount: effectiveCount
        });
        currentWeekDays = [];
        weekCounter++;
      }
    });

    return weeks;
  };

  const academicWeeks = getAcademicWeeks();
  const effectiveWeeks = academicWeeks.filter(w => w.isEffective);
  const totalEffectiveDaysCount = calendarDays.filter(d => d.isEffective).length;

  // Active ATP list
  const activeAtps = atps.filter(a => a.selected !== false);

  // Parse estimated week duration of an ATP
  const parseAtpDuration = (atp: AnalisisATP) => {
    const durationStr = atp.estimasiMinggu || "1 Minggu";
    const num = parseInt(durationStr);
    return isNaN(num) ? 1 : num;
  };

  // Map ATPs to the calendar weeks
  const getAtpDistribution = () => {
    const distribution: Array<{
      weekIndex: number;
      weekLabel: string;
      atp: AnalisisATP | null;
      meetings: Array<{
        meetingIndex: number;
        date: string;
        dayName: string;
        title: string;
        isEffective: boolean;
      }>;
    }> = [];

    let atpPointer = 0;
    let weeksFilled = 0;

    effectiveWeeks.forEach((week) => {
      // Find which ATP should occupy this week
      let assignedAtp: AnalisisATP | null = null;
      
      if (activeAtps.length > 0) {
        // Calculate cumulative weeks filled by previous ATPs
        let tempWeeksAccum = 0;
        let currentAtpIndex = 0;

        while (currentAtpIndex < activeAtps.length) {
          const duration = parseAtpDuration(activeAtps[currentAtpIndex]);
          if (weeksFilled < tempWeeksAccum + duration) {
            assignedAtp = activeAtps[currentAtpIndex];
            break;
          }
          tempWeeksAccum += duration;
          currentAtpIndex++;
        }
        weeksFilled++;
      }

      // Map the effective learning days of this week to meetings
      const effectiveMeetingsInWeek = week.days.filter(d => d.isEffective);
      const meetings = effectiveMeetingsInWeek.map((day, idx) => ({
        meetingIndex: idx + 1,
        date: day.date,
        dayName: day.dayName,
        title: `Pertemuan ${idx + 1}`,
        isEffective: true
      }));

      distribution.push({
        weekIndex: week.weekIndex,
        weekLabel: week.label,
        atp: assignedAtp,
        meetings
      });
    });

    return distribution;
  };

  const distributedSchedule = getAtpDistribution();

  // Flattened meetings for easy search and individual RPPH viewing
  const allScheduledMeetings: Array<{
    id: string; // "week-x-meet-y"
    date: string;
    dayName: string;
    weekIndex: number;
    weekLabel: string;
    meetingIndex: number;
    totalMeetingsInWeek: number;
    atp: AnalisisATP;
    tp: AnalisisTP | null;
  }> = [];

  distributedSchedule.forEach((item) => {
    if (!item.atp) return;
    // Find parent TP
    const relatedTp = tps.find(t => t.id === item.atp?.tpId) || null;

    item.meetings.forEach((meet) => {
      allScheduledMeetings.push({
        id: `week-${item.weekIndex}-meet-${meet.meetingIndex}`,
        date: meet.date,
        dayName: meet.dayName,
        weekIndex: item.weekIndex,
        weekLabel: item.weekLabel,
        meetingIndex: meet.meetingIndex,
        totalMeetingsInWeek: item.meetings.length,
        atp: item.atp!,
        tp: relatedTp
      });
    });
  });

  // Automatically set selected meeting to first meeting if not yet set
  useEffect(() => {
    if (allScheduledMeetings.length > 0 && !selectedMeetingId) {
      setSelectedMeetingId(allScheduledMeetings[0].id);
    }
  }, [allScheduledMeetings, selectedMeetingId]);

  // Handle addition of custom holiday / single-day event
  const handleAddSingleEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayDate || !newHolidayName) return;

    const id = "evt-" + Date.now();
    const newEvent = { id, tanggal: newHolidayDate, nama: newHolidayName };

    const updated = { ...config };
    if (newHolidayType === "nasional") updated.liburNasional.push(newEvent);
    if (newHolidayType === "kegiatan") updated.kegiatanMadrasah.push(newEvent);
    if (newHolidayType === "phbi") updated.phbi.push(newEvent);
    if (newHolidayType === "phbn") updated.phbn.push(newEvent);

    saveConfig(updated);
    setNewHolidayDate("");
    setNewHolidayName("");
  };

  // Handle addition of custom range event (libur, asesmen, class meeting)
  const handleAddRangeEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRangeStart || !newRangeEnd || !newRangeName) return;

    const id = "rng-" + Date.now();
    const newRange = { id, tanggalMulai: newRangeStart, tanggalSelesai: newRangeEnd, nama: newRangeName };

    const updated = { ...config };
    if (newRangeType === "liburSemester") updated.liburSemester.push(newRange);
    if (newRangeType === "liburKhususRa") updated.liburKhususRa.push(newRange);
    if (newRangeType === "asesmen") updated.asesmen.push(newRange);
    if (newRangeType === "classMeeting") updated.classMeeting.push(newRange);

    saveConfig(updated);
    setNewRangeStart("");
    setNewRangeEnd("");
    setNewRangeName("");
  };

  // Deletion helper
  const handleDeleteEvent = (id: string, type: string) => {
    const updated = { ...config };
    if (type === "nasional") updated.liburNasional = updated.liburNasional.filter(x => x.id !== id);
    if (type === "kegiatan") updated.kegiatanMadrasah = updated.kegiatanMadrasah.filter(x => x.id !== id);
    if (type === "phbi") updated.phbi = updated.phbi.filter(x => x.id !== id);
    if (type === "phbn") updated.phbn = updated.phbn.filter(x => x.id !== id);
    if (type === "liburSemester") updated.liburSemester = updated.liburSemester.filter(x => x.id !== id);
    if (type === "liburKhususRa") updated.liburKhususRa = updated.liburKhususRa.filter(x => x.id !== id);
    if (type === "asesmen") updated.asesmen = updated.asesmen.filter(x => x.id !== id);
    if (type === "classMeeting") updated.classMeeting = updated.classMeeting.filter(x => x.id !== id);

    saveConfig(updated);
  };

  // Toggle school learning day
  const handleToggleLearnDay = (day: string) => {
    const updated = { ...config };
    if (updated.hariBelajar.includes(day)) {
      if (updated.hariBelajar.length <= 1) return; // Must have at least 1 learning day
      updated.hariBelajar = updated.hariBelajar.filter(d => d !== day);
    } else {
      updated.hariBelajar.push(day);
    }
    saveConfig(updated);
  };

  // Generate RPPH data based on a meeting index and context
  const getRpphForMeeting = (meet: typeof allScheduledMeetings[0]) => {
    const atp = meet.atp;
    const tp = meet.tp;
    const isFirstMeet = meet.meetingIndex === 1;
    const isSecondMeet = meet.meetingIndex === 2 || (meet.meetingIndex === meet.totalMeetingsInWeek && meet.totalMeetingsInWeek > 1);

    // Build specific daily topics
    let subTema = atp.namaAtp || "Topik Pembelajaran";
    let subTopik = atp.text || "Sub-Topik Utama";
    
    // Generate daily activities split
    let pendahuluan = [
      "Mengucapkan salam, berdoa, dan membiasakan nilai cinta (KBC).",
      "Guru membacakan buku cerita bergambar atau menampilkan objek alamiah terkait.",
      "Apersepsi dan curah pendapat awal tentang pengalaman belajar anak."
    ];
    let inti = [];
    let penutup = [
      "Evaluasi & Refleksi harian: Bertanya jawab apa saja yang sudah dikerjakan anak.",
      "Apresiasi dan penguatan atas hasil karya atau usaha anak.",
      "Doa penutup, merapikan alat belajar, dan salam perpisahan."
    ];
    let asesmen = "Formatif: Observasi partisipasi, anekdot kemandirian anak, dan dokumentasi foto berseri.";

    if (isFirstMeet) {
      // First Meeting: Pendahuluan, Eksplorasi Awal, Inti 1, Refleksi Awal
      inti = [
        {
          judul: "Ragam Main 1: Eksplorasi Awal & Klasifikasi",
          deskripsi: `Anak diajak mengamati secara fisik, meraba, dan menyebutkan ciri-ciri utama dari ${atp.materi || "materi pembelajaran"}.`,
          alatBahan: "Benda konkret/nyata, wadah pengelompokan, kaca pembesar."
        },
        {
          judul: "Ragam Main 2: Kolaborasi & Menggambar",
          deskripsi: "Anak berkolaborasi berpasangan mengekspresikan ide awal mereka melalui coretan, gambar, atau pasir mainan.",
          alatBahan: "Kertas gambar, krayon, nampan pasir."
        }
      ];
      pendahuluan.push(`Materi KBC: ${atp.nilaiCinta || "Cinta Allah, Rasul, dan Sesama"}.`);
    } else {
      // Second/Last Meeting: Review Singkat, Pendalaman, Inti 2, Karya, Refleksi Akhir, Asesmen
      inti = [
        {
          judul: "Ragam Main 1: Pendalaman & Pembuatan Karya (Produk)",
          deskripsi: `Anak menuangkan pemahaman mendalam mereka menjadi sebuah produk nyata: kolase, bentuk plastisin, atau rancangan balok tentang ${atp.materi || "materi"}.`,
          alatBahan: "Bahan alam (loose parts), lem, ranting, plastisin warna-warni."
        },
        {
          judul: "Ragam Main 2: Presentasi & Show & Tell",
          deskripsi: "Anak menunjukkan karya yang dibuatnya kepada teman sekelas dan menceritakan proses pembuatannya dengan percaya diri.",
          alatBahan: "Karya anak, ruang pajangan."
        }
      ];
      asesmen = `Formatif Akhir: Penilaian unjuk kerja produk anak terkait ${atp.namaAtp || "kegiatan"}, catatan ceklis indikator KKTP, dan foto portofolio.`;
    }

    return {
      title: `RPPH Pertemuan ${meet.meetingIndex} (${meet.dayName})`,
      tanggal: meet.date,
      hari: meet.dayName,
      pertemuanKe: meet.meetingIndex,
      mingguKe: meet.weekIndex,
      semester: config.semester,
      tahunPelajaran: config.tahunPelajaran,
      tema: atp.temaKbc || "Aku Sayang Bumi",
      subTema,
      subTopik,
      atpKode: atp.kodeAtp || "ATP",
      atpText: atp.text,
      tpText: tp ? tp.text : "Tujuan Pembelajaran belum terhubung",
      iktp: [
        `Anak mampu mempraktikkan langsung kegiatan pembelajaran ${atp.kompetensi || ""}.`,
        `Anak menunjukkan ketertarikan aktif dan nilai cinta: ${atp.nilaiCinta || "Cinta Lingkungan"}.`
      ],
      pendahuluan,
      inti,
      penutup,
      asesmen
    };
  };

  // Find currently active meeting data to display
  const currentMeetingObj = allScheduledMeetings.find(m => m.id === selectedMeetingId);
  const currentRpph = currentMeetingObj ? getRpphForMeeting(currentMeetingObj) : null;

  // Print function helper
  const handlePrintRpph = () => {
    const printContent = document.getElementById("rpph-print-area");
    if (!printContent) return;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    window.location.reload();
  };

  // State variables for Word export & Validation Warnings
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportTab = async (type: "kalender" | "prota" | "promes" | "distribusi" | "rppm" | "rpph") => {
    const errors: string[] = [];

    // 1. General parameters validations
    if (!config.tanggalMulai || !config.tanggalSelesai) {
      errors.push("Tanggal mulai atau tanggal selesai semester belum diatur.");
    }
    if (!config.hariBelajar || config.hariBelajar.length === 0) {
      errors.push("Hari belajar efektif belum terpilih (silakan pilih minimal 1 hari belajar).");
    }
    if (calendarDays.length === 0) {
      errors.push("Daftar hari kalender kosong atau tanggal semester tidak valid.");
    }

    // 2. Tab-specific validations
    if (type === "prota" || type === "promes" || type === "distribusi" || type === "rppm") {
      if (activeAtps.length === 0) {
        errors.push("Belum ada Alur Tujuan Pembelajaran (ATP) yang terpilih. Silakan centang/aktifkan ATP terlebih dahulu di modul Analisis Pembelajaran.");
      }
    }

    if (type === "promes" && effectiveWeeks.length === 0) {
      errors.push("Tidak ada minggu efektif belajar dalam rentang tanggal semester yang ditentukan.");
    }

    if (type === "distribusi" && allScheduledMeetings.length === 0) {
      errors.push("Tidak ada rencana pertemuan belajar yang terjadwal. Periksa parameter kalender dan hari belajar.");
    }

    // Check if ATPs are missing essential KBC/DL metadata (data belum lengkap)
    if (type === "promes" || type === "distribusi" || type === "rppm" || type === "prota") {
      const incompleteAtps = activeAtps.filter(
        (atp) => !atp.temaKbc || !atp.nilaiCinta || !atp.materi
      );
      if (incompleteAtps.length > 0) {
        errors.push(`Ada ${incompleteAtps.length} ATP aktif yang memiliki data penting (Tema KBC, Nilai Cinta, atau Materi) yang belum lengkap.`);
      }
    }

    if (type === "rpph") {
      if (!currentRpph) {
        errors.push("Rencana harian (RPPH) tidak ditemukan atau tidak ada pertemuan terpilih.");
      }
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      setIsValidationModalOpen(true);
      return;
    }

    try {
      setIsExporting(true);
      let blob: Blob;
      let filename = "";

      if (type === "kalender") {
        blob = await generateKalenderWord(config, academicWeeks, totalEffectiveDaysCount);
        filename = `Kalender_Akademik_${config.tahunPelajaran.replace(/\//g, "-")}.docx`;
      } else if (type === "prota") {
        blob = await generateProtaWord(config, activeAtps);
        filename = `Prota_${config.tahunPelajaran.replace(/\//g, "-")}.docx`;
      } else if (type === "promes") {
        blob = await generatePromesWord(config, activeAtps, effectiveWeeks, distributedSchedule);
        filename = `Promes_${config.tahunPelajaran.replace(/\//g, "-")}.docx`;
      } else if (type === "distribusi") {
        blob = await generateDistribusiWord(config, distributedSchedule);
        filename = `Distribusi_ATP_${config.tahunPelajaran.replace(/\//g, "-")}.docx`;
      } else if (type === "rppm") {
        blob = await generateRppmWord(config, distributedSchedule);
        filename = `RPPM_${config.tahunPelajaran.replace(/\//g, "-")}.docx`;
      } else {
        blob = await generateRpphWord(config, currentRpph);
        filename = `RPPH_P${currentRpph.pertemuanKe}_W${currentRpph.mingguKe}.docx`;
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert("Dokumen berhasil dibuat.");
    } catch (err) {
      console.error("Gagal mengekspor ke Word:", err);
      alert("Gagal mengekspor dokumen Word. Silakan coba kembali.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 font-sans" id="academic-calendar-module">
      
      {/* 🚀 MODULE HEADER & SUB-NAVIGATION */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shrink-0 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="p-1 bg-emerald-100 text-emerald-700 rounded-lg">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-base font-extrabold text-slate-800 tracking-tight">
              Kalender Akademik & Penjadwalan Otomatis
            </h1>
          </div>
          <p className="text-xs font-semibold text-slate-500">
            Aplikasi Perangkat Pembelajaran Raudhatul Athfal (RA) KBC
          </p>
        </div>

        {/* Dynamic Stats Row */}
        <div className="flex items-center gap-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl px-4 py-2 text-xs font-bold text-emerald-800">
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">Minggu Efektif</span>
            <span className="text-sm font-extrabold">{effectiveWeeks.length} Minggu</span>
          </div>
          <div className="border-l border-emerald-200 h-8"></div>
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">Hari Efektif</span>
            <span className="text-sm font-extrabold">{totalEffectiveDaysCount} Hari</span>
          </div>
          <div className="border-l border-emerald-200 h-8"></div>
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">Pertemuan Terjadwal</span>
            <span className="text-sm font-extrabold">{allScheduledMeetings.length} Rencana</span>
          </div>
        </div>
      </div>

      {/* SUB-MENU TABS */}
      <div className="bg-white border-b border-slate-150 px-6 py-2 flex gap-1.5 shrink-0 overflow-x-auto scrollbar-none">
        {[
          { id: "kalender", label: "📅 Kalender", desc: "Setting & Grid" },
          { id: "prota", label: "📊 Prota", desc: "Program Tahunan" },
          { id: "promes", label: "📘 Promes", desc: "Program Semester" },
          { id: "distribusi", label: "📅 Distribusi ATP", desc: "Plot Tanggal" },
          { id: "rppm", label: "📖 RPPM", desc: "Program Mingguan" },
          { id: "rpph", label: "📄 RPPH", desc: "Rencana Pembelajaran" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl border text-left cursor-pointer transition-all ${
              subTab === tab.id
                ? "bg-slate-900 border-slate-900 text-white shadow-md font-bold scale-[1.02]"
                : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
            }`}
            id={`subtab-btn-${tab.id}`}
          >
            <div className="text-xs font-extrabold leading-none mb-0.5">{tab.label}</div>
            <div className={`text-[9px] font-medium leading-none ${subTab === tab.id ? "text-slate-300" : "text-slate-400"}`}>
              {tab.desc}
            </div>
          </button>
        ))}
      </div>

      {/* 🚀 SUB-VIEW CONTENT CONTAINER */}
      <div className="flex-1 overflow-y-auto p-6 min-h-0">

        {/* 1. KALENDER AKADEMIK & SETTINGS */}
        {subTab === "kalender" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="view-settings-kalender">
            
            {/* Left Column: Form Settings */}
            <div className="space-y-6">
              
              {/* General Parameters */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Parameter Semester</h3>
                
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Tahun Pelajaran</label>
                    <input
                      type="text"
                      value={config.tahunPelajaran}
                      onChange={(e) => saveConfig({ ...config, tahunPelajaran: e.target.value })}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Semester</label>
                    <select
                      value={config.semester}
                      onChange={(e) => saveConfig({ ...config, semester: e.target.value as any })}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    >
                      <option value="Semester 1">Semester 1 (Ganjil)</option>
                      <option value="Semester 2">Semester 2 (Genap)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggal Mulai</label>
                      <input
                        type="date"
                        value={config.tanggalMulai}
                        onChange={(e) => saveConfig({ ...config, tanggalMulai: e.target.value })}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggal Selesai</label>
                      <input
                        type="date"
                        value={config.tanggalSelesai}
                        onChange={(e) => saveConfig({ ...config, tanggalSelesai: e.target.value })}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Hari Belajar Efektif RA</label>
                    <div className="flex flex-wrap gap-2">
                      {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((day) => {
                        const isChecked = config.hariBelajar.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleToggleLearnDay(day)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                              isChecked
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggal Penerimaan Rapor</label>
                    <input
                      type="date"
                      value={config.penerimaanRapor}
                      onChange={(e) => saveConfig({ ...config, penerimaanRapor: e.target.value })}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              {/* Form Custom Single Events (Libur Nasional, dll) */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Tambah Event Tunggal (Hari Libur/Kegiatan)</h3>
                <form onSubmit={handleAddSingleEvent} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Jenis Event</label>
                    <select
                      value={newHolidayType}
                      onChange={(e) => setNewHolidayType(e.target.value as any)}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    >
                      <option value="nasional">Libur Nasional</option>
                      <option value="kegiatan">Kegiatan Madrasah</option>
                      <option value="phbi">PHBI (Hari Besar Islam)</option>
                      <option value="phbn">PHBN (Hari Besar Nasional)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggal</label>
                      <input
                        type="date"
                        value={newHolidayDate}
                        onChange={(e) => setNewHolidayDate(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Event</label>
                      <input
                        type="text"
                        value={newHolidayName}
                        placeholder="Nama Libur/Kegiatan"
                        onChange={(e) => setNewHolidayName(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/10"
                  >
                    <Plus className="w-4 h-4" /> Simpan Event
                  </button>
                </form>
              </div>

              {/* Form Custom Ranges (Semester Breaks, Assessment, etc.) */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Tambah Event Rentang (Libur Semester, Asesmen, dll)</h3>
                <form onSubmit={handleAddRangeEvent} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Jenis Event Rentang</label>
                    <select
                      value={newRangeType}
                      onChange={(e) => setNewRangeType(e.target.value as any)}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    >
                      <option value="liburSemester">Libur Semester</option>
                      <option value="liburKhususRa">Libur Khusus RA</option>
                      <option value="asesmen">Periode Asesmen</option>
                      <option value="classMeeting">Class Meeting</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Rentang Event</label>
                    <input
                      type="text"
                      value={newRangeName}
                      placeholder="e.g., Libur Semester Ganjil"
                      onChange={(e) => setNewRangeName(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Mulai</label>
                      <input
                        type="date"
                        value={newRangeStart}
                        onChange={(e) => setNewRangeStart(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Selesai</label>
                      <input
                        type="date"
                        value={newRangeEnd}
                        onChange={(e) => setNewRangeEnd(e.target.value)}
                        className="w-full mt-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" /> Simpan Rentang
                  </button>
                </form>
              </div>

            </div>

            {/* Right Column: Visual Calendar Grid and Registered Events */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Visual Calendar Grid */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Daftar Hari Kalender (Semester)
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg border border-emerald-100 font-bold">
                    Jumlah Hari Efektif Belajar: {totalEffectiveDaysCount} Hari
                  </span>
                </div>

                <div className="max-h-96 overflow-y-auto border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {academicWeeks.map((week) => (
                    <div key={week.weekIndex} className="p-3 bg-white hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-slate-800">{week.label}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          week.isEffective 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                            : "bg-slate-50 text-slate-400 border border-slate-100"
                        }`}>
                          {week.isEffective ? `${week.effectiveDaysCount} Hari Efektif` : "Tidak Efektif (Libur)"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2">
                        {week.days.map((day) => (
                          <div
                            key={day.date}
                            className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                              day.isEffective
                                ? "bg-emerald-50/40 border-emerald-100 text-slate-800"
                                : day.type === "holiday" || day.type === "holiday-nasional"
                                ? "bg-rose-50/40 border-rose-100 text-rose-800"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            <div>
                              <div className="text-[10px] font-bold leading-none">{day.dayName}</div>
                              <div className="text-xs font-extrabold mt-0.5">{day.date.split("-")[2]}</div>
                            </div>
                            <div className="text-[8px] font-medium leading-tight mt-1.5 line-clamp-1 opacity-80" title={day.label}>
                              {day.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* List of Registered Events & Holidays */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Daftar Libur & Event yang Terdaftar</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Single Events List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-600">Event Tunggal</h4>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {config.liburNasional.map((x) => (
                        <div key={x.id} className="flex items-center justify-between p-2.5 bg-rose-50/30 border border-rose-100 rounded-xl text-xs">
                          <div>
                            <span className="font-extrabold block text-slate-800">{x.nama}</span>
                            <span className="text-[10px] text-slate-500">{formatIndoDate(x.tanggal)} (Libur Nasional)</span>
                          </div>
                          <button onClick={() => handleDeleteEvent(x.id, "nasional")} className="p-1 text-rose-600 hover:bg-rose-100 rounded">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      {config.kegiatanMadrasah.map((x) => (
                        <div key={x.id} className="flex items-center justify-between p-2.5 bg-amber-50/30 border border-amber-100 rounded-xl text-xs">
                          <div>
                            <span className="font-extrabold block text-slate-800">{x.nama}</span>
                            <span className="text-[10px] text-slate-500">{formatIndoDate(x.tanggal)} (Kegiatan Madrasah)</span>
                          </div>
                          <button onClick={() => handleDeleteEvent(x.id, "kegiatan")} className="p-1 text-amber-600 hover:bg-amber-100 rounded">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Range Events List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-600">Event Rentang</h4>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {config.liburSemester.map((x) => (
                        <div key={x.id} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                          <div>
                            <span className="font-extrabold block text-slate-800">{x.nama}</span>
                            <span className="text-[10px] text-slate-500">{formatIndoDate(x.tanggalMulai)} s/d {formatIndoDate(x.tanggalSelesai)}</span>
                          </div>
                          <button onClick={() => handleDeleteEvent(x.id, "liburSemester")} className="p-1 text-slate-600 hover:bg-slate-200 rounded">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      {config.liburKhususRa.map((x) => (
                        <div key={x.id} className="flex items-center justify-between p-2.5 bg-indigo-50/40 border border-indigo-100 rounded-xl text-xs">
                          <div>
                            <span className="font-extrabold block text-slate-800">{x.nama}</span>
                            <span className="text-[10px] text-slate-500">{formatIndoDate(x.tanggalMulai)} s/d {formatIndoDate(x.tanggalSelesai)}</span>
                          </div>
                          <button onClick={() => handleDeleteEvent(x.id, "liburKhususRa")} className="p-1 text-indigo-600 hover:bg-indigo-100 rounded">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      {config.asesmen.map((x) => (
                        <div key={x.id} className="flex items-center justify-between p-2.5 bg-teal-50/30 border border-teal-100 rounded-xl text-xs">
                          <div>
                            <span className="font-extrabold block text-slate-800">{x.nama}</span>
                            <span className="text-[10px] text-slate-500">{formatIndoDate(x.tanggalMulai)} s/d {formatIndoDate(x.tanggalSelesai)}</span>
                          </div>
                          <button onClick={() => handleDeleteEvent(x.id, "asesmen")} className="p-1 text-teal-600 hover:bg-teal-100 rounded">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. PROGRAM TAHUNAN (PROTA) */}
        {subTab === "prota" && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6" id="view-prota">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Program Tahunan (Prota) RA KBC</h2>
                <p className="text-xs text-slate-500">Pembagian Durasi Alokasi Waktu Pembelajaran per Semester secara Terstruktur</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTab("prota")}
                  disabled={isExporting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/15 disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" /> {isExporting ? "Mengekspor..." : "Ekspor Word (.docx)"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak PDF
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold">
                    <th className="p-3.5 border border-slate-800 w-16 text-center">No</th>
                    <th className="p-3.5 border border-slate-800 w-28">Semester</th>
                    <th className="p-3.5 border border-slate-800">Tema KBC</th>
                    <th className="p-3.5 border border-slate-800">Sub-Tema (Aspek Kegiatan / ATP)</th>
                    <th className="p-3.5 border border-slate-800 w-44">Alokasi Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeAtps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 font-bold">
                        Belum ada ATP yang ditambahkan di modul Analisis Pembelajaran!
                      </td>
                    </tr>
                  ) : (
                    activeAtps.map((atp, idx) => (
                      <tr key={atp.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5 border border-slate-200 font-bold text-center">{idx + 1}</td>
                        <td className="p-3.5 border border-slate-200 font-extrabold text-slate-700">{config.semester}</td>
                        <td className="p-3.5 border border-slate-200 font-black text-emerald-700">{atp.temaKbc || "Aku Sayang Bumi"}</td>
                        <td className="p-3.5 border border-slate-200 space-y-1">
                          <div className="font-extrabold text-slate-900">{atp.namaAtp || "Topik Kegiatan"}</div>
                          <div className="text-slate-500 leading-relaxed font-medium">{atp.text}</div>
                        </td>
                        <td className="p-3.5 border border-slate-200 font-extrabold text-slate-800">
                          {atp.estimasiMinggu || "1 Minggu"} ({atp.estimasiPertemuan || "2 Pertemuan"})
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PROGRAM SEMESTER (PROMES) */}
        {subTab === "promes" && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6" id="view-promes">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Program Semester (Promes) RA KBC</h2>
                <p className="text-xs text-slate-500">Mapping Distribusi Alur Tujuan Pembelajaran ke dalam Minggu Efektif Ril</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTab("promes")}
                  disabled={isExporting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/15 disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" /> {isExporting ? "Mengekspor..." : "Ekspor Word (.docx)"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak PDF
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-950 text-white font-bold">
                    <th className="p-3 border border-slate-800 text-center w-12" rowSpan={2}>No</th>
                    <th className="p-3 border border-slate-800" rowSpan={2}>Alur Tujuan Pembelajaran (ATP) / Topik</th>
                    <th className="p-3 border border-slate-800 text-center" rowSpan={2}>Alokasi Waktu</th>
                    <th className="p-1 border border-slate-800 text-center" colSpan={effectiveWeeks.length}>
                      Distribusi Minggu Efektif ({config.semester})
                    </th>
                  </tr>
                  <tr className="bg-slate-900 text-slate-200 text-center font-bold">
                    {effectiveWeeks.map((week) => (
                      <th key={week.weekIndex} className="p-1.5 border border-slate-800 w-10">
                        W{week.weekIndex}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeAtps.length === 0 ? (
                    <tr>
                      <td colSpan={3 + effectiveWeeks.length} className="p-8 text-center text-slate-400 font-bold">
                        Belum ada ATP yang ditambahkan di modul Analisis Pembelajaran!
                      </td>
                    </tr>
                  ) : (
                    activeAtps.map((atp, idx) => {
                      // Find which weeks are filled by this ATP in distributedSchedule
                      const isWeekFilledForAtp = (weekIdx: number) => {
                        const sched = distributedSchedule.find(s => s.weekIndex === weekIdx);
                        return sched?.atp?.id === atp.id;
                      };

                      return (
                        <tr key={atp.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 border border-slate-200 text-center font-bold">{idx + 1}</td>
                          <td className="p-3 border border-slate-200">
                            <span className="font-extrabold text-slate-800 block">{atp.namaAtp || "Topik Kegiatan"}</span>
                            <span className="text-slate-500 font-medium line-clamp-1">{atp.text}</span>
                          </td>
                          <td className="p-3 border border-slate-200 font-bold text-center whitespace-nowrap">
                            {atp.estimasiMinggu || "1 Minggu"}
                          </td>
                          {effectiveWeeks.map((week) => {
                            const filled = isWeekFilledForAtp(week.weekIndex);
                            return (
                              <td
                                key={week.weekIndex}
                                className={`p-1 border border-slate-200 text-center transition-colors ${
                                  filled ? "bg-emerald-600 text-white" : "bg-white"
                                }`}
                              >
                                {filled && <Check className="w-4 h-4 mx-auto stroke-[3]" />}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. DISTRIBUSI ATP */}
        {subTab === "distribusi" && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6" id="view-distribusi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Distribusi Alur Tujuan Pembelajaran (ATP)</h2>
                <p className="text-xs text-slate-500">Pemetaan Tanggal Ril Pembelajaran Tiap Pertemuan untuk Setiap ATP</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTab("distribusi")}
                  disabled={isExporting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/15 disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" /> {isExporting ? "Mengekspor..." : "Ekspor Word (.docx)"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak PDF
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {distributedSchedule.map((item, idx) => (
                <div key={item.weekIndex} className="p-5 border border-slate-200 rounded-2xl bg-white hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-slate-900 text-white font-extrabold text-[10px] rounded-lg uppercase tracking-wider">
                        {item.weekLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-400">Semester Ganjil</span>
                    </div>
                    {item.atp && (
                      <span className="text-[10px] bg-emerald-50 border border-emerald-100 text-emerald-800 px-2.5 py-1 rounded-xl font-extrabold uppercase">
                        {item.atp.temaKbc || "Aku Sayang Bumi"}
                      </span>
                    )}
                  </div>

                  {item.atp ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-black text-slate-800">{item.atp.namaAtp || "Topik Kegiatan"}</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">{item.atp.text}</p>
                      </div>

                      {/* List of Meetings scheduled */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {item.meetings.map((meet) => (
                          <div key={meet.meetingIndex} className="p-3 bg-emerald-50/40 border border-emerald-100/50 rounded-xl flex items-start gap-3">
                            <span className="p-1.5 bg-emerald-100/80 text-emerald-700 rounded-lg shrink-0">
                              <Clock className="w-4 h-4" />
                            </span>
                            <div>
                              <span className="text-[10px] font-black uppercase text-emerald-800 block tracking-wider">
                                Pertemuan {meet.meetingIndex}
                              </span>
                              <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                                {formatIndoDate(meet.date)}
                              </span>
                              <p className="text-[10px] font-medium text-slate-500 mt-1">
                                {meet.meetingIndex === 1 
                                  ? "Fokus: Eksplorasi Awal, Pengenalan Teori & Konsep Dasar, Eksperimen awal"
                                  : "Fokus: Pendalaman, Pembuatan Karya/Produk Siswa, Asesmen Unjuk Kerja"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 font-bold text-xs">
                      Tidak ada materi ATP/Sub-Tema terjadwal pada minggu efektif ini (Dapat digunakan untuk evaluasi atau pengayaan).
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. RPPM (RENCANA MINGGUAN) */}
        {subTab === "rppm" && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6" id="view-rppm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Rencana Pelaksanaan Pembelajaran Mingguan (RPPM)</h2>
                <p className="text-xs text-slate-500">Ringkasan Program Pembelajaran dan Ragam Main Anak Selama Satu Minggu Penuh</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportTab("rppm")}
                  disabled={isExporting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/15 disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" /> {isExporting ? "Mengekspor..." : "Ekspor Word (.docx)"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak PDF
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {distributedSchedule.filter(item => item.atp).map((item, idx) => (
                <div key={item.weekIndex} className="p-6 border border-slate-200 rounded-2xl space-y-4 bg-slate-50/20 hover:bg-white hover:shadow-md transition-all">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-150 pb-4">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400">Minggu Ke-</span>
                      <h4 className="text-sm font-black text-slate-800">{item.weekLabel}</h4>
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400">Tema KBC</span>
                      <h4 className="text-xs font-black text-emerald-700">{item.atp?.temaKbc || "Aku Sayang Bumi"}</h4>
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400">Sub-Tema / Aspek Kegiatan</span>
                      <h4 className="text-xs font-extrabold text-slate-800">{item.atp?.namaAtp || "Topik"}</h4>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Alur Tujuan Pembelajaran (ATP)</h5>
                      <p className="text-xs font-medium text-slate-600 leading-relaxed mt-1">{item.atp?.text}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                        <span className="text-[10px] font-black text-emerald-700 uppercase">Pertemuan 1 (Awal)</span>
                        <h6 className="text-xs font-black text-slate-800 mt-1">Eksplorasi Awal & Klasifikasi Konseptual</h6>
                        <ul className="text-[11px] text-slate-500 font-medium space-y-1 mt-1.5 list-disc pl-4">
                          <li>Mengamati langsung {item.atp?.materi || "media pembelajaran"} dengan alat bantu.</li>
                          <li>Tanya jawab konsep dasar dan nilai moral/cinta yang relevan.</li>
                          <li>Mempraktikkan adab belajar di sekolah secara rukun.</li>
                        </ul>
                      </div>

                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                        <span className="text-[10px] font-black text-emerald-700 uppercase">Pertemuan 2 (Akhir)</span>
                        <h6 className="text-xs font-black text-slate-800 mt-1">Pendalaman, Pembuatan Karya & Evaluasi</h6>
                        <ul className="text-[11px] text-slate-500 font-medium space-y-1 mt-1.5 list-disc pl-4">
                          <li>Membuat produk/karya nyata (loose parts, kolase, atau plastisin).</li>
                          <li>Menyajikan hasil karya (show and tell) di depan kelompok.</li>
                          <li>Asesmen formatif unjuk kerja dan refleksi pemahaman harian.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. RPPH PERTEMUAN (RENCANA HARIAN DETIL) */}
        {subTab === "rpph" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="view-rpph-pertemuan">
            
            {/* Sidebar selector of meetings */}
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Pilih Pertemuan Terjadwal</h3>
                <p className="text-[10px] font-semibold text-slate-500 leading-normal">
                  Rencana RPPH dihitung otomatis secara terpisah per tanggal pertemuan.
                </p>
                
                <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                  {allScheduledMeetings.map((meet) => {
                    const isSelected = meet.id === selectedMeetingId;
                    return (
                      <button
                        key={meet.id}
                        onClick={() => setSelectedMeetingId(meet.id)}
                        className={`w-full p-3 rounded-2xl text-left border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-lg uppercase font-black tracking-wider ${
                            isSelected ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                          }`}>
                            {meet.weekLabel}
                          </span>
                          <span className={`text-[9px] font-extrabold ${isSelected ? "text-emerald-100" : "text-slate-400"}`}>
                            P-{meet.meetingIndex}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold mt-1.5 leading-tight truncate w-full">
                          {meet.atp.namaAtp || "Topik"}
                        </span>
                        <span className={`text-[10px] font-semibold mt-1 ${isSelected ? "text-emerald-100" : "text-slate-500"}`}>
                          {formatIndoDate(meet.date)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Core RPPH display content */}
            <div className="lg:col-span-3 space-y-4">
              {currentRpph ? (
                <>
                  {/* Actions Bar */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      📅 Terhubung Otomatis ke Tanggal Real di Kalender Akademik
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleExportTab("rpph")}
                        disabled={isExporting}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/15 disabled:opacity-50"
                      >
                        <FileText className="w-4 h-4" /> {isExporting ? "Mengekspor..." : "Ekspor Word (.docx)"}
                      </button>
                      <button
                        onClick={handlePrintRpph}
                        className="px-4 py-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Printer className="w-4 h-4" /> Cetak PDF
                      </button>
                    </div>
                  </div>

                  {/* Printable Document Sheet */}
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md space-y-6" id="rpph-print-area">
                    
                    {/* RA Header */}
                    <div className="text-center border-b-2 border-double border-slate-800 pb-5 space-y-1">
                      <h2 className="text-lg font-black tracking-wide uppercase text-slate-950">
                        RENCANA PELAKSANAAN PEMBELAJARAN HARIAN (RPPH)
                      </h2>
                      <h3 className="text-md font-bold uppercase text-slate-800">
                        RAUDHATUL ATHFAL (RA) KBC
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        Tahun Pelajaran {currentRpph.tahunPelajaran} | {currentRpph.semester}
                      </p>
                    </div>

                    {/* Meta data parameters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs">
                      <div className="space-y-1.5">
                        <div className="flex">
                          <span className="w-28 font-bold text-slate-500 uppercase">Hari / Tanggal:</span>
                          <span className="font-extrabold text-slate-800">{formatIndoDate(currentRpph.tanggal)}</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold text-slate-500 uppercase">Minggu Ke-:</span>
                          <span className="font-extrabold text-slate-800">{currentRpph.mingguKe} ({currentRpph.semester})</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold text-slate-500 uppercase">Pertemuan Ke-:</span>
                          <span className="font-extrabold text-slate-800">Pertemuan {currentRpph.pertemuanKe}</span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex">
                          <span className="w-24 font-bold text-slate-500 uppercase">Tema Utama:</span>
                          <span className="font-extrabold text-slate-800">{currentRpph.tema}</span>
                        </div>
                        <div className="flex">
                          <span className="w-24 font-bold text-slate-500 uppercase">Sub-Tema:</span>
                          <span className="font-extrabold text-slate-800">{currentRpph.subTema}</span>
                        </div>
                        <div className="flex">
                          <span className="w-24 font-bold text-slate-500 uppercase">Sub-Topik:</span>
                          <span className="font-extrabold text-slate-800">{currentRpph.subTopik}</span>
                        </div>
                      </div>
                    </div>

                    {/* Section A: Goals */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black bg-slate-900 text-white px-3 py-1.5 rounded-lg uppercase tracking-wider inline-block">
                        A. Tujuan Pembelajaran & IKTP
                      </h4>
                      <div className="space-y-3 pl-1 text-xs">
                        <div>
                          <span className="font-black text-slate-800 block">Alur Tujuan Pembelajaran (ATP):</span>
                          <p className="text-slate-600 font-medium leading-relaxed mt-0.5">{currentRpph.atpText}</p>
                        </div>
                        <div>
                          <span className="font-black text-slate-800 block">Tujuan Pembelajaran Induk (TP):</span>
                          <p className="text-slate-600 font-medium leading-relaxed mt-0.5">{currentRpph.tpText}</p>
                        </div>
                        <div>
                          <span className="font-black text-slate-800 block">Indikator Ketercapaian Tujuan Pembelajaran (IKTP):</span>
                          <ul className="list-decimal pl-4 text-slate-600 font-medium space-y-1 mt-1">
                            {currentRpph.iktp.map((item, idx) => (
                              <li key={idx} className="leading-relaxed">{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Section B: Kegiatan Pembelajaran */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-black bg-slate-900 text-white px-3 py-1.5 rounded-lg uppercase tracking-wider inline-block">
                          B. Langkah Kegiatan Pembelajaran
                        </h4>
                        <span className="ml-2 text-[10px] text-slate-500 font-bold font-mono">
                          {currentRpph.pertemuanKe === 1 ? "(Alur Pembelajaran Awal)" : "(Alur Pembelajaran Akhir & Karya)"}
                        </span>
                      </div>

                      <div className="space-y-4 pl-1 text-xs">
                        {/* Pendahuluan */}
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            <span className="font-black text-slate-800">Kegiatan Pendahuluan (15 Menit)</span>
                          </div>
                          <ul className="list-disc pl-5 text-slate-600 font-medium space-y-1.5">
                            {currentRpph.pendahuluan.map((act, index) => (
                              <li key={index} className="leading-relaxed">{act}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Inti (Ragam Main) */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            <span className="font-black text-slate-800">Kegiatan Inti / Ragam Main (40 Menit)</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {currentRpph.inti.map((rm, idx) => (
                              <div key={idx} className="p-3.5 border border-slate-200 rounded-xl space-y-1.5 bg-slate-50/50">
                                <span className="font-black text-emerald-800 block text-xs">{rm.judul}</span>
                                <p className="text-slate-600 font-medium leading-relaxed text-[11px]">{rm.deskripsi}</p>
                                <div className="text-[10px] text-slate-400 font-bold">
                                  Alat & Bahan: <span className="text-slate-500">{rm.alatBahan}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Penutup */}
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                            <span className="font-black text-slate-800">Kegiatan Penutup (15 Menit)</span>
                          </div>
                          <ul className="list-disc pl-5 text-slate-600 font-medium space-y-1.5">
                            {currentRpph.penutup.map((act, index) => (
                              <li key={index} className="leading-relaxed">{act}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Section C: Asesmen */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black bg-slate-900 text-white px-3 py-1.5 rounded-lg uppercase tracking-wider inline-block">
                        C. Asesmen dan Evaluasi Harian
                      </h4>
                      <div className="p-4 bg-emerald-50/25 border border-emerald-100/40 rounded-2xl pl-4 text-xs font-medium text-slate-700 leading-relaxed">
                        {currentRpph.asesmen}
                      </div>
                    </div>

                    {/* Signatures */}
                    <div className="grid grid-cols-2 gap-6 pt-10 text-xs text-center font-bold">
                      <div className="space-y-16">
                        <span>Mengetahui,<br />Kepala RA KBC</span>
                        <div className="space-y-0.5">
                          <span className="block border-b border-slate-800 w-44 mx-auto pb-0.5">Tatin Sumpena, S.Pd.</span>
                          <span className="text-[10px] text-slate-400 font-medium">NIP. -</span>
                        </div>
                      </div>
                      <div className="space-y-16">
                        <span>Cirebon, {formatIndoDate(currentRpph.tanggal).split(",")[1]}<br />Guru Kelas RA KBC</span>
                        <div className="space-y-0.5">
                          <span className="block border-b border-slate-800 w-44 mx-auto pb-0.5">........................................</span>
                          <span className="text-[10px] text-slate-400 font-medium">NIP. -</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </>
              ) : (
                <div className="bg-white p-12 text-center rounded-3xl border border-dashed border-slate-200 text-slate-400 font-bold">
                  Belum ada pertemuan terjadwal yang bisa diderivasi menjadi RPPH. Pastikan parameter tanggal dan hari belajar sudah diisi dengan benar.
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
