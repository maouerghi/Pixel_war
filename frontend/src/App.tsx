import { useState, useCallback, useEffect } from 'react';
import PixelGrid from './components/PixelGrid';
import ColorPicker from './components/ColorPicker';
import SSEListener from './components/SSEListener';

const GRID_SIZE = 50;
const API_URL = '/api';

export default function App() {
  const [color, setColor] = useState('#7c3aed');
  const [pixels, setPixels] = useState<string[][]>(
    Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill('#FFFFFF'))
  );
  const [pixelCount, setPixelCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const [lastPlaced, setLastPlaced] = useState<{x: number, y: number} | null>(null);

  useEffect(() => {
    const count = pixels.flat().filter(c => c !== '#FFFFFF' && c !== '#ffffff').length;
    setPixelCount(count);
  }, [pixels]);

  const handlePixelClick = (x: number, y: number) => {
    setPixels(prev => {
      const next = prev.map(row => [...row]);
      next[y][x] = color;
      return next;
    });
    setLastPlaced({ x, y });
    fetch(`${API_URL}/pixel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x, y, color }),
    }).catch(err => console.error('Failed to set pixel:', err));
  };

  const handlePixelUpdate = useCallback((x: number, y: number, color: string) => {
    if (x == null || y == null) return;
    setPixels(prev => {
      const next = prev.map(row => [...row]);
      if (!next[y]) return prev;
      next[y][x] = color;
      return next;
    });
  }, []);

  const handleInit = useCallback((pixelArray: { x: number; y: number; color: string }[]) => {
    const newGrid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill('#FFFFFF'));
    pixelArray.forEach(({ x, y, color }) => {
      if (newGrid[y]) newGrid[y][x] = color;
    });
    setPixels(newGrid);
    setConnected(true);
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        padding: '16px 32px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(18,18,26,0.8)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }}>🎨</span>
          <h1 style={{
            fontFamily: "'Press Start 2P'",
            fontSize: '14px',
            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '1px',
          }}>PIXEL WAR 2026</h1>
        </div>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '600', color: '#7c3aed' }}>{pixelCount}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>pixels placed</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: connected ? '#22c55e' : '#ef4444',
              boxShadow: connected ? '0 0 8px #22c55e' : '0 0 8px #ef4444',
            }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {connected ? 'live' : 'connecting...'}
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{
        flex: 1,
        display: 'flex',
        gap: '24px',
        padding: '24px 32px',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}>
        {/* Canvas */}
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 0 40px rgba(124,58,237,0.15)',
        }}>
          <PixelGrid pixels={pixels} onPixelClick={handlePixelClick} />
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '200px' }}>
          <ColorPicker color={color} onColorChange={setColor} />

          {lastPlaced && (
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '14px',
            }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Last placed</div>
              <div style={{ fontSize: '13px', color: 'var(--text)', fontFamily: 'monospace' }}>
                x: {lastPlaced.x} · y: {lastPlaced.y}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: color, border: '1px solid var(--border)' }} />
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{color}</span>
              </div>
            </div>
          )}

          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '14px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            lineHeight: '1.8',
          }}>
            <div style={{ color: 'var(--text)', fontWeight: '600', marginBottom: '8px', fontSize: '12px' }}>How to play</div>
            <div>1. Pick a color</div>
            <div>2. Click on the grid</div>
            <div>3. Watch others paint live</div>
          </div>
        </div>
      </main>

      <SSEListener onPixelUpdate={handlePixelUpdate} onInit={handleInit} />
    </div>
  );
}
