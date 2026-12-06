export const SITE_URL = 'https://www.na-coaching.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;
export const BRAND_NAME = 'NA Coaching';

/**
 * Calibrates page <title> to <= maxLength (65 chars) with no duplicate brand suffix.
 */
export function formatTitle(rawTitle, { maxLength = 65, appendBrand = true } = {}) {
  const clean = (rawTitle || BRAND_NAME).replace(/\s+/g, ' ').trim();
  // Remove any trailing " | NA Coaching", " - NA Coaching", " — NA Coaching" to prevent double suffixes
  const stripped = clean.replace(/\s*[\|\-–—]\s*(?:Encyclopédie\s+)?(?:Le Labo\s+)?NA\s+Coaching\s*$/i, '').trim();
  const base = stripped || BRAND_NAME;

  if (!appendBrand || /^na\s+coaching$/i.test(base)) {
    return truncateAtWord(base, maxLength);
  }

  const suffix = ` | ${BRAND_NAME}`;
  if (base.length + suffix.length <= maxLength) {
    return `${base}${suffix}`;
  }

  // Fit base + suffix inside maxLength if base remains meaningful (>= 28 chars)
  const available = maxLength - suffix.length;
  if (available >= 28) {
    return `${truncateAtWord(base, available)}${suffix}`;
  }

  return truncateAtWord(base, maxLength);
}

/**
 * Calibrates meta description to <= maxLength (160 chars).
 */
export function formatDescription(rawDesc, fallback = "Coaching sportif, musculation, running et réathlétisation par un coach Master EOPS. Articles scientifiques et 12 outils gratuits.", maxLength = 160) {
  const clean = (rawDesc || fallback || '').replace(/\s+/g, ' ').trim();
  if (!clean) return truncateAtWord(fallback, maxLength);
  return truncateAtWord(clean, maxLength);
}

function truncateAtWord(str, maxLength) {
  if (str.length <= maxLength) return str;
  const sliced = str.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[\s,.;:\-–—]+$/, '')}…`;
}

/**
 * Normalizes an image URL for OpenGraph/Twitter, replacing broken/missing/logo fallbacks with og-default.jpg.
 */
export function resolveOgImage(image) {
  if (!image || typeof image !== 'string') return DEFAULT_OG_IMAGE;
  const trimmed = image.trim();
  if (!trimmed || trimmed === '/logo.png' || trimmed.endsWith('/logo.png')) {
    return DEFAULT_OG_IMAGE;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${SITE_URL}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

/**
 * Ensures canonical URLs always use https://www.na-coaching.com and a trailing slash.
 */
export function canonicalUrl(pathname = '/') {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  return `${SITE_URL}${withSlash}`;
}

/**
 * Builds complete OpenGraph + Twitter metadata objects so child pages never lose og:image or twitter:card.
 */
export function buildSocialMetadata({ title, description, pathname = '/', image, type = 'website' }) {
  const ogImage = resolveOgImage(image);
  const url = canonicalUrl(pathname);

  return {
    openGraph: {
      title,
      description,
      url,
      siteName: BRAND_NAME,
      locale: 'fr_FR',
      type,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: url,
    },
  };
}
