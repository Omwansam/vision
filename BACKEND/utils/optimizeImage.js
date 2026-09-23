const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Uploads are shown at most full-screen width, so anything larger is wasted bytes.
const MAX_WIDTH = 1920;
const WEBP_QUALITY = 80;

/**
 * Resize and re-encode a multer-saved image as WebP, replacing the original file.
 * Mutates the multer file object (filename, path, mimetype, size) so controllers
 * store the optimized file's URL. Animated GIFs are left untouched.
 */
async function optimizeUploadedFile(file) {
  if (!file?.path || file.mimetype === 'image/gif') return file;

  const parsed = path.parse(file.path);
  const outPath = path.join(parsed.dir, `${parsed.name}.webp`);

  try {
    await sharp(file.path)
      .rotate() // honour EXIF orientation from phone cameras
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toFile(outPath);
  } catch (err) {
    // Keep the original upload rather than failing the request.
    console.error('[upload] image optimization failed, keeping original:', err.message);
    return file;
  }

  if (outPath !== file.path) {
    fs.unlink(file.path, () => {});
  }

  file.filename = path.basename(outPath);
  file.path = outPath;
  file.mimetype = 'image/webp';
  file.size = fs.statSync(outPath).size;
  return file;
}

async function optimizeRequestFiles(req) {
  const files = [];
  if (req.file) files.push(req.file);
  if (req.files) {
    const groups = Array.isArray(req.files) ? [req.files] : Object.values(req.files);
    groups.forEach((group) => files.push(...group));
  }
  await Promise.all(files.map(optimizeUploadedFile));
}

module.exports = {
  optimizeUploadedFile,
  optimizeRequestFiles,
};
