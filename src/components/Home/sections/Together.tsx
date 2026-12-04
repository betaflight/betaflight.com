import React from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import navigation from '@site/src/data/navigation.json';
import team from '@site/src/json/team.json';
import Section from '@site/src/components/bf/Section';
import SponsorRotation from '@site/src/components/Sponsors/SponsorRotation';
import styles from './Together.module.css';

type Pathway = { title: string; text: string; to?: string; href?: string; label: string };

const pathways: Pathway[] = [
  { title: 'Join the Discord', text: 'Get help with your build, talk tuning and meet other pilots.', href: navigation.discordUrl, label: 'Join the Discord' },
  { title: 'Contribute on GitHub', text: 'The firmware, the app and this website all take pull requests.', href: 'https://github.com/betaflight', label: 'Betaflight on GitHub' },
  { title: 'Report an issue', text: 'Found a bug? Tell us with the steps to reproduce it.', href: 'https://github.com/betaflight/betaflight/issues', label: 'Firmware issues' },
  {
    title: 'Improve the docs',
    text: 'Fix a mistake or write a guide. Every page here is in the website repository.',
    href: 'https://github.com/betaflight/betaflight.com/blob/master/CONTRIBUTION.md',
    label: 'How to contribute',
  },
  {
    title: 'Test new firmware',
    text: 'Release candidates and development builds need pilots who will fly them and report back.',
    to: '/docs/wiki/app/firmware-flasher-tab#flashing-release-candidate-firmware-builds',
    label: 'Flash a test build',
  },
  { title: 'Become a sponsor', text: 'Manufacturers and businesses can sponsor development and join the partner program.', to: '/sponsors', label: 'Sponsors' },
];

type Member = { login: string; name?: string | null; avatar_url: string; html_url: string };

export default function Together() {
  const brokenLinks = useBrokenLinks();
  brokenLinks.collectAnchor('team');
  brokenLinks.collectAnchor('support');
  return (
    <Section id="together" title="Engineered together." lede="Betaflight is built by volunteers, pilots and manufacturers working in the open. Anyone can take part.">
      <ul className={styles.pathways}>
        {pathways.map((p) => (
          <li key={p.title}>
            <h3 className={styles.pTitle}>{p.title}</h3>
            <p className={styles.pText}>{p.text}</p>
            {p.href ? (
              <a className="bf-link" href={p.href} target="_blank" rel="noopener noreferrer">
                {p.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link className="bf-link" to={p.to}>
                {p.label}
              </Link>
            )}
          </li>
        ))}
      </ul>

      <div className={styles.lower}>
        <div id="team" className={`${styles.team} bf-skip-target`}>
          <h3 className={styles.subhead}>The team</h3>
          <p className={styles.text}>The developers who maintain Betaflight. Many more contribute through GitHub.</p>
          <ul className={styles.avatars}>
            {(team as Member[]).map((member) => (
              <li key={member.login}>
                <a href={member.html_url} target="_blank" rel="noopener noreferrer" title={member.name ?? member.login}>
                  <img src={`${member.avatar_url}&s=96`} alt={member.name ?? member.login} width={48} height={48} loading="lazy" decoding="async" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div id="support" className={`${styles.support} bf-skip-target`}>
          <h3 className={styles.subhead}>Support development</h3>
          <p className={styles.text}>
            Developers give their time for free. Donations pay for test hardware, analysis equipment and the build servers. Thank you to everyone who gives their time or money.
          </p>
          <div className={styles.donate}>
            <a className="bf-button bf-button--primary bf-button--sm" href="https://paypal.me/betaflight" target="_blank" rel="noopener noreferrer">
              Donate with PayPal<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="bf-button bf-button--sm" href="https://patreon.com/betaflight" target="_blank" rel="noopener noreferrer">
              Support on Patreon<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>

      <div className={styles.sponsors}>
        <div className={styles.sponsorsHead}>
          <h3 className={styles.subhead}>Sponsors</h3>
          <Link className="bf-link" to="/sponsors">
            All sponsors
          </Link>
        </div>
        <SponsorRotation mode="dark" className={styles.sponsorBanner} />
      </div>
    </Section>
  );
}
