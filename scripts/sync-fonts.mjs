#!/usr/bin/env node
/**
 * Copies the self-hosted web fonts from node_modules into static/fonts.
 * Run after upgrading a @fontsource package, then commit the result.
 * The @font-face rules and preloads that use these files are in docusaurus.config.mjs.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}static/fonts/`;

const files = [
  ['@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2'],
  ['@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2'],
  ['@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2'],
  ['@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2'],
  ['@fontsource/barlow-condensed/files/barlow-condensed-latin-700-italic.woff2'],
  ['@fontsource/barlow-condensed/LICENSE', 'OFL-barlow-condensed.txt'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'],
  ['@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2'],
  ['@fontsource-variable/inter/LICENSE', 'OFL-inter.txt'],
  ['@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'],
  ['@fontsource-variable/jetbrains-mono/LICENSE', 'OFL-jetbrains-mono.txt'],
];

await mkdir(out, { recursive: true });
await Promise.all(files.map(([source, name]) => copyFile(`${root}node_modules/${source}`, `${out}${name ?? source.split('/').pop()}`)));
console.log(`[fonts] copied ${files.length} files to static/fonts`);
