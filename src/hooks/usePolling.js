import { useEffect, useRef } from 'react';

export default function usePolling(fn, interval = 1500, enabled = true) {
  const timer = useRef(null);
  useEffect(() => {
    if (!enabled) return;
    timer.current = setInterval(() => fn && fn(), interval);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [fn, interval, enabled]);
}