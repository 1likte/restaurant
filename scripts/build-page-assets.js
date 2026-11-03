const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const orig = 'C:/Users/yunus/.gemini/antigravity/brain/060b9530-8995-4fd6-9ae7-135d962195cc/.user_uploaded/media_1793587290957_d1835472.jpg';
  const logo = 'C:/Users/yunus/.gemini/antigravity/brain/060b9530-8995-4fd6-9ae7-135d962195cc/.user_uploaded/media_1793586348636_ca9c24cf.jpg';
  const outDir = path.join(__dirname, '..', 'public', 'images');

  // 1. Upscale the master mockup (2048x1152) with maximum fidelity and original colors
  await sharp(orig)
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.7, m1: 0.7, m2: 1.3 })
    .jpeg({ quality: 98, mozjpeg: true })
    .toFile(path.join(outDir, 'master-mockup-exact.jpg'));
  console.log('Saved master-mockup-exact.jpg');

  // 2. Clean Header Logo (emblem + KAIRO FUSION wordmark)
  await sharp(logo)
    .extract({ left: 60, top: 0, width: 880, height: 535 })
    .png()
    .toFile(path.join(outDir, 'logo-header-clean.png'));
  console.log('Saved logo-header-clean.png');

  // 3. Full Logo for Footer
  await sharp(logo)
    .png()
    .toFile(path.join(outDir, 'logo-full.png'));
  console.log('Saved logo-full.png');

  // 4. Create seamless continuous background for menu and footer
  const width = 2048;
  const height = 2400;
  const svgBg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="topGlow" cx="50%" cy="0%" r="50%">
          <stop offset="0%" stop-color="#d6ad65" stop-opacity="0.12" />
          <stop offset="50%" stop-color="#d6ad65" stop-opacity="0.03" />
          <stop offset="100%" stop-color="#070709" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="bottomGlow" cx="50%" cy="100%" r="50%">
          <stop offset="0%" stop-color="#b51f32" stop-opacity="0.15" />
          <stop offset="40%" stop-color="#d6ad65" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#070709" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#070709" />
          <stop offset="35%" stop-color="#09090d" />
          <stop offset="70%" stop-color="#0a0a0f" />
          <stop offset="100%" stop-color="#060608" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#baseGrad)" />
      <rect width="100%" height="100%" fill="url(#topGlow)" />
      <rect width="100%" height="100%" fill="url(#bottomGlow)" />
      
      <!-- Subtle Sakura petals floating -->
      <g fill="#c41e34" opacity="0.45" filter="blur(1px)">
        <ellipse cx="250" cy="300" rx="9" ry="4" transform="rotate(35 250 300)" />
        <ellipse cx="1850" cy="550" rx="11" ry="5" transform="rotate(-25 1850 550)" />
        <ellipse cx="400" cy="1100" rx="8" ry="4" transform="rotate(15 400 1100)" />
        <ellipse cx="1700" cy="1600" rx="12" ry="5.5" transform="rotate(-40 1700 1600)" />
        <ellipse cx="850" cy="2100" rx="10" ry="4.5" transform="rotate(50 850 2100)" />
        <ellipse cx="1400" cy="2250" rx="8" ry="3.5" transform="rotate(-15 1400 2250)" />
      </g>
    </svg>
  `;

  await sharp(Buffer.from(svgBg))
    .jpeg({ quality: 95 })
    .toFile(path.join(outDir, 'page-bg-seamless.jpg'));
  console.log('Saved page-bg-seamless.jpg');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

