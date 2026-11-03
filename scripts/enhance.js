const sharp = require('sharp');
const path = require('path');
const img = (f) => path.join(__dirname, '..', 'public', 'images', f);
const LOGO = 'C:/Users/yunus/.gemini/antigravity/brain/060b9530-8995-4fd6-9ae7-135d962195cc/.user_uploaded/media_1793586348636_ca9c24cf.jpg';

async function vivid(src, out, width) {
  let p = sharp(img(src));
  if (width) p = p.resize({ width, kernel: 'lanczos3' });
  await p
    .modulate({ saturation: 1.35, brightness: 1.12 })
    .linear(1.1, -8)
    .sharpen({ sigma: 0.9 })
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(img(out));
  console.log('saved', out);
}

(async () => {
  await vivid('hero-bg.jpg', 'hero-vivid.jpg', 2560);
  for (const c of ['cat-burgers', 'cat-sushi', 'cat-salads']) await vivid(`${c}.jpg`, `${c}-v.jpg`);

  // Header logo: emblem + KAIRO + FUSION (no slogans)
  await sharp(LOGO).extract({ left: 140, top: 0, width: 820, height: 525 }).png().toFile(img('logo-header.png'));
  // Footer: full logo
  await sharp(LOGO).png().toFile(img('logo-full.png'));
  console.log('logos saved');
})();

