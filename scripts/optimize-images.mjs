// src/assets/categories/<qovluq>/ içindəki orijinal şəkillərdən yüngül WebP versiyaları yaradır:
//   thumb : kataloq və qalereya üçün kiçik önizləmə (eni 520px)
//   full  : lightbox üçün böyük versiya (ən çox 1400px)
// Nəticə src/assets/optimized/ qovluğuna yazılır, orijinallara toxunulmur.
// Dəyişməyən şəkillər yenidən işlənmir, ona görə təkrar işə salmaq sürətlidir.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src/assets/categories');
const OUT = path.join(ROOT, 'src/assets/optimized');
const THUMB_WIDTH = 520;
const FULL_MAX = 1400;
const IMG = /\.(jpe?g|png|webp|avif)$/i;

const exists = (p) => fs.access(p).then(() => true, () => false);
const mtime = async (p) => (await fs.stat(p)).mtimeMs;
const byName = (a, b) => a.localeCompare(b, undefined, { numeric: true });

async function build(file, out, resize, quality) {
  if ((await exists(out)) && (await mtime(out)) >= (await mtime(file))) return false;
  await fs.mkdir(path.dirname(out), { recursive: true });
  await sharp(file).rotate().resize(resize).webp({ quality }).toFile(out);
  return true;
}

async function size(file) {
  const { width, height } = await sharp(file).metadata();
  return { w: width, h: height };
}

async function main() {
  if (!(await exists(SRC))) {
    console.log('optimize-images: src/assets/categories tapılmadı, keçilir.');
    return;
  }
  const manifest = {};
  let made = 0;
  let removed = 0;

  const folders = (await fs.readdir(SRC, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(byName);

  for (const folder of folders) {
    const files = (await fs.readdir(path.join(SRC, folder))).filter((f) => IMG.test(f)).sort(byName);
    manifest[folder] = [];
    const keep = new Set();

    for (const file of files) {
      const name = file.replace(/\.[^.]+$/, '');
      const input = path.join(SRC, folder, file);
      const thumb = path.join(OUT, folder, 'thumb', `${name}.webp`);
      const full = path.join(OUT, folder, 'full', `${name}.webp`);
      keep.add(thumb).add(full);

      if (await build(input, thumb, { width: THUMB_WIDTH, withoutEnlargement: true }, 70)) made++;
      if (await build(input, full, { width: FULL_MAX, height: FULL_MAX, fit: 'inside', withoutEnlargement: true }, 76)) made++;

      manifest[folder].push({ name, thumb: await size(thumb), full: await size(full) });
    }

    // Orijinalı silinmiş şəkillərin köhnə WebP-lərini təmizlə
    for (const kind of ['thumb', 'full']) {
      const dir = path.join(OUT, folder, kind);
      if (!(await exists(dir))) continue;
      for (const f of await fs.readdir(dir)) {
        const p = path.join(dir, f);
        if (!keep.has(p)) {
          await fs.rm(p).then(() => removed++, () => {});
        }
      }
    }
  }

  await fs.mkdir(OUT, { recursive: true });
  await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`optimize-images: ${made} fayl yaradıldı, ${removed} köhnə fayl silindi.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
