import { useEffect, useState } from 'react';
import { computeScrollProgress } from '../lib/scroll';

export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(computeScrollProgress(window.scrollY, maxScrollY));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return progress;
}
