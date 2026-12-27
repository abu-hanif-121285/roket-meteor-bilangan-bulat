import { useEffect, useState } from 'react';

export const STAGE = { width: 1672, height: 941 };
/** Layar lebar memakai satu panggung 16:9 yang diskalakan utuh; layar kecil/tegak memakai susunan vertikal. */
function measure() {
  const { innerWidth: w, innerHeight: h } = window;
  const compact = w < 900 || w < h;
  return { compact, scale: compact ? 1 : Math.max(.5, Math.min(w / STAGE.width, h / STAGE.height)) };
}
export function useStage() {
  const [stage, setStage] = useState(measure);
  useEffect(() => { const update = () => setStage(measure()); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update); }, []);
  return stage;
}
