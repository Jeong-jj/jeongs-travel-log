import { Check, Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THEMES } from '../config/themes';
import { useTheme } from '../hooks/useTheme';

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const currentLabel = THEMES.find((item) => item.id === theme)?.label;

  return (
    <div className="theme-picker" ref={rootRef}>
      <button
        type="button"
        className="theme-picker-trigger"
        aria-expanded={open}
        aria-controls="theme-picker-panel"
        aria-label={`색상 테마: ${currentLabel}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Palette size={17} />
      </button>
      {open && (
        <div className="theme-picker-panel" id="theme-picker-panel">
          {THEMES.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={theme === item.id}
              onClick={() => {
                setTheme(item.id);
                setOpen(false);
              }}
            >
              <span
                className="theme-swatch"
                style={{ background: item.background, color: item.accent }}
                aria-hidden="true"
              >
                <span />
              </span>
              {item.label}
              {theme === item.id && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
