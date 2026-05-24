const https = require("https");
const http = require("http");
const fs = require("fs");
const path = require("path");

const IMAGES = [
  // horror
  { id: "cabin_footsteps", type: "surface", url: "https://image.pollinations.ai/prompt/eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20remote%20cabin%20in%20dark%20woods%2C%20footsteps%20at%20night%2C%20creepy%20atmosphere?width=512&height=512&nologo=true" },
  { id: "cabin_footsteps", type: "reveal", url: "https://image.pollinations.ai/prompt/horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20remote%20cabin%20in%20dark%20woods%2C%20footsteps%20at%20night%2C%20creepy%20atmosphere?width=512&height=512&nologo=true" },
  { id: "mirror_selfie", type: "surface", url: "https://image.pollinations.ai/prompt/eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20teenager%20taking%20mirror%20selfie%2C%20dark%20basement%20door%20reflection%2C%20creepy%20discovery?width=512&height=512&nologo=true" },
  { id: "mirror_selfie", type: "reveal", url: "https://image.pollinations.ai/prompt/horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20teenager%20taking%20mirror%20selfie%2C%20dark%20basement%20door%20reflection%2C%20creepy%20discovery?width=512&height=512&nologo=true" },
  { id: "last_text", type: "surface", url: "https://image.pollinations.ai/prompt/eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20woman%20receiving%20text%20message%20in%20dark%20house%2C%20mysterious%20phone%2C%20suspense?width=512&height=512&nologo=true" },
  { id: "last_text", type: "reveal", url: "https://image.pollinations.ai/prompt/horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20woman%20receiving%20text%20message%20in%20dark%20house%2C%20mysterious%20phone%2C%20suspense?width=512&height=512&nologo=true" },
];

const OUT_DIR = path.join(__dirname, "public", "images", "puzzles");

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const proto = url.startsWith("https") ? https : http;
    proto.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        download(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      response.pipe(file);
      file.on("finish", () => { file.close(); resolve(); });
      file.on("error", reject);
    }).on("error", reject);
  });
}

async function main() {
  console.log(`Downloading ${IMAGES.length} images to ${OUT_DIR}...`);
  for (const img of IMAGES) {
    const fname = `${img.id}-${img.type}.png`;
    const dest = path.join(OUT_DIR, fname);
    if (fs.existsSync(dest)) {
      console.log(`  SKIP ${fname} (exists)`);
      continue;
    }
    try {
      await download(img.url, dest);
      console.log(`  OK   ${fname}`);
    } catch (e) {
      console.log(`  FAIL ${fname}: ${e.message}`);
    }
  }
  console.log("Done.");
}

main();
