import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ title, children, onClose, wide = false, className = '', closeable = true }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean; className?: string; closeable?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => ref.current?.focus(), 20);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeable) onClose();
      if (e.key === 'Tab') {
        const elements = ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select, [tabindex="0"]');
        if (!elements?.length) return;
        const first = elements[0], last = elements[elements.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { clearTimeout(timer); document.body.style.overflow = overflow; document.removeEventListener('keydown', key); previous?.focus(); };
  }, [onClose, closeable]);
  return <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget && closeable) onClose(); }}><div ref={ref} className={`modal ${wide ? 'modal-wide' : ''} ${className}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}><div className="modal-heading"><div><span className="eyebrow">ROCKET & METEOR</span><h2>{title}</h2></div>{closeable && <button className="icon-button close-modal" onClick={onClose} aria-label="Tutup"><X size={21}/></button>}</div>{children}</div></div>;
}
