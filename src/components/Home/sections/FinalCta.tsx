import React from 'react';
import Link from '@docusaurus/Link';
import navigation from '@site/src/data/navigation.json';
import styles from './FinalCta.module.css';

export default function FinalCta() {
  return (
    <section className={styles.cta} aria-labelledby="cta-title">
      <div className={styles.band} aria-hidden="true" />
      <div className={styles.inner}>
        <h2 id="cta-title" className={styles.title}>
          <span>Your flight.</span> <span>Your rules.</span>
        </h2>
        <p className={styles.text}>Free. Open source. Built for performance.</p>
        <div className={styles.actions}>
          <a className="bf-button bf-button--primary" href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
            Launch Betaflight App<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link className="bf-button" to="/docs/wiki/getting-started">
            Get started
          </Link>
        </div>
      </div>
    </section>
  );
}
