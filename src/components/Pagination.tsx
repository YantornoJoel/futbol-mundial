interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | 'dots')[] = [];
  const push = (n: number | 'dots') => pages.push(n);

  const window = 1;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - window && i <= page + window)) {
      push(i);
    } else if (pages[pages.length - 1] !== 'dots') {
      push('dots');
    }
  }

  return (
    <nav className="pagination" aria-label="Paginación">
      <button
        className="page-btn"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Anterior"
      >‹</button>
      {pages.map((p, i) =>
        p === 'dots'
          ? <span key={`d${i}`} className="page-dots">…</span>
          : <button
              key={p}
              className={`page-btn ${p === page ? 'active' : ''}`}
              onClick={() => onChange(p)}
            >{p}</button>
      )}
      <button
        className="page-btn"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Siguiente"
      >›</button>
    </nav>
  );
}
