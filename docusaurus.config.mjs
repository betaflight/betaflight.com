// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

import { themes } from 'prism-react-renderer';
import remarkMath from 'remark-math';
import remarkMentions from 'remark-mentions';
import rehypeKatex from 'rehype-katex';
import dotenv from 'dotenv';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const navigation = require('./src/data/navigation.json');

const mobileNavItems = [
  ...navigation.menus.map((menu) => ({
    label: menu.label,
    position: 'left',
    items: menu.groups.flatMap((group) => group.links.map((link) => ('href' in link && link.href ? { label: link.label, href: link.href } : { label: link.label, to: link.to }))),
  })),
  { label: 'GitHub', href: navigation.githubUrl, position: 'right' },
  { label: 'Launch Betaflight App', href: navigation.appUrl, position: 'right', className: 'bf-mobile-launch' },
];

dotenv.config();

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const basePath = process.env.BASE_PATH ?? '/';
const fontUrl = (/** @type {string} */ file) => `${basePath}fonts/${file}`;
/** @type {{ family: string; style: string; weight: string; file: string; range: string }[]} */
const fonts = [
  { family: 'Barlow Condensed', style: 'normal', weight: '500', file: 'barlow-condensed-latin-500-normal.woff2', range: LATIN },
  { family: 'Barlow Condensed', style: 'normal', weight: '600', file: 'barlow-condensed-latin-600-normal.woff2', range: LATIN },
  { family: 'Barlow Condensed', style: 'normal', weight: '700', file: 'barlow-condensed-latin-700-normal.woff2', range: LATIN },
  { family: 'Barlow Condensed', style: 'normal', weight: '800', file: 'barlow-condensed-latin-800-normal.woff2', range: LATIN },
  { family: 'Barlow Condensed', style: 'italic', weight: '700', file: 'barlow-condensed-latin-700-italic.woff2', range: LATIN },
  { family: 'Inter Variable', style: 'normal', weight: '100 900', file: 'inter-latin-wght-normal.woff2', range: LATIN },
  { family: 'Inter Variable', style: 'normal', weight: '100 900', file: 'inter-latin-ext-wght-normal.woff2', range: LATIN_EXT },
  { family: 'JetBrains Mono Variable', style: 'normal', weight: '100 800', file: 'jetbrains-mono-latin-wght-normal.woff2', range: LATIN },
];
const fontFaces = fonts
  .map((f) => `@font-face{font-family:'${f.family}';font-style:${f.style};font-display:swap;font-weight:${f.weight};src:url(${fontUrl(f.file)}) format('woff2');unicode-range:${f.range}}`)
  .join('');
const preloadFonts = ['barlow-condensed-latin-800-normal.woff2', 'barlow-condensed-latin-600-normal.woff2', 'barlow-condensed-latin-700-normal.woff2', 'inter-latin-wght-normal.woff2'];

const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;

const sortDescending = new Set(['release']);

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Betaflight',
  tagline: 'Flight without limits. Open-source flight control. Uncompromising performance.',
  url: process.env.URL ?? 'http://localhost:3000',
  baseUrl: process.env.BASE_PATH ?? '/',
  trailingSlash: false,
  onBrokenLinks: 'warn',
  favicon: '/img/betaflight/icon_light.svg',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: process.env.ORG, // Usually your GitHub org/user name.
  projectName: 'betaflight.com', // Usually your repo name.
  deploymentBranch: 'gh-pages',

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  customFields: {
    searchApiUrl: process.env.SEARCH_API_URL ?? 'https://search.betaflight.com',
  },

  headTags: [
    ...preloadFonts.map((file) => ({
      tagName: 'link',
      attributes: { rel: 'preload', href: fontUrl(file), as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
    })),
    { tagName: 'style', attributes: {}, innerHTML: fontFaces },
  ],

  scripts: [
    {
      src: 'https://cdn.telemetrydeck.com/websdk/telemetrydeck.min.js',
      'data-app-id': 'CDC108A1-CA11-4111-B086-0474C07C3D0F',
      defer: true,
    },
  ],

  plugins: [
    [
      './plugins/blog-plugin',
      /** @type {import('@docusaurus/plugin-content-blog').Options} */
      ({
        id: 'blog',
        routeBasePath: 'blog',
        path: './blog',
        remarkPlugins: [remarkMath],
        rehypePlugins: [rehypeKatex],
        feedOptions: {
          type: 'all',
          title: 'Betaflight News',
          language: 'en',
          copyright: `Copyright © ${new Date().getFullYear()} Betaflight LLC. All rights reserved.`,
        },
      }),
    ],
    'docusaurus-plugin-sass',
    async function tailwind() {
      return {
        name: 'docusaurus-tailwindcss',
        configurePostCss(postcssOptions) {
          // Appends TailwindCSS and AutoPrefixer.
          postcssOptions.plugins.push(tailwindcss, autoprefixer);
          return postcssOptions;
        },
      };
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          /*editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',*/
          remarkPlugins: [
            remarkMath,
            [
              remarkMentions,
              {
                usernameLink: (/** @type {string} */ username) => `https://github.com/${username}`,
              },
            ],
          ],
          rehypePlugins: [rehypeKatex],
          async sidebarItemsGenerator({ defaultSidebarItemsGenerator, ...args }) {
            const sidebarItems = await defaultSidebarItemsGenerator(args);
            const dirName = args?.item?.dirName;
            const mustReverse = dirName && sortDescending.has(dirName);
            return mustReverse ? sidebarItems.reverse() : sidebarItems;
          },
        },
        blog: false,
        theme: {
          customCss: [
            require.resolve('./src/css/tokens.css'),
            require.resolve('./src/css/mermaid.scss'),
            require.resolve('./src/css/custom.css'),
            require.resolve('./src/css/tailwind.scss'),
            require.resolve('./src/css/base.css'),
          ],
        },
      }),
    ],
  ],

  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/katex@0.13.24/dist/katex.min.css',
      type: 'text/css',
      integrity: 'sha384-odtC+0UGzzFL/6PNoE8rX/SPcQDXBJ+uRepguP4QkPCm2LBxH3FA3y+fKSiJ+AmM',
      crossorigin: 'anonymous',
    },
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.png',
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      navbar: {
        style: 'dark',
        hideOnScroll: false,
        logo: {
          alt: 'Betaflight',
          src: 'img/betaflight/wordmark_dark.svg',
        },
        items: mobileNavItems,
      },
      footer: {
        style: 'dark',
        copyright: `Copyright © ${new Date().getFullYear()} Betaflight LLC. All rights reserved.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),

  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
    },
    faster: {
      swcJsLoader: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: true,
      lightningCssMinimizer: true,
      mdxCrossCompilerCache: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      ssgWorkerThreads: true,
    },
  },
};

export default config;
