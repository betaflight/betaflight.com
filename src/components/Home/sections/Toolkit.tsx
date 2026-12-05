import React from 'react';
import Link from '@docusaurus/Link';
import navigation from '@site/src/data/navigation.json';
import siteData from '@site/src/data/site-data.json';
import Section from '@site/src/components/bf/Section';
import StoreLinks from '@site/src/components/bf/StoreLinks';
import styles from './Toolkit.module.css';

function Edge({ label, className }: { label: string; className: string }) {
  return (
    <div className={`${styles.edge} ${className}`}>
      <span className={styles.edgeLine} aria-hidden="true" />
      <p className={styles.edgeLabel}>{label}</p>
    </div>
  );
}

export default function Toolkit() {
  const targets = Math.floor(siteData.hardware.targets / 10) * 10;
  return (
    <Section
      id="toolkit"
      title="Your complete flight toolkit."
      lede="Firmware on the aircraft, one app on your computer or phone, and the services that connect them. Each part is open source and built to work with the others."
    >
      <div className={styles.diagram}>
        <article className={`${styles.node} ${styles.cloud}`} aria-labelledby="toolkit-cloud">
          <h3 id="toolkit-cloud" className={styles.name}>
            Betaflight Cloud Build
          </h3>
          <p className={styles.line}>Firmware tailored to your hardware.</p>
          <p className={styles.text}>
            Builds firmware on demand for more than {targets} board targets, with the radio protocol, motor protocol and features you choose. The app’s Firmware Flasher uses it for you.
          </p>
          <Link className="bf-link" to="/docs/wiki/guides/current/Build-Options">
            Build options
          </Link>
        </article>

        <Edge className={styles.edgeCloud} label="Builds firmware for your board and options" />

        <article className={`${styles.node} ${styles.app}`} aria-labelledby="toolkit-app">
          <h3 id="toolkit-app" className={styles.name}>
            Betaflight App
          </h3>
          <p className={styles.line}>Configure. Tune. Analyse.</p>
          <p className={styles.text}>
            The central application for Betaflight: firmware installation, configuration, tuning, diagnostics and Blackbox flight analysis, all in one place. Use it in the browser, or install it on
            Windows, macOS, Linux or Android. Betaflight for iOS is a companion app for iPhone and iPad.
          </p>
          <div className={styles.appActions}>
            <a className="bf-button bf-button--primary bf-button--sm" href={navigation.appUrl} target="_blank" rel="noopener noreferrer">
              Launch Betaflight App<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link className="bf-link" to="/download">
              Downloads
            </Link>
          </div>
          <StoreLinks className={styles.stores} />
        </article>

        <Edge className={styles.edgeFirmware} label="Flash, configure and tune over USB, Bluetooth or the network. Blackbox logs come back for analysis." />

        <article className={`${styles.node} ${styles.firmware}`} aria-labelledby="toolkit-firmware">
          <h3 id="toolkit-firmware" className={styles.name}>
            Betaflight Firmware
          </h3>
          <p className={styles.line}>The intelligence behind every flight.</p>
          <p className={styles.text}>Runs on the flight controller. It reads the gyro and your receiver, runs the control loop thousands of times a second and drives the motors.</p>
          <Link className="bf-link" to="/docs/wiki/getting-started/firmware-installation">
            Firmware installation
          </Link>
        </article>

        <Edge className={styles.edgeSupport} label="Submit support data from the CLI tab" />

        <article className={`${styles.node} ${styles.support}`} aria-labelledby="toolkit-support">
          <h3 id="toolkit-support" className={styles.name}>
            Support Explorer
          </h3>
          <p className={styles.line}>Technical support and troubleshooting.</p>
          <p className={styles.text}>
            When you need help, the app gives you a support ID for your build, hardware and settings. Share it with the manufacturer or the Betaflight team, who open it in Support Explorer.
          </p>
          <Link className="bf-link" to="/docs/wiki/app/firmware-flasher-tab#troubleshooting">
            How to submit support data
          </Link>
        </article>
      </div>
    </Section>
  );
}
