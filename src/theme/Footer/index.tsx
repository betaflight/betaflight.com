import React, { type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import { useThemeConfig } from '@docusaurus/theme-common';
import navigation from '@site/src/data/navigation.json';
import { DiscordIcon, GitHubIcon, RssIcon } from '@site/src/components/bf/Icons';
import styles from './styles.module.css';

type FooterLink = { label: string; to?: string; href?: string };

function FooterItem({ link }: { link: FooterLink }) {
  if (link.href) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return <Link to={link.to}>{link.label}</Link>;
}

function Footer(): ReactNode {
  const { footer } = useThemeConfig();
  const { withBaseUrl } = useBaseUrlUtils();
  const logo = withBaseUrl('/img/betaflight/logo_dark.svg');

  return (
    <footer className={`bf-footer bf-dark ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link to="/" aria-label="Betaflight home">
              <img src={logo} alt="" width={170} height={32} loading="lazy" />
            </Link>
            <p className={styles.motto}>Free and open source. Built by pilots, for pilots.</p>
            <div className={styles.actions}>
              <a className="bf-button bf-button--primary bf-button--sm" href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
                Launch Betaflight App<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
            <ul className={styles.social} aria-label="Betaflight elsewhere">
              <li>
                <a href={navigation.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)">
                  <GitHubIcon />
                </a>
              </li>
              <li>
                <a href={navigation.discordUrl} target="_blank" rel="noopener noreferrer" aria-label="Discord (opens in a new tab)">
                  <DiscordIcon />
                </a>
              </li>
              <li>
                <a href={withBaseUrl('/blog/rss.xml')} aria-label="News RSS feed">
                  <RssIcon />
                </a>
              </li>
            </ul>
          </div>
          <nav className={styles.columns} aria-label="Footer">
            {navigation.footer.map((group) => (
              <div key={group.title} className={styles.column}>
                <h2 className={styles.columnTitle}>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <FooterItem link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className={styles.bottom}>
          <p>{footer?.copyright}</p>
          <p>
            Betaflight firmware and the Betaflight App are open source under the{' '}
            <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer">
              GNU GPL v3
            </a>
            . Website content is covered by the{' '}
            <a href="https://github.com/betaflight/betaflight.com/blob/master/LICENSE.md" target="_blank" rel="noopener noreferrer">
              website licence
            </a>
            . Product names and logos belong to their owners.
          </p>
          <p>
            Feeds:{' '}
            {navigation.feeds.map((feed, index) => (
              <React.Fragment key={feed.label}>
                {index > 0 && ', '}
                <a href={withBaseUrl(feed.href)}>{feed.label}</a>
              </React.Fragment>
            ))}
            . Original website by{' '}
            <a href="https://github.com/vitroidfpv" target="_blank" rel="noopener noreferrer">
              VitroidFPV
            </a>{' '}
            and{' '}
            <a href="https://github.com/freasy" target="_blank" rel="noopener noreferrer">
              un!t
            </a>
            . Built with Docusaurus.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default React.memo(Footer);
