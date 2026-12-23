/**
 * Lib - Regex - Env Line Pattern.
 *
 * Splits a trimmed KEY=VALUE .env line into the key and the raw value, with the
 * key rule of Nova's Bootstrap.loadEnv, so "export KEY=" lines are not matched.
 *
 * @since 2.0.0
 */
const envLinePattern = /^([A-Z_][A-Z0-9_]*)=([\s\S]*)$/;

/**
 * Lib - Regex - Env File Line Break Pattern.
 *
 * Splits a .env file into lines on LF or CRLF, as Nova's Bootstrap.loadEnv does,
 * so both read the same lines.
 *
 * @since UNRELEASED
 */
const envFileLineBreakPattern = /\r?\n/;

/**
 * Lib - Regex - Node Env Key Pattern.
 *
 * Matches Node.js settings such as NODE_OPTIONS, which a worker .env is not
 * allowed to set.
 *
 * @since UNRELEASED
 */
const nodeEnvKeyPattern = /^NODE_/;

/**
 * Lib - Regex - Atomic Write Temp File Pattern.
 *
 * Matches the temp names config.json and .env writes use before the rename:
 * ".config.json.<12 hex>.tmp", ".env.<12 hex>.tmp", and the older ".config.<12 hex>.tmp".
 * Only these are removed when cleaning up after an interrupted write.
 *
 * @since UNRELEASED
 */
const atomicWriteTempFilePattern = /^\.(?:config\.json|config|env)\.[0-9a-f]{12}\.tmp$/;

/**
 * Lib - Regex - Email Address Pattern.
 *
 * Matches the practical address shape used by notifier sender and recipient
 * fields without attempting full RFC mailbox parsing.
 *
 * @since 2.2.0
 */
const emailAddressPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Lib - Regex - Line Break Pattern.
 *
 * Matches carriage-return and newline sequences so they can be replaced
 * with spaces in values interpolated into single-line notification fields.
 *
 * @since 2.0.7
 */
const lineBreakPattern = /\r\n?|\n/;

/**
 * Lib - Regex - Shortcode Pattern.
 *
 * Matches a canonical URL path made from one or more non-empty segments of
 * unreserved URL characters. Dot-only segments are excluded because URL
 * parsing normalizes them before the Worker performs shortcode matching.
 *
 * @since 2.2.0
 */
const shortcodePattern = /^(?!.*\/\.{1,2}(?:\/|$))\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/;

/**
 * Lib - Regex - Trailing Slash Pattern.
 *
 * Matches a trailing forward slash at the end of a URL pathname
 * so it can be stripped to normalize shortcode lookups.
 *
 * @since 2.0.0
 */
const trailingSlashPattern = /\/$/;

/**
 * Lib - Regex - Reserved App Path Pattern.
 *
 * Matches /__bsl and every path below it, so the whole prefix stays reserved for the
 * app API. Callers add the case-insensitive flag, since matching ignores case.
 *
 * @since UNRELEASED
 */
const reservedAppPathPattern = /^\/__bsl(?:\/|$)/;

/**
 * Lib - Regex - D1 Daily Limit Error Pattern.
 *
 * Matches both documented wordings of D1's daily row read or write limit error, and
 * nothing broader. Callers add the case-insensitive flag before matching.
 *
 * @since UNRELEASED
 */
const d1DailyLimitErrorPattern = /daily d1 free tier row (?:read|write) limit|d1['’]s free tier daily row (?:read|write) limit/;

/**
 * Lib - Regex - Auth Update Error Pattern.
 *
 * Matches the SQLite errors for a tokens column that a later auth migration adds (kind,
 * key_hint), read or written, so the CLI can say the database needs bsl deploy. Callers
 * lowercase the message before matching.
 *
 * @since UNRELEASED
 */
const authUpdateErrorPattern = /no such column: (?:kind|key_hint)\b|has no column named (?:kind|key_hint)\b/;

/**
 * Lib - Regex - D1 Database Limit Error Pattern.
 *
 * Matches Cloudflare's refusal to create a D1 database because the account has
 * reached its database limit. Callers match it against lowercased text.
 *
 * @since UNRELEASED
 */
const d1DatabaseLimitErrorPattern = /maximum number of (?:d1 )?databases|database limit/;

/**
 * Lib - Regex - Replaced Key Hash Pattern.
 *
 * Matches how a replaced access key's hash is kept in config.json: sha256: for a
 * short key replaced on deploy, hmac: for a key that came from D1.
 *
 * @since UNRELEASED
 */
const replacedKeyHashPattern = /^(?:sha256|hmac):[0-9a-f]{64}$/;

/**
 * Lib - Regex - Utc Date Pattern.
 *
 * Matches a calendar date written as YYYY-MM-DD, the form used for UTC days in
 * config.json and the databases.
 *
 * @since UNRELEASED
 */
const utcDatePattern = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Lib - Regex - Host Name Invalid Character Pattern.
 *
 * Matches every character a token name can't use, so a computer's host name can
 * become the default name for a new Admin token. Callers add the global flag.
 *
 * @since UNRELEASED
 */
const hostNameInvalidCharacterPattern = /[^a-z0-9._-]/;

/**
 * Lib - Regex - Leading Name Punctuation Pattern.
 *
 * Matches the periods, underscores, and hyphens at the start of a name, which a
 * token name can't begin with.
 *
 * @since UNRELEASED
 */
const leadingNamePunctuationPattern = /^[._-]+/;

/**
 * Lib - Regex - Local Network Suffix Pattern.
 *
 * Matches the one local network suffix at the end of a host name, such as ".local" on
 * a Mac, which a token named after the computer leaves out. Callers add the
 * case-insensitive flag.
 *
 * @since UNRELEASED
 */
const localNetworkSuffixPattern = /\.(?:localdomain|local|lan|home)$/;

/**
 * Lib - Regex - Wide Character Pattern.
 *
 * Matches one character a terminal draws two columns wide (East Asian wide and
 * full-width characters, and emoji). A source string, because it needs the unicode flag.
 *
 * @since UNRELEASED
 */
const wideCharacterPattern = '^(?:[\\u{1100}-\\u{115F}\\u{2E80}-\\u{303E}\\u{3041}-\\u{33FF}\\u{3400}-\\u{4DBF}\\u{4E00}-\\u{9FFF}\\u{A000}-\\u{A4CF}\\u{AC00}-\\u{D7A3}\\u{F900}-\\u{FAFF}\\u{FE30}-\\u{FE4F}\\u{FF00}-\\u{FF60}\\u{FFE0}-\\u{FFE6}\\u{20000}-\\u{3FFFD}]|\\p{Emoji_Presentation})$';

/**
 * Lib - Regex - Zero Width Character Pattern.
 *
 * Matches one character a terminal draws with no width of its own (combining marks,
 * joiners, and variation selectors). A source string, because it needs the unicode flag.
 *
 * @since UNRELEASED
 */
const zeroWidthCharacterPattern = '^[\\p{Mn}\\p{Me}\\p{Cf}]$';

/**
 * Lib - Regex - Worker Name Pattern.
 *
 * Matches a Cloudflare Worker name made from lowercase alphanumeric segments
 * separated by hyphens, without leading or trailing separators.
 *
 * @since 2.2.0
 */
const workerNamePattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

/**
 * Lib - Regex - Cloudflare Account ID Pattern.
 *
 * A Cloudflare account ID: 32 hex characters. CLOUDFLARE_ACCOUNT_ID is checked against
 * it before the CLI compares it with the accounts the token reaches.
 *
 * @since UNRELEASED
 */
const cloudflareAccountIdPattern = /^[0-9a-fA-F]{32}$/;

/**
 * Lib - Regex - Control Character Pattern.
 *
 * Matches one control character, removed from outside text such as Cloudflare account
 * names and token names before the terminal shows it.
 *
 * @since UNRELEASED
 */
const controlCharacterPattern = /[\u0000-\u001f\u007f-\u009f]/;

/**
 * Lib - Regex - DNS Label Pattern.
 *
 * Matches one DNS label, the shape a workers.dev subdomain must have before it goes
 * into a URL or a message.
 *
 * @since UNRELEASED
 */
const dnsLabelPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

/**
 * Lib - Regex - Base Domain Pattern.
 *
 * Matches a lowercase domain with at least two labels and allows hyphens only
 * inside each label so generated custom-domain routes remain valid.
 *
 * @since 2.2.0
 */
const baseDomainPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/**
 * Lib - Regex - App Access Username Pattern.
 *
 * Matches a normalized app-access username made from lowercase letters,
 * digits, periods, underscores, and hyphens.
 *
 * @since 2.1.0
 */
const appAccessUsernamePattern = /^[a-z0-9][a-z0-9._-]{0,63}$/;

/**
 * Lib - Regex - Memorable Access Key Pattern.
 *
 * Matches a memorable access key containing exactly five lowercase words
 * separated by hyphens.
 *
 * @since 2.1.0
 */
const memorableAccessKeyPattern = /^[a-z]+(?:-[a-z]+){4}$/;

/**
 * Lib - Regex - Compact Access Key Pattern.
 *
 * Matches a compact access key containing exactly five four-character
 * Crockford Base32 chunks separated by hyphens.
 *
 * @since 2.1.0
 */
const compactAccessKeyPattern = /^[0-9A-HJKMNP-TV-Z]{4}(?:-[0-9A-HJKMNP-TV-Z]{4}){4}$/;

/**
 * Lib - Regex - Random Access Key Pattern.
 *
 * Matches a copy-and-paste access key generated from 32 random bytes and
 * encoded as unpadded base64url after the bsl_ prefix.
 *
 * @since 2.1.0
 */
const randomAccessKeyPattern = /^bsl_[A-Za-z0-9_-]{43}$/;

/**
 * Lib - Regex - Key Hint Pattern.
 *
 * Matches the stored last 4 characters of a bsl_ key, so a value that isn't one is
 * never printed from the auth database.
 *
 * @since UNRELEASED
 */
const keyHintPattern = /^[A-Za-z0-9_-]{4}$/;

/**
 * Lib - Regex - Qr Code Block Character Pattern.
 *
 * Matches the full and half block characters a terminal QR code is drawn
 * with, so tests can tell a rendered code from plain text.
 *
 * @since 2.2.0
 */
const qrCodeBlockCharacterPattern = /[█▀▄]/;

/**
 * Lib - Regex - HTML Ampersand Pattern.
 *
 * Matches ampersand characters for HTML entity escaping
 * to prevent markup injection in interpolated strings.
 *
 * @since 2.0.3
 */
const htmlAmpersandPattern = /&/;

/**
 * Lib - Regex - HTML Less Than Pattern.
 *
 * Matches less-than characters for HTML entity escaping
 * to prevent element injection in interpolated strings.
 *
 * @since 2.0.3
 */
const htmlLessThanPattern = /</;

/**
 * Lib - Regex - HTML Greater Than Pattern.
 *
 * Matches greater-than characters for HTML entity escaping
 * to prevent element injection in interpolated strings.
 *
 * @since 2.0.3
 */
const htmlGreaterThanPattern = />/;

/**
 * Lib - Regex - HTML Double Quote Pattern.
 *
 * Matches double-quote characters for HTML entity escaping
 * to prevent attribute breakout in interpolated strings.
 *
 * @since 2.0.3
 */
const htmlDoubleQuotePattern = /"/;

/**
 * Lib - Regex - HTML Single Quote Pattern.
 *
 * Matches single-quote characters for HTML entity escaping
 * to prevent attribute breakout in interpolated strings.
 *
 * @since 2.0.3
 */
const htmlSingleQuotePattern = /'/;

/**
 * Lib - Regex - API Route ID Pattern.
 *
 * Matches the characters a link, tracker, or token ID can hold in a v2 app API
 * path. Anything else in an ID position is an unknown route.
 *
 * @since UNRELEASED
 */
const apiRouteIdPattern = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Lib - Regex - Random ID Pattern.
 *
 * Matches a row ID or ETag the Worker issues: 26 lowercase base32 characters,
 * which is 130 random bits.
 *
 * @since UNRELEASED
 */
const randomIdPattern = /^[a-z2-7]{26}$/;

/**
 * Lib - Regex - Weak Etag Prefix Pattern.
 *
 * Matches the W/ prefix of a weak ETag in an If-Match header, which the Worker
 * ignores because its ETags are opaque random values.
 *
 * @since UNRELEASED
 */
const weakEtagPrefixPattern = /^W\//;

/**
 * Lib - Regex - Quoted Value Pattern.
 *
 * Matches a value wrapped in double quotes, capturing what is inside, as an ETag
 * in an If-Match header is sent.
 *
 * @since UNRELEASED
 */
const quotedValuePattern = /^"(.*)"$/;

export {
  apiRouteIdPattern,
  appAccessUsernamePattern,
  atomicWriteTempFilePattern,
  authUpdateErrorPattern,
  baseDomainPattern,
  cloudflareAccountIdPattern,
  compactAccessKeyPattern,
  controlCharacterPattern,
  d1DailyLimitErrorPattern,
  d1DatabaseLimitErrorPattern,
  dnsLabelPattern,
  emailAddressPattern,
  envFileLineBreakPattern,
  envLinePattern,
  hostNameInvalidCharacterPattern,
  htmlAmpersandPattern,
  htmlDoubleQuotePattern,
  htmlGreaterThanPattern,
  htmlLessThanPattern,
  htmlSingleQuotePattern,
  keyHintPattern,
  leadingNamePunctuationPattern,
  lineBreakPattern,
  localNetworkSuffixPattern,
  memorableAccessKeyPattern,
  nodeEnvKeyPattern,
  qrCodeBlockCharacterPattern,
  quotedValuePattern,
  randomAccessKeyPattern,
  randomIdPattern,
  replacedKeyHashPattern,
  reservedAppPathPattern,
  shortcodePattern,
  trailingSlashPattern,
  utcDatePattern,
  weakEtagPrefixPattern,
  wideCharacterPattern,
  workerNamePattern,
  zeroWidthCharacterPattern,
};
