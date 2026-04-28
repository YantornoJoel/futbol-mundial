import { useEffect, useMemo, useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  availableDates: string[]; // ISO YYYY-MM-DD
  selectedDate: string | null;
  onSelect: (date: string | null) => void;
}

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function DatePickerModal({ open, onClose, availableDates, selectedDate, onSelect }: Props) {
  const available = useMemo(() => new Set(availableDates), [availableDates]);

  const initial = useMemo(() => {
    const ref = selectedDate ?? availableDates[0] ?? '2026-06-01';
    const [y, m] = ref.split('-').map(Number);
    return { y, m: m - 1 };
  }, [selectedDate, availableDates]);

  const [view, setView] = useState(initial);

  useEffect(() => { setView(initial); }, [initial, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const firstDay = new Date(view.y, view.m, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const prev = () => setView(v => v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 });
  const next = () => setView(v => v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <button className="cal-nav" onClick={prev} aria-label="Mes anterior">‹</button>
          <h3>{MONTHS[view.m]} {view.y}</h3>
          <button className="cal-nav" onClick={next} aria-label="Mes siguiente">›</button>
        </div>

        <div className="cal-week">
          {WEEK.map(d => <span key={d}>{d}</span>)}
        </div>

        <div className="cal-grid">
          {cells.map((d, i) => {
            if (d === null) return <span key={i} className="cal-cell empty" />;
            const iso = toISO(view.y, view.m, d);
            const isAvailable = available.has(iso);
            const isSelected = selectedDate === iso;
            return (
              <button
                key={i}
                className={`cal-cell ${isAvailable ? 'available' : ''} ${isSelected ? 'selected' : ''}`}
                disabled={!isAvailable}
                onClick={() => { onSelect(iso); onClose(); }}
              >
                {d}
              </button>
            );
          })}
        </div>

        <div className="modal-footer">
          <button className="btn-ghost" onClick={() => { onSelect(null); onClose(); }}>
            Limpiar fecha
          </button>
          <button className="btn-primary" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
