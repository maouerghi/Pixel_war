import { useState } from 'react';

const PRESETS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#7c3aed', '#ec4899',
  '#ffffff', '#94a3b8', '#475569', '#000000',
];

export default function ColorPicker({ color, onColorChange }) {
  const [custom, setCustom] = useState(color);

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '14px',
    }}>
      <div style={{
        fontSize: '10px',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginBottom: '12px',
      }}>Color</div>

      {/* Preset grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '6px',
        marginBottom: '12px',
      }}>
        {PRESETS.map(c => (
          <button
            key={c}
            onClick={() => onColorChange(c)}
            style={{
              width: '100%',
              aspectRatio: '1',
              borderRadius: '6px',
              background: c,
              border: color === c ? '2px solid #fff' : '2px solid transparent',
              cursor: 'pointer',
              transition: 'transform 0.1s, border 0.1s',
              transform: color === c ? 'scale(1.15)' : 'scale(1)',
              boxShadow: color === c ? `0 0 10px ${c}88` : 'none',
            }}
          />
        ))}
      </div>

      {/* Custom color */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ position: 'relative' }}>
          <input
            type="color"
            value={custom}
            onChange={(e) => { setCustom(e.target.value); onColorChange(e.target.value); }}
            style={{
              width: '36px', height: '36px',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              cursor: 'pointer',
              background: 'none',
              padding: '2px',
            }}
          />
        </div>
        <span style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          fontFamily: 'monospace',
          background: 'var(--surface2)',
          padding: '4px 8px',
          borderRadius: '4px',
          border: '1px solid var(--border)',
        }}>{color}</span>
      </div>
    </div>
  );
}
