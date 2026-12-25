import { NovaIdentity } from '@cbnventures/nova/toolkit';

import type { DocusaurusNovaConfig } from '@cbnventures/docusaurus-preset-nova/types/config';

/**
 * Identity.
 *
 * @since 0.0.0
 */
const identity = new NovaIdentity().forDocsWithDefaults({
  title: '',
  url: '',
  baseUrl: '/',
  metaDescription: '',
});

/**
 * Docusaurus Configuration.
 *
 * @since 0.11.0
 */
const config: DocusaurusNovaConfig = {
  // Site Metadata.
  title: identity['title'],
  titleDelimiter: '-',
  tagline: identity['tagline'],
  favicon: './favicon.ico',

  // Deployment.
  url: identity['url'],
  baseUrl: identity['baseUrl'],
  organizationName: identity['organizationName'],
  projectName: identity['projectName'],
  deploymentBranch: undefined,
  githubHost: undefined,
  githubPort: undefined,
  trailingSlash: true,
  noIndex: false,

  // Error Handling.
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',

  // Static Assets.
  staticDirectories: ['static'],
  baseUrlIssueBanner: true,
  scripts: [],
  stylesheets: [],
  clientModules: [],
  themes: [],

  // Custom Fields.
  customFields: {},

  // Head Tags.
  headTags: [
    {
      tagName: 'meta',
      attributes: {
        property: 'og:type',
        content: 'website',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: `${identity['baseUrl']}apple-touch-icon.png`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '96x96',
        href: `${identity['baseUrl']}favicon-96x96.png`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `${identity['baseUrl']}favicon.svg`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'manifest',
        href: `${identity['baseUrl']}site.webmanifest`,
      },
    },
  ],

  // Internationalization.
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    path: 'i18n',
    localeConfigs: {
      en: {
        label: 'English',
        direction: 'ltr',
        htmlLang: 'en-US',
        calendar: 'gregory',
        path: 'en',
      },
    },
  },

  // Markdown.
  markdown: {
    format: 'mdx',
    mermaid: true,
    emoji: true,
    mdx1Compat: {
      comments: true,
      admonitions: true,
      headingIds: true,
    },
    anchors: {
      maintainCase: false,
    },
    hooks: {
      onBrokenMarkdownLinks: 'warn',
      onBrokenMarkdownImages: 'throw',
    },
  },

  // Presets (Nova).
  presets: [[
    '@cbnventures/docusaurus-preset-nova',
    {
      // Preset Identity.
      preset: 'signal',

      // Preset Overrides (undefined = use preset default).
      overrides: {
        colors: {
          primary: {
            light: '#65A30D',
            dark: '#65A30D',
          },
          secondary: {
            light: '#D97706',
            dark: '#D97706',
          },
          text: {
            light: '#282F1D',
            dark: '#E4E9DD',
          },
          border: {
            light: '#D3DAC8',
            dark: '#444D38',
          },
          warning: {
            light: '#B08B11',
            dark: '#F1C841',
          },
          danger: {
            light: '#B83223',
            dark: '#EF6B5D',
          },
          success: {
            light: '#1F8433',
            dark: '#4ED068',
          },
        },
        fonts: {
          display: 'Chakra Petch',
          body: 'Instrument Sans',
          code: 'Source Code Pro',
        },
        navbar: undefined,
        footer: 'commons',
      },

      // Plugins.
      plugins: {
        docs: {
          routeBasePath: 'docs',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/cbnventures/branded-short-links/tree/main/apps/docs/',
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
          lastVersion: 'current',
          versions: {
            current: {
              label: 'Current',
              badge: false,
              banner: 'none',
            },
          },
        },
        blog: {
          showReadingTime: true,
          blogTitle: 'Blog',
          blogDescription: 'Attribution insights, campaign forensics, and the patterns hiding in your click streams.',
          postsPerPage: 10,
          blogSidebarTitle: 'Recent Posts',
          blogSidebarCount: 15,
          feedOptions: {
            type: [
              'rss',
              'atom',
            ],
            copyright: identity['copyright'],
            limit: 20,
            title: 'Branded Short Links Blog',
            description: 'Attribution insights, campaign forensics, and the patterns hiding in your click streams.',
          },
        },
        pages: {
          editUrl: 'https://github.com/cbnventures/branded-short-links/tree/main/apps/docs/',
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
        },
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/docs/tags/**'],
          filename: 'sitemap.xml',
        },
      },

      // CookieGate.
      cookieGate: {
        endpoint: 'https://crumbs.cbnventures.io',
        bannerId: 'branded-short-links',
        privacyPolicy: {
          path: 'src/pages/website-privacy.mdx',
          title: 'Website Privacy Addendum',
          lastUpdated: '2026-12-25',
        },
      },

      // Analytics.
      analytics: {
        googleAnalytics: {
          measurementId: 'G-FE2DHQCWDE',
        },
        metaPixel: {
          pixelId: '1159010423336207',
        },
        clarity: {
          projectId: 'zid2xjzqqo',
        },
      },

      // Search.
      search: {
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        docsRouteBasePath: 'docs',
        hashed: true,
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
        searchBarShortcutKeymap: 'mod+k',
        searchResultLimits: 8,
        fuzzyMatchingDistance: 1,
        ignorePatterns: [],
      },

      // Progress Bar.
      progressBar: true,
    },
  ]],

  // Plugins.
  plugins: [],

  // Theme Config.
  themeConfig: {
    // Site.
    site: {
      logo: {
        alt: 'Branded Short Links',
        src: {
          light: '/images/navbar.svg',
          dark: undefined,
        },
        href: '/',
        target: undefined,
        rel: undefined,
        ariaLabel: undefined,
        wordmark: {
          light: undefined,
          dark: undefined,
        },
      },
      image: '/thumbnails/brand.png',
      metadata: [
        {
          name: 'description',
          content: identity['metaDescription'],
        },
        {
          name: 'twitter:card',
          content: 'summary_large_image',
        },
      ],
    },

    // Color Mode.
    colorMode: {
      defaultMode: 'system',
      disableSwitch: false,
    },

    // Navbar.
    navbar: {
      hideOnScroll: false,
      items: [
        {
          label: 'Docs',
          position: 'left',
          type: 'dropdown',
          icon: 'lucide:book-open',
          items: [
            {
              label: 'Overview',
              to: '/docs/overview/',
              icon: 'lucide:rocket',
            },
            {
              label: 'Configuration',
              to: '/docs/category/configuration/',
              icon: 'lucide:settings',
            },
            {
              label: 'Deployment',
              to: '/docs/category/deployment/',
              icon: 'lucide:cloud-upload',
            },
            {
              label: 'Reference',
              to: '/docs/category/reference/',
              icon: 'lucide:library',
            },
          ],
        },
        {
          label: 'Quick Start',
          position: 'left',
          type: undefined,
          to: '/docs/getting-started/quick-start/',
          icon: 'lucide:rocket',
        },
        {
          label: 'Blog',
          position: 'left',
          type: undefined,
          to: '/blog/',
          icon: 'lucide:pen-line',
        },
        {
          label: 'Resources',
          position: 'left',
          type: 'dropdown',
          icon: 'lucide:life-buoy',
          items: [
            {
              label: 'Troubleshooting',
              to: '/docs/reference/troubleshooting/',
              icon: 'lucide:wrench',
            },
            {
              label: 'Changelog',
              href: 'https://github.com/cbnventures/branded-short-links/releases',
              icon: 'lucide:history',
            },
            {
              label: 'Report an Issue',
              href: 'https://github.com/cbnventures/branded-short-links/issues',
              icon: 'lucide:bug',
            },
          ],
        },
      ],
    },

    // Docs.
    docs: {
      versionPersistence: 'localStorage',
      sidebar: {
        hideable: false,
        autoCollapseCategories: false,
      },
    },

    // Blog.
    blog: {
      sidebar: {
        groupByYear: true,
      },
      layout: {
        heading: 'Blog',
        description: 'Attribution insights and campaign forensics',
      },
      share: {
        platforms: [
          'linkedin',
          'reddit',
          'facebook',
          'x',
          'copy',
        ],
      },
    },

    // Table of Contents.
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },

    // Announcement Bar.
    announcementBar: undefined,

    // Back to Top Button.
    backToTopButton: true,

    // Error Pages - overrides Nova's randomized defaults with consumer copy.
    // Any unset field falls through to the Nova-flavored randomized pool.
    errorPages: {
      notFound: {
        title: 'Link not found.',
        description: 'This URL has no destination on record. Head back to the docs.',
        backHomeLabel: 'Back to the docs',
        backHomeHref: '/docs/overview/',
      },
      errorPageContent: {
        title: 'This page took a wrong turn.',
        retryLabel: 'Reload the page',
      },
      error: {
        retryLabel: 'Retry the redirect',
      },
    },

    // Footer.
    footer: {
      sections: {
        docs: [
          {
            label: 'Overview',
            href: '/docs/overview/',
          },
          {
            label: 'Configuration',
            href: '/docs/category/configuration/',
          },
          {
            label: 'Deployment',
            href: '/docs/category/deployment/',
          },
          {
            label: 'Reference',
            href: '/docs/category/reference/',
          },
        ],
        resources: [
          {
            label: 'Blog',
            href: '/blog/',
          },
          {
            label: 'Troubleshooting',
            href: '/docs/reference/troubleshooting/',
          },
          {
            label: 'Changelog',
            href: 'https://github.com/cbnventures/branded-short-links/releases',
          },
          {
            label: 'Report an Issue',
            href: 'https://github.com/cbnventures/branded-short-links/issues',
          },
          {
            label: 'Source Code',
            href: 'https://github.com/cbnventures/branded-short-links',
          },
        ],
        company: [
          {
            label: 'About',
            href: 'https://www.cbnventures.io/',
          },
          {
            label: 'Other Apps',
            href: 'https://www.cbnventures.io/apps/',
          },
          {
            label: 'Open Source',
            href: 'https://www.cbnventures.io/open-source/',
          },
          {
            label: 'Sponsor',
            href: 'https://github.com/sponsors/cbnventures',
          },
          {
            label: 'Get in Touch',
            href: 'https://www.cbnventures.io/get-in-touch/',
          },
        ],
        legal: [
          {
            label: 'Terms of Use',
            href: '/terms-of-use/',
          },
          {
            label: 'Privacy Policy',
            href: '/privacy-policy/',
          },
        ],
      },
      layout: {
        resources: {
          title: 'Resources',
          section: 'resources',
        },
        docs: {
          title: 'Docs',
          section: 'docs',
        },
        company: {
          title: 'Company',
          section: 'company',
        },
        legal: {
          title: 'Legal',
          section: 'legal',
        },
      },
      socialLinks: [
        {
          icon: 'ri:facebook-fill',
          href: 'https://www.facebook.com/cbnventures',
          label: 'Facebook',
        },
        {
          icon: 'ri:twitter-x-fill',
          href: 'https://x.com/cbnventures',
          label: 'X',
        },
        {
          icon: 'ri:youtube-fill',
          href: 'https://www.youtube.com/@cbnventures',
          label: 'YouTube',
        },
        {
          icon: 'ri:instagram-fill',
          href: 'https://www.instagram.com/cbnventures/',
          label: 'Instagram',
        },
        {
          icon: 'ri:github-fill',
          href: 'https://github.com/cbnventures',
          label: 'GitHub',
        },
        {
          icon: 'ri:app-store-fill',
          href: 'https://apps.apple.com/us/app/bsl-self-hosted-url-shortener/id6840249997',
          label: 'App Store',
        },
        {
          icon: 'ri:google-play-fill',
          href: 'https://play.google.com/store/apps/details?id=io.cbnventures.brandedshortlinks',
          label: 'Google Play',
        },
        {
          icon: 'ri:linkedin-fill',
          href: 'https://www.linkedin.com/company/cbnventures/',
          label: 'LinkedIn',
        },
      ],
      copyright: identity['copyright'],
      credit: true,
      cta: {
        label: 'Ready to own your short links?',
        href: '/docs/getting-started/quick-start/',
      },
    },
  },
};

export default config;
