/**
 * Social share card (1200×630) rendered as SVG, then rasterised to PNG by the
 * `/og/[...slug].png` endpoint at build time — one card per page, carrying that
 * page's own title.
 *
 * Text is laid out by hand because SVG has no auto-wrapping: `wrap()` measures
 * each line with an approximate Helvetica-Bold advance table and `fitHeadline()`
 * steps the size down until the title fits in at most three lines.
 */

const W = 1200;
const H = 630;
const CYAN = '#00AEC8';
const INK = '#3A3A46';
const HEADLINE_MAX_WIDTH = 1060;

/** Approximate advance widths for Helvetica Bold, in fractions of the em. */
function charWidth(char: string): number {
	if (char === ' ') return 0.278;
	if ("IJl|'!.,:;".includes(char)) return 0.32;
	if ('MW'.includes(char)) return 0.9;
	if ('mw'.includes(char)) return 0.85;
	if (char >= 'A' && char <= 'Z') return 0.7;
	if ('éèêàçûôîÉÈÊÀÇ'.includes(char)) return 0.6;
	return 0.58;
}

function measure(text: string, fontSize: number, letterSpacing = 0): number {
	let total = 0;
	for (const char of text) total += charWidth(char) * fontSize + letterSpacing;
	return total;
}

function wrap(text: string, fontSize: number, letterSpacing: number, maxWidth: number): string[] {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(/\s+/)) {
		const candidate = line ? `${line} ${word}` : word;
		if (line && measure(candidate, fontSize, letterSpacing) > maxWidth) {
			lines.push(line);
			line = word;
		} else {
			line = candidate;
		}
	}
	if (line) lines.push(line);
	return lines;
}

/** Steps the headline down through a size ramp until it fits in <= 3 lines. */
function fitHeadline(text: string): { lines: string[]; fontSize: number; letterSpacing: number } {
	for (const fontSize of [76, 68, 60, 53, 46]) {
		const letterSpacing = fontSize >= 60 ? -1.5 : -1;
		const lines = wrap(text, fontSize, letterSpacing, HEADLINE_MAX_WIDTH);
		if (lines.length <= 3) return { lines, fontSize, letterSpacing };
	}
	const fontSize = 42;
	return { lines: wrap(text, fontSize, -1, HEADLINE_MAX_WIDTH).slice(0, 3), fontSize, letterSpacing: -1 };
}

/** Wraps the subline, ellipsising past `maxLines` so it never runs off the card. */
function fitSubline(text: string, maxLines: number): string[] {
	const lines = wrap(text, 23, 0, 980);
	if (lines.length <= maxLines) return lines;
	const kept = lines.slice(0, maxLines);
	kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[,;:.\s]+$/, '')}…`;
	return kept;
}

const escapeXml = (value: string) =>
	value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

/** A browser-window mockup, peeking up from the bottom edge. */
function mockup({ x, y, w, h, bg, bar, lines }: {
	x: number; y: number; w: number; h: number; bg: string; bar: string; lines: number[];
}) {
	return `
	<g>
		<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${bg}" stroke="rgba(0,0,0,0.10)" stroke-width="1.5"/>
		<rect x="${x}" y="${y}" width="${w}" height="26" rx="10" fill="${bar}"/>
		<rect x="${x}" y="${y + 16}" width="${w}" height="10" fill="${bar}"/>
		<circle cx="${x + 16}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.55)"/>
		<circle cx="${x + 30}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.35)"/>
		<circle cx="${x + 44}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.25)"/>
		${lines.map((l, i) =>
			`<rect x="${x + 24}" y="${y + 56 + i * 26}" width="${Math.round((w - 48) * l)}" height="13" rx="6.5" fill="${i === 0 ? CYAN : 'rgba(0,0,0,0.13)'}"/>`
		).join('')}
	</g>`;
}

export interface OgCardOptions {
	/** Headline, uppercased on the card. Keep it short — long titles shrink to fit. */
	title: string;
	/** Small line under the headline. Omit to hide it. */
	subline?: string;
	/** Label inside the cyan pill. */
	cta?: string;
}

export function renderOgCard({ title, subline, cta = 'Voir la démo' }: OgCardOptions): string {
	const headline = fitHeadline(title.toUpperCase());
	const lineHeight = headline.fontSize * 1.08;
	// A tall headline leaves room for only one subline before the CTA would
	// collide with the mockup strip.
	const sublineLines = subline ? fitSubline(subline, headline.lines.length >= 3 ? 1 : 2) : [];

	// Lay the block out in the free band between the eyebrow and the mockups,
	// then centre it there so short and long titles both sit balanced.
	const BAND_TOP = 112;
	const BAND_BOTTOM = 458;
	const SUBLINE_LEADING = 30;
	const headlineHeight = headline.lines.length * lineHeight;
	const sublineHeight = sublineLines.length ? 28 + (sublineLines.length - 1) * SUBLINE_LEADING : 0;
	const contentHeight = headlineHeight + sublineHeight + 24 + 58;
	const blockTop = Math.max(BAND_TOP, BAND_TOP + (BAND_BOTTOM - BAND_TOP - contentHeight) / 2);

	const headlineBaseline = blockTop + headline.fontSize * 0.82;
	const sublineY = blockTop + headlineHeight + 28;
	const ctaY = blockTop + headlineHeight + sublineHeight + 24;
	const ctaWidth = Math.round(measure(cta, 23) + 118);

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="#FFFFFF"/>
			<stop offset="100%" stop-color="#F4FAFB"/>
		</linearGradient>
		<radialGradient id="glow" cx="50%" cy="8%" r="60%">
			<stop offset="0%" stop-color="${CYAN}" stop-opacity="0.16"/>
			<stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
		</radialGradient>
		<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="#F4FAFB" stop-opacity="0"/>
			<stop offset="100%" stop-color="#F4FAFB" stop-opacity="0.28"/>
		</linearGradient>
	</defs>

	<rect width="${W}" height="${H}" fill="url(#bg)"/>
	<rect width="${W}" height="${H}" fill="url(#glow)"/>

	<!-- Eyebrow: Visuall mark + kicker -->
	<g transform="translate(342, 74) scale(0.052)">
		<path fill="${CYAN}" d="M255.6,0C177.2-0.1,103.1,35.9,54.5,97.4l0,0C-32.8,209-13.1,370.3,98.5,457.5c100.1,78.3,242.5,71.5,334.7-16l0,0c8.4-8.1,16.3-16.8,23.6-26l0,0c87.8-111.1,69-272.4-42.1-360.3C369.4,19.5,313.3,0,255.6,0z M447.9,395L309.7,71.2c-3.1-8.6-12.5-13.1-21.1-10c-4.7,1.7-8.3,5.3-10,10l-77.8,183.1l17.4,40.7l76-179.5l130.7,306.9c-91.4,93.7-241.4,95.6-335.1,4.2c-84.2-82-95.5-213.4-26.5-308.6L201,442c3.1,8.6,12.5,13.1,21.1,10c4.7-1.7,8.3-5.3,10-10L310,258.9l-17.4-40.7l-76,179.5L86.2,90.8C177.5-3,327.5-5,421.3,86.3C505.5,168.3,516.9,299.8,447.9,395z"/>
	</g>
	<text x="386" y="94" font-family="Helvetica, Arial, sans-serif" font-size="21" fill="${INK}" opacity="0.72">Démo <tspan font-weight="700" fill="${INK}">TinaCMS</tspan> · par <tspan font-weight="700" fill="${CYAN}">Visuall</tspan></text>

	<!-- Headline -->
	${headline.lines.map((line, i) =>
		`<text x="${W / 2}" y="${headlineBaseline + i * lineHeight}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${headline.fontSize}" letter-spacing="${headline.letterSpacing}" fill="${INK}">${escapeXml(line)}</text>`
	).join('\n\t')}

	${sublineLines.map((line, i) =>
		`<text x="${W / 2}" y="${sublineY + i * 30}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="23" fill="${INK}" opacity="0.62">${escapeXml(line)}</text>`
	).join('\n\t')}

	<!-- CTA pill -->
	<g>
		<rect x="${W / 2 - ctaWidth / 2}" y="${ctaY}" width="${ctaWidth}" height="58" rx="29" fill="${CYAN}"/>
		<text x="${W / 2 - 14}" y="${ctaY + 37}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="23" fill="#FFFFFF">${escapeXml(cta)}</text>
		<path d="M ${W / 2 + ctaWidth / 2 - 62} ${ctaY + 29} h 26 m -9 -9 l 9 9 l -9 9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
	</g>

	<!-- Screenshot strip peeking from the bottom -->
	${mockup({ x: -40, y: 476, w: 300, h: 200, bg: '#FFFFFF', bar: '#E7EDEF', lines: [0.62, 0.9, 0.74] })}
	${mockup({ x: 286, y: 500, w: 262, h: 180, bg: '#22323B', bar: '#16242B', lines: [0.55, 0.85] })}
	${mockup({ x: 574, y: 476, w: 300, h: 200, bg: '#FFFFFF', bar: '#E7EDEF', lines: [0.7, 0.92, 0.6] })}
	${mockup({ x: 900, y: 500, w: 340, h: 180, bg: '#FFFFFF', bar: '#E7EDEF', lines: [0.5, 0.88] })}

	<rect x="0" y="476" width="${W}" height="${H - 476}" fill="url(#fade)"/>
</svg>`;
}
