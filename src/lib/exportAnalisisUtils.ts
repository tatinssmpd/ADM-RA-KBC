import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } from "docx";
import { findOrCreateFolder } from "./exportUtils"; // Use existing helper or we can implement it locally to be self-contained

/**
 * 1. GENERATE PLAINTEXT ANALISIS
 */
export function generateAnalisisPlainText(
  type: "cp" | "tp" | "atp" | "kktp" | "lengkap",
  data: { cps: any[]; tps: any[]; atps: any[]; kktps: any[] }
): string {
  const { cps, tps, atps, kktps } = data;
  let output = "";

  output += `====================================================\n`;
  output += `DOKUMEN ANALISIS PERENCANAAN PEMBELAJARAN RA\n`;
  output += `Kurikulum Merdeka Raudhatul Athfal (RA) Berbasis Cinta\n`;
  output += `====================================================\n\n`;

  output += `IDENTITAS LEMBAGA\n`;
  output += `- Lembaga: Raudhatul Athfal (RA) Kurikulum Berbasis Cinta\n`;
  output += `- Fase: Fondasi (Usia 4-6 tahun)\n`;
  output += `- Pendekatan: Kurikulum Merdeka Terintegrasi KBC & Deep Learning\n`;
  output += `- Tahun Pelajaran: 2025/2026\n\n`;

  if (type === "cp" || type === "lengkap") {
    output += `----------------------------------------------------\n`;
    output += `1. ANALISIS CAPAIAN PEMBELAJARAN (CP)\n`;
    output += `----------------------------------------------------\n`;
    cps.forEach((cp, idx) => {
      output += `${idx + 1}. Elemen: ${cp.elemen}\n`;
      output += `   Fase: ${cp.fase}\n`;
      output += `   Rumusan CP: ${cp.text}\n`;
      output += `   Status: ${cp.selected ? "Aktif" : "Non-aktif"}\n\n`;
    });
  }

  if (type === "tp" || type === "lengkap") {
    output += `----------------------------------------------------\n`;
    output += `2. RUMUSAN TUJUAN PEMBELAJARAN (TP)\n`;
    output += `----------------------------------------------------\n`;
    tps.forEach((tp) => {
      const parentCp = cps.find(c => c.id === tp.cpId);
      output += `ID TP: ${tp.id}\n`;
      output += `CP Induk: ${parentCp ? parentCp.elemen : tp.cpId}\n`;
      output += `Rumusan TP: ${tp.text}\n`;
      output += `Kompetensi: ${tp.kompetensi || "—"}\n`;
      output += `Materi: ${tp.materi || "—"}\n`;
      output += `Tema KBC: ${tp.temaKbc || "—"}\n`;
      output += `Nilai Cinta: ${tp.nilaiCinta || "—"}\n`;
      output += `Prinsip Deep Learning: ${tp.prinsipDeepLearning || "—"}\n`;
      output += `Dimensi Deep Learning: ${tp.dimensiDeepLearning || "—"}\n`;
      output += `Estimasi Alokasi: ${tp.estimasiAlokasi || "—"}\n`;
      output += `Status: ${tp.status || "Draft"}\n\n`;
    });
  }

  if (type === "atp" || type === "lengkap") {
    output += `----------------------------------------------------\n`;
    output += `3. ALUR TUJUAN PEMBELAJARAN (ATP)\n`;
    output += `----------------------------------------------------\n`;
    atps.forEach((atp) => {
      const relatedTps = tps.filter(t => (atp.tpIds || [atp.tpId]).includes(t.id));
      output += `Kode ATP: ${atp.kodeAtp || "—"}\n`;
      output += `Urutan: ${atp.urutan || "—"}\n`;
      output += `Nama Alur (ATP): ${atp.namaAtp || atp.text}\n`;
      output += `TP Terkait: ${relatedTps.map(t => `${t.id} (${t.text.substring(0, 30)}...)`).join("; ") || "—"}\n`;
      output += `Materi: ${atp.materi || "—"}\n`;
      output += `Nilai Cinta: ${atp.nilaiCinta || "—"}\n`;
      output += `Prinsip Deep Learning: ${atp.prinsipDeepLearning || "—"}\n`;
      output += `Dimensi Deep Learning: ${atp.dimensiDeepLearning || "—"}\n`;
      output += `Pengalaman Belajar: ${atp.pengalamanBelajar || "—"}\n`;
      output += `Estimasi Waktu: ${atp.estimasiMinggu || "—"} (${atp.estimasiPertemuan || "—"})\n`;
      output += `Status: ${atp.status || "Draft"}\n\n`;
    });
  }

  if (type === "kktp" || type === "lengkap") {
    output += `----------------------------------------------------\n`;
    output += `4. KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)\n`;
    output += `----------------------------------------------------\n`;
    kktps.forEach((kktp, idx) => {
      const relatedAtp = atps.find(a => a.id === kktp.atpId);
      output += `${idx + 1}. ATP Terkait: ${relatedAtp ? `${relatedAtp.kodeAtp} - ${relatedAtp.namaAtp}` : kktp.atpId}\n`;
      output += `   Kriteria Ketercapaian: ${kktp.kriteria}\n`;
      output += `   Metode Asesmen: ${kktp.metodeAsesmen}\n\n`;
    });
  }

  if (type === "lengkap") {
    output += `----------------------------------------------------\n`;
    output += `5. RELASI ALUR PENGEMBANGAN (CP -> TP -> ATP -> KKTP)\n`;
    output += `----------------------------------------------------\n`;
    cps.filter(cp => cp.selected).forEach((cp) => {
      output += `[CP] ${cp.elemen}: ${cp.text.substring(0, 60)}...\n`;
      const childTps = tps.filter(t => t.cpId === cp.id);
      childTps.forEach((tp) => {
        output += `  ├── [TP] ${tp.id}: ${tp.text.substring(0, 50)}...\n`;
        const childAtps = atps.filter(a => (a.tpIds || [a.tpId]).includes(tp.id));
        childAtps.forEach((atp) => {
          output += `  │    ├── [ATP] ${atp.kodeAtp}: ${atp.namaAtp.substring(0, 40)}...\n`;
          const childKktps = kktps.filter(k => k.atpId === atp.id);
          childKktps.forEach((kktp) => {
            output += `  │    │    ├── [KKTP] ${kktp.kriteria}\n`;
          });
        });
      });
      output += `\n`;
    });

    output += `----------------------------------------------------\n`;
    output += `6. RINGKASAN DATA ANALISIS\n`;
    output += `----------------------------------------------------\n`;
    output += `- Total CP Terdaftar: ${cps.length} (Aktif/Dipilih: ${cps.filter(c => c.selected).length})\n`;
    output += `- Total Tujuan Pembelajaran (TP): ${tps.length}\n`;
    output += `- Total Alur Tujuan Pembelajaran (ATP): ${atps.length}\n`;
    output += `- Total Kriteria Ketercapaian (KKTP): ${kktps.length}\n\n`;
  }

  output += `====================================================\n`;
  output += `Dibuat pada: ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}\n`;
  output += `Kepala Raudhatul Athfal                   Guru Kelas\n`;
  output += `\n\n\n`;
  output += `________________________                  ________________________\n`;

  return output;
}

/**
 * 2. EXPORT KE WORD (.DOCX) - STYLED FOR PROFESSIONAL RA DOCUMENTATION
 */
export async function generateAnalisisWord(
  type: "cp" | "tp" | "atp" | "kktp" | "lengkap",
  data: { cps: any[]; tps: any[]; atps: any[]; kktps: any[] }
): Promise<Blob> {
  const { cps, tps, atps, kktps } = data;

  const children: any[] = [];

  // ==========================================
  // A. COVER PAGE (Only for 'lengkap')
  // ==========================================
  if (type === "lengkap") {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1000, after: 120 },
        children: [
          new TextRun({
            text: "DOKUMEN LENGKAP ANALISIS PERENCANAAN PEMBELAJARAN",
            bold: true,
            size: 28, // 14pt
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: "RAUDHATUL ATHFAL (RA) BERBASIS CINTA (KBC)",
            bold: true,
            size: 24, // 12pt
            font: "Calibri",
            color: "0F766E", // teal-700
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
        children: [
          new TextRun({
            text: "Kurikulum Merdeka Pendidikan Anak Usia Dini Terintegrasi",
            italics: true,
            size: 18, // 9pt
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 2000, after: 60 },
        children: [
          new TextRun({
            text: "Tahun Pelajaran 2025/2026",
            bold: true,
            size: 20, // 10pt
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 },
        children: [
          new TextRun({
            text: "Disusun Oleh:\nDewan Guru Raudhatul Athfal RA KBC",
            size: 20,
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: "KEMENTERIAN AGAMA REPUBLIK INDONESIA\nDIREKTORAT JENDERAL PENDIDIKAN ISLAM\n2025/2026",
            bold: true,
            size: 22,
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({ pageBreakBefore: true }) // Page break after cover
    );
  }

  // ==========================================
  // B. IDENTITAS LEMBAGA / SATUAN PENDIDIKAN
  // ==========================================
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120 },
      children: [
        new TextRun({
          text: "DOKUMEN ADMINISTRASI PERENCANAAN GURU",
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
          text: "RAUDHATUL ATHFAL (RA) BERBASIS CINTA",
          bold: true,
          size: 20,
          font: "Calibri",
          color: "1E293B",
        }),
      ],
    }),
    createHeaderFieldDoc("Lembaga Pendidikan", "Raudhatul Athfal (RA) Kurikulum Berbasis Cinta"),
    createHeaderFieldDoc("Fase Kurikulum", "Fase Fondasi (Usia 4-6 tahun)"),
    createHeaderFieldDoc("Pendekatan Dasar", "Kurikulum Merdeka Terintegrasi KBC & Deep Learning"),
    createHeaderFieldDoc("Tahun Pelajaran", "2025/2026"),
    createHeaderFieldDoc("Tingkat Dokumen", type === "lengkap" ? "Dokumen Lengkap Analisis Pembelajaran" : `Modul Analisis ${type.toUpperCase()}`),
    new Paragraph({ spacing: { before: 240 } })
  );

  // ==========================================
  // 1. CP TABLE
  // ==========================================
  if (type === "cp" || type === "lengkap") {
    children.push(
      createSectionHeaderDoc("I. ANALISIS CAPAIAN PEMBELAJARAN (CP) FONDASI"),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: "Berikut adalah daftar rumusan Capaian Pembelajaran (CP) PAUD/RA berdasarkan elemen Kurikulum Merdeka yang dipilih/aktif dalam penyusunan kurikulum:",
            font: "Calibri",
            size: 19,
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: [
          createCellDoc("No", true, 8, AlignmentType.CENTER, "F1F5F9"),
          createCellDoc("Elemen CP", true, 32, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Rumusan Capaian Pembelajaran (CP) PAUD/RA", true, 50, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Status", true, 10, AlignmentType.CENTER, "F1F5F9"),
        ],
      }),
    ];

    cps.forEach((cp, idx) => {
      tableRows.push(
        new TableRow({
          children: [
            createCellDoc((idx + 1).toString(), false, 8, AlignmentType.CENTER),
            createCellDoc(cp.elemen, false, 32),
            createCellDoc(cp.text, false, 50),
            createCellDoc(cp.selected ? "Aktif" : "Non-Aktif", false, 10, AlignmentType.CENTER),
          ],
        })
      );
    });

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ spacing: { before: 240 } }));
  }

  // ==========================================
  // 2. TP TABLE
  // ==========================================
  if (type === "tp" || type === "lengkap") {
    children.push(
      createSectionHeaderDoc("II. RUMUSAN TUJUAN PEMBELAJARAN (TP)"),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: "Tujuan Pembelajaran (TP) dirumuskan dari analisis kompetensi dan materi esensial pada CP, diintegrasikan dengan Tema Kurikulum Berbasis Cinta (KBC) dan prinsip Pembelajaran Mendalam (Deep Learning):",
            font: "Calibri",
            size: 19,
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: [
          createCellDoc("ID TP", true, 10, AlignmentType.CENTER, "F1F5F9"),
          createCellDoc("CP Induk (Elemen)", true, 20, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Rumusan Tujuan Pembelajaran (TP)", true, 40, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Integrasi KBC & Deep Learning", true, 30, AlignmentType.LEFT, "F1F5F9"),
        ],
      }),
    ];

    tps.forEach((tp) => {
      const parentCp = cps.find(c => c.id === tp.cpId);
      const kbcText = `• Tema KBC: ${tp.temaKbc || "—"}\n• Nilai: ${tp.nilaiCinta || "—"}\n• Dimensi DL: ${tp.dimensiDeepLearning || "—"}`;
      tableRows.push(
        new TableRow({
          children: [
            createCellDoc(tp.id, false, 10, AlignmentType.CENTER),
            createCellDoc(parentCp ? parentCp.elemen : tp.cpId, false, 20),
            createCellDoc(`${tp.text}\n\nKompetensi: ${tp.kompetensi || "—"}\nMateri: ${tp.materi || "—"}`, false, 40),
            createCellDoc(kbcText, false, 30),
          ],
        })
      );
    });

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ spacing: { before: 240 } }));
  }

  // ==========================================
  // 3. ATP TABLE
  // ==========================================
  if (type === "atp" || type === "lengkap") {
    children.push(
      createSectionHeaderDoc("III. ALUR TUJUAN PEMBELAJARAN (ATP)"),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: "Alur Tujuan Pembelajaran (ATP) menyusun rangkaian TP secara logis dan kronologis dari mudah ke sulit untuk memandu proses belajar harian:",
            font: "Calibri",
            size: 19,
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: [
          createCellDoc("Kode / Urutan", true, 15, AlignmentType.CENTER, "F1F5F9"),
          createCellDoc("Nama Alur (ATP)", true, 30, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("TP Ditautkan", true, 15, AlignmentType.CENTER, "F1F5F9"),
          createCellDoc("Rencana Pembelajaran Mendalam & Waktu", true, 40, AlignmentType.LEFT, "F1F5F9"),
        ],
      }),
    ];

    atps.forEach((atp) => {
      const relatedTpIds = atp.tpIds || (atp.tpId ? [atp.tpId] : []);
      const dlText = `• Pengalaman: ${atp.pengalamanBelajar || "—"}\n• Prinsip: ${atp.prinsipDeepLearning || "—"}\n• Durasi: ${atp.estimasiMinggu || "—"} (${atp.estimasiPertemuan || "—"})`;
      tableRows.push(
        new TableRow({
          children: [
            createCellDoc(`${atp.kodeAtp || "—"}\n(Urutan: ${atp.urutan || "—"})`, false, 15, AlignmentType.CENTER),
            createCellDoc(atp.namaAtp || atp.text, false, 30),
            createCellDoc(relatedTpIds.join(", "), false, 15, AlignmentType.CENTER),
            createCellDoc(dlText, false, 40),
          ],
        })
      );
    });

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ spacing: { before: 240 } }));
  }

  // ==========================================
  // 4. KKTP TABLE
  // ==========================================
  if (type === "kktp" || type === "lengkap") {
    children.push(
      createSectionHeaderDoc("IV. KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)"),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: "Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) diturunkan dari ATP sebagai indikator nyata ketercapaian kompetensi anak pada asesmen harian:",
            font: "Calibri",
            size: 19,
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: [
          createCellDoc("No", true, 10, AlignmentType.CENTER, "F1F5F9"),
          createCellDoc("Alur Tujuan Terkait (ATP)", true, 30, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Kriteria Ketercapaian Kompetensi", true, 40, AlignmentType.LEFT, "F1F5F9"),
          createCellDoc("Metode Asesmen", true, 20, AlignmentType.CENTER, "F1F5F9"),
        ],
      }),
    ];

    kktps.forEach((kktp, idx) => {
      const relatedAtp = atps.find(a => a.id === kktp.atpId);
      tableRows.push(
        new TableRow({
          children: [
            createCellDoc((idx + 1).toString(), false, 10, AlignmentType.CENTER),
            createCellDoc(relatedAtp ? `[${relatedAtp.kodeAtp}] ${relatedAtp.namaAtp}` : kktp.atpId, false, 30),
            createCellDoc(kktp.kriteria, false, 40),
            createCellDoc(kktp.metodeAsesmen, false, 20, AlignmentType.CENTER),
          ],
        })
      );
    });

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ spacing: { before: 240 } }));
  }

  // ==========================================
  // 5. RELASI CP -> TP -> ATP -> KKTP (Only for 'lengkap')
  // ==========================================
  if (type === "lengkap") {
    children.push(
      createSectionHeaderDoc("V. PETA RELASI ALUR PENGEMBANGAN (CP → TP → ATP → KKTP)"),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: "Berikut adalah pemetaan visual relasi logis dari Capaian Pembelajaran (CP) ke Tujuan Pembelajaran (TP), kemudian ke Alur Tujuan Pembelajaran (ATP) dan Kriteria Ketercapaian (KKTP):",
            font: "Calibri",
            size: 19,
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: [
          createCellDoc("Elemen CP", true, 20, AlignmentType.LEFT, "E2E8F0"),
          createCellDoc("Tujuan Pembelajaran (TP)", true, 30, AlignmentType.LEFT, "E2E8F0"),
          createCellDoc("Alur Tujuan Pembelajaran (ATP)", true, 25, AlignmentType.LEFT, "E2E8F0"),
          createCellDoc("Kriteria Ketercapaian (KKTP)", true, 25, AlignmentType.LEFT, "E2E8F0"),
        ],
      }),
    ];

    cps.filter(cp => cp.selected).forEach((cp) => {
      const childTps = tps.filter(t => t.cpId === cp.id);
      if (childTps.length === 0) {
        tableRows.push(
          new TableRow({
            children: [
              createCellDoc(cp.elemen, false, 20),
              createCellDoc("—", false, 30),
              createCellDoc("—", false, 25),
              createCellDoc("—", false, 25),
            ],
          })
        );
      } else {
        childTps.forEach((tp, tpIdx) => {
          const childAtps = atps.filter(a => (a.tpIds || [a.tpId]).includes(tp.id));
          if (childAtps.length === 0) {
            tableRows.push(
              new TableRow({
                children: [
                  createCellDoc(tpIdx === 0 ? cp.elemen : "", false, 20),
                  createCellDoc(`[${tp.id}] ${tp.text}`, false, 30),
                  createCellDoc("—", false, 25),
                  createCellDoc("—", false, 25),
                ],
              })
            );
          } else {
            childAtps.forEach((atp, atpIdx) => {
              const childKktps = kktps.filter(k => k.atpId === atp.id);
              if (childKktps.length === 0) {
                tableRows.push(
                  new TableRow({
                    children: [
                      createCellDoc((tpIdx === 0 && atpIdx === 0) ? cp.elemen : "", false, 20),
                      createCellDoc(atpIdx === 0 ? `[${tp.id}] ${tp.text}` : "", false, 30),
                      createCellDoc(`[${atp.kodeAtp}] ${atp.namaAtp}`, false, 25),
                      createCellDoc("—", false, 25),
                    ],
                  })
                );
              } else {
                childKktps.forEach((kktp, kktpIdx) => {
                  tableRows.push(
                    new TableRow({
                      children: [
                        createCellDoc((tpIdx === 0 && atpIdx === 0 && kktpIdx === 0) ? cp.elemen : "", false, 20),
                        createCellDoc((atpIdx === 0 && kktpIdx === 0) ? `[${tp.id}] ${tp.text}` : "", false, 30),
                        createCellDoc(kktpIdx === 0 ? `[${atp.kodeAtp}] ${atp.namaAtp}` : "", false, 25),
                        createCellDoc(`• ${kktp.kriteria}`, false, 25),
                      ],
                    })
                  );
                });
              }
            });
          }
        });
      }
    });

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ spacing: { before: 240 } }));

    // ==========================================
    // 6. SUMMARY SECTION
    // ==========================================
    children.push(
      createSectionHeaderDoc("VI. RINGKASAN DATA ANALISIS"),
      createBulletPointDoc(`• Total Capaian Pembelajaran (CP) Terpilih: ${cps.filter(c => c.selected).length} Elemen`),
      createBulletPointDoc(`• Total Tujuan Pembelajaran (TP) Berhasil Dirumuskan: ${tps.length} TP`),
      createBulletPointDoc(`• Total Alur Tujuan Pembelajaran (ATP) Disusun: ${atps.length} Alur`),
      createBulletPointDoc(`• Total Kriteria Ketercapaian (KKTP) Ditetapkan: ${kktps.length} Kriteria`),
      new Paragraph({ spacing: { before: 240 } })
    );
  }

  // ==========================================
  // C. SIGNATURE SECTION
  // ==========================================
  children.push(
    new Paragraph({ spacing: { before: 300 } }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "Mengetahui,", font: "Calibri", size: 18 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "Kepala Raudhatul Athfal", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({ spacing: { before: 800 } }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "_______________________", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "NIP. __________________", font: "Calibri", size: 16 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `Jakarta, ${new Date().toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}`,
                      font: "Calibri",
                      size: 18,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "Guru Kelas / Mata Pelajaran", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({ spacing: { before: 800 } }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "_______________________", bold: true, font: "Calibri", size: 18 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: "NIP. __________________", font: "Calibri", size: 16 })],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: "210mm", height: "297mm" }, // A4
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

/**
 * 3. SAVE TO GOOGLE DRIVE - UPLOAD TO GuruAI/Analisis FOLDER
 */
export async function saveAnalisisToGoogleDrive(
  docxBlob: Blob,
  fileName: string,
  accessToken: string,
  onProgress?: (status: string) => void
): Promise<{ fileId: string; webViewLink: string }> {
  if (onProgress) onProgress("Mencari folder 'GuruAI' di Google Drive...");
  const guruAiFolderId = await findOrCreateFolder("GuruAI", undefined, accessToken);

  if (onProgress) onProgress("Mencari subfolder 'Analisis'...");
  const analisisFolderId = await findOrCreateFolder("Analisis", guruAiFolderId, accessToken);

  if (onProgress) onProgress("Mengupload dokumen Word...");

  const metadata = {
    name: fileName,
    parents: [analisisFolderId],
  };

  const boundary = "314159265358979323846";
  const delimiter = `\r\n--${boundary}\r\n`;
  const close_delim = `\r\n--${boundary}--`;

  const blobParts = [];
  blobParts.push(delimiter);
  blobParts.push("Content-Type: application/json; charset=UTF-8\r\n\r\n");
  blobParts.push(JSON.stringify(metadata));
  blobParts.push(delimiter);
  blobParts.push(
    "Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\n\r\n"
  );
  blobParts.push(docxBlob);
  blobParts.push(close_delim);

  const multipartBlob = new Blob(blobParts, { type: `multipart/related; boundary=${boundary}` });

  const uploadRes = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: multipartBlob,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    console.error("Gagal mengupload:", errText);
    throw new Error("Gagal mengupload file ke Google Drive.");
  }

  const fileResult = await uploadRes.json();
  return {
    fileId: fileResult.id,
    webViewLink: fileResult.webViewLink || `https://drive.google.com/file/d/${fileResult.id}/view`,
  };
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

function createBulletPointDoc(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 30, after: 30 },
    children: [
      new TextRun({
        text: text,
        font: "Calibri",
        size: 19,
        bold: true,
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
  const textParagraphs = text.split("\n").map(line => {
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
      fill: shadingColor || (isHeader ? "0F766E" : "FFFFFF"), // Default teal header, white cell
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
