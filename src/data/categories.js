// Şəkillər src/assets/categories/<folder>/ qovluğuna atılır, nə qədər istəsəniz.
// Qapaq şəkli: qovluqda "cover.jpg" (və ya cover.png/webp) adlı fayl varsa o seçilir,
// yoxdursa qovluqdakı ilk şəkil qapaq olur.
// Yeni kateqoriya: yeni qovluq yaradın və aşağıya bir sətir əlavə edin.

import manifest from '../assets/optimized/manifest.json';

// Orijinal şəkillər src/assets/categories/ qovluğunda qalır; sayta isə
// `npm run optimize` (build zamanı avtomatik) ilə yaradılan yüngül WebP versiyaları
// qoşulur: thumb (kataloq/qalereya) və full (lightbox).
const urls = import.meta.glob('/src/assets/optimized/**/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const url = (folder, kind, name) => urls[`/src/assets/optimized/${folder}/${kind}/${name}.webp`];

const toImage = (folder, m) => ({
  thumb: url(folder, 'thumb', m.name),
  full: url(folder, 'full', m.name),
  tw: m.thumb.w,
  th: m.thumb.h,
  fw: m.full.w,
  fh: m.full.h,
});

function load(folder) {
  const list = manifest[folder] || [];
  const coverItem = list.find((m) => /^cover$/i.test(m.name));
  const images = list.filter((m) => m !== coverItem).map((m) => toImage(folder, m));
  const cover = coverItem ? toImage(folder, coverItem) : images[0] || null;
  return { cover, images };
}

const defs = [
  { id: 'bouquets', folder: 'bouquets', title: 'Exteryer dizaynı' },
  { id: 'compositions', folder: 'compositions', title: 'Şam Ağacları' },
  { id: 'gift-boxes', folder: 'gift-boxes', title: 'Masa Dizaynları' },
  { id: 'accessories', folder: 'accessories', title: 'Bəzək və aksesuar' },
];

export const categories = defs.map((c) => ({ ...c, ...load(c.folder) }));
