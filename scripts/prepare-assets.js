const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const inputMaster = path.join(__dirname, '..', 'public', 'images', 'kairo-exact-master.jpg');
  const outDir = path.join(__dirname, '..', 'public', 'images');

  const meta = await sharp(inputMaster).metadata();
  console.log('Master dimensions:', meta.width, 'x', meta.height);

  // 1. Extract the Header Logo from the master mockup
  // The logo is at the top left: roughly x: 8 to 270, y: 8 to 58
  await sharp(inputMaster)
    .extract({ left: 8, top: 8, width: 260, height: 50 })
    .png()
    .toFile(path.join(outDir, 'kairo-logo.png'));
  console.log('Saved kairo-logo.png');

  // 2. Prepare the Hero Artwork:
  // In kairo-exact-master.jpg:
  // The hero section is from y: 55 to y: 385 (height ~ 330px).
  // The right side has the gorgeous food & Japanese pagoda scene.
  // The left side has the text baked in.
  // We composite a dark fade on the left side so that the text is 100% masked out,
  // leaving only the dark atmospheric Japanese ambiance and cherry blossom glow,
  // while the right side food (burger, flying sushi, salad bowl, red moon, pagoda) remains 100% untouched!
  
  const heroWidth = meta.width; // 1024
  const heroHeight = 350; // from y=48 to y=398
  
  const svgMask = `
    <svg width="${heroWidth}" height="${heroHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#08080a" stop-opacity="1" />
          <stop offset="42%" stop-color="#08080a" stop-opacity="1" />
          <stop offset="50%" stop-color="#08080a" stop-opacity="0.8" />
          <stop offset="58%" stop-color="#08080a" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#fade)" />
    </svg>
  `;

  await sharp(inputMaster)
    .extract({ left: 0, top: 48, width: heroWidth, height: heroHeight })
    .composite([
      {
        input: Buffer.from(svgMask),
        top: 0,
        left: 0,
      }
    ])
    .jpeg({ quality: 95 })
    .toFile(path.join(outDir, 'hero-clean-bg.jpg'));
  console.log('Saved hero-clean-bg.jpg with pristine left-side mask');

  // 3. Extract the 3 Category Images from the bottom of the master:
  // In kairo-exact-master.jpg:
  // Bottom section (y: ~400 to 576):
  // Burgers card: x: ~280 to 480, y: ~400 to 560
  // Sushi card: x: ~500 to 710, y: ~400 to 560
  // Salads card: x: ~730 to 940, y: ~400 to 560
  await sharp(inputMaster)
    .extract({ left: 285, top: 410, width: 195, height: 140 })
    .jpeg({ quality: 95 })
    .toFile(path.join(outDir, 'card-burger.jpg'));

  await sharp(inputMaster)
    .extract({ left: 505, top: 410, width: 195, height: 140 })
    .jpeg({ quality: 95 })
    .toFile(path.join(outDir, 'card-sushi.jpg'));

  await sharp(inputMaster)
    .extract({ left: 730, top: 410, width: 195, height: 140 })
    .jpeg({ quality: 95 })
    .toFile(path.join(outDir, 'card-salad.jpg'));

  console.log('Saved category cards: card-burger.jpg, card-sushi.jpg, card-salad.jpg');
}

main().catch(err => {
  console.error('Error preparing assets:', err);
  process.exit(1);
});
