import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import multer from "multer";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploads statically
app.use("/uploads", express.static(uploadsDir));

// Multer storage engine configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const nameWithoutExt = path.parse(file.originalname).name;
    const ext = path.parse(file.originalname).ext;
    // Sanitize name to support Thai and alphanumeric characters safely
    const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9_\u0E00-\u0E7F.\-]/g, "_");
    cb(null, `${Date.now()}-${sanitizedName}${ext}`);
  },
});

// PDF upload configuration
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".pdf") {
      return cb(new Error("อนุญาตเฉพาะไฟล์นามสกุล .pdf เท่านั้น"));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB max limit
  },
});

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Gemini AI features will be disabled.");
      return null;
    }
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// API endpoint to generate CAPA recommendation
app.post("/api/gemini/capa", async (req, res) => {
  try {
    const { findingText, std, clause, loc, code } = req.body;
    
    if (!findingText) {
      return res.status(400).json({ error: "findingText is required" });
    }

    const client = getGeminiClient();
    if (!client) {
      return res.status(503).json({ 
        error: "กรุณาตั้งค่าคีย์บอร์ดความลับ (GEMINI_API_KEY) ในแถบเครื่องมือ Secrets ด้านบนขวาก่อนใช้งานฟีเจอร์ AI เพื่อสร้างคำแนะนำ" 
      });
    }

    const severityText = code === 'NC' 
      ? 'ไม่สอดคล้องตามข้อกำหนด (Non-conformity - NC)' 
      : code === 'O' 
        ? 'ข้อสังเกต (Observation - O)' 
        : 'ข้อเสนอแนะ/แนวทางพัฒนา (Comment - C)';

    const systemInstruction = 
      "คุณคือแพทย์ผู้เชี่ยวชาญด้านพยาธิวิทยาคลินิก และนักเทคนิคการแพทย์ผู้ชำนาญการด้านระบบบริหารคุณภาพห้องปฏิบัติการทางการแพทย์ (LA / ISO 15189:2022 และ ISO 15190:2020) " +
      "หน้าที่ของคุณคือวิเคราะห์ข้อบกพร่องที่พบในการตรวจติดตามภายใน (Internal Audit Finding) และร่างแนวทางการดำเนินงานแก้ไขและป้องกัน (CAPA: Corrective Action and Preventive Action) " +
      "ให้มีความเป็นมืออาชีพ มีความจำเพาะเจาะจง ตรงประเด็น และสามารถปิดข้อบกพร่อง (CAR) ได้จริงตามเกณฑ์มาตรฐานสากล " +
      "กรุณาตอบคำถามเป็นภาษาไทย สรุปกระชับ ชัดเจน และจัดรูปแบบให้อ่านง่ายเป็นข้อๆ ด้วย Markdown";

    const prompt = 
      `วิเคราะห์ข้อบกพร่องที่พบในระบบคุณภาพโรงพยาบาล:\n` +
      `- มาตรฐาน: ${std}\n` +
      `- ข้อกำหนด/ข้ออ้างอิง: ${clause}\n` +
      `- ระดับข้อบกพร่อง: ${severityText}\n` +
      `- สถานที่ตรวจพบ/หน่วยงาน: ${loc}\n` +
      `- รายละเอียดข้อบกพร่อง: ${findingText}\n\n` +
      `กรุณาเสนอแนะแนวทางการดำเนินงาน CAPA ตามหัวข้อดังต่อไปนี้:\n` +
      `1. **การแก้ไขทันที (Immediate Correction)**: การจัดการแก้ไขปัญหาเฉพาะหน้าที่หน้างานทันที เพื่อควบคุมผลกระทบ\n` +
      `2. **แนวทางการวิเคราะห์หาสาเหตุรากเหง้า (RCA Guidelines)**: ข้อสมมติฐานหรือคำถามที่ทีมควรวิเคราะห์ร่วมกัน (เช่น คน, เครื่องมือ, เอกสาร/SOP, วิธีการทำงาน) เพื่อหาสาเหตุที่แท้จริง\n` +
      `3. **แผนงานแก้ไขและป้องกันการเกิดซ้ำ (Corrective and Preventive Action - CAPA)**: แผนการทำงานระยะยาว ระบบติดตามผล หรือแนวปฏิบัติใหม่เพื่อไม่ให้ปัญหาเกิดซ้ำ\n` +
      `4. **รายการหลักฐานในการปิด CAR (Documents & Evidence for Closure)**: เอกสาร ทะเบียนบันทึก หรือรูปถ่ายหลักฐานที่ต้องใช้ส่งคณะผู้ตรวจประเมินในการขอปิดประเด็น`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const text = response.text;
    res.json({ text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ AI" });
  }
});

// API to upload PDF
app.post("/api/upload-pdf", (req, res) => {
  upload.single("pdfFile")(req, res, (err) => {
    if (err) {
      console.error("Upload error:", err);
      return res.status(400).json({ error: err.message || "เกิดข้อผิดพลาดในการอัปโหลดไฟล์" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "ไม่พบไฟล์ที่อัปโหลด" });
    }
    
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
      name: req.file.originalname,
      filename: req.file.filename,
      url: fileUrl,
      size: `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadedAt: new Date().toLocaleString("th-TH"),
    });
  });
});

// API to list uploaded PDFs
app.get("/api/pdfs", (req, res) => {
  try {
    if (!fs.existsSync(uploadsDir)) {
      return res.json([]);
    }
    const files = fs.readdirSync(uploadsDir);
    const pdfs = files
      .filter((file) => file.toLowerCase().endsWith(".pdf"))
      .map((file) => {
        const filePath = path.join(uploadsDir, file);
        const stats = fs.statSync(filePath);
        // Extract original name by stripping timestamp prefix
        const parts = file.split("-");
        const originalName = parts.length > 1 ? parts.slice(1).join("-") : file;
        return {
          filename: file,
          name: originalName,
          url: `/uploads/${file}`,
          size: `${(stats.size / (1024 * 1024)).toFixed(2)} MB`,
          uploadedAt: stats.mtime.toLocaleString("th-TH"),
        };
      });
    
    // Sort by most recent first
    pdfs.sort((a, b) => {
      const timeA = fs.statSync(path.join(uploadsDir, a.filename)).mtimeMs;
      const timeB = fs.statSync(path.join(uploadsDir, b.filename)).mtimeMs;
      return timeB - timeA;
    });

    res.json(pdfs);
  } catch (error: any) {
    console.error("List PDFs error:", error);
    res.status(500).json({ error: "ไม่สามารถเรียกดูรายการไฟล์ PDF ได้" });
  }
});

// API to delete PDF
app.delete("/api/pdfs/:filename", (req, res) => {
  try {
    const { filename } = req.params;
    if (filename.includes("/") || filename.includes("..")) {
      return res.status(400).json({ error: "ชื่อไฟล์ไม่ถูกต้อง" });
    }
    const filePath = path.join(uploadsDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ message: "ลบไฟล์สำเร็จ" });
    } else {
      res.status(404).json({ error: "ไม่พบไฟล์ที่ต้องการลบ" });
    }
  } catch (error: any) {
    console.error("Delete PDF error:", error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการลบไฟล์" });
  }
});

// Vite middleware integration
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

setupServer();
