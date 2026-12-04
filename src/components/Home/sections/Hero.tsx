import React, { useMemo } from 'react';
import Link from '@docusaurus/Link';
import navigation from '@site/src/data/navigation.json';
import { simulate, toPath } from '../sim/rateLoop';
import styles from './Hero.module.css';

export type HeroMedia = {
  /** Muted, looping clip. Shown only when the visitor allows motion. */
  video?: string;
  /** Still frame. Shown before the video loads, and instead of it for reduced motion. */
  poster: string;
  alt: string;
};

const TRACE_W = 1200;
const TRACE_H = 120;

function Viewfinder() {
  return (
    <svg className={styles.viewfinder} viewBox="0 0 800 560" role="img" aria-labelledby="hero-osd-title">
      <title id="hero-osd-title">Illustrative FPV on-screen display with a flight path through two race gates</title>
      <defs>
        <linearGradient id="hero-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f5f5" stopOpacity="0.07" />
          <stop offset="1" stopColor="#f5f5f5" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hero-fade" cx="0.5" cy="0.5" r="0.55">
          <stop offset="0.55" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="hero-mask">
          <rect width="800" height="560" fill="url(#hero-fade)" />
        </mask>
      </defs>
      <g className={styles.frame} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M24 70V24h46M730 24h46v46M776 490v46h-46M70 536H24v-46" />
      </g>
      <g transform="rotate(-8 400 300)" mask="url(#hero-mask)">
        <rect x="-300" y="300" width="1400" height="420" fill="url(#hero-ground)" />
        <line className={styles.horizon} x1="-300" y1="300" x2="1100" y2="300" />
        <g className={styles.ladder}>
          <path d="M300 230h60M440 230h60M300 370h60M440 370h60" strokeDasharray="0" />
          <path d="M320 160h40M440 160h40M320 440h40M440 440h40" strokeDasharray="6 6" />
          <text x="290" y="234" textAnchor="end">
            10
          </text>
          <text x="510" y="234">
            10
          </text>
          <text x="290" y="374" textAnchor="end">
            -10
          </text>
          <text x="510" y="374">
            -10
          </text>
        </g>
      </g>
      <g className={styles.gates} fill="none">
        <path d="M214 330l84-10v-62l-84 10z" />
        <path d="M520 236l46-6v-34l-46 6z" />
      </g>
      <path className={styles.flightPath} d="M40 520C150 470 220 360 274 290S430 210 470 230 560 220 600 180 700 110 790 96" pathLength={1} />
      <g className={styles.crosshair} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M368 300h22M410 300h22M400 290v-8" />
        <circle cx="400" cy="300" r="3" fill="currentColor" stroke="none" />
      </g>
      <g className={styles.osd}>
        <text x="48" y="64">
          16.4V
        </text>
        <text x="752" y="64" textAnchor="end">
          02:41
        </text>
        <text x="48" y="512">
          ACRO
        </text>
        <text x="752" y="512" textAnchor="end">
          LQ 100
        </text>
      </g>
    </svg>
  );
}

function Telemetry() {
  const paths = useMemo(() => {
    const trace = simulate({ p: 45, d: 30, lowpassHz: 100, notch: true, noise: true });
    return {
      setpoint: toPath(trace.setpoint, TRACE_W, TRACE_H, -450, 750),
      gyro: toPath(trace.gyro, TRACE_W, TRACE_H, -450, 750),
    };
  }, []);

  return (
    <figure className={styles.telemetry}>
      <svg viewBox={`0 0 ${TRACE_W} ${TRACE_H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className={styles.traceSetpoint} d={paths.setpoint} pathLength={1} vectorEffect="non-scaling-stroke" />
        <path className={styles.traceGyro} d={paths.gyro} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption>
        <span className={styles.keySetpoint}>Setpoint</span>
        <span className={styles.keyGyro}>Gyro</span>
        <span>Roll rate, simulated for illustration</span>
      </figcaption>
    </figure>
  );
}

export default function Hero({ media }: { media?: HeroMedia }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      {media && (
        <div className={styles.media}>
          {media.video ? (
            <video className={styles.mediaVideo} autoPlay muted loop playsInline poster={media.poster} aria-label={media.alt}>
              <source src={media.video} />
            </video>
          ) : null}
          <img className={styles.mediaPoster} src={media.poster} alt={media.alt} />
        </div>
      )}
      <div className={styles.grid} aria-hidden="true" />
      <div className={`${styles.inner} ${styles.main}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            <span>Flight without</span> <span>limits.</span>
          </h1>
          <p className={styles.tagline}>Open-source flight control. Uncompromising performance.</p>
          <p className={styles.description}>The open-source flight control platform engineered for precision, performance and the freedom to fly your way.</p>
          <div className={styles.actions}>
            <a className="bf-button bf-button--primary" href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
              Launch Betaflight App<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link className="bf-button" to="/docs/wiki/getting-started">
              Get started
            </Link>
          </div>
          <p className={styles.statement}>Free and open source. Built by pilots, for pilots.</p>
        </div>
        <div className={styles.visual}>
          <Viewfinder />
          <p className={styles.visualNote}>Illustrative on-screen display</p>
        </div>
      </div>
      <div className={styles.inner}>
        <Telemetry />
      </div>
    </section>
  );
}
