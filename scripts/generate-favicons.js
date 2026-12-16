/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// Icono vectorial orgánico de JARAL (Corola silvestre de Jara de 5 pétalos asimétricos) sobre Basalto #121210
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" shape-rendering="geometricPrecision">
  <rect width="512" height="512" rx="96" fill="#121210"/>
  <g fill="#F4F0E8" transform="translate(56 56) scale(4)">
    <path d="M49.49 38.38 C39.42 34.53 27.56 24.84 30.6 14.91 Q32.63 9.92 38.77 7.92 Q44.02 6.67 46.53 7.99 Q52.86 5.67 57.94 7.28 Q63.75 9.48 66.61 14.15 C70.18 23.39 58.99 33.68 49.49 38.38 Z"/>
    <path d="M60.56 46.36 C61.62 36.79 67.27 23.11 76.75 21.73 Q83.29 23.56 84.84 28.37 Q88.61 31.79 88.57 36.2 Q90.61 40 92.2 45.52 Q92.5 52.12 87.81 56.25 C79.8 60.68 67.29 53.26 60.56 46.36 Z"/>
    <path d="M56.78 59.16 C67.24 56.65 81.63 58.44 84.98 67.9 Q86.19 73.1 82.15 77.83 Q78.67 81.78 75.32 82.02 Q72.04 87.43 66.83 89.05 Q61.26 90.68 56.17 88.23 C48.18 82.69 51.49 68.31 56.78 59.16 Z"/>
    <path d="M43.31 59.37 C47.79 67.78 51.66 82.94 43.8 89.24 Q37.22 91.88 33.35 88.87 Q28.57 88.31 25.9 84.79 Q21.9 82.81 17.53 79.32 Q13.66 73.95 15.06 67.76 C19.34 59.4 33.91 57.88 43.31 59.37 Z"/>
    <path d="M38.91 46.5 C31.94 54.37 18.72 62.38 10.47 55.96 Q6.11 52.15 6.54 46.04 Q7.19 40.95 9.69 38.77 Q9.31 32.19 12.45 27.99 Q16.29 23.59 21.94 22.3 C31.8 22.23 37.68 36.16 38.91 46.5 Z"/>
    <path d="M49.5 46.2 C52.2 46.0 54.0 47.9 53.7 50.3 C53.4 52.8 51.3 54.1 48.9 53.7 C46.6 53.2 45.9 51.0 46.5 48.7 C47.0 47.1 48.1 46.3 49.5 46.2 Z"/>
    <circle cx="49.7" cy="42.4" r="1.45"/>
    <circle cx="55.6" cy="44.8" r="1.25"/>
    <circle cx="57.3" cy="50.7" r="1.4"/>
    <circle cx="53.8" cy="56.1" r="1.2"/>
    <circle cx="47.4" cy="56.7" r="1.4"/>
    <circle cx="42.9" cy="52.3" r="1.2"/>
    <circle cx="43.9" cy="45.9" r="1.35"/>
  </g>
</svg>
`;

async function main() {
  const root = path.resolve(__dirname, "..");
  const publicDir = path.join(root, "public");
  const appDir = path.join(root, "app");

  fs.writeFileSync(path.join(appDir, "icon.svg"), svgContent);
  fs.writeFileSync(path.join(publicDir, "icon.svg"), svgContent);

  const svgBuffer = Buffer.from(svgContent);

  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(appDir, "apple-icon.png"));
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, "apple-touch-icon.png"));

  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, "icon-192.png"));
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, "icon-512.png"));

  const ico32Buffer = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(publicDir, "favicon.ico"), ico32Buffer);
  console.log("Updated all JARAL organic Jara icons and favicons.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
