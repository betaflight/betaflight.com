#!/usr/bin/env node
/**
 * Refreshes src/data/site-data.json from GitHub and Betaflight Cloud Build.
 *
 * Each block is fetched independently. A block that fails keeps its previous
 * value, so a network outage never breaks the build or blanks a figure.
 * Set SITE_DATA_OFFLINE=1 to skip fetching. GITHUB_TOKEN raises the GitHub rate limit.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/data/site-data.json', import.meta.url));
const GITHUB = 'https://api.github.com';
const BUILD = 'https://build.betaflight.com/api';
const FIRMWARE_REPO = 'betaflight/betaflight';
const APP_REPO = 'betaflight/betaflight-app';

const githubHeaders = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'betaflight.com-site-data',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  return res;
}

const json = async (url, headers) => (await get(url, headers)).json();

function lastPage(linkHeader) {
  const match = /[?&]page=(\d+)>; rel="last"/.exec(linkHeader ?? '');
  return match ? Number(match[1]) : null;
}

async function countViaPagination(path) {
  const res = await get(`${GITHUB}${path}${path.includes('?') ? '&' : '?'}per_page=1`, githubHeaders);
  const pages = lastPage(res.headers.get('link'));
  if (pages !== null) {
    return pages;
  }
  return (await res.json()).length;
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isString = (value) => typeof value === 'string' && value.length > 0 && value.length < 200;

function release(r) {
  if (!r || !isString(r.tag_name)) {
    return null;
  }
  return { version: r.tag_name, name: isString(r.name) ? r.name : r.tag_name, publishedAt: r.published_at, url: r.html_url, prerelease: Boolean(r.prerelease) };
}

function mcuFamily(mcu) {
  const m = String(mcu).toUpperCase();
  const known = [
    [/^STM32F4/, 'STM32F4'],
    [/^STM32F7/, 'STM32F7'],
    [/^STM32H7/, 'STM32H7'],
    [/^STM32H5/, 'STM32H5'],
    [/^STM32G4/, 'STM32G4'],
    [/^STM32N6/, 'STM32N6'],
    [/^STM32C5/, 'STM32C5'],
    [/^AT32F4/, 'AT32F4'],
    [/^RP2350/, 'RP2350'],
    [/^GD32/, 'GD32'],
    [/^UM32/, 'UM32'],
    [/^APM32/, 'APM32'],
    [/^ESP32/, 'ESP32'],
  ];
  return known.find(([re]) => re.test(m))?.[1] ?? 'Other';
}

const blocks = {
  async firmware() {
    const repo = await json(`${GITHUB}/repos/${FIRMWARE_REPO}`, githubHeaders);
    const [contributors, releases, latest, recent] = await Promise.all([
      countViaPagination(`/repos/${FIRMWARE_REPO}/contributors?anon=false`),
      countViaPagination(`/repos/${FIRMWARE_REPO}/releases`),
      json(`${GITHUB}/repos/${FIRMWARE_REPO}/releases/latest`, githubHeaders),
      json(`${GITHUB}/repos/${FIRMWARE_REPO}/releases?per_page=20`, githubHeaders),
    ]);
    const latestPrerelease = recent.find((r) => r.prerelease && !r.draft && new Date(r.published_at) > new Date(latest.published_at));
    const out = {
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      contributors,
      releases,
      createdAt: repo.created_at,
      latestStable: release(latest),
      latestPrerelease: release(latestPrerelease) ?? null,
    };
    if (![out.stars, out.forks, out.contributors, out.releases].every(isNumber) || !out.latestStable) {
      throw new Error('unexpected firmware repository data');
    }
    return out;
  },

  async app() {
    const repo = await json(`${GITHUB}/repos/${APP_REPO}`, githubHeaders);
    const [contributors, latest] = await Promise.all([countViaPagination(`/repos/${APP_REPO}/contributors?anon=false`), json(`${GITHUB}/repos/${APP_REPO}/releases/latest`, githubHeaders)]);
    const out = { stars: repo.stargazers_count, contributors, latestStable: release(latest) };
    if (![out.stars, out.contributors].every(isNumber) || !out.latestStable) {
      throw new Error('unexpected app repository data');
    }
    return out;
  },

  async hardware() {
    const targets = await json(`${BUILD}/targets`);
    if (!Array.isArray(targets) || targets.length < 50) {
      throw new Error('unexpected targets data');
    }
    const valid = targets.filter((t) => isString(t?.target) && isString(t?.manufacturer) && isString(t?.mcu) && t.mcu !== 'SITL');
    const families = {};
    for (const t of valid) {
      const family = mcuFamily(t.mcu);
      families[family] ??= { count: 0, mcus: new Set() };
      families[family].count += 1;
      families[family].mcus.add(t.mcu);
    }
    const supported = valid.filter((t) => t.group === 'supported').length;
    const legacy = valid.filter((t) => t.group === 'legacy').length;
    return {
      targets: valid.length,
      support: { betaflightSupported: supported, manufacturerSupported: valid.length - supported - legacy, legacy },
      manufacturers: new Set(valid.map((t) => t.manufacturer)).size,
      mcuFamilies: Object.entries(families)
        .sort((a, b) => b[1].count - a[1].count)
        .map(([family, { count, mcus }]) => ({ family, count, mcus: [...mcus].sort() })),
    };
  },

  async cloudBuild() {
    const releases = await json(`${BUILD}/releases`);
    if (!Array.isArray(releases)) {
      throw new Error('unexpected releases data');
    }
    return {
      releases: releases
        .filter((r) => isString(r?.release) && ['Stable', 'ReleaseCandidate', 'Unstable'].includes(r?.type) && !r.withdrawn)
        .map((r) => ({ release: r.release, type: r.type, created: r.created })),
    };
  },
};

async function main() {
  let previous = {};
  try {
    previous = JSON.parse(await readFile(OUT, 'utf8'));
  } catch {
    previous = {};
  }

  if (process.env.SITE_DATA_OFFLINE) {
    console.log('[site-data] offline, keeping', OUT);
    return;
  }

  const next = { ...previous };
  let changed = false;
  await Promise.all(
    Object.entries(blocks).map(async ([key, load]) => {
      try {
        next[key] = { ...(await load()), retrievedAt: new Date().toISOString() };
        changed = true;
      } catch (error) {
        console.warn(`[site-data] ${key}: ${error.message}; keeping previous value`);
      }
    }),
  );

  if (changed) {
    await writeFile(OUT, `${JSON.stringify(next, null, 2)}\n`);
    console.log('[site-data] updated', OUT);
  }
}

main().catch((error) => {
  console.warn('[site-data]', error.message);
});
