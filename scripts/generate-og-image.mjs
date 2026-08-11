// Regenerates public/og-image.png (the social share card). Run: node scripts/generate-og-image.mjs
// Rendered via sharp/librsvg, which resolves the font names against system fonts.
import sharp from 'sharp';

const W = 1200, H = 630;
const CYAN = '#00AEC8';
const INK = '#3A3A46';

// A single browser-window mockup, peeking up from the bottom edge like the reference.
function mockup({ x, y, w, h, bg, bar, accent, lines }) {
	const r = 10;
	return `
	<g>
		<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${bg}" stroke="rgba(0,0,0,0.10)" stroke-width="1.5"/>
		<rect x="${x}" y="${y}" width="${w}" height="26" rx="${r}" fill="${bar}"/>
		<rect x="${x}" y="${y + 16}" width="${w}" height="10" fill="${bar}"/>
		<circle cx="${x + 16}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.55)"/>
		<circle cx="${x + 30}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.35)"/>
		<circle cx="${x + 44}" cy="${y + 13}" r="4" fill="rgba(255,255,255,0.25)"/>
		${lines.map((l, i) =>
			`<rect x="${x + 24}" y="${y + 56 + i * 26}" width="${Math.round((w - 48) * l)}" height="13" rx="6.5" fill="${i === 0 ? accent : 'rgba(0,0,0,0.13)'}"/>`
		).join('')}
	</g>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="#FFFFFF"/>
			<stop offset="100%" stop-color="#F4FAFB"/>
		</linearGradient>
		<radialGradient id="glow" cx="50%" cy="8%" r="60%">
			<stop offset="0%" stop-color="${CYAN}" stop-opacity="0.16"/>
			<stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
		</radialGradient>
	</defs>

	<rect width="${W}" height="${H}" fill="url(#bg)"/>
	<rect width="${W}" height="${H}" fill="url(#glow)"/>

	<!-- Eyebrow: Visuall mark + kicker line -->
	<g transform="translate(342, 74) scale(0.052)">
		<path fill="${CYAN}" d="M255.6,0C177.2-0.1,103.1,35.9,54.5,97.4l0,0C-32.8,209-13.1,370.3,98.5,457.5c100.1,78.3,242.5,71.5,334.7-16l0,0c8.4-8.1,16.3-16.8,23.6-26l0,0c87.8-111.1,69-272.4-42.1-360.3C369.4,19.5,313.3,0,255.6,0z M447.9,395L309.7,71.2c-3.1-8.6-12.5-13.1-21.1-10c-4.7,1.7-8.3,5.3-10,10l-77.8,183.1l17.4,40.7l76-179.5l130.7,306.9c-91.4,93.7-241.4,95.6-335.1,4.2c-84.2-82-95.5-213.4-26.5-308.6L201,442c3.1,8.6,12.5,13.1,21.1,10c4.7-1.7,8.3-5.3,10-10L310,258.9l-17.4-40.7l-76,179.5L86.2,90.8C177.5-3,327.5-5,421.3,86.3C505.5,168.3,516.9,299.8,447.9,395z"/>
	</g>
	<text x="386" y="94" font-family="Helvetica, Arial, sans-serif" font-size="21" fill="${INK}" opacity="0.72">
		Démo <tspan font-weight="700" fill="${INK}">TinaCMS</tspan> · par <tspan font-weight="700" fill="${CYAN}">Visuall</tspan>
	</text>

	<!-- Headline -->
	<text x="${W / 2}" y="196" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="76" letter-spacing="-1.5" fill="${INK}">ÉDITEZ VOTRE SITE</text>
	<text x="${W / 2}" y="278" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="76" letter-spacing="-1.5" fill="${INK}">EN UN CLIC. VRAIMENT.</text>

	<!-- Subline -->
	<text x="${W / 2}" y="322" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="23" fill="${INK}" opacity="0.62">L'alternative à WordPress : rapide, sécurisée, sans plugins.</text>

	<!-- CTA pill -->
	<g>
		<rect x="${W / 2 - 141}" y="356" width="282" height="58" rx="29" fill="${CYAN}"/>
		<text x="${W / 2 - 14}" y="393" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="23" fill="#FFFFFF">Tester la démo</text>
		<path d="M ${W / 2 + 76} 385 h 26 m -9 -9 l 9 9 l -9 9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
	</g>

	<!-- Screenshot strip peeking from the bottom -->
	${mockup({ x: -40, y: 476, w: 300, h: 200, bg: '#FFFFFF', bar: '#E7EDEF', accent: CYAN, lines: [0.62, 0.9, 0.74] })}
	${mockup({ x: 286, y: 500, w: 262, h: 180, bg: '#22323B', bar: '#16242B', accent: CYAN, lines: [0.55, 0.85] })}
	${mockup({ x: 574, y: 476, w: 300, h: 200, bg: '#FFFFFF', bar: '#E7EDEF', accent: CYAN, lines: [0.7, 0.92, 0.6] })}
	${mockup({ x: 900, y: 500, w: 340, h: 180, bg: '#FFFFFF', bar: '#E7EDEF', accent: CYAN, lines: [0.5, 0.88] })}

	<!-- Fade the strip into the background so it reads as a peek, not a crop -->
	<rect x="0" y="476" width="${W}" height="${H - 476}" fill="url(#fade)"/>
	<defs>
		<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="#F4FAFB" stop-opacity="0"/>
			<stop offset="100%" stop-color="#F4FAFB" stop-opacity="0.28"/>
		</linearGradient>
	</defs>
</svg>`;


const out = new URL('../public/og-image.png', import.meta.url);
await sharp(Buffer.from(svg)).png({ quality: 90 }).toFile(out.pathname);
console.log(`Wrote ${out.pathname}`);
