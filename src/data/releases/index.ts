import r202612 from './2026.12.json';

export type ReleaseHighlight = { title: string; text: string; anchor: string };

export type ReleaseShowcase = {
  line: string;
  summary: string;
  notes: string;
  highlights: ReleaseHighlight[];
  upgrade: { text: string; anchor: string };
};

/** Curated release showcases, newest first. Add a JSON file per release line and list it here. */
export const releases: ReleaseShowcase[] = [r202612];

export function releaseFor(version: string): ReleaseShowcase | undefined {
  return releases.find((release) => version === release.line || version.startsWith(`${release.line}.`));
}
