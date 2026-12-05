import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import navigation from '@site/src/data/navigation.json';
import styles from './StoreLinks.module.css';

type Props = Readonly<{ className?: string; desktop?: { to?: string; href?: string } }>;

function DesktopBadge({ to, href }: Readonly<{ to?: string; href?: string }>) {
  return (
    <Link className={styles.desktop} to={to} href={href} {...(href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="2" y="3.5" width="20" height="13" rx="1.5" />
        <path d="M12 16.5v4M7.5 20.5h9" />
      </svg>
      <span className={styles.desktopText}>
        <span className={styles.desktopSmall}>Download for</span>
        <span className={styles.desktopBig}>Desktop</span>
      </span>
      {href && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}

export default function StoreLinks({ className, desktop }: Props) {
  const stores = [
    { name: 'Get it on Google Play', href: navigation.googlePlayUrl, src: useBaseUrl('/img/badges/google-play.png'), width: 134 },
    { name: 'Download on the App Store', href: navigation.appStoreUrl, src: useBaseUrl('/img/badges/app-store.svg'), width: 120 },
  ];
  return (
    <ul className={className ? `${styles.stores} ${className}` : styles.stores}>
      {desktop && (
        <li>
          <DesktopBadge to={desktop.to} href={desktop.href} />
        </li>
      )}
      {stores.map((store) => (
        <li key={store.href}>
          <a className={styles.badge} href={store.href} target="_blank" rel="noopener noreferrer">
            <img src={store.src} alt={`${store.name} (opens in a new tab)`} width={store.width} height={40} loading="lazy" decoding="async" />
          </a>
        </li>
      ))}
    </ul>
  );
}
