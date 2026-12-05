import React, { useId, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import navigation from '@site/src/data/navigation.json';
import features from '@site/src/data/app-features.json';
import Section from '@site/src/components/bf/Section';
import StoreLinks from '@site/src/components/bf/StoreLinks';
import styles from './AppShowcase.module.css';

type Feature = {
  id: string;
  label: string;
  title: string;
  text: string;
  image: string | null;
  alt: string;
  doc: { label: string; to: string };
};

const list = features as Feature[];

function Screenshot({ feature }: { feature: Feature }) {
  const src = useBaseUrl(feature.image ?? '');
  if (!feature.image) {
    return (
      <div className={styles.pending}>
        <p>Screenshot of the {feature.label.toLowerCase()} view coming soon.</p>
      </div>
    );
  }
  return <img className={styles.image} src={src} alt={feature.alt} width={1600} height={1000} loading="lazy" decoding="async" />;
}

export default function AppShowcase() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const feature = list[active];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next: number;
    if (event.key in keys) {
      next = (active + keys[event.key] + list.length) % list.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = list.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <Section
      id="app"
      title={
        <>
          One app.
          <br />
          Complete flight control.
        </>
      }
      lede="Configure. Tune. Analyse. Fly. Everything from first connection to flight analysis happens in the Betaflight App."
      tone="graphite"
      cut
      headerAside={
        <div className={styles.headerActions}>
          <a className="bf-button bf-button--primary" href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
            Launch Betaflight App<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link className="bf-button" to="/docs/wiki/app">
            Explore app features
          </Link>
        </div>
      }
    >
      <div className={styles.layout}>
        <div className={styles.tabs} role="tablist" aria-label="Betaflight App features" aria-orientation="vertical">
          {list.map((item, index) => (
            <button
              key={item.id}
              ref={(el) => {
                tabs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={index === active}
              aria-controls={`${baseId}-panel`}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(index)}
              onKeyDown={onKeyDown}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={styles.panel} role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${feature.id}`}>
          <div className={styles.frame}>
            <Screenshot feature={feature} />
          </div>
          <p className={styles.source}>Betaflight App 2026.12.1 connected to the Betaflight flight simulator (SITL). Flight data is simulated.</p>
          <div className={styles.caption}>
            <h3 className={styles.title}>{feature.title}</h3>
            <p className={styles.text}>{feature.text}</p>
            <Link className="bf-link" to={feature.doc.to}>
              {feature.doc.label}
            </Link>
          </div>
        </div>
      </div>
      <div className={styles.platforms}>
        <p>
          Runs in the browser at app.betaflight.com, and as an app for Windows, macOS, Linux and Android. Betaflight for iOS is a companion app for iPhone and iPad.{' '}
          <Link to="/download">All downloads</Link>
        </p>
        <StoreLinks />
      </div>
    </Section>
  );
}
