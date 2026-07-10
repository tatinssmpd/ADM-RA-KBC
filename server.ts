import express, { Request, Response } from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI SDK
// The API key is fetched server-side from GEMINI_API_KEY env variable
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI generation will be disabled.");
}

// API endpoint to generate RPPH RA based on user selections
app.post("/api/generate-rpph", async (req: Request, res: Response) => {
  if (!ai) {
    res.status(500).json({
      error: "Sistem AI belum dikonfigurasi. Pastikan GEMINI_API_KEY diatur di panel Secrets.",
    });
    return;
  }

  try {
    const {
      fase,
      kelompokUsia,
      topik,
      subTopik,
      selectedKbcTopics, // string[]
      materiInsersi, // string[]
      selectedCps, // string[]
      alokasiWaktu,
      tujuanPembelajaran,
      iktp,
      deepLearningPrinsip,
      deepLearningPengalamanBelajar,
      deepLearningDimensi
    } = req.body;

    if (!topik || !subTopik) {
      res.status(400).json({ error: "Topik dan Sub-Topik wajib diisi." });
      return;
    }

    const promptText = `
      Anda adalah dosen PAUD dan guru ahli Raudhatul Athfal (RA) di Indonesia yang menguasai Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning) sesuai kebijakan Kurikulum Nasional terbaru.
      Tugas Anda adalah menyusun dan melengkapi isi rencana kegiatan bermain harian (RPPH) dengan data-data yang sudah ditetapkan dari database Analisis Pembelajaran berikut. 

      PENTING: Anda DILARANG KERAS mengubah atau membuat ulang data database ini. Anda harus menggunakan nilai-nilai ini persis seperti yang diberikan di bawah ini dalam JSON keluaran Anda.

      DATA DATABASE (Wajib dipertahankan 100% dan tidak boleh di-generate ulang):
      - Tujuan Pembelajaran: "${tujuanPembelajaran || ""}"
      - Indikator Ketercapaian (IKTP): ${JSON.stringify(iktp || [])}
      - Tema KBC & Nilai Cinta: "${selectedKbcTopics ? selectedKbcTopics.join(", ") : ""}"
      - Materi Esensial & Insersi: ${JSON.stringify(materiInsersi || [])}
      - Capaian Pembelajaran (CP): ${JSON.stringify(selectedCps || [])}

      TUGAS ANDA:
      Rancanglah kegiatan pembelajaran secara kreatif dan kontekstual untuk anak usia RA:
      1. Rangkaian Kegiatan Pembelajaran:
         - "kegiatanPendahuluan": Durasi sekitar 10 menit (total durasi tidak boleh melebihi alokasi waktu ${alokasiWaktu || "2 x 30 menit"}). Berisi salam hangat, doa harian, pembiasaan baik, apersepsi menarik menggunakan MEDIA pembelajaran yang kontekstual dengan sub-topik "${subTopik}", dan pertanyaan pemantik untuk memantik rasa ingin tahu anak.
         - "kegiatanInti": Durasi sekitar 40 menit (total durasi tidak boleh melebihi alokasi waktu ${alokasiWaktu || "2 x 30 menit"}). Harus berisi minimal 3-4 "ragamMain" yang sangat kreatif (sensoris, motorik, loose parts, sains sederhana, kriya, dsb). Setiap ragam main wajib memiliki: judul, deskripsi bermain detail yang mementingkan eksplorasi mandiri anak, serta "alatBahan" (termasuk media konkret) yang spesifik.
         - "kegiatanPenutup": Durasi sekitar 10 menit (total durasi tidak boleh melebihi alokasi waktu ${alokasiWaktu || "2 x 30 menit"}). Harus berisi kegiatan membereskan area bermain bersama, langkah PENGUATAN materi/konsep oleh guru, langkah guru memandu REFLEKSI perasaan dan karya anak secara interaktif, apresiasi, doa pulang, dan salam hangat.
      2. Asesmen Formatif ("asesmenFormatif"): Rancang metode asesmen formatif yang alami, santai, dan ramah anak (lisan, anekdot, atau catatan observasi spontan saat bermain).
      3. Pembelajaran Mendalam ("deepLearning"):
         - "prinsip": Jelaskan secara operasional implementasi nyata prinsip Berkesadaran (Mindful), Bermakna (Meaningful), dan Menggembirakan (Joyful) dalam kegiatan yang Anda rancang.
           * "mindful": ${deepLearningPrinsip?.mindful ? `Harus mengelaborasi prinsip: "${deepLearningPrinsip.mindful}"` : `Penjelasan konkret prinsip Berkesadaran`}
           * "meaningful": ${deepLearningPrinsip?.meaningful ? `Harus mengelaborasi prinsip: "${deepLearningPrinsip.meaningful}"` : `Penjelasan konkret prinsip Bermakna`}
           * "joyful": ${deepLearningPrinsip?.joyful ? `Harus mengelaborasi prinsip: "${deepLearningPrinsip.joyful}"` : `Penjelasan konkret prinsip Menggembirakan`}
         - "pengalamanBelajar": Buat minimal 3-5 butir pengalaman belajar konkret, diawali dengan: ${JSON.stringify(deepLearningPengalamanBelajar || [])}
         - "dimensi": Deskripsikan implementasi konkret untuk masing-masing dimensi berikut: ${JSON.stringify(deepLearningDimensi || [])}
         - "integrasiKbc":
           * "pilihanTema": "${selectedKbcTopics ? selectedKbcTopics.join(", ") : ""}"
           * "penjelasan": Jelaskan bagaimana penanaman nilai cinta ini menyatu secara indah dalam interaksi bermain anak.
         - "keterkaitanIktp": Hubungkan setiap IKTP (${JSON.stringify(iktp || [])}) dengan aspek pembelajaran mendalam yang dikembangkan.

      Keluaran harus berupa JSON dengan struktur persis seperti schema yang ditentukan.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "Anda adalah dosen PAUD dan guru ahli Raudhatul Athfal (RA) di Indonesia yang menguasai Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning) sesuai kebijakan Kurikulum Nasional terbaru. Susunlah draf RPPH yang sangat inspiratif, ramah anak, berakar pada nilai-nilai keislaman, toleransi, kasih sayang (rahmah), serta mengaktifkan kesadaran penuh, kebermaknaan, dan kegembiraan belajar anak. Gunakan bahasa Indonesia yang baik, benar, hangat, dan profesional.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["tujuanPembelajaran", "iktp", "kegiatanPendahuluan", "kegiatanInti", "kegiatanPenutup", "asesmenFormatif", "asesmenSumatif", "deepLearning"],
          properties: {
            tujuanPembelajaran: { type: Type.STRING },
            iktp: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            kegiatanPendahuluan: {
              type: Type.OBJECT,
              required: ["durasi", "kegiatan"],
              properties: {
                durasi: { type: Type.STRING },
                kegiatan: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              }
            },
            kegiatanInti: {
              type: Type.OBJECT,
              required: ["durasi", "ragamMain"],
              properties: {
                durasi: { type: Type.STRING },
                ragamMain: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["judul", "deskripsi", "alatBahan"],
                    properties: {
                      judul: { type: Type.STRING },
                      deskripsi: { type: Type.STRING },
                      alatBahan: { type: Type.STRING }
                    }
                  }
                }
              }
            },
            kegiatanPenutup: {
              type: Type.OBJECT,
              required: ["durasi", "kegiatan"],
              properties: {
                durasi: { type: Type.STRING },
                kegiatan: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              }
            },
            asesmenFormatif: { type: Type.STRING },
            asesmenSumatif: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["iktpText", "muncul", "catatan"],
                properties: {
                  iktpText: { type: Type.STRING },
                  muncul: { type: Type.BOOLEAN },
                  catatan: { type: Type.STRING }
                }
              }
            },
            deepLearning: {
              type: Type.OBJECT,
              required: [
                "prinsip",
                "pengalamanBelajar",
                "dimensi",
                "integrasiKbc",
                "keterkaitanIktp",
                "kegiatanPendahuluan",
                "kegiatanInti",
                "kegiatanPenutup",
                "asesmen"
              ],
              properties: {
                prinsip: {
                  type: Type.OBJECT,
                  required: ["mindful", "meaningful", "joyful"],
                  properties: {
                    mindful: { type: Type.STRING },
                    meaningful: { type: Type.STRING },
                    joyful: { type: Type.STRING }
                  }
                },
                pengalamanBelajar: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                dimensi: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["nama", "deskripsi"],
                    properties: {
                      nama: { type: Type.STRING },
                      deskripsi: { type: Type.STRING }
                    }
                  }
                },
                integrasiKbc: {
                  type: Type.OBJECT,
                  required: ["pilihanTema", "penjelasan"],
                  properties: {
                    pilihanTema: { type: Type.STRING },
                    penjelasan: { type: Type.STRING }
                  }
                },
                keterkaitanIktp: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["iktpText", "pembelajaranMendalam"],
                    properties: {
                      iktpText: { type: Type.STRING },
                      pembelajaranMendalam: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      }
                    }
                  }
                },
                kegiatanPendahuluan: {
                  type: Type.OBJECT,
                  required: ["prinsip", "dimensi"],
                  properties: {
                    prinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                    dimensi: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                },
                kegiatanInti: {
                  type: Type.OBJECT,
                  required: ["prinsip", "dimensi"],
                  properties: {
                    prinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                    dimensi: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                },
                kegiatanPenutup: {
                  type: Type.OBJECT,
                  required: ["prinsip", "dimensi"],
                  properties: {
                    prinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                    dimensi: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                },
                asesmen: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["aspek", "muncul", "catatan"],
                    properties: {
                      aspek: { type: Type.STRING },
                      muncul: { type: Type.BOOLEAN },
                      catatan: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response received from Gemini.");
    }

    const rpphData = JSON.parse(resultText);
    res.json(rpphData);
  } catch (error: any) {
    console.error("Error generating RPPH:", error);
    res.status(500).json({
      error: "Gagal menyusun RPPH otomatis. Detail: " + (error.message || error),
    });
  }
});

// API endpoint to generate Tujuan Pembelajaran (TP) based on chosen CPs
app.post("/api/generate-tp", async (req: Request, res: Response) => {
  if (!ai) {
    res.status(500).json({
      error: "Sistem AI belum dikonfigurasi. Pastikan GEMINI_API_KEY diatur di panel Secrets.",
    });
    return;
  }

  try {
    const { cps } = req.body;

    if (!cps || !Array.isArray(cps) || cps.length === 0) {
      res.status(400).json({ error: "Daftar CP pilihan wajib dikirimkan dan tidak boleh kosong." });
      return;
    }

    const promptText = `
      Susunlah draf Tujuan Pembelajaran (TP) berdasarkan Capaian Pembelajaran (CP) berikut untuk jenjang Raudhatul Athfal (RA) berbasis Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning).

      Berikut adalah CP yang dipilih:
      ${JSON.stringify(cps, null, 2)}

      Panduan penyusunan TP:
      1. Untuk SETIAP CP di atas, hasilkan minimal 2 sampai 5 Tujuan Pembelajaran (TP).
      2. Pastikan relasi cpId tetap sesuai dengan id CP induknya.
      3. Rumusan TP harus ramah anak RA, spesifik, aplikatif, dan berfokus pada perkembangan kompetensi serta sikap cinta kasih.
      4. Isi atribut setiap TP berikut secara kreatif dan bernas:
         - cpId: ID CP asal (harus persis sesuai id CP dari input, misalnya "cp-1", "cp-4", dll)
         - text: Rumusan TP (misalnya: "Anak dapat mengidentifikasi berbagai buah ciptaan Allah Swt. di taman dengan gembira")
         - kompetensi: Kompetensi/keterampilan utama (misal: "Mengidentifikasi dan mengagumi")
         - materi: Materi pokok (misal: "Makhluk Hidup Ciptaan Allah")
         - temaKbc: Tema Kurikulum Berbasis Cinta (KBC) (misal: "Cinta Allah Swt. dan Rasul-Nya")
         - nilaiCinta: Nilai Cinta spesifik (misal: "Rasa Syukur dan Takjub")
         - prinsipDeepLearning: Prinsip Deep Learning utama (Berkesadaran (Mindful) / Bermakna (Meaningful) / Menggembirakan (Joyful))
         - dimensiDeepLearning: Dimensi utama Deep Learning (misal: "Berpikir Kritis", "Kreativitas", "Kesadaran Diri", "Kolaborasi")
         - estimasiAlokasi: Estimasi Alokasi Waktu (misal: "2 JP", "4 JP")
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "Anda adalah dosen PAUD dan praktisi ahli Raudhatul Athfal (RA) di Indonesia yang menguasai Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning). Susunlah TP yang sangat bermutu tinggi, kontekstual, ramah anak, dan mengedepankan pembentukan akhlak mulia dan kasih sayang.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["tps"],
          properties: {
            tps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: [
                  "cpId",
                  "text",
                  "kompetensi",
                  "materi",
                  "temaKbc",
                  "nilaiCinta",
                  "prinsipDeepLearning",
                  "dimensiDeepLearning",
                  "estimasiAlokasi"
                ],
                properties: {
                  cpId: { type: Type.STRING },
                  text: { type: Type.STRING },
                  kompetensi: { type: Type.STRING },
                  materi: { type: Type.STRING },
                  temaKbc: { type: Type.STRING },
                  nilaiCinta: { type: Type.STRING },
                  prinsipDeepLearning: { type: Type.STRING },
                  dimensiDeepLearning: { type: Type.STRING },
                  estimasiAlokasi: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response received from Gemini.");
    }

    const tpData = JSON.parse(resultText);
    res.json(tpData);
  } catch (error: any) {
    console.error("Error generating TP:", error);
    res.status(500).json({
      error: "Gagal menghasilkan TP otomatis. Detail: " + (error.message || error),
    });
  }
});

// API endpoint to generate Alur Tujuan Pembelajaran (ATP) based on chosen TPs
app.post("/api/generate-atp", async (req: Request, res: Response) => {
  if (!ai) {
    res.status(500).json({
      error: "Sistem AI belum dikonfigurasi. Pastikan GEMINI_API_KEY diatur di panel Secrets.",
    });
    return;
  }

  try {
    const { tps } = req.body;

    if (!tps || !Array.isArray(tps) || tps.length === 0) {
      res.status(400).json({ error: "Daftar TP wajib dikirimkan dan tidak boleh kosong." });
      return;
    }

    const promptText = `
      Analisis dan urutkanlah seluruh Tujuan Pembelajaran (TP) berikut secara logis untuk membentuk Alur Tujuan Pembelajaran (ATP) di jenjang Raudhatul Athfal (RA) berbasis Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning).

      Berikut adalah daftar TP yang dipilih untuk disusun:
      ${JSON.stringify(tps, null, 2)}

      Panduan Penyusunan ATP:
      1. AI melakukan analisis terhadap seluruh TP dan mengurutkannya secara logis berdasarkan perkembangan kompetensi anak dari yang paling sederhana (fondasi) ke kompetensi sedang, hingga kompetensi yang lebih kompleks.
      2. Satu ATP dapat memiliki satu atau banyak TP (kelompok TP yang saling berkaitan erat dalam satu alur perkembangan). Setiap TP dalam daftar wajib diasosiasikan ke tepat SATU ATP (tidak boleh ada TP yang tertinggal, dan tidak boleh ada TP yang berada di lebih dari satu ATP).
      3. Atribut setiap ATP wajib diisi secara bernas, kreatif, dan lengkap:
         - kodeAtp: Kode alur (misalnya: "ATP-1", "ATP-2")
         - namaAtp: Nama alur pembelajaran (misalnya: "Mengenal Ciptaan Allah & Pembiasaan Rasa Syukur")
         - tpIds: Array dari ID TP yang masuk dalam alur ini (harus persis sama dengan id dari TP input, misalnya ["tp-1.1", "tp-1.2"])
         - kompetensi: Kompetensi/keterampilan utama yang dikembangkan (misalnya: "Mengamati, Mengelompokkan, dan Mengekspresikan syukur")
         - materi: Materi pokok esensial (misalnya: "Keanekaragaman makhluk hidup ciptaan Allah")
         - temaKbc: Tema Kurikulum Berbasis Cinta (KBC) yang paling cocok (misalnya: "Cinta Allah Swt. dan Rasul-Nya")
         - nilaiCinta: Nilai cinta spesifik (misalnya: "Kecintaan pada alam dan rasa syukur kepada Sang Pencipta")
         - prinsipDeepLearning: Prinsip utama Deep Learning (Berkesadaran (Mindful) / Bermakna (Meaningful) / Menggembirakan (Joyful))
         - dimensiDeepLearning: Dimensi utama Deep Learning (misalnya: "Berpikir Kritis", "Kreativitas", "Kesadaran Diri", "Kolaborasi")
         - pengalamanBelajar: Deskripsi konkret bagaimana anak-anak mengeksplorasi kegiatan pembelajaran ini secara aktif dan mendalam
         - estimasiMinggu: Estimasi durasi dalam minggu (misalnya: "2 Minggu")
         - estimasiPertemuan: Estimasi jumlah pertemuan (misalnya: "4 Pertemuan")
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "Anda adalah dosen PAUD dan pakar kurikulum Raudhatul Athfal (RA) di Indonesia yang menguasai Kurikulum Berbasis Cinta (KBC) dan Pendekatan Pembelajaran Mendalam (Deep Learning). Susunlah ATP yang mengurutkan TP secara sangat logis, bertahap, ramah anak, serta kaya akan nilai keislaman dan cinta kasih.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["atps"],
          properties: {
            atps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: [
                  "kodeAtp",
                  "namaAtp",
                  "tpIds",
                  "kompetensi",
                  "materi",
                  "temaKbc",
                  "nilaiCinta",
                  "prinsipDeepLearning",
                  "dimensiDeepLearning",
                  "pengalamanBelajar",
                  "estimasiMinggu",
                  "estimasiPertemuan"
                ],
                properties: {
                  kodeAtp: { type: Type.STRING },
                  namaAtp: { type: Type.STRING },
                  tpIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  kompetensi: { type: Type.STRING },
                  materi: { type: Type.STRING },
                  temaKbc: { type: Type.STRING },
                  nilaiCinta: { type: Type.STRING },
                  prinsipDeepLearning: { type: Type.STRING },
                  dimensiDeepLearning: { type: Type.STRING },
                  pengalamanBelajar: { type: Type.STRING },
                  estimasiMinggu: { type: Type.STRING },
                  estimasiPertemuan: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response received from Gemini.");
    }

    const atpData = JSON.parse(resultText);
    res.json(atpData);
  } catch (error: any) {
    console.error("Error generating ATP:", error);
    res.status(500).json({
      error: "Gagal menghasilkan ATP otomatis. Detail: " + (error.message || error),
    });
  }
});

// Vite middleware setup for Development, otherwise serve compiled frontend
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for SPA routing
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

setupServer();
