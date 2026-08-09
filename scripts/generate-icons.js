import fs from 'fs';
import path from 'path';
import { createCanvas } from 'canvas';

/**
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <rect width="512" height="512" rx="120" fill="#FAF8F5"/>
  <circle cx="256" cy="256" r="220" fill="#567258"/>
  
  <!-- Lotus / Stretch petals -->
  <path d="M 256 110 C 290 190 370 230 370 310 C 370 370 320 400 256 400 C 192 400 142 370 142 310 C 142 230 222 190 256 110 Z" fill="#FAF8F5"/>
  <circle cx="256" cy="240" r="32" fill="#E07A5F"/>
  <path d="M 256 160 C 230 220 180 250 180 300 C 180 340 210 360 256 360 C 302 360 332 340 332 300 C 332 250 282 220 256 160 Z" fill="#91AD92" opacity="0.5"/>
</svg>
*/

// Helper to draw a rounded rectangle on a 2D canvas context
function drawRoundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

// Helper function to render a Pilates lotus icon onto a canvas
function generatePilatesIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const scale = size / 512; // Base scale using 512px as standard

  // 1. Background - Rounded rectangle of 512x512 (scaled), rx 120, fill #FAF8F5
  drawRoundRect(ctx, 0, 0, size, size, 120 * scale);
  ctx.fillStyle = '#FAF8F5';
  ctx.fill();

  // 2. Circle cx=256, cy=256, r=220, fill #567258
  ctx.beginPath();
  ctx.arc(256 * scale, 256 * scale, 220 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#567258';
  ctx.fill();

  // 3. Lotus / Stretch petals path, fill #FAF8F5
  ctx.beginPath();
  ctx.moveTo(256 * scale, 110 * scale);
  ctx.bezierCurveTo(290 * scale, 190 * scale, 370 * scale, 230 * scale, 370 * scale, 310 * scale);
  ctx.bezierCurveTo(370 * scale, 370 * scale, 320 * scale, 400 * scale, 256 * scale, 400 * scale);
  ctx.bezierCurveTo(192 * scale, 400 * scale, 142 * scale, 370 * scale, 142 * scale, 310 * scale);
  ctx.bezierCurveTo(142 * scale, 230 * scale, 222 * scale, 190 * scale, 256 * scale, 110 * scale);
  ctx.closePath();
  ctx.fillStyle = '#FAF8F5';
  ctx.fill();

  // 4. Center orange circle cx=256, cy=240, r=32, fill #E07A5F
  ctx.beginPath();
  ctx.arc(256 * scale, 240 * scale, 32 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#E07A5F';
  ctx.fill();

  // 5. Secondary petal overlay path, fill #91AD92 with opacity 0.5
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(256 * scale, 160 * scale);
  ctx.bezierCurveTo(230 * scale, 220 * scale, 180 * scale, 250 * scale, 180 * scale, 300 * scale);
  ctx.bezierCurveTo(180 * scale, 340 * scale, 210 * scale, 360 * scale, 256 * scale, 360 * scale);
  ctx.bezierCurveTo(302 * scale, 360 * scale, 332 * scale, 340 * scale, 332 * scale, 300 * scale);
  ctx.bezierCurveTo(332 * scale, 250 * scale, 282 * scale, 220 * scale, 256 * scale, 160 * scale);
  ctx.closePath();
  ctx.fillStyle = '#91AD92';
  ctx.fill();
  ctx.restore();

  return canvas.toBuffer('image/png');
}

// Ensure the target directory exists
const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Icon configurations with exact target dimensions
const targets = [
  { fileName: 'pwa-192x192.png', size: 192 },
  { fileName: 'pwa-512x512.png', size: 512 },
  { fileName: 'apple-touch-icon.png', size: 180 }
];

targets.forEach(({ fileName, size }) => {
  const filePath = path.join(publicDir, fileName);
  const pngBuffer = generatePilatesIcon(size);
  fs.writeFileSync(filePath, pngBuffer);
  console.log(`Generated custom ${size}x${size} Pilates icon: ${fileName}`);
});