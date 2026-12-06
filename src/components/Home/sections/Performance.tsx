import React, { useId, useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import Section from '@site/src/components/bf/Section';
import { DEMO_RANGE, simulate, toPath, type LoopSettings } from '../sim/rateLoop';
import styles from './Performance.module.css';

const W = 600;
const H = 220;
const MOTOR_H = 70;
const DEFAULTS: LoopSettings = { p: 45, d: 30, lowpassHz: 100, notch: true, noise: true };

const chain = [
  { name: 'Pilot input', text: 'Stick position from your receiver.' },
  { name: 'Setpoint', text: 'Rates turn the stick into a target rotation rate.' },
  { name: 'PID controller', text: 'Compares the target with the gyro and works out a correction.' },
  { name: 'Motors', text: 'The mixer turns the correction into motor commands.' },
  { name: 'Aircraft', text: 'The aircraft rotates. The gyro measures it and the loop runs again.' },
];

const topics = [
  { title: 'PID control', text: 'P, I and D terms, feedforward and the simplified tuning sliders.', to: '/docs/wiki/guides/current/PID-Tuning-Guide' },
  { title: 'RPM filtering', text: 'Notches that follow each motor’s speed, using bidirectional DShot telemetry.', to: '/docs/wiki/guides/current/DSHOT-RPM-Filtering' },
  { title: 'Feedforward', text: 'Responds to how fast the sticks move, not only to error.', to: '/docs/wiki/guides/current/Feed-Forward-2-0' },
  { title: 'Blackbox logging', text: 'Records gyro, setpoint, PID and motor data so you can see what happened.', to: '/docs/wiki/guides/current/Black-Box-logging-and-usage' },
  { title: 'GPS Rescue', text: 'Brings the aircraft home when the radio link fails.', to: '/docs/wiki/guides/current/GPS-Rescue' },
  { title: 'On-screen display', text: 'Flight data in your goggles, for analog and HD systems.', to: '/docs/wiki/app/osd-tab' },
];

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  hint: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className={styles.control}>
      <div className={styles.controlHead}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {value}
          {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-describedby={`${id}-hint`} />
      <p id={`${id}-hint`} className={styles.hint}>
        {hint}
      </p>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={styles.toggle}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function LoopDemo() {
  const [settings, setSettings] = useState<LoopSettings>(DEFAULTS);
  const set = (patch: Partial<LoopSettings>) => setSettings((s) => ({ ...s, ...patch }));

  const result = useMemo(() => {
    const trace = simulate(settings);
    const peak = Math.max(...Array.from(trace.setpoint.keys()).map((i) => (trace.setpoint[i] === 600 ? trace.gyro[i] : 0)));
    let motorNoise = 0;
    for (let i = 1; i < trace.motor.length; i++) {
      motorNoise += (trace.motor[i] - trace.motor[i - 1]) ** 2;
    }
    motorNoise = Math.sqrt(motorNoise / trace.motor.length);
    return {
      setpoint: toPath(trace.setpoint, W, H, DEMO_RANGE.min, DEMO_RANGE.max, 1),
      gyro: toPath(trace.gyro, W, H, DEMO_RANGE.min, DEMO_RANGE.max, 1),
      motor: toPath(trace.motor, W, MOTOR_H, -1, 1, 1),
      overshoot: Math.max(0, Math.round(((peak - 600) / 600) * 100)),
      motorNoise: Math.min(100, Math.round(motorNoise * 200)),
    };
  }, [settings]);

  const zeroY = H - ((0 - DEMO_RANGE.min) / (DEMO_RANGE.max - DEMO_RANGE.min)) * H;

  return (
    <div className={styles.demo}>
      <div className={styles.charts}>
        <figure className={styles.chart}>
          <figcaption className={styles.chartTitle}>
            <span>Roll rate</span>
            <span className={styles.legend}>
              <span className={styles.keySetpoint}>Setpoint</span>
              <span className={styles.keyGyro}>Gyro, filtered</span>
            </span>
          </figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Simulated roll rate. Overshoot ${result.overshoot} percent.`}>
            <line className={styles.zero} x1="0" x2={W} y1={zeroY} y2={zeroY} />
            <path className={styles.setpoint} d={result.setpoint} vectorEffect="non-scaling-stroke" />
            <path className={styles.gyro} d={result.gyro} vectorEffect="non-scaling-stroke" />
          </svg>
        </figure>
        <figure className={styles.chart}>
          <figcaption className={styles.chartTitle}>
            <span>Motor command</span>
          </figcaption>
          <svg className={styles.motorChart} viewBox={`0 0 ${W} ${MOTOR_H}`} preserveAspectRatio="none" role="img" aria-label={`Simulated motor command. Noise level ${result.motorNoise} out of 100.`}>
            <line className={styles.zero} x1="0" x2={W} y1={MOTOR_H / 2} y2={MOTOR_H / 2} />
            <path className={styles.motor} d={result.motor} vectorEffect="non-scaling-stroke" />
          </svg>
        </figure>
        <dl className={styles.readout} aria-live="polite">
          <div>
            <dt>Overshoot</dt>
            <dd>{result.overshoot}%</dd>
          </div>
          <div>
            <dt>Motor noise</dt>
            <dd>{result.motorNoise}/100</dd>
          </div>
        </dl>
        <p className={styles.disclaimer}>A simplified one-axis model for illustration. It is not measured flight data and does not predict how your aircraft will fly.</p>
      </div>
      <form className={styles.controls} onSubmit={(e) => e.preventDefault()} aria-label="Simulation settings">
        <Slider label="P gain" value={settings.p} min={10} max={100} step={1} hint="Higher P reacts faster, but too much overshoots and oscillates." onChange={(p) => set({ p })} />
        <Slider label="D gain" value={settings.d} min={0} max={70} step={1} hint="D damps overshoot, but also amplifies noise into the motors." onChange={(d) => set({ d })} />
        <Slider
          label="Gyro lowpass"
          value={settings.lowpassHz}
          min={20}
          max={400}
          step={10}
          unit=" Hz"
          hint="Lower cutoffs remove more noise, but add delay to the loop."
          onChange={(lowpassHz) => set({ lowpassHz })}
        />
        <div className={styles.toggles}>
          <Toggle label="Motor vibration" checked={settings.noise} onChange={(noise) => set({ noise })} />
          <Toggle label="Notch filter on the vibration" checked={settings.notch} onChange={(notch) => set({ notch })} />
        </div>
        <button type="button" className="bf-button bf-button--sm" onClick={() => setSettings(DEFAULTS)}>
          Reset
        </button>
      </form>
    </div>
  );
}

export default function Performance() {
  return (
    <Section
      id="performance"
      title="Engineered for performance."
      lede="Betaflight runs a feedback loop thousands of times a second. Every part of it is open source and documented, and you can tune each one."
    >
      <ol className={styles.chain}>
        {chain.map((step) => (
          <li key={step.name}>
            <p className={styles.chainName}>{step.name}</p>
            <p className={styles.chainText}>{step.text}</p>
          </li>
        ))}
      </ol>
      <LoopDemo />
      <ul className={styles.topics}>
        {topics.map((topic) => (
          <li key={topic.title}>
            <Link to={topic.to}>
              <span className={styles.topicTitle}>{topic.title}</span>
              <span className={styles.topicText}>{topic.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
