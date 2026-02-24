// FILE: audio-converter.js

import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import { PassThrough } from "stream";

// Set the path for FFmpeg
ffmpeg.setFfmpegPath(ffmpegPath);

/**
 * Converts a WebM audio buffer to an OGG buffer optimized for WhatsApp.
 * @param {Buffer} inputBuffer - The buffer of the WebM audio file.
 * @returns {Promise<Buffer>} - A promise that resolves with the OGG audio buffer.
 */
async function convertToOgg(inputBuffer) {
  return new Promise((resolve, reject) => {
    // 1. Validate input
    if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length === 0) {
      return reject(new Error('Invalid or empty audio buffer provided.'));
    }

    // 2. Create a readable stream from the input buffer
    const inputStream = new PassThrough();
    inputStream.end(inputBuffer);

    // 3. Create an array to collect output data chunks
    const outputChunks = [];

    // 4. Set up the FFmpeg process
    const ffmpegProcess = ffmpeg(inputStream)
      .inputFormat("webm")       // Tell FFmpeg the input format
      .audioCodec("libopus")     // Use the Opus codec (required for OGG)
      .toFormat("ogg")           // Set the output format to OGG

      // --- WhatsApp Compatibility Options ---
      .audioFrequency(16000)     // Sample rate: 16kHz
      .audioChannels(1)          // Mono audio
      .outputOptions([
        "-application voip",     // Optimizes for voice communication
        "-b:a 24k",              // Bitrate: 24kbps
      ])
      // ------------------------------------

      .on("start", (command) => {
        console.log("FFmpeg conversion started:", command);
      })
      .on("error", (err, stdout, stderr) => {
        console.error("FFmpeg Error:", err.message);
        console.error("FFmpeg stderr:", stderr);
        reject(err); // Reject the promise on error
      })
      .on("end", () => {
        console.log("FFmpeg conversion successful.");
        // 5. Combine all chunks into a single buffer
        const outputBuffer = Buffer.concat(outputChunks);
        resolve(outputBuffer); // Resolve the promise with the final buffer
      })
      .pipe(); // Start the process and pipe the output

    // 6. Collect data chunks as they are produced
    ffmpegProcess.on("data", (chunk) => {
      outputChunks.push(chunk);
    });
  });
}

export default convertToOgg;