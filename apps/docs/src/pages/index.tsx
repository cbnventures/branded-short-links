import {
  AppMarketDownload,
  BlogPreview,
  Canvas,
  Features,
  InstallStrip,
  Showcase,
  Spotlight,
  TerminalFrame,
} from '@cbnventures/docusaurus-preset-nova/blocks';

import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';

import styles from './index.module.css';

import type {
  Pages_Index_FrameMarkers,
  Pages_Index_Home_Shots,
  Pages_Index_PromptMarkers,
  Pages_Index_TerminalLineTone_FirstCharacter,
  Pages_Index_TerminalLineTone_Line,
  Pages_Index_TerminalLineTone_Returns,
} from '../types/pages/index.d.ts';

/**
 * Pages - Prompt Markers.
 *
 * First characters that the prompts library prints before a question, a
 * selected choice, or an answered question, colored like a prompt.
 *
 * @since 0.11.0
 */
const promptMarkers: Pages_Index_PromptMarkers = [
  '❯',
  '?',
  '✔',
];

/**
 * Pages - Frame Markers.
 *
 * First characters of the CLI banner box and the wrangler divider, colored
 * as muted frame lines.
 *
 * @since 0.11.0
 */
const frameMarkers: Pages_Index_FrameMarkers = [
  '╭',
  '│',
  '╰',
  '─',
];

/**
 * Pages - Terminal Line Tone.
 *
 * Picks the color class for one line of captured CLI output, so the terminal
 * window reads like the real thing without an ANSI parser.
 *
 * @param {Pages_Index_TerminalLineTone_Line} line - Line.
 *
 * @returns {Pages_Index_TerminalLineTone_Returns}
 *
 * @since 0.11.0
 */
function terminalLineTone(line: Pages_Index_TerminalLineTone_Line): Pages_Index_TerminalLineTone_Returns {
  if (line.startsWith('INFO') === true) {
    return 'nova-terminal-frame-line-info';
  }

  const firstCharacter: Pages_Index_TerminalLineTone_FirstCharacter = line.slice(0, 1);

  if (promptMarkers.includes(firstCharacter) === true) {
    return 'nova-terminal-frame-line-prompt';
  }

  if (frameMarkers.includes(firstCharacter) === true) {
    return 'nova-terminal-frame-line-muted';
  }

  if (line.startsWith(' ⛅️') === true) {
    return 'nova-terminal-frame-line-muted';
  }

  if (line.endsWith(':') === true) {
    return 'nova-terminal-frame-line-heading';
  }

  return 'nova-terminal-frame-line-body';
}

/**
 * Pages - Home.
 *
 * Root landing page that composes the hero header, install strip, feature grid,
 * spotlights, companion app downloads, and blog preview using theme components.
 *
 * @constructor
 *
 * @returns {JSX.Element}
 *
 * @since 0.11.0
 */
function Home() {
  const shots: Pages_Index_Home_Shots = [
    {
      key: 'trackers',
      label: 'Trackers',
      heading: 'Every click, tracked from the edge',
      description: (
        <>
          The worker fires GA4, Meta Pixel, PostHog, ntfy, and webhook
          trackers in the background while the redirect goes out. The
          visitor never waits, and no browser script can block it.
        </>
      ),
      linkTo: '/docs/configuration/trackers/',
      linkLabel: 'Set Up Trackers',
      alt: 'Tracker integrations attached to a short link',
      terminalTitle: 'links — npx branded-short-links — 80×24',
      output: [
        '✔ What would you like to do? › Manage Trackers',
        '✔ Manage Trackers › Add',
        '? Tracker type: › - Use arrow-keys. Return to submit.',
        '❯   Google Analytics 4 (ga4)',
        '    Facebook Pixel (facebook)',
        '    ntfy',
        '    Reverse Proxy for ntfy (ntfy-reverse-proxy)',
        '    Plain Text',
        '    PostHog',
      ].join('\n'),
    },
    {
      key: 'cli',
      label: 'CLI',
      heading: 'Manage it all from one CLI',
      description: (
        <>
          Add links, attach trackers, change settings, and deploy from
          interactive menus or direct commands. Run it with
          {' '}
          <code>npx branded-short-links</code>
          , or install globally for the shorter
          {' '}
          <code>bsl</code>
          {' '}
          alias.
        </>
      ),
      linkTo: '/docs/reference/cli/',
      linkLabel: 'Read the CLI Reference',
      alt: 'The branded-short-links interactive CLI menu',
      terminalTitle: 'links — npx branded-short-links — 80×24',
      output: [
        '╭────────────────────────────────────────────────╮',
        '│              Branded Short Links               │',
        '│            A CBN Ventures Creation             │',
        '╰────────────────────────────────────────────────╯',
        '',
        '? What would you like to do? › - Use arrow-keys. Return to submit.',
        '❯   Manage Links',
        '    Manage Trackers',
        '    Settings',
        '    Deploy',
        '    Exit',
      ].join('\n'),
    },
    {
      key: 'deploy',
      label: 'Deploy',
      heading: 'One command to deploy',
      description: (
        <>
          The deploy command checks your API token, validates your config,
          verifies permissions, and publishes the worker to Cloudflare
          Workers on your own domain.
        </>
      ),
      linkTo: '/docs/deployment/cloudflare/',
      linkLabel: 'Deploy to Cloudflare',
      alt: 'A deployment to Cloudflare Workers from the CLI',
      terminalTitle: 'links — npx branded-short-links deploy — 80×36',
      output: [
        'INFO Checking authentication...',
        'INFO Authenticated.',
        'INFO Validating config...',
        'INFO Config is valid.',
        'INFO Verifying API token permissions...',
        'INFO Permissions verified.',
        'INFO Generating wrangler.toml...',
        'INFO Generated "wrangler.toml".',
        'INFO Deploying worker...',
        ' ⛅️ wrangler',
        '────────────',
        'Total Upload: 594.44 KiB / gzip: 89.86 KiB',
        'Uploaded branded-short-links',
        'Deployed branded-short-links triggers',
        '  https://example.com',
        'INFO Worker deployed.',
        '',
        'Links summary:',
        '',
        '  Fallback URL: https://example.com',
        '',
        '  /launch',
        '    URL:      https://example.com/launch',
        '    Redirect: https://example.com/spring-launch (301)',
        '  /docs',
        '    URL:      https://example.com/docs',
        '    Redirect: https://example.com/documentation (302)',
        '',
        '  Trackers:',
        '    - Campaign Analytics (ga4)',
        '    - Launch Pixel (facebook)',
        '',
        'INFO Deploy complete.',
      ].join('\n'),
    },
  ];

  return (
    <Layout description="Self-hosted, branded short links on Cloudflare Workers with server-side analytics tracking">
      <Head>
        <title>Branded Short Links - Stop Renting Your Redirect</title>
      </Head>
      <Canvas container="full" className={styles['hero']}>
        <div className={styles['heroInner']}>
          <div className={styles['heroContent']}>
            <p className="nova-hero-eyebrow">URL Shortener</p>
            <Heading as="h1" className={`nova-hero-heading ${styles['heroHeading']}`}>
              Your short links have a landlord. Now they don&apos;t.
            </Heading>
            <p className="nova-hero-tagline">
              Public shorteners own your domain, your analytics, and your
              links. Branded Short Links runs on your domain and fires
              trackers server-side. No client-side JavaScript, no ad blockers.
            </p>
            <div className={`nova-hero-actions ${styles['heroActions']}`}>
              <Link className="nova-cta-primary" to="/docs/getting-started/quick-start/">
                Get Started
              </Link>
              <Link className="nova-cta-secondary" to="/docs/overview/">
                Learn More
              </Link>
            </div>
          </div>
          <div className={styles['waterfallWrap']} aria-hidden="true">
            <div className={styles['waterfall']}>
              <div className={styles['waterfallScale']}>
                <span>0ms</span>
                <span>25ms</span>
                <span>50ms</span>
                <span>75ms</span>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>DNS</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barDns']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>Edge Worker</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barEdge']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>GA4</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barGa4']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>Meta Pixel</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barMeta']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>PostHog</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barPosthog']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={styles['waterfallLabel']}>ntfy</span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barNtfy']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={`${styles['waterfallLabel']} ${styles['labelSuccess']}`}>
                  301 Redirect
                </span>
                <div className={styles['waterfallTrack']}>
                  <div className={`${styles['waterfallBar']} ${styles['barRedirect']}`} />
                </div>
              </div>
              <div className={styles['waterfallRow']}>
                <span className={`${styles['waterfallLabel']} ${styles['labelStruck']}`}>
                  Client JS
                </span>
                <div className={styles['waterfallTrack']}>
                  <div className={styles['barNone']} />
                </div>
              </div>
              <div className={styles['waterfallSummary']}>
                <span>
                  <strong>6</strong>
                  {' trackers'}
                </span>
                <span>
                  <strong>0</strong>
                  {' client scripts'}
                </span>
                <span>
                  <strong>{'<50ms'}</strong>
                  {' total'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Canvas>
      <main>
        <InstallStrip command="npx branded-short-links" copyTarget="block" />
        <Features
          items={[
            {
              icon: 'lucide:activity',
              title: 'Server-Side Tracking',
              description: 'GA4 Measurement Protocol, Meta Pixel, PostHog, ntfy, Reverse Proxy for ntfy, and plain-text webhooks — fired from the worker on every redirect. No client-side JavaScript. No tag containers.',
            },
            {
              icon: 'lucide:globe',
              title: 'Custom Domains',
              description: 'Run short links on any domain you own. Clean, branded, memorable URLs — not a generic short link service.',
            },
            {
              icon: 'lucide:terminal',
              title: 'Interactive CLI',
              description: 'Add links, attach trackers, configure settings, and deploy — all through a terminal UI. No config files to hand-edit.',
            },
            {
              icon: 'lucide:zap',
              title: 'Edge Deployment',
              description: 'Runs on Cloudflare Workers. Redirects resolve at the nearest edge location. No origin server, no database, no cold starts.',
            },
            {
              icon: 'lucide:layout-template',
              title: 'Landing Page',
              description: 'Browser GET requests serve a branded page instead of a raw redirect. Optional debug output with masked config values.',
            },
            {
              icon: 'lucide:eye-off',
              title: 'Ad Block Resistant',
              description: 'Every tracker fires server-side via background execution. Ad blockers, privacy extensions, disabled JavaScript — none of it matters. The data still arrives.',
            },
          ]}
        />
        <Spotlight heading="A closer look" surface="alt">
          <Showcase
            tabsLabel="Branded Short Links features"
            items={shots.map((shot) => ({
              label: shot['label'],
              heading: shot['heading'],
              description: shot['description'],
              link: {
                label: shot['linkLabel'],
                to: shot['linkTo'],
              },
              content: (
                <TerminalFrame title={shot['terminalTitle']} label={shot['alt']}>
                  {shot['output'].split('\n').map((line, index) => (
                    <span key={`${shot['key']}-${String(index)}`} className={terminalLineTone(line)}>
                      {(line === '') ? ' ' : line}
                    </span>
                  ))}
                </TerminalFrame>
              ),
            }))}
          />
        </Spotlight>
        <div id="download">
          <Spotlight heading="Your Links in Your Pocket" className={styles['companionSpotlight']}>
            <p className="nova-section-description">
              BSL, the companion app for iPhone, iPad, Mac, and Android, browses,
              searches, and shares every short link on the Workers you run.
              Switch between Workers, copy a short link or its destination, and
              try the built-in demo before you connect your own. Access keys stay
              in your device&apos;s secure storage, synced with iCloud Keychain on
              Apple devices, and the app talks only to the Workers you add.
            </p>
          </Spotlight>
          <AppMarketDownload
            className={styles['companionBadges']}
            label="Available for iOS, macOS, and Android"
            appStoreUrl="https://apps.apple.com/us/app/bsl-self-hosted-url-shortener/id6840249997"
            googlePlayUrl="https://play.google.com/store/apps/details?id=io.cbnventures.brandedshortlinks"
          />
        </div>
        <BlogPreview
          heading="From the Blog"
          description="Launches, milestones, and what's new in Branded Short Links."
          auto={true}
          limit={3}
          sort="newest"
          surface="alt"
        />
      </main>
    </Layout>
  );
}

export default Home;
