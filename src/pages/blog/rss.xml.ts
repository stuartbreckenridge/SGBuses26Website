import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { render } from 'astro:content';
import { getContainerRenderer as getMDXRenderer } from '@astrojs/mdx/container-renderer';
import sanitizeHtml from 'sanitize-html';
import { getPosts } from '../../lib/blog';
import { BLOG_DESCRIPTION, BLOG_TITLE } from '../../consts';

/** Feed-reader-friendly HTML: no styles/scripts or Astro attributes, absolute URLs. */
function toFeedHtml(html: string, site: URL): string {
  const absolute = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? new URL(url, site).href : url);
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'width', 'height'],
      time: ['datetime'],
    },
    transformTags: {
      a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, href: absolute(attribs.href ?? '') } }),
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, src: absolute(attribs.src ?? '') } }),
    },
  });
}

export async function GET(context: APIContext) {
  const site = context.site!;
  const container = await AstroContainer.create({ renderers: await loadRenderers([getMDXRenderer()]) });
  const posts = await getPosts();

  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      return {
        title: post.data.title,
        description: post.data.description,
        content: toFeedHtml(html, site),
        pubDate: post.data.pubDate,
        categories: post.data.tags,
        link: `/blog/${post.id}`,
      };
    }),
  );

  return rss({
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    site,
    items,
    customData: '<language>en-sg</language>',
    // Post URLs are files (blog/my-post.html), not directories.
    trailingSlash: false,
  });
}
