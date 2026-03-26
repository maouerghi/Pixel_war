import { useRef, useEffect } from 'react';

const PIXEL_SIZE = 11;

export default function PixelGrid({ pixels, onPixelClick }) {
  const canvasRef = useRef(null);
  const size = pixels.length;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    pixels.forEach((row, y) => {
      row.forEach((color, x) => {
        ctx.fillStyle = color === '#FFFFFF' || color === '#ffffff' ? '#1a1a26' : color;
        ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        ctx.strokeStyle = '#2a2a40';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x * PIXEL_SIZE + 0.5, y * PIXEL_SIZE + 0.5, PIXEL_SIZE - 1, PIXEL_SIZE - 1);
      });
    });
  }, [pixels]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX / PIXEL_SIZE);
    const y = Math.floor((e.clientY - rect.top) * scaleY / PIXEL_SIZE);
    if (x >= 0 && x < size && y >= 0 && y < size) {
      onPixelClick(x, y);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={size * PIXEL_SIZE}
      height={size * PIXEL_SIZE}
      onClick={handleCanvasClick}
      style={{
        display: 'block',
        cursor: 'crosshair',
        borderRadius: '4px',
        imageRendering: 'pixelated',
      }}
    />
  );
}
