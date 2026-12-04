import React from 'react';
import Link from '@docusaurus/Link';
import siteData from '@site/src/data/site-data.json';
import Section from '@site/src/components/bf/Section';
import { releaseFor } from '@site/src/data/releases';
import styles from './Release.module.css';

function formatDate(iso?: string) {
  return iso ? new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
}

export default function Release() {
  const { firmware, app, cloudBuild } = siteData;
  const stable = firmware.latestStable;
  const release = releaseFor(stable.version);
  const development = cloudBuild.releases.find((r) => r.type === 'Unstable');
  const candidate = firmware.latestPrerelease as { version: string } | null;

  return (
    <Section id="release" title="Latest release." lede={release?.summary}>
      <div className={styles.layout}>
        <div className={styles.version}>
          <p className={styles.channel}>Stable firmware</p>
          <p className={styles.number}>{stable.version}</p>
          <p className={styles.date}>Released {formatDate(stable.publishedAt)}</p>
          <div className={styles.actions}>
            {release ? (
              <Link className="bf-button bf-button--primary bf-button--sm" to={release.notes}>
                Read the release notes
              </Link>
            ) : null}
            <a className="bf-link" href={stable.url} target="_blank" rel="noopener noreferrer">
              GitHub release<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <dl className={styles.channels}>
            <div>
              <dt>Betaflight App</dt>
              <dd>{app.latestStable.version}</dd>
            </div>
            <div>
              <dt>Release candidate</dt>
              <dd>{candidate ? candidate.version : 'None open'}</dd>
            </div>
            {development && (
              <div>
                <dt>Development</dt>
                <dd>{development.release}</dd>
              </div>
            )}
          </dl>
          <p className={styles.channelNote}>
            Release candidates and development builds are for testing. Flash them only if you are ready to report problems.{' '}
            <Link to="/docs/wiki/app/firmware-flasher-tab#flashing-development-builds">How to flash test builds</Link>
          </p>
        </div>
        {release && (
          <div className={styles.detail}>
            <ul className={styles.highlights}>
              {release.highlights.map((h) => (
                <li key={h.title}>
                  <Link to={`${release.notes}#${h.anchor}`}>
                    <span className={styles.hTitle}>{h.title}</span>
                    <span className={styles.hText}>{h.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <aside className={styles.upgrade} aria-labelledby="release-upgrade">
              <h3 id="release-upgrade">Before you upgrade</h3>
              <p>{release.upgrade.text}</p>
              <Link to={`${release.notes}#${release.upgrade.anchor}`}>Upgrade steps</Link>
            </aside>
          </div>
        )}
      </div>
    </Section>
  );
}
