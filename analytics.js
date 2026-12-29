// Counts visits to this site in PostHog: page views, how far people read, and which buttons they tap.
// No cookies or storage, no autocapture, no replay. Sends nothing outside paytogether.io.
import posthog from '/assets/vendor/posthog-1.458.0/posthog.js';

// The project is shared with the app and Jon's other sites. Project tokens are public: every visitor receives it.
const PROJECT_TOKEN = 'phc_uZcToLjwVXvPhrahWDQ3nyH3xHYW8QFmNdh98veG7nSP';
const SITE_HOST = 'paytogether.io';
const EVENTS = ['$pageview', '$pageleave', 'ref', 'site_section_viewed', 'site_cta_clicked', 'site_tour_used', 'site_faq_opened'];
const UTM_TAGS = ['utm_source', 'utm_medium', 'utm_campaign'];
// The marketing charset the app accepts too. Anything else in a tag is dropped, not sent.
const TAG_VALUE = /^[\w.~-]{1,100}$/;

const page = new URL(window.location.href);

// `?internal=1` marks this browser as Jon's and `?internal=0` unmarks it, as on his other sites. The PostHog project
// hides marked events by default. The mark is the only thing this file ever stores.
function readInternalMark() {
  const mark = page.searchParams.get('internal');
  page.searchParams.delete('internal');
  try {
    if (mark === '1') localStorage.setItem('analytics.internal', '1');
    if (mark === '0') localStorage.removeItem('analytics.internal');
    return localStorage.getItem('analytics.internal') === '1';
  } catch {
    return mark === '1';
  }
}

// `?r=<code>` arrives from Jon's resume links. The code is counted once and removed from the address.
function readRefCode() {
  const code = page.searchParams.get('r');
  if (!code || !/^[a-z2-9]{6}$/.test(code)) return null;
  page.searchParams.delete('r');
  return code;
}

const internal = readInternalMark();
const refCode = readRefCode();
if (page.href !== window.location.href) window.history.replaceState(window.history.state, '', page.href);

// A URL keeps its path and marketing tags on this site, and only its origin anywhere else.
function cleanUrl(value) {
  try {
    const url = new URL(value);
    if (url.hostname !== SITE_HOST) return url.origin;
    const kept = new URLSearchParams();
    UTM_TAGS.forEach((tag) => {
      const tagValue = url.searchParams.get(tag);
      if (tagValue && TAG_VALUE.test(tagValue)) kept.set(tag, tagValue);
    });
    return url.origin + url.pathname + (kept.size ? `?${kept}` : '');
  } catch {
    return null;
  }
}

// The SDK's own properties start with `$`. Of the rest, only these leave the page, so ad click ids and other campaign
// tags are dropped. `$session_entry_` copies follow the same rule.
const PLAIN_KEYS = ['distinct_id', 'token', 'internal_traffic', 'code', 'cta', 'placement', 'section', 'question', ...UTM_TAGS];
const ENTRY_KEYS = ['url', 'host', 'pathname', 'referrer', 'referring_domain', ...UTM_TAGS];

function isAllowed(key, value) {
  const entry = key.startsWith('$session_entry_') ? key.slice('$session_entry_'.length) : null;
  if (UTM_TAGS.includes(entry || key)) return TAG_VALUE.test(value);
  return entry ? ENTRY_KEYS.includes(entry) : key.startsWith('$') || PLAIN_KEYS.includes(key);
}

function beforeSend(event) {
  if (!event || !EVENTS.includes(event.event)) return null;
  [event.properties, event.$set, event.$set_once].forEach((bag) => {
    Object.entries(bag || {}).forEach(([key, value]) => {
      if (!isAllowed(key, value)) delete bag[key];
      else if (typeof value === 'string' && /^https?:/.test(value)) bag[key] = cleanUrl(value);
    });
  });
  return event;
}

function placementOf(element) {
  const area = element.closest('header, section, footer, main');
  return area ? area.classList[0] || area.id : 'page';
}

function ctaOf(link) {
  if (link.hash === '#tour') return 'see_how_it_works';
  if (link.hostname === 'apps.apple.com') return 'app_store';
  if (link.hostname === 'play.google.com') return 'google_play';
  if (link.hostname === 'app.paytogether.io') {
    return new URL(link.href).searchParams.get('cta') === 'trial' ? 'start_trial' : 'web_app';
  }
  return null;
}

function watchPage() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    const cta = link && ctaOf(link);
    if (cta) posthog.capture('site_cta_clicked', { cta, placement: placementOf(link) });
  });

  // Counted once per page load, when the section rises past the bottom quarter of the screen. The footer never gets
  // much higher than that on a desktop.
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      observer.unobserve(target);
      posthog.capture('site_section_viewed', { section: target.classList[0] });
    });
  }, { rootMargin: '0px 0px -25% 0px' });
  document.querySelectorAll('main > section, footer').forEach((section) => observer.observe(section));

  // carousel.js announces every move: arrow, swipe or keyboard.
  document.addEventListener('tour:moved', () => posthog.capture('site_tour_used'), { once: true });

  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) posthog.capture('site_faq_opened', { question: item.id });
    });
  });
}

const optedOut = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;

if (window.location.hostname === SITE_HOST && !optedOut) {
  try {
    posthog.init(PROJECT_TOKEN, {
      // Same-origin proxy (vercel.json), so tracker blocklists don't drop events.
      api_host: '/ingest',
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      persistence: 'memory',
      person_profiles: 'never',
      // Nothing switched on in the shared project can start here.
      advanced_disable_flags: true,
      disable_external_dependency_loading: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_conversations: true,
      disable_product_tours: true,
      autocapture: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      capture_performance: false,
      capture_exceptions: false,
      capture_pageview: true,
      capture_pageleave: true,
      mask_personal_data_properties: true,
      before_send: beforeSend,
      // Runs before the first page view, so every event carries these.
      loaded: (client) => {
        client.register({ $geoip_disable: true, ...(internal ? { internal_traffic: true } : {}) });
        if (refCode) client.capture('ref', { code: refCode });
      },
    });
    watchPage();
  } catch {
    // Analytics never breaks the page.
  }
}
