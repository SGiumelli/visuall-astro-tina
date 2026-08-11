/**
 * Per-page social share cards. Prerenders one PNG per page and blog post at
 * `/og/<slug>.png`, so every shared link previews with its own title instead of
 * a single generic card. `<BaseHead>` points at these by default.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { renderOgCard } from '../../lib/og-card';
import { listBlogs, listPages } from '../../lib/data';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
	const [pages, posts] = await Promise.all([listPages(), listBlogs()]);

	const pageCards = pages.map((page) => ({
		params: { slug: page._sys.filename === 'home' ? 'home' : page._sys.filename },
		props: {
			// The hero headline is the promise visitors actually see on the page;
			// the SEO title is a search-results label and reads flat when shared.
			title: heroHeadline(page) ?? page.seoTitle ?? '',
			subline: page.description ?? undefined,
			cta: 'Voir la démo',
		},
	}));

	const blogCards = posts.map((post) => ({
		params: { slug: `blog/${post._sys.filename}` },
		props: { title: post.title ?? '', subline: undefined, cta: "Lire l'article" },
	}));

	return [
		...pageCards,
		...blogCards,
		{ params: { slug: 'blog' }, props: { title: 'Le blog TinaCMS de Visuall', subline: "Comprendre l'édition visuelle et ses avantages sur WordPress.", cta: 'Lire le blog' } },
	];
};

/** First hero block's headline, when the page opens with one. */
function heroHeadline(page: Awaited<ReturnType<typeof listPages>>[number]): string | undefined {
	const hero = (page.blocks ?? []).find((block) => block?.__typename === 'PageBlocksHero');
	return hero && 'headline' in hero ? (hero.headline ?? undefined) : undefined;
}

export const GET: APIRoute = async ({ props }) => {
	const { title, subline, cta } = props as { title: string; subline?: string; cta?: string };
	const png = await sharp(Buffer.from(renderOgCard({ title, subline, cta }))).png().toBuffer();

	return new Response(new Uint8Array(png), {
		headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
	});
};
