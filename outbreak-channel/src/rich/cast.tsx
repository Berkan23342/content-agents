import React from 'react';
import {Mat, clamp, down, limb, up} from './kit';
import {Thing} from './things';

// The people of a story, described by its writer ("cast" in the script): the same person looks the same in every part.
export type Look = {skin?: string; hair?: string; style?: string; outfit?: string; color?: string; age?: string; glasses?: boolean; beard?: boolean};
export const SKINS: Record<string, string> = {light: '#e6b796', tan: '#cf9a72', brown: '#96644a', dark: '#6d4432'};
export const HAIRS: Record<string, string> = {black: '#1d1719', brown: '#5a3622', blonde: '#d2a75a', red: '#a8492a', grey: '#a5a29c', white: '#e2dfd8'};
export const DYES: Record<string, string> = {
	red: '#b8443c', blue: '#3f67a8', green: '#4c8560', yellow: '#d9a93c', orange: '#d47a35', purple: '#775096', pink: '#c86f8c', brown: '#85603f', grey: '#78818f', black: '#333845', white: '#d8d8d2', teal: '#3a8a8c', cream: '#d9c8a0',
};
const dye = (c?: string, d = 'blue') => DYES[c ?? d] ?? DYES[d];

const Head: React.FC<{l: Look; f: number; mood: string; seed: number; back?: boolean}> = ({l, f, mood, seed, back}) => {
	const skin = SKINS[l.skin ?? 'tan'] ?? SKINS.tan;
	const hair = HAIRS[l.hair ?? 'brown'] ?? HAIRS.brown;
	const top = dye(l.color);
	const style = l.style ?? 'short';
	const old = l.age === 'old';
	const blink = (f + seed * 19) % 92 < 4;
	const gx = Math.sin(f / 31 + seed) * 2.8;
	const open = mood === 'scared' ? 1.22 : mood === 'sad' ? 0.82 : 1;
	const sway = Math.sin(f / 12 + seed) * 4;
	const covered = style === 'scarf' || style === 'hood';
	return (
		<Mat dir="left">
			{style === 'hood' ? <ellipse cx={0} cy={-14} rx={54} ry={58} fill={down(top, 0.55)} /> : null}
			{style === 'long' ? <path d={`M-52 -14 C-70 30 ${-66 + sway * 0.5} 74 ${-54 + sway} 104 L${54 + sway} 104 C${66 + sway * 0.5} 74 70 30 52 -14 Z`} fill={down(hair, 0.18)} /> : null}
			{style === 'ponytail' ? <path d={`M34 -44 C86 -46 ${86 + sway} 22 ${68 + sway * 1.5} 78 C56 50 54 4 30 -18 Z`} fill={down(hair, 0.12)} /> : null}
			{style === 'curly' ? <g fill={down(hair, 0.15)}>{[[-50, -18], [-56, 12], [-46, 38], [50, -18], [56, 12], [46, 38]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={23} />)}</g> : null}
			{covered ? null : <><ellipse cx={-47} cy={5} rx={8} ry={12} fill={down(skin, 0.18)} /><ellipse cx={47} cy={5} rx={8} ry={12} fill={down(skin, 0.18)} /></>}
			<path d="M-46 -12 C-48 -52 48 -52 46 -12 C47 20 34 52 0 54 C-34 52 -47 20 -46 -12 Z" fill={back ? (covered || style === 'bald' ? skin : hair) : skin} />
			{back ? null : (
				<>
					<path data-flat d="M4 -48 C40 -46 48 -24 46 -6 C47 22 34 52 2 54 C22 34 24 -10 4 -48 Z" fill="#000" opacity={0.14} />
					{[-18, 18].map((x) => (blink ? <path key={x} d={`M${x - 9} -1 q9 5 18 0`} stroke="#22130e" strokeWidth={3.6} fill="none" strokeLinecap="round" /> : (
						<g key={x}>
							<ellipse data-flat cx={x} cy={-2} rx={10.5} ry={7.6 * open} fill="#f6f1e8" />
							<circle data-flat cx={x + gx} cy={-1.5} r={5.2} fill="#2a1a12" />
							<circle data-flat cx={x + gx - 1.8} cy={-3.8} r={1.7} fill="#fff" />
							<path d={`M${x - 11.5} ${-4 * open} q11.5 ${-8 * open} 23 0`} stroke="#22130e" strokeWidth={3.2} fill="none" />
						</g>
					)))}
					<path d={mood === 'calm' || mood === 'happy' ? 'M-30 -19 Q-20 -25 -9 -20 M30 -19 Q20 -25 9 -20' : mood === 'angry' ? 'M-31 -23 Q-20 -22 -8 -14 M31 -23 Q20 -22 8 -14' : 'M-31 -17 Q-20 -25 -8 -24 M31 -17 Q20 -25 8 -24'} stroke={down(hair, 0.2)} strokeWidth={4.8} fill="none" strokeLinecap="round" />
					<path d="M-1 2 Q-6 14 -5 18 Q0 22 6 18" stroke={down(skin, 0.4)} strokeWidth={3} fill="none" strokeLinecap="round" />
					{l.beard ? <path d="M-45 4 C-44 44 -26 66 0 67 C26 66 44 44 45 4 C36 24 22 23 0 23 C-22 23 -36 24 -45 4 Z" fill={hair} /> : null}
					{mood === 'scared' ? <ellipse data-flat cx={0} cy={35} rx={8} ry={6.5} fill="#3a1712" /> : mood === 'happy' ? <path d="M-15 30 Q0 43 15 30" stroke={down(skin, 0.62)} strokeWidth={4} fill="none" strokeLinecap="round" /> : <path d={mood === 'calm' ? 'M-13 34 Q0 36 13 34' : 'M-13 36 Q0 29 13 36'} stroke={l.beard ? '#e0a890' : down(skin, 0.6)} strokeWidth={4} fill="none" strokeLinecap="round" />}
					{old ? <path d="M-34 11 q6 5 13 3 M34 11 q-6 5 -13 3 M-21 25 q-5 6 -4 12 M21 25 q5 6 4 12 M-14 -33 H14" stroke={down(skin, 0.3)} strokeWidth={2.4} fill="none" strokeLinecap="round" /> : null}
					{l.age === 'child' ? <g fill="#e07a66" opacity={0.35}><ellipse data-flat cx={-28} cy={17} rx={9} ry={6} /><ellipse data-flat cx={28} cy={17} rx={9} ry={6} /></g> : null}
					{l.glasses ? <g stroke="#23262e" strokeWidth={3.6} fill="#dcecff" fillOpacity={0.16}><circle cx={-19} cy={-1} r={16} /><circle cx={19} cy={-1} r={16} /><path d="M-3 -2 H3 M-35 -3 L-46 -6 M35 -3 L46 -6" /></g> : null}
				</>
			)}
			{style === 'bald' ? null : style === 'scarf' ? <path d="M-60 62 C-76 -40 -50 -78 0 -78 C50 -78 76 -40 60 62 C40 78 -40 78 -60 62 Z M-42 -8 C-42 34 -24 50 0 51 C24 50 42 34 42 -8 C40 -46 -40 -46 -42 -8 Z" fillRule={back ? 'nonzero' : 'evenodd'} fill={top} />
				: style === 'hood' ? <><path d={back ? '' : 'M-40 -24 C-30 -46 30 -46 40 -24 C26 -33 -26 -33 -40 -24 Z'} fill={hair} /><path d="M-62 48 C-82 -66 -42 -84 0 -84 C42 -84 82 -66 62 48 L46 40 C56 -20 44 -50 0 -50 C-44 -50 -56 -20 -46 40 Z" fill={up(top, 0.06)} />{back ? <path d="M-50 -40 H50 V50 H-50 Z" fill={top} /> : null}</>
				: style === 'cap' ? <><path d="M-50 -20 C-54 -74 54 -74 50 -20 Z" fill={top} /><path d="M-54 -22 C-30 -33 30 -33 62 -17 C30 -11 -30 -12 -54 -22 Z" fill={down(top, 0.35)} /></>
				: style === 'beanie' ? <><path d="M-51 -20 C-56 -84 56 -84 51 -20 Z" fill={top} /><rect x={-54} y={-34} width={108} height={20} rx={9} fill={down(top, 0.25)} /><circle cx={0} cy={-74} r={12} fill={up(top, 0.25)} /></>
				: style === 'curly' ? <g fill={hair}>{[[-44, -30, 20], [-28, -50, 23], [0, -58, 25], [28, -50, 23], [44, -30, 20], [-14, -40, 16], [16, -40, 16]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
				: style === 'bun' ? <><circle cx={0} cy={-64} r={22} fill={hair} /><path d="M-50 0 C-58 -56 -20 -64 0 -63 C24 -64 58 -56 50 0 C44 -28 22 -39 0 -39 C-22 -39 -44 -28 -50 0 Z" fill={hair} /></>
				: style === 'short' ? <path d="M-50 -2 C-58 -58 -24 -68 6 -64 C40 -62 56 -44 49 -2 L42 -22 C30 -36 14 -30 -4 -40 C-16 -30 -34 -32 -42 -18 Z" fill={hair} />
				: <path d="M-51 10 C-60 -56 -22 -66 4 -64 C38 -64 58 -46 50 10 C45 -18 28 -33 -6 -39 C-24 -34 -43 -18 -51 10 Z" fill={hair} />}
		</Mat>
	);
};

export type PersonProps = {x: number; y: number; s: number; f: number; l: Look; pose?: string; mood?: string; item?: string; flip?: boolean; seed?: number};
/** One of the story's people, from the front; (x, y) is between the feet, an adult is about 740 tall at s = 1. */
export const Person: React.FC<PersonProps> = ({x, y, s, f, l, pose = 'stand', mood = 'scared', item, flip = false, seed = 0}) => {
	const child = l.age === 'child';
	const skin = SKINS[l.skin ?? 'tan'] ?? SKINS.tan;
	const top = dye(l.color);
	const outfit = l.outfit ?? 'shirt';
	const legs = outfit === 'uniform' ? '#2a3144' : outfit === 'overalls' ? dye(l.color) : child ? '#4d5b80' : '#3a4156';
	const shirt = outfit === 'overalls' ? '#c9b48c' : top;
	const low = pose === 'hide' || pose === 'sit';
	const back = pose === 'back';
	const run = pose === 'run';
	const ph = f / 4.2 + seed;
	const b = run ? -Math.abs(Math.sin(ph)) * 16 : Math.sin(f / 17 + seed) * 3;
	const dy = (pose === 'hide' ? 205 : pose === 'sit' ? 165 : 0) + b;
	const shiver = mood === 'scared' && !run ? Math.sin(f * 1.3) * 0.9 : 0;
	const sleeve = (d: string, k = 0) => <path d={d} fill={down(shirt, k)} />;
	const arm = (side: 1 | -1, ex: number, ey: number, hx: number, hy: number, shade = 0) => (
		<g key={`a${side}`}>
			{sleeve(limb(side * 70, -566 + dy, ex, ey + dy, 46, 36), shade)}
			{sleeve(limb(ex, ey + dy, hx, hy + dy, 35, 27), shade)}
			<ellipse cx={hx + (hx - ex) * 0.12} cy={hy + dy + (hy - ey) * 0.12} rx={17} ry={18} fill={down(skin, shade * 0.6)} />
		</g>
	);
	const leg = (side: 1 | -1) => {
		const shade = side === 1 ? 0.16 : 0;
		const [kx, ky, fx, fy] = pose === 'hide' ? [side * 84, -226, side * 62, -18] : pose === 'sit' ? [side * 58, -176, side * 56, -18]
			: run ? [side * 34 + Math.sin(ph) * side * 26, -186 - Math.max(0, Math.sin(ph) * side) * 64, side * 30 - Math.sin(ph) * side * 30, -18 - Math.max(0, Math.sin(ph) * side) * 120] : [side * 41, -176, side * 43, -18];
		const hy = low ? -168 : -338 + b * 0.5;
		return (
			<g key={`l${side}`}>
				<path d={limb(kx, ky, fx, fy, 46, 36)} fill={down(legs, shade)} />
				<path d={limb(side * 30, hy, kx, ky, 64, 50)} fill={down(legs, shade)} />
				<path d={`M${fx - 24} ${fy - 4} H${fx + 22} Q${fx + side * 8 + 30} ${fy + 6} ${fx + side * 6 + 28} ${fy + 20} H${fx + side * 6 - 30} Q${fx - 32} ${fy + 6} ${fx - 24} ${fy - 4} Z`} fill="#292a33" />
			</g>
		);
	};
	const hem = low ? -150 - dy : outfit === 'coat' ? -210 : outfit === 'dress' ? -190 : -322; // crouching or sitting: the hem rests on the lap
	const flare = outfit === 'coat' ? 92 : outfit === 'dress' ? 112 : 74;
	const held = item && !back;
	const arms = held ? [[-112, -462, -44, -420], [112, -462, 44, -420]]
		: pose === 'whisper' ? [[-98, -452, -84, -345], [116, -500, 26, -626]]
		: pose === 'cover' ? [[-116, -500, -24, -634], [116, -500, 24, -634]]
		: pose === 'point' ? [[-98, -452, -84, -345], [150, -548, 236, -586]]
		: pose === 'reach' ? [[-112, -470, -60, -470], [118, -650, 128, -752]]
		: pose === 'hide' ? [[-122, -470, -52, -438], [122, -470, 52, -438]]
		: pose === 'sit' ? [[-106, -450, -50, -360], [106, -450, 50, -360]]
		: run ? [[-112, -478, -60 + Math.sin(ph) * 40, -520], [112, -478, 60 + Math.sin(ph) * 40, -520]]
		: [[-98, -452, -86 + shiver, -345], [98, -452, 86 + shiver, -345]];
	const front = held || pose === 'whisper' || pose === 'cover' || pose === 'hide' || pose === 'sit' || run;
	const armEls = <Mat dir="left">{arm(-1, arms[0][0], arms[0][1], arms[0][2], arms[0][3])}{arm(1, arms[1][0], arms[1][1], arms[1][2], arms[1][3], 0.14)}</Mat>;
	const headS = child ? 1.66 : 1.3;
	return (
		<g transform={`translate(${x + shiver} ${y}) scale(${(flip ? -1 : 1) * s * (child ? 0.7 : 1)} ${s * (child ? 0.7 : 1)})`}>
			<ellipse cx={8} cy={4} rx={low ? 150 : 120} ry={22} fill="url(#gDark)" />
			<g transform={run ? 'rotate(5)' : undefined}>
				{pose === 'sit' ? <Mat dir="left"><rect x={-96} y={-176} width={192} height={26} rx={6} fill="#a8764a" /><path d="M-80 -150 L-92 0 H-70 L-58 -150 Z M80 -150 L92 0 H70 L58 -150 Z" fill="#6a4426" /></Mat> : null}
				{low ? null : <Mat dir="left">{leg(1)}{leg(-1)}</Mat>}
				{front ? null : armEls}
				<Mat dir="left">
					<path d={`M${-flare} ${hem + dy} C-84 ${-440 + dy} -98 ${-520 + dy} -84 ${-582 + dy} C-62 ${-608 + dy} -36 ${-616 + dy} 0 ${-616 + dy} C36 ${-616 + dy} 62 ${-608 + dy} 84 ${-582 + dy} C98 ${-520 + dy} 84 ${-440 + dy} ${flare} ${hem + dy} Q0 ${hem + 26 + dy} ${-flare} ${hem + dy} Z`} fill={shirt} />
					{back ? <path d={`M0 ${-600 + dy} V${-340 + dy}`} stroke={down(shirt, 0.35)} strokeWidth={4} opacity={0.6} /> : (
						<>
							{outfit === 'cardigan' ? <><path d={`M-24 ${-614 + dy} L-18 ${-322 + dy} H18 L24 ${-614 + dy} Z`} fill="#e8e0cc" /><path d={`M-26 ${-614 + dy} L-18 ${-322 + dy} M26 ${-614 + dy} L18 ${-322 + dy}`} stroke={down(shirt, 0.4)} strokeWidth={6} />{[-520, -460, -400].map((q) => <circle key={q} cx={-34} cy={q + dy} r={6} fill="#f0dca0" />)}</> : null}
							{outfit === 'uniform' ? <><path d={`M0 ${-604 + dy} V${-322 + dy}`} stroke={down(shirt, 0.45)} strokeWidth={5} />{[-540, -480, -420, -360].map((q) => <circle key={q} cx={10} cy={q + dy} r={6} fill="#e9c66c" />)}<path d={`M38 ${-546 + dy} l16 -8 l16 8 l-3 24 l-13 10 l-13 -10 Z`} fill="#e9c66c" /><rect x={-78} y={-336 + dy} width={156} height={20} fill="#20232c" /><rect x={-14} y={-338 + dy} width={28} height={24} fill="#e9c66c" /></> : null}
							{outfit === 'hoodie' ? <><path d={`M-54 ${-430 + dy} H54 L66 ${-352 + dy} H-66 Z`} fill={down(shirt, 0.18)} /><path d={`M-16 ${-604 + dy} v62 M16 ${-604 + dy} v50`} stroke="#f0ead8" strokeWidth={5} strokeLinecap="round" /></> : null}
							{outfit === 'coat' ? <><path d={`M0 ${-590 + dy} V${-214 + dy}`} stroke={down(shirt, 0.5)} strokeWidth={6} /><path d={`M-42 ${-612 + dy} L0 ${-520 + dy} L42 ${-612 + dy} L66 ${-590 + dy} L10 ${-480 + dy} H-10 L-66 ${-590 + dy} Z`} fill={down(shirt, 0.25)} />{[-430, -360].map((q) => <circle key={q} cx={20} cy={q + dy} r={8} fill={down(shirt, 0.6)} />)}</> : null}
							{outfit === 'vest' ? <><path d={`M-76 ${-590 + dy} L-24 ${-612 + dy} L-14 ${-324 + dy} H-76 Z M76 ${-590 + dy} L24 ${-612 + dy} L14 ${-324 + dy} H76 Z`} fill="#e8762c" /><path d={`M-84 ${-470 + dy} H84 M-80 ${-390 + dy} H80`} stroke="#f2f0c0" strokeWidth={18} /></> : null}
							{outfit === 'apron' ? <path d={`M-46 ${-560 + dy} H46 L62 ${-300 + dy} H-62 Z`} fill="#efe8d8" /> : null}
							{outfit === 'overalls' ? <path d={`M-52 ${-520 + dy} H52 L72 ${-318 + dy} H-72 Z M-58 ${-600 + dy} L-34 ${-606 + dy} L-28 ${-510 + dy} H-48 Z M58 ${-600 + dy} L34 ${-606 + dy} L28 ${-510 + dy} H48 Z`} fill={top} /> : null}
							{outfit === 'scrubs' ? <><path d={`M-28 ${-614 + dy} L0 ${-556 + dy} L28 ${-614 + dy} Z`} fill={skin} /><rect x={24} y={-520 + dy} width={42} height={44} fill={down(shirt, 0.2)} /></> : null}
							<path d={`M-62 ${-420 + dy} q22 30 16 76 M60 ${-430 + dy} q-18 34 -12 84`} stroke={down(shirt, 0.42)} strokeWidth={4} fill="none" opacity={0.5} />
						</>
					)}
					<path d={limb(0, -604 + dy, 0, -634 + dy, 44, 40)} fill={down(skin, 0.24)} />
				</Mat>
				{low ? <Mat dir="left">{leg(1)}{leg(-1)}</Mat> : null}
				<g transform={`translate(0 ${-682 + dy - (child ? 22 : 0)}) rotate(${Math.sin(f / 40 + seed) * 2.4}) scale(${headS})`}><Head l={l} f={f} mood={mood} seed={seed} back={back} /></g>
				{held ? <g transform={`translate(0 ${-424 + dy}) scale(${(flip ? -1 : 1) * 0.62} 0.62)`}><Thing name={item as string} f={f} /></g> : null}
				{front ? armEls : null}
				{pose === 'whisper' ? <path d={`M20 ${-636 + dy} L8 ${-672 + dy}`} stroke={skin} strokeWidth={13} strokeLinecap="round" /> : null}
			</g>
		</g>
	);
};
export {clamp};
