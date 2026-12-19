import formidable from "formidable";
import fs from "node:fs";
import { Readable } from "node:stream";

export const config = { api: { bodyParser: false } };

const MAX_BYTES = 4 * 1024 * 1024; // Vercel request-body limit makes this a safe practical cap.

function parseForm(req) {
  const form = formidable({
    multiples: false,
    maxFiles: 1,
    maxFileSize: MAX_BYTES,
    maxTotalFileSize: MAX_BYTES,
    allowEmptyFiles: false,
    minFileSize: 1
  });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.9007361935:AAFMMd-BVBTx0dnipzU6y-Moma2aeLoOhu4;
  const chatId = process.env.8342686841;
  if (!token || !chatId) {
    return res.status(500).json({ error: "Server setup incomplete. Add Telegram environment variables in Vercel." });
  }

  let tempPath;
  try {
    const { files } = await parseForm(req);
    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    if (!file) return res.status(400).json({ error: "Pumili muna ng file." });

    tempPath = file.filepath;
    const form = new FormData();
    form.append("chat_id", chatId);
    form.append("document", new Blob([await fs.promises.readFile(tempPath)], {
      type: file.mimetype || "application/octet-stream"
    }), file.originalFilename || "shared-file");

    const tg = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
      method: "POST",
      body: form
    });
    const data = await tg.json();

    if (!tg.ok || !data.ok) {
      return res.status(502).json({ error: data.description || "Hindi natanggap ng Telegram ang file." });
    }

    const doc = data.result.document;
    const origin = `https://${req.headers.host}`;
    const downloadUrl = `${origin}/api/download?file_id=${encodeURIComponent(doc.file_id)}&name=${encodeURIComponent(doc.file_name || file.originalFilename || "download")}`;

    return res.status(200).json({
      ok: true,
      name: doc.file_name || file.originalFilename || "Shared file",
      size: doc.file_size || file.size,
      downloadUrl
    });
  } catch (err) {
    const message = err?.code === 1009 || /maxFileSize|larger than/i.test(err?.message || "")
      ? "Maximum upload size dito ay 4 MB dahil sa Vercel serverless request limit."
      : (err?.message || "May error sa upload.");
    return res.status(400).json({ error: message });
  } finally {
    if (tempPath) {
      try { await fs.promises.unlink(tempPath); } catch {}
    }
  }
}