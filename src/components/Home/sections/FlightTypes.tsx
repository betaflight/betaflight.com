import React from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import flightTypes from '@site/src/data/flight-types.json';
import Section from '@site/src/components/bf/Section';
import styles from './FlightTypes.module.css';

type FlightType = {
  id: string;
  title: string;
  tagline: string;
  intro: string;
  capabilities: { text: string; to: string }[];
  link: { label: string; to: string };
  glyph: keyof typeof glyphs;
  image: { src: string; alt: string } | null;
  isNew?: boolean;
};

const glyphs = {
  racing: (
    <>
      <path className={styles.gate} d="M52 70h22V44H52zM126 64h22V38h-22z" />
      <path className={styles.path} d="M8 98 40 84l23-27 14-4 24 30 24-25 15-6 52-30" />
    </>
  ),
  freestyle: (
    <>
      <path className={styles.ground} d="M8 104h184" />
      <path className={styles.path} d="M8 92c38 0 54-4 70-24s18-50 46-50 34 30 18 46-44 6-32-18 40-30 82-30" />
    </>
  ),
  cinematic: (
    <>
      <path className={styles.ground} d="M8 104h184" />
      <path className={styles.path} d="M8 88c40 0 60-42 96-42s52 28 88 28" />
      <path className={styles.gate} d="M100 46l-26 40M100 46l18 42" />
    </>
  ),
  longRange: (
    <>
      <circle className={styles.gate} cx="20" cy="88" r="9" />
      <path className={styles.mark} d="M17 84v8M23 84v8M17 88h6" />
      <path className={styles.ticks} d="M60 96v-6M100 96v-6M140 96v-6M180 96v-6" />
      <path className={styles.path} d="M20 79c28-36 80-52 172-56" />
    </>
  ),
  agriculture: (
    <>
      <path className={styles.gate} d="M16 16h168v92H16z" />
      <path className={styles.path} d="M28 30h140a11 11 0 0 1 0 22H40a11 11 0 0 0 0 22h128a11 11 0 0 1 0 22H28" />
    </>
  ),
  micro: (
    <>
      <path className={styles.gate} d="M24 104V40h152v64" />
      <path className={styles.path} d="M48 84c0-16 18-26 36-20s20 26 4 30-26-14-6-28 50-8 56 8-6 26-22 22-14-24 12-30 26 4 26 4" />
    </>
  ),
};

function Glyph({ name }: { name: FlightType['glyph'] }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 200 120" aria-hidden="true" focusable="false">
      {glyphs[name]}
    </svg>
  );
}

export default function FlightTypes() {
  const brokenLinks = useBrokenLinks();
  (flightTypes as FlightType[]).forEach((type) => brokenLinks.collectAnchor(type.id));
  return (
    <Section id="flight" title="Built for every flight." lede="Racing, freestyle, cinematic, long range, agriculture and micro. One firmware, configured for the way you fly." tone="graphite" cut>
      <ul className={styles.rail}>
        {(flightTypes as FlightType[]).map((type) => (
          <li key={type.id} id={type.id} className={`${styles.card} bf-skip-target`}>
            <div className={styles.media}>
              {type.isNew && (
                <span className={styles.badge}>
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M8 1.2l2 4.3 4.7.5-3.5 3.2 1 4.6L8 11.5l-4.2 2.3 1-4.6L1.3 6l4.7-.5z" />
                  </svg>
                  New
                </span>
              )}
              {type.image ? <img src={type.image.src} alt={type.image.alt} loading="lazy" /> : <Glyph name={type.glyph} />}
            </div>
            <div className={styles.body}>
              <h3 className={styles.title}>{type.title}</h3>
              <p className={styles.tagline}>{type.tagline}</p>
              <p className={styles.intro}>{type.intro}</p>
              <ul className={styles.capabilities}>
                {type.capabilities.map((capability) => (
                  <li key={capability.text}>
                    <Link to={capability.to}>{capability.text}</Link>
                  </li>
                ))}
              </ul>
              <Link className="bf-link" to={type.link.to}>
                {type.link.label}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
