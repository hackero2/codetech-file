export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method not allowed");
  }

  const token = process.env.9007361935:AAFMMd-BVBTx0dnipzU6y-Moma2aeLoOhu4;
  const fileId = String(req.query.file_id || "");
  const name = String(req.query.name || "download").replace(/[\r\n"]/g, "_").slice(0, 180);

  if (!token) return res.status(500).send("Server setup incomplete.");
  if (!fileId || fileId.length > 2048) return res.status(400).send("Missing or invalid file ID.");

  try {
    const infoResponse = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`);
    const info = await infoResponse.json();
    if (!infoResponse.ok || !info.ok || !info.result?.file_path) {
      return res.status(404).send("Hindi na available ang file sa Telegram.");
    }

    const fileResponse = await fetch(`https://api.telegram.org/file/bot${token}/${info.result.file_path}`);
    if (!fileResponse.ok || !fileResponse.body) {
      return res.status(502).send("Hindi ma-fetch ang file mula sa Telegram.");
    }

    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
    res.setHeader("Cache-Control", "private, no-store");
    if (fileResponse.headers.get("content-length")) {
      res.setHeader("Content-Length", fileResponse.headers.get("content-length"));
    }
    const reader = fileResponse.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!res.write(Buffer.from(value))) {
        await new Promise(resolve => res.once("drain", resolve));
      }
    }
    return res.end();
  } catch {
    if (!res.headersSent) return res.status(500).send("Nagkaroon ng problema sa pag-download.");
    return res.end();
  }
}