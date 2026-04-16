const express = require("express");
const multer = require("multer");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const fs = require("fs-extra");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

ffmpeg.setFfmpegPath(ffmpegPath);

const app = express();
const upload = multer({ dest: "uploads/" });

const OUTPUT_DIR = "outputs";
fs.ensureDirSync(OUTPUT_DIR);

app.post("/convert", upload.single("file"), async (req, res) => {
  try {
    const inputPath = req.file.path;

    // 🔥 Parámetros configurables
    const maxSizeMB = parseInt(req.body.maxSizeMB || "25");
    const bitrateKbps = parseInt(req.body.bitrateKbps || "128");

    const outputId = uuidv4();
    const tempAudio = path.join(OUTPUT_DIR, `${outputId}.mp3`);

    // 🎯 1. Convertir a MP3
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .audioCodec("libmp3lame")
        .audioBitrate(bitrateKbps)
        .audioChannels(1)
        .audioFrequency(16000)
        .save(tempAudio)
        .on("end", resolve)
        .on("error", reject);
    });

    // 📏 2. Obtener tamaño total
    const stats = await fs.stat(tempAudio);
    const totalSizeMB = stats.size / (1024 * 1024);

    // 🎯 3. Si no supera límite → devolver directo
    if (totalSizeMB <= maxSizeMB) {
      return res.json({
        chunks: [
          {
            path: tempAudio,
            sizeMB: totalSizeMB
          }
        ]
      });
    }

    // 🔥 4. Calcular duración total
    const duration = await new Promise((resolve, reject) => {
      ffmpeg.ffprobe(tempAudio, (err, metadata) => {
        if (err) return reject(err);
        resolve(metadata.format.duration);
      });
    });

    // 🧠 5. Calcular duración por chunk
    const chunkDuration =
      duration * (maxSizeMB / totalSizeMB);

    const chunks = [];
    let start = 0;
    let index = 0;

    while (start < duration) {
      const outputChunk = path.join(
        OUTPUT_DIR,
        `${outputId}_part${index}.mp3`
      );

      await new Promise((resolve, reject) => {
        ffmpeg(tempAudio)
          .setStartTime(start)
          .setDuration(chunkDuration)
          .audioCodec("copy")
          .save(outputChunk)
          .on("end", resolve)
          .on("error", reject);
      });

      const stat = await fs.stat(outputChunk);

      chunks.push({
        path: outputChunk,
        sizeMB: stat.size / (1024 * 1024)
      });

      start += chunkDuration;
      index++;
    }

    // 🧹 limpiar input
    await fs.remove(inputPath);

    res.json({ chunks });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.use("/files", express.static("outputs"));

app.listen(3000, () => {
  console.log("FFmpeg service running on port 3000");
});