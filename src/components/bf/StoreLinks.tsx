import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import navigation from '@site/src/data/navigation.json';
import styles from './StoreLinks.module.css';

export default function StoreLinks({ className }: Readonly<{ className?: string }>) {
  const stores = [
    { name: 'Get it on Google Play', href: navigation.googlePlayUrl, src: useBaseUrl('/img/badges/google-play.png'), width: 134 },
    { name: 'Download on the App Store', href: navigation.appStoreUrl, src: useBaseUrl('/img/badges/app-store.svg'), width: 120 },
  ];
  return (
    <ul className={className ? `${styles.stores} ${className}` : styles.stores}>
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
