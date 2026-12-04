import React from 'react';
import Link from '@docusaurus/Link';
import siteData from '@site/src/data/site-data.json';
import Section from '@site/src/components/bf/Section';
import styles from './Hardware.module.css';

const whole = new Intl.NumberFormat('en-AU');

function familyNote(mcus: string[]) {
  return mcus.map((mcu) => mcu.replace(/^STM32/, '')).join(', ');
}

export default function Hardware() {
  const { hardware } = siteData;
  const max = Math.max(...hardware.mcuFamilies.map((f) => f.count));
  const tiers = [
    { name: 'Betaflight Supported', count: hardware.support.betaflightSupported, text: 'Design reviewed by the team, schematics included. Firmware regressions are fixed before release.' },
    { name: 'Manufacturer Supported', count: hardware.support.manufacturerSupported, text: 'Config reviewed and accepted into Cloud Build. The manufacturer supports the board.' },
    { name: 'Legacy', count: hardware.support.legacy, text: 'Accepted in the past and still built, but no longer maintained.' },
  ];

  return (
    <Section
      id="hardware"
      title="Built on choice."
      lede={`${whole.format(hardware.targets)} flight controller targets from ${whole.format(hardware.manufacturers)} manufacturers, across ${
        hardware.mcuFamilies.length
      } processor families. Pick the hardware that suits your build.`}
      tone="graphite"
      cut
    >
      <div className={styles.layout}>
        <figure className={styles.families}>
          <figcaption className={styles.caption}>Targets in Cloud Build by processor family</figcaption>
          <dl className={styles.bars}>
            {hardware.mcuFamilies.map((family) => (
              <div key={family.family} className={styles.bar}>
                <dt>
                  <span className={styles.family}>{family.family}</span>
                  <span className={styles.familyNote}>{familyNote(family.mcus)}</span>
                </dt>
                <dd>
                  <span className={styles.track} aria-hidden="true">
                    <span className={styles.fill} style={{ width: `${Math.max(1.5, (family.count / max) * 100)}%` }} />
                  </span>
                  <span className={styles.count}>{whole.format(family.count)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </figure>
        <div className={styles.policy}>
          <p className={styles.motto}>We fix Betaflight. Manufacturers support their hardware. Pilots own their builds.</p>
          <ul className={styles.tiers}>
            {tiers.map((tier) => (
              <li key={tier.name}>
                <p className={styles.tierHead}>
                  <span className={styles.tierName}>{tier.name}</span>
                  <span className={styles.tierCount}>{whole.format(tier.count)}</span>
                </p>
                <p className={styles.tierText}>{tier.text}</p>
              </li>
            ))}
          </ul>
          <div className={styles.links}>
            <Link className="bf-button bf-button--sm" to="/docs/wiki/getting-started/hardware-support">
              Supported hardware
            </Link>
            <Link className="bf-link" to="/docs/category/boards">
              Board documentation
            </Link>
          </div>
          <div className={styles.makers}>
            <h3 className={styles.makersTitle}>Making flight controllers?</h3>
            <p>Read the hardware policy and design guidelines, then submit your target for Cloud Build.</p>
            <ul>
              <li>
                <Link to="/docs/development/manufacturer/hardware-policy">Hardware policy</Link>
              </li>
              <li>
                <Link to="/docs/development/manufacturer/requirements-for-submission-of-targets">Submit a target</Link>
              </li>
              <li>
                <Link to="/docs/development/manufacturer/partner-program">Partner program</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
