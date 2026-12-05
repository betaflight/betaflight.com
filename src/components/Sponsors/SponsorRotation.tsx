import React, { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';

const ROTATE_MS = 30000;

/** Sponsor banners served by Cloud Build. Loads only once it scrolls into view. */
export default function SponsorRotation({ mode, className }: { mode: 'light' | 'dark'; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    const interval = setInterval(() => setTick((t) => t + 1), ROTATE_MS);
    return () => clearInterval(interval);
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    const controller = new AbortController();
    fetch(`https://build.betaflight.com/api/app/sponsors/${mode}/landing`, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
      .then((text) => {
        setHtml(DOMPurify.sanitize(text));
        setFailed(false);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setFailed(true);
        }
      });
    return () => controller.abort();
  }, [visible, mode, tick]);

  let content: React.ReactNode = null;
  if (html) {
    content = <div dangerouslySetInnerHTML={{ __html: html }} />;
  } else if (!failed) {
    content = <div style={{ minHeight: 99 }} />;
  }

  return (
    <div ref={ref} className={className} aria-live="off">
      {content}
    </div>
  );
}
