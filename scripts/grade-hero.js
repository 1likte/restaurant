const sharp = require('sharp');
const path = require('path');

async function grade() {
  const origSource = 'C:/Users/yunus/.gemini/antigravity/brain/060b9530-8995-4fd6-9ae7-135d962195cc/hero_bg_v2_1793585777407.jpg';
  const target = path.join(__dirname, '..', 'public', 'images', 'hero-bg.jpg');

  await sharp(origSource)
    .modulate({
      brightness: 1.38,
      saturation: 1.48,
    })
    .linear(1.18, -2)
    .sharpen({ sigma: 0.9, m1: 0.9, m2: 1.5 })
    .jpeg({ quality: 96, mozjpeg: true })
    .toFile(target);

  const stats = await sharp(target).stats();
  console.log('Graded stats:', stats.channels.map(c => Math.round(c.mean)));
  console.log('Target original stats: [ 60, 32, 18 ]');
}

grade().catch(console.error);
