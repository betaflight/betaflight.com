import React from 'react';
import Link from '@docusaurus/Link';
import siteData from '@site/src/data/site-data.json';
import styles from './Stats.module.css';

const compact = new Intl.NumberFormat('en-AU', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en-AU');

function floorTo(value: number, step: number) {
  return Math.floor(value / step) * step;
}

function retrievedOn(...dates: (string | undefined)[]) {
  const times = dates.filter(Boolean).map((d) => new Date(d as string).getTime());
  if (!times.length) {
    return null;
  }
  return new Date(Math.min(...times)).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export default function Stats() {
  const { firmware, hardware } = siteData;
  const sinceYear = new Date(firmware.createdAt).getUTCFullYear();
  const figures = [
    { value: `${whole.format(floorTo(hardware.targets, 10))}+`, label: 'flight controller targets in Cloud Build' },
    { value: whole.format(hardware.manufacturers), label: 'hardware manufacturers' },
    { value: whole.format(firmware.contributors), label: 'firmware contributors on GitHub' },
    { value: compact.format(firmware.stars), label: 'GitHub stars for the firmware' },
    { value: whole.format(firmware.releases), label: 'firmware releases' },
    { value: String(sinceYear), label: 'open source since' },
  ];
  const date = retrievedOn(firmware.retrievedAt, hardware.retrievedAt);

  return (
    <section className={styles.stats} aria-labelledby="stats-title">
      <div className={styles.inner}>
        <h2 id="stats-title" className="sr-only">
          Betaflight in numbers
        </h2>
        <dl className={styles.list}>
          {figures.map((figure) => (
            <div key={figure.label} className={styles.item}>
              <dt className={styles.label}>{figure.label}</dt>
              <dd className={styles.value}>{figure.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.source}>
          From GitHub and Betaflight Cloud Build{date ? `, ${date}` : ''}. <Link to="/stats">Cloud Build statistics</Link>
        </p>
      </div>
    </section>
  );
}
