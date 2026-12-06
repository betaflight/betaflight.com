import React from 'react';
import Link from '@docusaurus/Link';
import navigation from '@site/src/data/navigation.json';
import showcase from '@site/src/data/showcase.json';
import Section from '@site/src/components/bf/Section';
import type { BlogProps } from '@site/src/types';
import styles from './Community.module.css';

type ShowcaseItem = { title: string; by: string; kind: string; href: string; image?: { src: string; alt: string } };

const learn = navigation.footer.find((group) => group.title === 'Learn from the community')?.links ?? [];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export default function Community({ recentPosts }: BlogProps) {
  const items = showcase as ShowcaseItem[];
  return (
    <Section
      id="community"
      title="Powered by Betaflight."
      lede="Racers, freestyle pilots, film-makers, manufacturers and developers around the world fly and build with Betaflight."
      tone="graphite"
      cut
    >
      {items.length > 0 && (
        <ul className={styles.showcase}>
          {items.map((item) => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.image && <img src={item.image.src} alt={item.image.alt} loading="lazy" />}
                <span className={styles.kind}>{item.kind}</span>
                <span className={styles.showTitle}>{item.title}</span>
                <span className={styles.by}>{item.by}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.layout}>
        <div>
          <h3 className={styles.subhead}>Project news</h3>
          <ul className={styles.news}>
            {recentPosts.map(({ content }) => (
              <li key={content.metadata.permalink}>
                <Link to={content.metadata.permalink}>
                  <time dateTime={content.metadata.date}>{formatDate(content.metadata.date)}</time>
                  <span className={styles.newsTitle}>{content.metadata.title}</span>
                  {content.frontMatter.description && <span className={styles.newsText}>{content.frontMatter.description}</span>}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="bf-link" to="/blog">
            All news
          </Link>
        </div>
        <div className={styles.side}>
          <h3 className={styles.subhead}>Learn from the community</h3>
          <p className={styles.sideText}>Guides, reviews and tuning videos from community creators.</p>
          <ul className={styles.creators}>
            {learn.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <div className={styles.share}>
            <h3 className={styles.subhead}>Share your flying</h3>
            <p className={styles.sideText}>Show the community your builds, races and footage on the Betaflight Discord.</p>
            <a className="bf-button bf-button--sm" href={navigation.discordUrl} target="_blank" rel="noopener noreferrer">
              Join the Discord<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
