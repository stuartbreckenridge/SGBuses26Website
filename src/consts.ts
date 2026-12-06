export const SITE_TITLE = 'Singapore Buses';
export const SITE_DESCRIPTION =
  'Real-time bus arrivals, interactive maps, route exploration, and more. Singapore Buses is your ultimate companion for navigating Singapore\'s bus network.';
export const BLOG_TITLE = 'Singapore Buses Blog';
export const BLOG_DESCRIPTION = 'Release notes, tips, and behind-the-scenes posts from the developer of Singapore Buses.';
export const AUTHOR = 'Stuart Breckenridge';
export const CONTACT_EMAIL = 'apps@stuartbreckenridge.net';
export const DOWNLOAD_URL = 'https://singaporebuses.app.link/download';
export const APP_ICON = '/Icon/400x400bb-75.webp';

/**
 * Public URL path for a page, matching how GitHub Pages serves the build:
 * `/privacy.html` → `/privacy`, `/blog/index.html` → `/blog/`.
 */
export function cleanPath(pathname: string): string {
  return pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
}
