import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } from "docx";

// ==========================================
// TYPES FOR CALENDAR
// ==========================================
export interface Holiday {
  id: string;
  tanggal: string;
  nama: string;
}

export interface HolidayRange {
  id: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  nama: string;
}

export interface CalendarConfig {
  tahunPelajaran: string;
  semester: "Semester 1" | "Semester 2";
  tanggalMulai: string;
  tanggalSelesai: string;
  hariBelajar: string[];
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

const INDO_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const INDO_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

// Format date helper
function formatIndoDateLocal(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${INDO_DAYS[d.getDay()]}, ${d.getDate()} ${INDO_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// ==========================================
// EXPORT 1: KALENDER AKADEMIK
// ==========================================
export async function generateKalenderWord(
  config: CalendarConfig,
  weeks: any[],
  totalEffectiveDays: number
): Promise<Blob> {
  const children: any[] = [];

  // Title
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "KALENDER AKADEMIK & PARAMETER SEMESTER",
          bold: true,
          size: 24,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${config.tahunPelajaran}`,
          bold: true,
          size: 20,
          font: "Calibri",
          color: "0F766E", // Teal
        }),
      ],
    }),
    createHeaderFieldDoc("Tahun Pelajaran", config.tahunPelajaran),
    createHeaderFieldDoc("Semester", config.semester),
    createHeaderFieldDoc("Periode Semester", `${formatIndoDateLocal(config.tanggalMulai)} s.d. ${formatIndoDateLocal(config.tanggalSelesai)}`),
    createHeaderFieldDoc("Hari Belajar", config.hariBelajar.join(", ")),
    createHeaderFieldDoc("Penerimaan Rapor", formatIndoDateLocal(config.penerimaanRapor)),
    createHeaderFieldDoc("Total Hari Efektif", `${totalEffectiveDays} Hari Belajar`),
    new Paragraph({ spacing: { before: 240 } })
  );

  // Section Heading
  children.push(createSectionHeaderDoc("I. RINCIAN MINGGU & HARI BELAJAR"));

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        createCellDoc("Minggu Ke", true, 15, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Status Keefektifan", true, 25, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Rincian Hari & Tanggal", true, 60, AlignmentType.LEFT, "0F766E"),
      ],
    }),
  ];

  weeks.forEach((week) => {
    const daysFormatted = week.days
      .map((d: any) => `${d.dayName} (${d.date.split("-")[2]}): ${d.label}`)
      .join("\n");

    tableRows.push(
      new TableRow({
        children: [
          createCellDoc(week.label, false, 15, AlignmentType.CENTER),
          createCellDoc(
            week.isEffective ? `${week.effectiveDaysCount} Hari Efektif` : "Tidak Efektif (Libur)",
            false,
            25,
            AlignmentType.CENTER,
            week.isEffective ? "F0FDF4" : "F1F5F9"
          ),
          createCellDoc(daysFormatted, false, 60),
        ],
      })
    );
  });

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Section Heading for Registered Events
  children.push(createSectionHeaderDoc("II. DAFTAR LIBUR & KEGIATAN TERDAFTAR"));

  const events: string[] = [];
  config.liburNasional.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggal)} - ${x.nama} (Libur Nasional)`));
  config.kegiatanMadrasah.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggal)} - ${x.nama} (Kegiatan RA)`));
  config.phbi.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggal)} - ${x.nama} (PHBI)`));
  config.phbn.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggal)} - ${x.nama} (PHBN)`));
  config.liburSemester.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggalMulai)} s.d. ${formatIndoDateLocal(x.tanggalSelesai)} - ${x.nama} (Libur Semester)`));
  config.liburKhususRa.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggalMulai)} s.d. ${formatIndoDateLocal(x.tanggalSelesai)} - ${x.nama} (Libur Khusus RA)`));
  config.asesmen.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggalMulai)} s.d. ${formatIndoDateLocal(x.tanggalSelesai)} - ${x.nama} (Asesmen Sumatif)`));
  config.classMeeting.forEach((x) => events.push(`• ${formatIndoDateLocal(x.tanggalMulai)} s.d. ${formatIndoDateLocal(x.tanggalSelesai)} - ${x.nama} (Class Meeting)`));

  if (events.length === 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Tidak ada event atau hari libur khusus yang dikonfigurasi.", font: "Calibri", size: 18 })],
      })
    );
  } else {
    events.forEach((evt) => {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [new TextRun({ text: evt, font: "Calibri", size: 18 })],
        })
      );
    });
  }

  // Signatures
  addSignaturesDoc(children, config.penerimaanRapor);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// EXPORT 2: PROGRAM TAHUNAN (PROTA)
// ==========================================
export async function generateProtaWord(
  config: CalendarConfig,
  activeAtps: any[]
): Promise<Blob> {
  const children: any[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "PROGRAM TAHUNAN (PROTA) RAUDHATUL ATHFAL",
          bold: true,
          size: 24,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${config.tahunPelajaran}`,
          bold: true,
          size: 20,
          font: "Calibri",
          color: "0F766E",
        }),
      ],
    }),
    createHeaderFieldDoc("Lembaga", "Raudhatul Athfal (RA) Kurikulum Berbasis Cinta"),
    createHeaderFieldDoc("Fase", "Fase Fondasi (Usia 4-6 tahun)"),
    createHeaderFieldDoc("Tahun Pelajaran", config.tahunPelajaran),
    new Paragraph({ spacing: { before: 180 } })
  );

  children.push(createSectionHeaderDoc("I. PEMBAGIAN ALUR TUJUAN PEMBELAJARAN (ATP) DAN ALOKASI WAKTU"));

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        createCellDoc("No", true, 8, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Semester", true, 15, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Tema KBC", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc("Alur Tujuan Pembelajaran (ATP) / Topik", true, 42, AlignmentType.LEFT, "0F766E"),
        createCellDoc("Alokasi Waktu", true, 15, AlignmentType.CENTER, "0F766E"),
      ],
    }),
  ];

  activeAtps.forEach((atp, idx) => {
    tableRows.push(
      new TableRow({
        children: [
          createCellDoc((idx + 1).toString(), false, 8, AlignmentType.CENTER),
          createCellDoc(config.semester, false, 15, AlignmentType.CENTER),
          createCellDoc(atp.temaKbc || "Aku Sayang Bumi", false, 20),
          createCellDoc(`${atp.namaAtp || "Topik Kegiatan"}\n\nDeskripsi: ${atp.text}`, false, 42),
          createCellDoc(`${atp.estimasiMinggu || "1 Minggu"}\n(${atp.estimasiPertemuan || "2 Pertemuan"})`, false, 15, AlignmentType.CENTER),
        ],
      })
    );
  });

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Signatures
  addSignaturesDoc(children, config.penerimaanRapor);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// EXPORT 3: PROGRAM SEMESTER (PROMES)
// ==========================================
export async function generatePromesWord(
  config: CalendarConfig,
  activeAtps: any[],
  effectiveWeeks: any[],
  distributedSchedule: any[]
): Promise<Blob> {
  const children: any[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "PROGRAM SEMESTER (PROMES) RAUDHATUL ATHFAL",
          bold: true,
          size: 24,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${config.tahunPelajaran} (${config.semester.toUpperCase()})`,
          bold: true,
          size: 20,
          font: "Calibri",
          color: "0F766E",
        }),
      ],
    }),
    createHeaderFieldDoc("Lembaga", "Raudhatul Athfal (RA) Kurikulum Berbasis Cinta"),
    createHeaderFieldDoc("Fase / Semester", `Fase Fondasi / ${config.semester}`),
    createHeaderFieldDoc("Jumlah Minggu Efektif", `${effectiveWeeks.length} Minggu`),
    new Paragraph({ spacing: { before: 180 } })
  );

  children.push(createSectionHeaderDoc("I. SEBARAN MATERI ATP PADA MINGGU EFEKTIF"));

  // Build high-density layout table
  const colWidthAtp = 35;
  const colWidthAlokasi = 15;
  const colWidthNo = 5;
  const remainingPercent = 100 - colWidthAtp - colWidthAlokasi - colWidthNo;
  const colWidthWeek = remainingPercent / effectiveWeeks.length;

  const headerRow1Children = [
    createCellDoc("No", true, colWidthNo, AlignmentType.CENTER, "0F766E"),
    createCellDoc("Alur Tujuan Pembelajaran (ATP) / Topik", true, colWidthAtp, AlignmentType.LEFT, "0F766E"),
    createCellDoc("Alokasi", true, colWidthAlokasi, AlignmentType.CENTER, "0F766E"),
  ];

  effectiveWeeks.forEach((week) => {
    headerRow1Children.push(createCellDoc(`W${week.weekIndex}`, true, colWidthWeek, AlignmentType.CENTER, "0F766E"));
  });

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: headerRow1Children,
    }),
  ];

  activeAtps.forEach((atp, idx) => {
    const isWeekFilledForAtp = (weekIdx: number) => {
      const sched = distributedSchedule.find((s) => s.weekIndex === weekIdx);
      return sched?.atp?.id === atp.id;
    };

    const rowChildren = [
      createCellDoc((idx + 1).toString(), false, colWidthNo, AlignmentType.CENTER),
      createCellDoc(`${atp.namaAtp || "Topik"}\n${atp.text.substring(0, 70)}...`, false, colWidthAtp),
      createCellDoc(atp.estimasiMinggu || "1 Minggu", false, colWidthAlokasi, AlignmentType.CENTER),
    ];

    effectiveWeeks.forEach((week) => {
      const filled = isWeekFilledForAtp(week.weekIndex);
      rowChildren.push(
        createCellDoc(filled ? "✓" : "", false, colWidthWeek, AlignmentType.CENTER, filled ? "D1FAE5" : "FFFFFF")
      );
    });

    tableRows.push(new TableRow({ children: rowChildren }));
  });

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Signatures
  addSignaturesDoc(children, config.penerimaanRapor);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// EXPORT 4: DISTRIBUSI ATP
// ==========================================
export async function generateDistribusiWord(
  config: CalendarConfig,
  distributedSchedule: any[]
): Promise<Blob> {
  const children: any[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "DISTRIBUSI ALUR TUJUAN PEMBELAJARAN (ATP) HARIAN",
          bold: true,
          size: 24,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${config.tahunPelajaran}`,
          bold: true,
          size: 20,
          font: "Calibri",
          color: "0F766E",
        }),
      ],
    }),
    createHeaderFieldDoc("Lembaga", "Raudhatul Athfal (RA) Kurikulum Berbasis Cinta"),
    createHeaderFieldDoc("Fase / Semester", `Fase Fondasi / ${config.semester}`),
    new Paragraph({ spacing: { before: 180 } })
  );

  children.push(createSectionHeaderDoc("I. JADWAL DETAIL SEBARAN PERTEMUAN"));

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        createCellDoc("Minggu", true, 15, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Topik / Alur Tujuan Pembelajaran (ATP)", true, 45, AlignmentType.LEFT, "0F766E"),
        createCellDoc("Tanggal Ril & Fokus Pembelajaran Harian", true, 40, AlignmentType.LEFT, "0F766E"),
      ],
    }),
  ];

  distributedSchedule.forEach((item) => {
    let focusText = "";
    if (item.atp) {
      focusText = item.meetings
        .map(
          (meet: any) =>
            `• Pertemuan ${meet.meetingIndex} (${formatIndoDateLocal(meet.date)}):\n` +
            `  ${meet.meetingIndex === 1 
                ? "Fokus: Eksplorasi Awal, Pengenalan Teori & Konsep Dasar, Eksperimen awal"
                : "Fokus: Pendalaman, Pembuatan Karya/Produk Siswa, Asesmen Unjuk Kerja"}`
        )
        .join("\n\n");
    } else {
      focusText = "Tidak ada pembelajaran efektif (digunakan untuk pengayaan/evaluasi)";
    }

    tableRows.push(
      new TableRow({
        children: [
          createCellDoc(item.weekLabel, false, 15, AlignmentType.CENTER),
          createCellDoc(
            item.atp
              ? `Topik: ${item.atp.namaAtp || "Topik"}\nTema KBC: ${item.atp.temaKbc || "—"}\n\nATP: ${item.atp.text}`
              : "Libur / Evaluasi",
            false,
            45
          ),
          createCellDoc(focusText, false, 40),
        ],
      })
    );
  });

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Signatures
  addSignaturesDoc(children, config.penerimaanRapor);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// EXPORT 5: RPPM (RENCANA MINGGUAN)
// ==========================================
export async function generateRppmWord(
  config: CalendarConfig,
  distributedSchedule: any[]
): Promise<Blob> {
  const children: any[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "RENCANA PELAKSANAAN PEMBELAJARAN MINGGUAN (RPPM)",
          bold: true,
          size: 24,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${config.tahunPelajaran}`,
          bold: true,
          size: 20,
          font: "Calibri",
          color: "0F766E",
        }),
      ],
    }),
    createHeaderFieldDoc("Lembaga", "Raudhatul Athfal (RA) Kurikulum Berbasis Cinta"),
    createHeaderFieldDoc("Fase / Semester", `Fase Fondasi / ${config.semester}`),
    new Paragraph({ spacing: { before: 180 } })
  );

  children.push(createSectionHeaderDoc("I. MATRIKS PROGRAM MINGGUAN"));

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        createCellDoc("Minggu Ke", true, 12, AlignmentType.CENTER, "0F766E"),
        createCellDoc("Tema KBC & Sub-Tema", true, 28, AlignmentType.LEFT, "0F766E"),
        createCellDoc("Alur Tujuan Pembelajaran (ATP)", true, 30, AlignmentType.LEFT, "0F766E"),
        createCellDoc("Rencana Kegiatan & Ragam Main", true, 30, AlignmentType.LEFT, "0F766E"),
      ],
    }),
  ];

  distributedSchedule
    .filter((item) => item.atp)
    .forEach((item) => {
      const ragamMainText =
        `Pertemuan 1 (Awal):\n` +
        `• Eksplorasi langsung materi: ${item.atp.materi || "—"}.\n` +
        `• Tanya jawab nilai KBC: ${item.atp.nilaiCinta || "—"}.\n` +
        `• Pembiasaan karakter cinta kepada sesama.\n\n` +
        `Pertemuan 2 (Akhir):\n` +
        `• Membuat karya nyata / produk loose parts.\n` +
        `• Unjuk kerja / presentasi (show & tell) hasil karya.\n` +
        `• Refleksi dan asesmen formatif unjuk kerja.`;

      tableRows.push(
        new TableRow({
          children: [
            createCellDoc(item.weekLabel, false, 12, AlignmentType.CENTER),
            createCellDoc(
              `Tema KBC: ${item.atp.temaKbc || "Aku Sayang Bumi"}\n` +
                `Sub-Tema: ${item.atp.namaAtp || "Topik Kegiatan"}`,
              false,
              28
            ),
            createCellDoc(item.atp.text, false, 30),
            createCellDoc(ragamMainText, false, 30),
          ],
        })
      );
    });

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Signatures
  addSignaturesDoc(children, config.penerimaanRapor);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// EXPORT 6: RPPH PERTEMUAN (RENCANA HARIAN)
// ==========================================
export async function generateRpphWord(
  config: CalendarConfig,
  rpph: any
): Promise<Blob> {
  const children: any[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 180, after: 60 },
      children: [
        new TextRun({
          text: "RENCANA PELAKSANAAN PEMBELAJARAN HARIAN (RPPH)",
          bold: true,
          size: 22,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: `RAUDHATUL ATHFAL (RA) KBC - TAHUN PELAJARAN ${rpph.tahunPelajaran}`,
          bold: true,
          size: 18,
          font: "Calibri",
          color: "0F766E",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Kurikulum Merdeka PAUD Terintegrasi KBC & Deep Learning`,
          italics: true,
          size: 16,
          font: "Calibri",
        }),
      ],
    })
  );

  // Meta parameters Table
  const metaRows = [
    new TableRow({
      children: [
        createCellDoc("Hari / Tanggal", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(formatIndoDateLocal(rpph.tanggal), false, 30),
        createCellDoc("Tema Utama", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(rpph.tema, false, 30),
      ],
    }),
    new TableRow({
      children: [
        createCellDoc("Minggu Ke-", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(`${rpph.mingguKe} (${rpph.semester})`, false, 30),
        createCellDoc("Sub-Tema", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(rpph.subTema, false, 30),
      ],
    }),
    new TableRow({
      children: [
        createCellDoc("Pertemuan Ke-", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(`Pertemuan ${rpph.pertemuanKe}`, false, 30),
        createCellDoc("Sub-Topik", true, 20, AlignmentType.LEFT, "0F766E"),
        createCellDoc(rpph.subTopik, false, 30),
      ],
    }),
  ];

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: metaRows }));
  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Section A
  children.push(createSectionHeaderDoc("A. TUJUAN PEMBELAJARAN & INDIKATOR (IKTP)"));
  children.push(
    createHeaderFieldDoc("Alur Tujuan Pembelajaran (ATP)", rpph.atpText),
    createHeaderFieldDoc("Tujuan Pembelajaran Induk (TP)", rpph.tpText),
    new Paragraph({ spacing: { before: 120 } }),
    new Paragraph({
      children: [new TextRun({ text: "Indikator Ketercapaian Tujuan Pembelajaran (IKTP):", bold: true, font: "Calibri", size: 18 })],
    })
  );

  rpph.iktp.forEach((item: string, idx: number) => {
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: `${idx + 1}. ${item}`, font: "Calibri", size: 18 })],
      })
    );
  });

  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Section B
  children.push(createSectionHeaderDoc("B. LANGKAH-LANGKAH KEGIATAN PEMBELAJARAN"));

  // Pendahuluan
  children.push(
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: [new TextRun({ text: "1. Kegiatan Pendahuluan (15 Menit)", bold: true, font: "Calibri", size: 19 })],
    })
  );
  rpph.pendahuluan.forEach((act: string) => {
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: `• ${act}`, font: "Calibri", size: 18 })],
      })
    );
  });

  // Inti
  children.push(
    new Paragraph({
      spacing: { before: 180, after: 60 },
      children: [new TextRun({ text: "2. Kegiatan Inti / Ragam Main (40 Menit)", bold: true, font: "Calibri", size: 19 })],
    })
  );

  rpph.inti.forEach((rm: any, idx: number) => {
    children.push(
      new Paragraph({
        spacing: { before: 60, after: 40 },
        children: [new TextRun({ text: `Ragam Main ${idx + 1}: ${rm.judul}`, bold: true, font: "Calibri", size: 18, color: "0F766E" })],
      }),
      new Paragraph({
        spacing: { before: 20, after: 40 },
        children: [
          new TextRun({ text: `Deskripsi: `, bold: true, font: "Calibri", size: 18 }),
          new TextRun({ text: rm.deskripsi, font: "Calibri", size: 18 }),
        ],
      }),
      new Paragraph({
        spacing: { before: 20, after: 80 },
        children: [
          new TextRun({ text: `Alat & Bahan: `, bold: true, font: "Calibri", size: 18, italics: true }),
          new TextRun({ text: rm.alatBahan, font: "Calibri", size: 18, italics: true }),
        ],
      })
    );
  });

  // Penutup
  children.push(
    new Paragraph({
      spacing: { before: 180, after: 60 },
      children: [new TextRun({ text: "3. Kegiatan Penutup (15 Menit)", bold: true, font: "Calibri", size: 19 })],
    })
  );
  rpph.penutup.forEach((act: string) => {
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: `• ${act}`, font: "Calibri", size: 18 })],
      })
    );
  });

  children.push(new Paragraph({ spacing: { before: 240 } }));

  // Section C
  children.push(createSectionHeaderDoc("C. ASESMEN DAN EVALUASI HARIAN"));
  children.push(
    new Paragraph({
      spacing: { before: 60, after: 120 },
      children: [new TextRun({ text: rpph.asesmen, font: "Calibri", size: 18 })],
    })
  );

  // Signatures
  addSignaturesDoc(children, rpph.tanggal);

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return await Packer.toBlob(doc);
}

// ==========================================
// INTERNAL HELPERS FOR WORD GENERATION
// ==========================================

function createHeaderFieldDoc(label: string, val: string): Paragraph {
  return new Paragraph({
    spacing: { before: 30, after: 30 },
    children: [
      new TextRun({ text: `• ${label}: `, bold: true, font: "Calibri", size: 19 }),
      new TextRun({ text: val, font: "Calibri", size: 19, italics: true }),
    ],
  });
}

function createSectionHeaderDoc(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: "Calibri",
        size: 21,
        color: "0F766E", // teal-700
      }),
    ],
  });
}

function createCellDoc(
  text: string,
  isHeader = false,
  percentageWidth: number,
  alignment: any = AlignmentType.LEFT,
  shadingColor?: string
): TableCell {
  const textParagraphs = text.split("\n").map((line) => {
    return new Paragraph({
      alignment: alignment,
      spacing: { before: 60, after: 60 },
      children: [
        new TextRun({
          text: line,
          bold: isHeader,
          font: "Calibri",
          size: isHeader ? 19 : 18,
          color: isHeader ? "FFFFFF" : "000000",
        }),
      ],
    });
  });

  return new TableCell({
    width: { size: percentageWidth, type: WidthType.PERCENTAGE },
    shading: {
      fill: shadingColor || (isHeader ? "0F766E" : "FFFFFF"),
    },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
    },
    children: textParagraphs,
  });
}

function addSignaturesDoc(children: any[], defaultDate: string) {
  children.push(
    new Paragraph({ spacing: { before: 600 } }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE },
        bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE },
        right: { style: BorderStyle.NONE },
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "Mengetahui,\nKepala RA KBC", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({ spacing: { before: 1200 } }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "Tatin Sumpena, S.Pd.", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "NIP. -", font: "Calibri", size: 16, color: "555555" })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: `Cirebon, ${formatIndoDateLocal(defaultDate).split(",")[1] || "..................."}\nGuru Kelas RA KBC`, bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({ spacing: { before: 1200 } }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "........................................", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "NIP. -", font: "Calibri", size: 16, color: "555555" })],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );
}
