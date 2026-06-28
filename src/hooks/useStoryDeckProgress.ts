import { useEffect, useRef, useState } from 'react';
import { computeScrollProgress } from '../lib/scroll';

export function useStoryDeckProgress<T extends HTMLElement>() {
  const deckRef = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const deck = deckRef.current;
      if (!deck) {
        setProgress(0);
        return;
      }

      const maxDeckScroll = deck.offsetHeight - window.innerHeight;
      setProgress(computeScrollProgress(window.scrollY - deck.offsetTop, maxDeckScroll));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return [deckRef, progress] as const;
}
