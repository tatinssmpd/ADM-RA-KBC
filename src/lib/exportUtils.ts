import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, Footer, PageNumber, BorderStyle } from "docx";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { googleSignIn } from "./firebaseAuth";

/**
 * Interface untuk data RPPH yang akan diekspor
 */
export interface RpphExportData {
  title: string;
  fase: string;
  kelompokUsia: string;
  topik: string;
  subTopik: string;
  alokasiWaktu: string;
  selectedKbcNames: string[];
  materiInsersi: string[];
  selectedCps: string[];
  tujuanPembelajaran: string;
  iktp: string[];
  kegiatanPendahuluan: {
    durasi: string;
    kegiatan: string[];
  };
  kegiatanInti: {
    durasi: string;
    ragamMain: Array<{
      judul: string;
      deskripsi: string;
      alatBahan: string;
    }>;
  };
  kegiatanPenutup: {
    durasi: string;
    kegiatan: string[];
  };
  asesmenFormatif: string;
  asesmenSumatif: Array<{
    iktpText: string;
    muncul: boolean;
    catatan: string;
  }>;
  
  // Deep Learning States
  deepMindful?: string;
  deepMeaningful?: string;
  deepJoyful?: string;
  deepPengalamanBelajar?: string[];
  deepDimensi?: Array<{ nama: string; deskripsi: string }>;
  deepIntegrasiKbcTema?: string;
  deepIntegrasiKbcPenjelasan?: string;
  deepKeterkaitanIktp?: Array<{ iktpText: string; pembelajaranMendalam: string[] }>;
  deepKegiatanPendahuluanPrinsip?: string[];
  deepKegiatanPendahuluanDimensi?: string[];
  deepKegiatanIntiPrinsip?: string[];
  deepKegiatanIntiDimensi?: string[];
  deepKegiatanPenutupPrinsip?: string[];
  deepKegiatanPenutupDimensi?: string[];
  deepAsesmen?: Array<{ aspek: string; muncul: boolean; catatan: string }>;
}

/**
 * 1. MENYALIN ISI DOKUMEN KE CLIPBOARD
 * Menyalin dalam format HTML (untuk menjaga formatting tabel, bullet, dll) dan Plain Text sebagai fallback.
 */
export async function copyToClipboard(data: RpphExportData): Promise<boolean> {
  const text = generatePlainText(data);
  const html = generateHtmlText(data);
  try {
    if (navigator.clipboard && navigator.clipboard.write) {
      const textBlob = new Blob([text], { type: "text/plain" });
      const htmlBlob = new Blob([html], { type: "text/html" });
      const clipboardItem = new ClipboardItem({
        "text/plain": textBlob,
        "text/html": htmlBlob
      });
      await navigator.clipboard.write([clipboardItem]);
      return true;
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback untuk browser lama
      const textArea = document.createElement("textarea");
      textArea.value = text;
      // Letakkan di luar layar
      textArea.style.position = "fixed";
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.width = "2em";
      textArea.style.height = "2em";
      textArea.style.padding = "0";
      textArea.style.border = "none";
      textArea.style.outline = "none";
      textArea.style.boxShadow = "none";
      textArea.style.background = "transparent";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error("Gagal menyalin ke clipboard, coba fallback writeText:", err);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (fallbackErr) {
      console.error("Fallback juga gagal:", fallbackErr);
    }
    return false;
  }
}

/**
 * Membuat representasi HTML dari RPPH untuk keperluan Clipboard Copy
 */
export function generateHtmlText(data: RpphExportData): string {
  const deepAsesmenList = data.deepAsesmen && data.deepAsesmen.length > 0 ? data.deepAsesmen : [
    { aspek: "Kesadaran diri", muncul: false, catatan: "" },
    { aspek: "Komunikasi", muncul: false, catatan: "" },
    { aspek: "Kolaborasi", muncul: false, catatan: "" },
    { aspek: "Berpikir kritis", muncul: false, catatan: "" }
  ];

  return `
<div style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #000000; padding: 20px;">
  <h2 style="text-align: center; color: #16a34a; font-size: 16pt; margin-bottom: 5px; font-weight: bold;">RENCANA PELAKSANAAN PEMBELAJARAN HARIAN (RPPH) RA</h2>
  <div style="border-top: 2px solid #16a34a; margin-bottom: 20px;"></div>
  
  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 20px;">A. IDENTITAS DOKUMEN</h3>
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
    <tr>
      <td style="width: 30%; font-weight: bold; padding: 6px 0;">Fase / Kelompok Usia</td>
      <td style="padding: 6px 0;">: ${data.fase} / ${data.kelompokUsia}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; padding: 6px 0;">Topik / Sub-Topik</td>
      <td style="padding: 6px 0;">: ${data.topik} / ${data.subTopik}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; padding: 6px 0;">Alokasi Waktu</td>
      <td style="padding: 6px 0;">: ${data.alokasiWaktu}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; padding: 6px 0;">Tema KBC</td>
      <td style="padding: 6px 0;">: ${data.selectedKbcNames?.join(", ") || "Tidak ada"}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; padding: 6px 0;">Materi KBC di-Insersikan</td>
      <td style="padding: 6px 0;">: ${data.materiInsersi?.join("; ") || "Tidak ada"}</td>
    </tr>
  </table>

  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 20px;">B. TUJUAN PEMBELAJARAN</h3>
  <p style="margin-top: 8px; margin-bottom: 20px;">${data.tujuanPembelajaran}</p>

  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 20px;">C. INDIKATOR KETERCAPAIAN TUJUAN PEMBELAJARAN (IKTP)</h3>
  <ol style="margin-left: 20px; padding-left: 0; margin-top: 8px; margin-bottom: 20px;">
    ${data.iktp && data.iktp.length > 0 
      ? data.iktp.map(item => `<li style="margin-bottom: 6px;">${item}</li>`).join("")
      : "<li>Belum diisi</li>"
    }
  </ol>

  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 20px;">D. PENDEKATAN PEMBELAJARAN MENDALAM (DEEP LEARNING)</h3>
  
  <p style="margin-top: 8px; font-weight: bold;">1. Prinsip Pembelajaran:</p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    <li style="margin-bottom: 4px;"><strong>Berkesadaran (Mindful):</strong> ${data.deepMindful || "Belum diisi"}</li>
    <li style="margin-bottom: 4px;"><strong>Bermakna (Meaningful):</strong> ${data.deepMeaningful || "Belum diisi"}</li>
    <li style="margin-bottom: 4px;"><strong>Menggembirakan (Joyful):</strong> ${data.deepJoyful || "Belum diisi"}</li>
  </ul>

  <p style="font-weight: bold;">2. Pengalaman Belajar Utama:</p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    ${data.deepPengalamanBelajar && data.deepPengalamanBelajar.length > 0
      ? data.deepPengalamanBelajar.map(item => `<li style="margin-bottom: 4px;">${item}</li>`).join("")
      : "<li>Belum diisi</li>"
    }
  </ul>

  <p style="font-weight: bold;">3. Dimensi Pembelajaran Mendalam:</p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    ${data.deepDimensi && data.deepDimensi.length > 0
      ? data.deepDimensi.map(dim => `<li style="margin-bottom: 4px;"><strong>${dim.nama}:</strong> ${dim.deskripsi}</li>`).join("")
      : "<li>Belum diisi</li>"
    }
  </ul>

  <p style="font-weight: bold;">4. Integrasi Kurikulum Berbasis Cinta (KBC):</p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    <li style="margin-bottom: 4px;"><strong>Tema KBC:</strong> ${data.deepIntegrasiKbcTema || "—"}</li>
    <li style="margin-bottom: 4px;"><strong>Penanaman Nilai:</strong> ${data.deepIntegrasiKbcPenjelasan || "—"}</li>
  </ul>

  ${data.deepKeterkaitanIktp && data.deepKeterkaitanIktp.length > 0 ? `
  <p style="font-weight: bold;">5. Keterkaitan IKTP & Pembelajaran Mendalam:</p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    ${data.deepKeterkaitanIktp.map(link => `
      <li style="margin-bottom: 8px;">
        <strong>IKTP:</strong> ${link.iktpText}
        <ul style="list-style-type: circle; margin-left: 20px; margin-top: 4px;">
          ${link.pembelajaranMendalam.map(sub => `<li style="margin-bottom: 3px;">${sub}</li>`).join("")}
        </ul>
      </li>
    `).join("")}
  </ul>
  ` : ""}

  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 25px;">E. RANGKAIAN KEGIATAN PEMBELAJARAN</h3>
  
  <p style="margin-top: 10px; font-weight: bold;">1. Pendahuluan (${data.kegiatanPendahuluan.durasi}):</p>
  <p style="margin-left: 10px; font-size: 9.5pt; color: #4b5563; margin-top: 2px; margin-bottom: 8px;">
    <em>Prinsip DL: ${data.deepKegiatanPendahuluanPrinsip?.join(", ") || "Berkesadaran, Menggembirakan"}</em><br/>
    <em>Dimensi DL: ${data.deepKegiatanPendahuluanDimensi?.join(", ") || "Kesadaran Diri, Komunikasi"}</em>
  </p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 15px;">
    ${data.kegiatanPendahuluan.kegiatan.map(item => `<li style="margin-bottom: 4px;">${item}</li>`).join("")}
  </ul>

  <p style="font-weight: bold;">2. Kegiatan Inti (${data.kegiatanInti.durasi}):</p>
  <p style="margin-left: 10px; font-size: 9.5pt; color: #4b5563; margin-top: 2px; margin-bottom: 12px;">
    <em>Prinsip DL: ${data.deepKegiatanIntiPrinsip?.join(", ") || "Bermakna, Menggembirakan"}</em><br/>
    <em>Dimensi DL: ${data.deepKegiatanIntiDimensi?.join(", ") || "Kreativitas, Kolaborasi, Berpikir Kritis"}</em>
  </p>
  
  <div style="margin-left: 10px; margin-top: 10px; margin-bottom: 20px;">
    ${data.kegiatanInti.ragamMain.map((item, idx) => `
      <div style="margin-bottom: 12px; border-left: 3px solid #16a34a; padding-left: 10px;">
        <p style="margin: 0; font-weight: bold; color: #16a34a; font-size: 11pt;">Ragam Main ${idx + 1}: ${item.judul}</p>
        <p style="margin: 4px 0 0 0; color: #374151;">${item.deskripsi}</p>
      </div>
    `).join("")}
  </div>

  <p style="font-weight: bold;">3. Penutup (${data.kegiatanPenutup.durasi}):</p>
  <p style="margin-left: 10px; font-size: 9.5pt; color: #4b5563; margin-top: 2px; margin-bottom: 8px;">
    <em>Prinsip DL: ${data.deepKegiatanPenutupPrinsip?.join(", ") || "Berkesadaran"}</em><br/>
    <em>Dimensi DL: ${data.deepKegiatanPenutupDimensi?.join(", ") || "Refleksi, Regulasi Diri"}</em>
  </p>
  <ul style="list-style-type: disc; margin-left: 20px; padding-left: 0; margin-bottom: 20px;">
    ${data.kegiatanPenutup.kegiatan.map(item => `<li style="margin-bottom: 4px;">${item}</li>`).join("")}
  </ul>

  <h3 style="color: #1e3a8a; font-size: 13pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; font-weight: bold; margin-top: 25px;">F. RENCANA ASESMEN DAN EVALUASI</h3>
  <p style="margin-top: 8px; margin-bottom: 15px;"><strong>Asesmen Formatif:</strong> ${data.asesmenFormatif || "—"}</p>
  
  <p style="font-weight: bold; margin-bottom: 8px;">Observasi Sumatif (IKTP Ketercapaian):</p>
  <table style="width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 20px; border: 1px solid #cbd5e1;">
    <thead>
      <tr style="background-color: #f8fafc;">
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Indikator (IKTP)</th>
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; width: 15%; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Ya / Belum</th>
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; width: 45%; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Catatan Guru / Hasil Observasi</th>
      </tr>
    </thead>
    <tbody>
      ${data.asesmenSumatif.map(item => `
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 8px; font-size: 9.5pt; font-weight: bold; color: #334155;">${item.iktpText}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-size: 9.5pt; color: #334155;">${item.muncul ? 'Ya' : 'Belum'}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; font-size: 9.5pt; font-style: italic; color: #475569;">${item.catatan || '—'}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <p style="font-weight: bold; margin-bottom: 8px;">Lembar Observasi Aspek Pembelajaran Mendalam (Deep Learning):</p>
  <table style="width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 20px; border: 1px solid #cbd5e1;">
    <thead>
      <tr style="background-color: #f8fafc;">
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Aspek Pembelajaran Mendalam</th>
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; width: 15%; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Teramati</th>
        <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; width: 45%; font-size: 9.5pt; font-weight: bold; color: #1e293b;">Catatan Observasi</th>
      </tr>
    </thead>
    <tbody>
      ${deepAsesmenList.map(item => `
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 8px; font-size: 9.5pt; font-weight: bold; color: #334155;">${item.aspek}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-size: 9.5pt; color: #334155;">${item.muncul ? 'Ya' : 'Belum'}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; font-size: 9.5pt; font-style: italic; color: #475569;">${item.catatan || '—'}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>
</div>
`;
}

/**
 * 2. EXPORT KE WORD (.DOCX)
 * Membuat file Word terstruktur rapi berukuran A4 menggunakan pustaka docx.js.
 */
export async function generateWordDocument(data: RpphExportData): Promise<Blob> {
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: "210mm",
              height: "297mm", // Ukuran kertas A4 standar
            },
            margin: {
              top: 1440, // 1 inch (standard margin)
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "Halaman ",
                    font: "Calibri",
                    size: 18,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: "Calibri",
                    size: 18,
                  }),
                  new TextRun({
                    text: " dari ",
                    font: "Calibri",
                    size: 18,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: "Calibri",
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Header Judul
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: "RENCANA PELAKSANAAN PEMBELAJARAN HARIAN (RPPH)",
                bold: true,
                size: 26, // 13pt
                font: "Calibri",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "RAUDHATUL ATHFAL (RA) BERBASIS CINTA",
                bold: true,
                size: 24, // 12pt
                font: "Calibri",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 360 },
            children: [
              new TextRun({
                text: "Tahun Pelajaran 2025/2026",
                italics: true,
                size: 18, // 9pt
                font: "Calibri",
              }),
            ],
          }),

          // Metadata Grid
          createHeaderField("Fase / Kelompok Usia", `${data.fase} / ${data.kelompokUsia}`),
          createHeaderField("Topik / Sub-Topik", `${data.topik} / ${data.subTopik}`),
          createHeaderField(
            "Tema Kurikulum Berbasis Cinta (KBC)",
            data.selectedKbcNames.join(", ") || "Tidak ada"
          ),
          createHeaderField("Materi KBC di-Insersikan", data.materiInsersi.join("; ") || "Tidak ada"),
          createHeaderField("Alokasi Waktu", data.alokasiWaktu),

          new Paragraph({ spacing: { before: 200 } }),

          // B. Tujuan Pembelajaran
          createSectionHeader("B. Tujuan Pembelajaran"),
          new Paragraph({
            spacing: { before: 40, after: 120 },
            children: [
              new TextRun({
                text: data.tujuanPembelajaran,
                font: "Calibri",
                size: 20,
              }),
            ],
          }),

          // C. Indikator Ketercapaian Tujuan Pembelajaran (IKTP)
          createSectionHeader("C. Indikator Ketercapaian Tujuan Pembelajaran (IKTP)"),
          ...(data.iktp && data.iktp.length > 0
            ? data.iktp.map((iktp, idx) => createBulletPoint(`${idx + 1}. ${iktp}`))
            : [createBulletPoint("Belum diisi")]),

          new Paragraph({ spacing: { before: 100 } }),

          // D. Pendekatan Pembelajaran Mendalam (Deep Learning)
          createSectionHeader("D. Pendekatan Pembelajaran Mendalam (Deep Learning)"),
          
          new Paragraph({
            spacing: { before: 60, after: 40 },
            children: [
              new TextRun({
                text: "1. Prinsip Pembelajaran",
                bold: true,
                font: "Calibri",
                size: 19,
              }),
            ],
          }),
          createBulletPoint(`• Berkesadaran (Mindful): ${data.deepMindful || "Belum diisi"}`),
          createBulletPoint(`• Bermakna (Meaningful): ${data.deepMeaningful || "Belum diisi"}`),
          createBulletPoint(`• Menggembirakan (Joyful): ${data.deepJoyful || "Belum diisi"}`),

          new Paragraph({
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "2. Pengalaman Belajar Utama",
                bold: true,
                font: "Calibri",
                size: 19,
              }),
            ],
          }),
          ...(data.deepPengalamanBelajar && data.deepPengalamanBelajar.length > 0
            ? data.deepPengalamanBelajar.map((item) => createBulletPoint(`• ${item}`))
            : [createBulletPoint("Belum diisi")]),

          new Paragraph({
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "3. Dimensi Pembelajaran Mendalam",
                bold: true,
                font: "Calibri",
                size: 19,
              }),
            ],
          }),
          ...(data.deepDimensi && data.deepDimensi.length > 0
            ? data.deepDimensi.map((dim) => createBulletPoint(`• ${dim.nama}: ${dim.deskripsi}`))
            : [createBulletPoint("Belum diisi")]),

          new Paragraph({
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "4. Integrasi Kurikulum Berbasis Cinta (KBC)",
                bold: true,
                font: "Calibri",
                size: 19,
              }),
            ],
          }),
          createBulletPoint(`Tema KBC: ${data.deepIntegrasiKbcTema || "—"}`),
          createBulletPoint(`Penanaman Nilai: ${data.deepIntegrasiKbcPenjelasan || "—"}`),

          ...(data.deepKeterkaitanIktp && data.deepKeterkaitanIktp.length > 0
            ? [
                new Paragraph({
                  spacing: { before: 100, after: 40 },
                  children: [
                    new TextRun({
                      text: "5. Keterkaitan IKTP & Pembelajaran Mendalam",
                      bold: true,
                      font: "Calibri",
                      size: 19,
                    }),
                  ],
                }),
                ...data.deepKeterkaitanIktp.map((link) => {
                  return [
                    new Paragraph({
                      spacing: { before: 40, after: 40 },
                      children: [
                        new TextRun({
                          text: `IKTP: ${link.iktpText}`,
                          bold: true,
                          font: "Calibri",
                          size: 19,
                        }),
                      ],
                    }),
                    ...link.pembelajaranMendalam.map((sub) => createBulletPoint(`  - ${sub}`)),
                  ];
                }).flat(),
              ]
            : []),

          new Paragraph({ spacing: { before: 200 } }),

          // E. Rangkaian Kegiatan Pembelajaran
          createSectionHeader("E. Rangkaian Kegiatan Pembelajaran"),

          // E.1 Pendahuluan
          new Paragraph({
            spacing: { before: 100, after: 60 },
            children: [
              new TextRun({
                text: `1. Pendahuluan (${data.kegiatanPendahuluan.durasi})`,
                bold: true,
                font: "Calibri",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `Prinsip DL: ${data.deepKegiatanPendahuluanPrinsip?.join(", ") || "Berkesadaran, Menggembirakan"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: `Dimensi DL: ${data.deepKegiatanPendahuluanDimensi?.join(", ") || "Kesadaran Diri, Komunikasi"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          ...(data.kegiatanPendahuluan.kegiatan.length > 0
            ? data.kegiatanPendahuluan.kegiatan.map((item) => createBulletPoint(`• ${item}`))
            : [createBulletPoint("• Belum diisi")]),

          // E.2 Kegiatan Inti
          new Paragraph({
            spacing: { before: 160, after: 60 },
            children: [
              new TextRun({
                text: `2. Kegiatan Inti (${data.kegiatanInti.durasi})`,
                bold: true,
                font: "Calibri",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `Prinsip DL: ${data.deepKegiatanIntiPrinsip?.join(", ") || "Bermakna, Menggembirakan"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 85 },
            children: [
              new TextRun({
                text: `Dimensi DL: ${data.deepKegiatanIntiDimensi?.join(", ") || "Kreativitas, Kolaborasi, Berpikir Kritis"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          ...data.kegiatanInti.ragamMain.map((item, idx) => {
            return [
              new Paragraph({
                spacing: { before: 80, after: 40 },
                children: [
                  new TextRun({
                    text: `${idx + 1}. ${item.judul}`,
                    bold: true,
                    font: "Calibri",
                    size: 20,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: `   Deskripsi: `,
                    bold: true,
                    font: "Calibri",
                    size: 19,
                  }),
                  new TextRun({
                    text: item.deskripsi,
                    font: "Calibri",
                    size: 19,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: `   Alat & Bahan: `,
                    bold: true,
                    font: "Calibri",
                    size: 19,
                    italics: true,
                  }),
                  new TextRun({
                    text: item.alatBahan,
                    font: "Calibri",
                    size: 19,
                    italics: true,
                  }),
                ],
              }),
            ];
          }).flat(),

          // E.3 Penutup
          new Paragraph({
            spacing: { before: 160, after: 60 },
            children: [
              new TextRun({
                text: `3. Penutup (${data.kegiatanPenutup.durasi})`,
                bold: true,
                font: "Calibri",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `Prinsip DL: ${data.deepKegiatanPenutupPrinsip?.join(", ") || "Berkesadaran"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: `Dimensi DL: ${data.deepKegiatanPenutupDimensi?.join(", ") || "Refleksi, Regulasi Diri"}`,
                bold: true,
                font: "Calibri",
                size: 17,
                color: "555555"
              }),
            ],
          }),
          ...(data.kegiatanPenutup.kegiatan.length > 0
            ? data.kegiatanPenutup.kegiatan.map((item) => createBulletPoint(`• ${item}`))
            : [createBulletPoint("• Belum diisi")]),

          new Paragraph({ spacing: { before: 200 } }),

          // F. Rencana Asesmen dan Evaluasi
          createSectionHeader("F. Rencana Asesmen dan Evaluasi"),
          
          new Paragraph({
            spacing: { before: 100, after: 100 },
            children: [
              new TextRun({
                text: "Asesmen Formatif: ",
                bold: true,
                font: "Calibri",
                size: 20,
              }),
              new TextRun({
                text: data.asesmenFormatif || "—",
                font: "Calibri",
                size: 20,
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 100, after: 100 },
            children: [
              new TextRun({
                text: "Observasi Sumatif (IKTP Ketercapaian):",
                bold: true,
                font: "Calibri",
                size: 20,
              }),
            ],
          }),

          // Tabel Observasi Sumatif
          createAsesmenTable(data.asesmenSumatif),

          new Paragraph({
            spacing: { before: 160, after: 100 },
            children: [
              new TextRun({
                text: "Lembar Observasi Aspek Pembelajaran Mendalam (Deep Learning):",
                bold: true,
                font: "Calibri",
                size: 20,
              }),
            ],
          }),

          // Tabel Observasi Deep Learning
          createDeepAsesmenTable(data.deepAsesmen || []),

          new Paragraph({ spacing: { before: 300 } }),

          // Tanda Tangan
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "Mengetahui,", font: "Calibri", size: 18 }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "Kepala Raudhatul Athfal", bold: true, font: "Calibri", size: 18 }),
                        ],
                      }),
                      new Paragraph({ spacing: { before: 700 } }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "_______________________", bold: true, font: "Calibri", size: 18 }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "NIP. __________________", font: "Calibri", size: 16 }),
                        ],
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
                        children: [
                          new TextRun({ text: "Guru Kelas / Mata Pelajaran", bold: true, font: "Calibri", size: 18 }),
                        ],
                      }),
                      new Paragraph({ spacing: { before: 700 } }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "_______________________", bold: true, font: "Calibri", size: 18 }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: "NIP. __________________", font: "Calibri", size: 16 }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}

// Helper untuk field header meta
function createHeaderField(label: string, val: string): Paragraph {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({ text: `${label}: `, bold: true, font: "Calibri", size: 20 }),
      new TextRun({ text: val, font: "Calibri", size: 20 }),
    ],
  });
}

// Helper untuk sub-judul seksi dokumen
function createSectionHeader(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 120 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: "Calibri",
        size: 22,
      }),
    ],
  });
}

// Helper untuk list / bullet point
function createBulletPoint(text: string, isBoldLabel = false): Paragraph {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({
        text: text,
        font: "Calibri",
        size: 20,
        bold: isBoldLabel,
      }),
    ],
  });
}

// Helper untuk membuat tabel asesmen
function createAsesmenTable(
  sumatif: Array<{ iktpText: string; muncul: boolean; catatan: string }>
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: "Indikator Ketercapaian (IKTP)", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 15, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Ya / Teramati", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 35, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: "Catatan Observasi", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
    ],
  });

  const dataRows =
    sumatif.length > 0
      ? sumatif.map((item) => {
          return new TableRow({
            children: [
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: item.iktpText, font: "Calibri", size: 18 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 15, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: item.muncul ? "Ya" : "Belum", font: "Calibri", size: 18 }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 35, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: item.catatan || "—",
                        font: "Calibri",
                        size: 18,
                        italics: true,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          });
        })
      : [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 100, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: "Belum ada indikator terhubung", italics: true, font: "Calibri", size: 18 }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ];

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
    rows: [headerRow, ...dataRows],
  });
}

// Helper untuk membuat tabel observasi deep learning
function createDeepAsesmenTable(
  deepAsesmen: Array<{ aspek: string; muncul: boolean; catatan: string }>
): Table {
  const items = deepAsesmen.length > 0 ? deepAsesmen : [
    { aspek: "Kesadaran diri", muncul: false, catatan: "" },
    { aspek: "Komunikasi", muncul: false, catatan: "" },
    { aspek: "Kolaborasi", muncul: false, catatan: "" },
    { aspek: "Berpikir kritis", muncul: false, catatan: "" }
  ];

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: "Aspek Pembelajaran Mendalam", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 15, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Ya / Teramati", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 35, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: "Catatan Observasi", bold: true, font: "Calibri", size: 18 }),
            ],
          }),
        ],
      }),
    ],
  });

  const dataRows = items.map((item) => {
    return new TableRow({
      children: [
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              children: [new TextRun({ text: item.aspek, font: "Calibri", size: 18, bold: true })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 15, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: item.muncul ? "Ya" : "Belum", font: "Calibri", size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 35, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: item.catatan || "—",
                  font: "Calibri",
                  size: 18,
                  italics: true,
                }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
    rows: [headerRow, ...dataRows],
  });
}

// Cache untuk hasil resolusi warna CSS ke RGB / Hex
const colorCache = new Map<string, string>();

/**
 * Membantu meresolusi string warna CSS modern (oklch, color-mix, dll.) ke format RGB/Hex
 * yang didukung sepenuhnya oleh html2canvas dengan memanfaatkan kemampuan native browser.
 */
function resolveCssColorToRgb(colorStr: string): string {
  if (colorCache.has(colorStr)) {
    return colorCache.get(colorStr)!;
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return colorStr;
    ctx.fillStyle = colorStr;
    const resolved = ctx.fillStyle;
    if (resolved && (resolved.startsWith("#") || resolved.startsWith("rgb"))) {
      colorCache.set(colorStr, resolved);
      return resolved;
    }
  } catch (e) {
    // Abaikan jika gagal, gunakan fallback string asli
  }
  colorCache.set(colorStr, colorStr);
  return colorStr;
}

/**
 * 3. DOWNLOAD PDF
 * Menggunakan renderer berkualitas tinggi html2canvas + jspdf untuk mengunduh PDF persis dengan pratinjau.
 */
export async function exportToPDF(elementId: string, fileName: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error("Elemen pratinjau tidak ditemukan.");

  // Simpan properti style asli
  const originalWidth = element.style.width;
  const originalMaxWidth = element.style.maxWidth;
  const originalShadow = element.style.boxShadow;
  const originalBorder = element.style.border;

  // Sesuaikan style agar pas dengan ukuran kanvas A4 standar desktop
  element.style.width = "794px";
  element.style.maxWidth = "794px";
  element.style.boxShadow = "none";
  element.style.border = "none";

  // List stylesheet asli yang kita nonaktifkan sementara
  const disabledSheets: { sheet: CSSStyleSheet; owner: HTMLElement }[] = [];
  let tempStyle: HTMLStyleElement | null = null;

  try {
    // Baca seluruh stylesheet saat ini, kumpulkan CSS rule-nya
    const originalSheets = Array.from(document.styleSheets);
    let combinedCss = "";

    for (const sheet of originalSheets) {
      try {
        if (sheet.cssRules) {
          const rules = Array.from(sheet.cssRules);
          const cssText = rules.map(r => r.cssText).join("\n");
          if (cssText.includes("oklch") || cssText.includes("color-mix")) {
            combinedCss += cssText + "\n";
            // Matikan stylesheet asli agar html2canvas tidak membacanya
            sheet.disabled = true;
            if (sheet.ownerNode && sheet.ownerNode instanceof HTMLElement) {
              sheet.ownerNode.setAttribute("data-temp-disabled", "true");
              (sheet.ownerNode as any).disabled = true;
              disabledSheets.push({ sheet, owner: sheet.ownerNode });
            }
          }
        }
      } catch (e) {
        // Abaikan stylesheet cross-origin/akses dilarang
      }
    }

    if (combinedCss) {
      // Sanitasi oklch dan color-mix: pertama ganti oklch agar parameter color-mix menjadi datar, kemudian ganti color-mix
      const sanitizedCss = combinedCss
        .replace(/oklch\([^\)]+\)/gi, (match) => resolveCssColorToRgb(match))
        .replace(/color-mix\([^\)]+\)/gi, (match) => resolveCssColorToRgb(match));

      // Buat style tag pengganti yang bebas oklch
      tempStyle = document.createElement("style");
      tempStyle.id = "html2canvas-temp-safe-style";
      tempStyle.textContent = sanitizedCss;
      document.head.appendChild(tempStyle);
    }

    const canvas = await html2canvas(element, {
      scale: 2, // Resolusi tinggi (Retina/Print quality)
      useCORS: true,
      logging: false,
      allowTaint: true,
      windowWidth: 794,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Hitung tinggi gambar di PDF
    const imgHeightInPdf = (canvasHeight * pdfWidth) / canvasWidth;

    let heightLeft = imgHeightInPdf;
    let position = 0;

    // Tambahkan halaman pertama
    pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeightInPdf, undefined, "FAST");
    heightLeft -= pdfHeight;

    // Jika melebihi 1 halaman A4, tambahkan halaman baru secara otomatis
    while (heightLeft > 0) {
      position = heightLeft - imgHeightInPdf;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeightInPdf, undefined, "FAST");
      heightLeft -= pdfHeight;
    }

    const pdfBlob = pdf.output("blob");
    const blobUrl = URL.createObjectURL(pdfBlob);

    const newWindow = window.open(blobUrl, "_blank");
    if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
      // Fallback jika diblokir popup blocker
      const a = document.createElement("a");
      a.href = blobUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    return true;
  } catch (error) {
    console.error("Gagal membuat PDF:", error);
    throw error;
  } finally {
    // Kembalikan style asli element
    element.style.width = originalWidth;
    element.style.maxWidth = originalMaxWidth;
    element.style.boxShadow = originalShadow;
    element.style.border = originalBorder;

    // Aktifkan kembali stylesheet asli
    for (const item of disabledSheets) {
      try {
        item.sheet.disabled = false;
        if (item.owner) {
          item.owner.removeAttribute("data-temp-disabled");
          (item.owner as any).disabled = false;
        }
      } catch (e) {
        // Abaikan error restorasi
      }
    }

    // Hapus style tag pengganti
    if (tempStyle) {
      tempStyle.remove();
    }
  }
}

/**
 * 4. SIMPAN KE GOOGLE DRIVE
 * Menggunakan auth token Firebase Google sign-in untuk mengunggah file.
 * Alur:
 * - Cari atau buat folder "GuruAI"
 * - Di dalamnya, cari atau buat folder "RPP"
 * - Unggah file Word di dalam folder "RPP"
 */
export async function saveToGoogleDrive(
  docxBlob: Blob,
  fileName: string,
  accessToken: string,
  onProgress?: (status: string) => void
): Promise<{ fileId: string; webViewLink: string }> {
  if (onProgress) onProgress("Mencari folder 'GuruAI' di Google Drive...");
  const guruAiFolderId = await findOrCreateFolder("GuruAI", undefined, accessToken);

  if (onProgress) onProgress("Mencari subfolder 'RPPH'...");
  const rpphFolderId = await findOrCreateFolder("RPPH", guruAiFolderId, accessToken);

  if (onProgress) onProgress("Mengupload dokumen Word...");

  const metadata = {
    name: fileName,
    parents: [rpphFolderId],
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

// Fungsi internal pembantu pencarian & pembuatan folder
export async function findOrCreateFolder(
  name: string,
  parentId: string | undefined,
  accessToken: string
): Promise<string> {
  const query = parentId
    ? `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and '${parentId}' in parents and trashed = false`
    : `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and 'root' in parents and trashed = false`;

  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id)`;
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!searchRes.ok) {
    throw new Error(`Gagal mencari folder ${name}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Buat folder jika tidak ada
  const createBody: any = {
    name: name,
    mimeType: "application/vnd.google-apps.folder",
  };
  if (parentId) {
    createBody.parents = [parentId];
  }

  const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(createBody),
  });

  if (!createRes.ok) {
    throw new Error(`Gagal membuat folder ${name}`);
  }

  const createData = await createRes.json();
  return createData.id;
}

/**
 * 5. MEMBAGIKAN DOKUMEN (Web Share API)
 * Jika didukung oleh browser, kirimkan file Word langsung ke aplikasi eksternal.
 */
export function isShareSupported(): boolean {
  return typeof navigator !== "undefined" && !!navigator.share && !!navigator.canShare;
}

export async function shareDocument(
  docxBlob: Blob,
  fileName: string,
  title: string,
  text: string
): Promise<boolean> {
  if (!isShareSupported()) {
    throw new Error("Web Share tidak didukung di browser ini.");
  }

  const file = new File([docxBlob], fileName, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  const shareData: ShareData = {
    title: title,
    text: text,
    files: [file],
  };

  if (navigator.canShare && navigator.canShare(shareData)) {
    await navigator.share(shareData);
    return true;
  } else {
    // Fallback tanpa file
    const fallbackData: ShareData = {
      title: title,
      text: text,
    };
    await navigator.share(fallbackData);
    return true;
  }
}

/**
 * Pembuatan teks polos (Plain Text) RPPH yang indah
 */
function generatePlainText(data: RpphExportData): string {
  let output = "";
  output += `====================================================\n`;
  output += `RENCANA PELAKSANAAN PEMBELAJARAN HARIAN (RPPH) RA\n`;
  output += `====================================================\n\n`;
  output += `A. IDENTITAS DOKUMEN\n`;
  output += `- Fase / Kelompok Usia: ${data.fase} / ${data.kelompokUsia}\n`;
  output += `- Topik / Sub-Topik: ${data.topik} / ${data.subTopik}\n`;
  output += `- Alokasi Waktu: ${data.alokasiWaktu}\n`;
  output += `- Tema KBC: ${data.selectedKbcNames.join(", ") || "Tidak ada"}\n`;
  output += `- Materi KBC di-Insersikan: ${data.materiInsersi.join("; ") || "Tidak ada"}\n\n`;

  output += `B. TUJUAN PEMBELAJARAN\n`;
  output += `${data.tujuanPembelajaran}\n\n`;

  output += `C. INDIKATOR KETERCAPAIAN TUJUAN PEMBELAJARAN (IKTP)\n`;
  if (data.iktp && data.iktp.length > 0) {
    data.iktp.forEach((item, idx) => {
      output += `  ${idx + 1}. ${item}\n`;
    });
  } else {
    output += `  Belum diisi\n`;
  }
  output += `\n`;

  output += `D. PENDEKATAN PEMBELAJARAN MENDALAM (DEEP LEARNING)\n`;
  output += `1. Prinsip Pembelajaran:\n`;
  output += `   • Berkesadaran (Mindful): ${data.deepMindful || "Belum diisi"}\n`;
  output += `   • Bermakna (Meaningful): ${data.deepMeaningful || "Belum diisi"}\n`;
  output += `   • Menggembirakan (Joyful): ${data.deepJoyful || "Belum diisi"}\n`;
  output += `2. Pengalaman Belajar Utama:\n`;
  if (data.deepPengalamanBelajar && data.deepPengalamanBelajar.length > 0) {
    data.deepPengalamanBelajar.forEach((item) => {
      output += `   • ${item}\n`;
    });
  } else {
    output += `   Belum diisi\n`;
  }
  output += `3. Dimensi Pembelajaran Mendalam:\n`;
  if (data.deepDimensi && data.deepDimensi.length > 0) {
    data.deepDimensi.forEach((dim) => {
      output += `   • ${dim.nama}: ${dim.deskripsi}\n`;
    });
  } else {
    output += `   Belum diisi\n`;
  }
  output += `4. Integrasi Kurikulum Berbasis Cinta (KBC):\n`;
  output += `   • Tema KBC: ${data.deepIntegrasiKbcTema || "—"}\n`;
  output += `   • Penanaman Nilai: ${data.deepIntegrasiKbcPenjelasan || "—"}\n`;
  if (data.deepKeterkaitanIktp && data.deepKeterkaitanIktp.length > 0) {
    output += `5. Keterkaitan IKTP & Pembelajaran Mendalam:\n`;
    data.deepKeterkaitanIktp.forEach((link) => {
      output += `   • IKTP: ${link.iktpText}\n`;
      link.pembelajaranMendalam.forEach((sub) => {
        output += `     - ${sub}\n`;
      });
    });
  }
  output += `\n`;

  output += `E. RANGKAIAN KEGIATAN PEMBELAJARAN\n`;
  output += `1. Kegiatan Pendahuluan (${data.kegiatanPendahuluan.durasi}):\n`;
  output += `   Prinsip DL: ${data.deepKegiatanPendahuluanPrinsip?.join(", ") || "Berkesadaran, Menggembirakan"}\n`;
  output += `   Dimensi DL: ${data.deepKegiatanPendahuluanDimensi?.join(", ") || "Kesadaran Diri, Komunikasi"}\n`;
  data.kegiatanPendahuluan.kegiatan.forEach((item) => {
    output += `   • ${item}\n`;
  });
  output += `\n`;

  output += `2. Kegiatan Inti (${data.kegiatanInti.durasi}):\n`;
  output += `   Prinsip DL: ${data.deepKegiatanIntiPrinsip?.join(", ") || "Bermakna, Menggembirakan"}\n`;
  output += `   Dimensi DL: ${data.deepKegiatanIntiDimensi?.join(", ") || "Kreativitas, Kolaborasi, Berpikir Kritis"}\n`;
  data.kegiatanInti.ragamMain.forEach((item, idx) => {
    output += `   ${idx + 1}. ${item.judul}\n`;
    output += `      Deskripsi: ${item.deskripsi}\n`;
    output += `      Alat & Bahan: ${item.alatBahan}\n`;
  });
  output += `\n`;

  output += `3. Kegiatan Penutup (${data.kegiatanPenutup.durasi}):\n`;
  output += `   Prinsip DL: ${data.deepKegiatanPenutupPrinsip?.join(", ") || "Berkesadaran"}\n`;
  output += `   Dimensi DL: ${data.deepKegiatanPenutupDimensi?.join(", ") || "Refleksi, Regulasi Diri"}\n`;
  data.kegiatanPenutup.kegiatan.forEach((item) => {
    output += `   • ${item}\n`;
  });
  output += `\n`;

  output += `F. RENCANA ASESMEN DAN EVALUASI\n`;
  output += `- Asesmen Formatif: ${data.asesmenFormatif || "—"}\n\n`;
  output += `- Tabel Observasi Sumatif (IKTP):\n`;
  data.asesmenSumatif.forEach((item) => {
    output += `   [${item.muncul ? "Ya" : "—"}] ${item.iktpText} ${
      item.catatan ? `(Catatan: ${item.catatan})` : ""
    }\n`;
  });
  output += `\n`;
  output += `- Lembar Observasi Aspek Pembelajaran Mendalam (Deep Learning):\n`;
  const dlAspeks = data.deepAsesmen && data.deepAsesmen.length > 0 ? data.deepAsesmen : [
    { aspek: "Kesadaran diri", muncul: false, catatan: "" },
    { aspek: "Komunikasi", muncul: false, catatan: "" },
    { aspek: "Kolaborasi", muncul: false, catatan: "" },
    { aspek: "Berpikir kritis", muncul: false, catatan: "" }
  ];
  dlAspeks.forEach((item) => {
    output += `   [${item.muncul ? "Ya" : "—"}] ${item.aspek} ${
      item.catatan ? `(Catatan: ${item.catatan})` : ""
    }\n`;
  });

  return output;
}
