import fs from 'fs';
import path from 'path';
import { createCanvas } from 'canvas';

// Helper function to render a Pilates lotus icon onto a canvas
function generatePilatesIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const center = size / 2;
  const scale = size / 512; // Base scale using 512px as standard

  // 1. Background - Soft Sage/Teal Circle
  ctx.fillStyle = '#E8F1EE'; // Light background container
  ctx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(center, center, 220 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#2C5E55'; // Dark Pilates Green
  ctx.fill();

  // 2. Draw Lotus Petals (Pilates/Flexibility Icon)
  ctx.save();
  ctx.translate(center, center + 20 * scale);
  ctx.fillStyle = '#FFFFFF';

  // Center Petal
  ctx.beginPath();
  ctx.moveTo(0, -120 * scale);
  ctx.bezierCurveTo(40 * scale, -60 * scale, 40 * scale, 40 * scale, 0, 80 * scale);
  ctx.bezierCurveTo(-40 * scale, 40 * scale, -40 * scale, -60 * scale, 0, -120 * scale);
  ctx.fill();

  // Left Petal
  ctx.beginPath();
  ctx.moveTo(0, 80 * scale);
  ctx.bezierCurveTo(-60 * scale, 40 * scale, -120 * scale, -20 * scale, -110 * scale, -70 * scale);
  ctx.bezierCurveTo(-60 * scale, -60 * scale, -20 * scale, 0 * scale, 0, 80 * scale);
  ctx.fill();

  // Right Petal
  ctx.beginPath();
  ctx.moveTo(0, 80 * scale);
  ctx.bezierCurveTo(60 * scale, 40 * scale, 120 * scale, -20 * scale, 110 * scale, -70 * scale);
  ctx.bezierCurveTo(60 * scale, -60 * scale, 20 * scale, 0 * scale, 0, 80 * scale);
  ctx.fill();

  // 3. Base Swoosh / Core Balance Line
  ctx.beginPath();
  ctx.arc(0, 70 * scale, 90 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 12 * scale;
  ctx.strokeStyle = '#8DAA9D'; // Soft accent green
  ctx.lineCap = 'round';
  ctx.stroke();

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