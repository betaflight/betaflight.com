import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import styles from './Section.module.css';

type SectionProps = {
  id?: string;
  title?: ReactNode;
  lede?: ReactNode;
  tone?: 'carbon' | 'graphite';
  cut?: boolean;
  className?: string;
  headerAside?: ReactNode;
  children: ReactNode;
};

export default function Section({ id, title, lede, tone = 'carbon', cut = false, className, headerAside, children }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined;
  const brokenLinks = useBrokenLinks();
  if (id) {
    brokenLinks.collectAnchor(id);
  }
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={clsx(styles.section, styles[tone], cut && styles.cut, 'bf-skip-target', className)}>
      <div className={styles.inner}>
        {title && (
          <header className={styles.header}>
            <div className={styles.headerText}>
              <h2 id={headingId} className={styles.title}>
                {title}
              </h2>
              {lede && <p className={styles.lede}>{lede}</p>}
            </div>
            {headerAside && <div className={styles.headerAside}>{headerAside}</div>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx(styles.inner, className)}>{children}</div>;
}
