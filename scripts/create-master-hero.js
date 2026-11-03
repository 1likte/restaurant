const sharp = require('sharp');
const fs = require('fs');

async function run() {
  const input = 'public/images/kairo-masterpiece-2.jpg';
  const width = 2048;
  const height = 700;

  // Extract hero area from original masterpiece
  const heroBuffer = await sharp(input)
    .extract({ left: 0, top: 0, width: 1024, height: 350 })
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  // Create smooth dark gradient overlay on left to blend behind HTML text
  const svgMask = Buffer.from(`
    <svg width="${width}" height="${height}">
      <defs>
        <linearGradient id="darkFade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#070709" stop-opacity="1" />
          <stop offset="34%" stop-color="#070709" stop-opacity="0.96" />
          <stop offset="40%" stop-color="#070709" stop-opacity="0.7" />
          <stop offset="46%" stop-color="#070709" stop-opacity="0.15" />
          <stop offset="50%" stop-color="#070709" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${width}" height="${height}" fill="url(#darkFade)" />
    </svg>
  `);

  await sharp(heroBuffer)
    .composite([{ input: svgMask, top: 0, left: 0 }])
    .jpeg({ quality: 96 })
    .toFile('public/images/hero-bg-master.jpg');

  console.log('Created hero-bg-master.jpg successfully!');
  
  const stats = await sharp('public/images/hero-bg-master.jpg').stats();
  console.log('Channels mean:', stats.channels.map(c => c.mean.toFixed(1)));
}

run().catch(console.error);

