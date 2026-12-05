/**
 * Single-axis rate loop used by the homepage demonstration.
 * A teaching model, not Betaflight's controller: one axis, a first-order motor lag,
 * a fixed inertia, one vibration tone and white gyro noise.
 */

export type LoopSettings = {
  p: number;
  d: number;
  lowpassHz: number;
  notch: boolean;
  noise: boolean;
};

export type LoopTrace = {
  dt: number;
  setpoint: Float32Array;
  gyro: Float32Array;
  motor: Float32Array;
};

const RATE_HZ = 2000;
const DURATION_S = 0.6;
const VIBRATION_HZ = 240;
const MOTOR_TAU_S = 0.018;
const AUTHORITY = 42000;
const DRAG = 3;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

function biquadNotch(centreHz: number, q: number, sampleHz: number) {
  const omega = (2 * Math.PI * centreHz) / sampleHz;
  const alpha = Math.sin(omega) / (2 * q);
  const a0 = 1 + alpha;
  const b0 = 1 / a0;
  const b1 = (-2 * Math.cos(omega)) / a0;
  const b2 = 1 / a0;
  const a1 = b1;
  const a2 = (1 - alpha) / a0;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return (x: number) => {
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

function pt1(cutoffHz: number, sampleHz: number) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const k = 1 / sampleHz / (rc + 1 / sampleHz);
  let state = 0;
  return (x: number) => {
    state += k * (x - state);
    return state;
  };
}

export function setpointAt(t: number) {
  if (t < 0.08) {
    return 0;
  }
  if (t < 0.3) {
    return 600;
  }
  if (t < 0.42) {
    return -300;
  }
  return 0;
}

export function simulate(settings: LoopSettings): LoopTrace {
  const steps = Math.round(DURATION_S * RATE_HZ);
  const dt = 1 / RATE_HZ;
  const rand = mulberry32(1515);
  const lowpass = pt1(settings.lowpassHz, RATE_HZ);
  const notch = biquadNotch(VIBRATION_HZ, 3, RATE_HZ);
  const setpoint = new Float32Array(steps);
  const gyro = new Float32Array(steps);
  const motor = new Float32Array(steps);

  let rate = 0;
  let thrust = 0;
  let previousFiltered = 0;
  let integral = 0;

  for (let i = 0; i < steps; i++) {
    const t = i * dt;
    const sp = setpointAt(t);

    const vibration = settings.noise ? 70 * Math.sin(2 * Math.PI * VIBRATION_HZ * t) + 12 * gaussian(rand) : 0;
    let measured = rate + vibration;
    if (settings.notch) {
      measured = notch(measured);
    }
    const filtered = lowpass(measured);

    const error = sp - filtered;
    integral = Math.max(-0.2, Math.min(0.2, integral + error * dt * 0.0012));
    const derivative = (filtered - previousFiltered) / dt;
    previousFiltered = filtered;
    const command = Math.max(-1, Math.min(1, settings.p * 0.00004 * error + integral - settings.d * 0.0000004 * derivative));

    thrust += ((command - thrust) * dt) / MOTOR_TAU_S;
    rate += (AUTHORITY * thrust - DRAG * rate) * dt;

    setpoint[i] = sp;
    gyro[i] = filtered;
    motor[i] = command;
  }

  return { dt, setpoint, gyro, motor };
}

export function toPath(values: Float32Array, width: number, height: number, min: number, max: number, stride = 2) {
  const scaleX = width / (values.length - 1);
  const scaleY = height / (max - min);
  let d = '';
  for (let i = 0; i < values.length; i += stride) {
    const x = i * scaleX;
    const y = height - (Math.max(min, Math.min(max, values[i])) - min) * scaleY;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export const DEMO_RANGE = { min: -500, max: 800 };
