/**
 * Shrink oversized images already in uploads/ (before upload optimization existed).
 * Files keep their name and format so every stored URL stays valid.
 *
 *   node scripts/optimize-existing-uploads.js            # optimize
 *   node scripts/optimize-existing-uploads.js --dry-run  # report only
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const UPLOADS_DIR = path.join(__dirname, '../uploads');
const MAX_WIDTH = 1920;
const MIN_BYTES = 300 * 1024; // leave already-small files alone
const dryRun = process.argv.includes('--dry-run');

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

function encoderFor(ext, pipeline) {
  if (ext === '.jpg' || ext === '.jpeg') return pipeline.jpeg({ quality: 78, progressive: true, mozjpeg: true });
  if (ext === '.png') return pipeline.png({ palette: true, quality: 80, effort: 10 });
  if (ext === '.webp') return pipeline.webp({ quality: 80 });
  return null;
}

async function optimize(file) {
  const ext = path.extname(file).toLowerCase();
  const before = fs.statSync(file).size;
  if (before < MIN_BYTES) return null;

  const pipeline = encoderFor(ext, sharp(file).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }));
  if (!pipeline) return null;

  const output = await pipeline.toBuffer();
  if (output.length >= before) return null;

  if (!dryRun) {
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, output);
    fs.renameSync(tmp, file);
  }
  return { before, after: output.length };
}

(async () => {
  let saved = 0;
  for (const file of listFiles(UPLOADS_DIR)) {
    try {
      const result = await optimize(file);
      if (!result) continue;
      saved += result.before - result.after;
      console.log(
        `${dryRun ? '[dry-run] ' : ''}${path.relative(UPLOADS_DIR, file)}: ` +
          `${Math.round(result.before / 1024)}KB -> ${Math.round(result.after / 1024)}KB`,
      );
    } catch (err) {
      console.error(`skipped ${file}: ${err.message}`);
    }
  }
  console.log(`Done. ${dryRun ? 'Would save' : 'Saved'} ${Math.round(saved / 1024)}KB.`);
})();
