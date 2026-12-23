import React from 'react';
import {C, Mat, clamp, hash, limb, mix, up, down} from './kit';

// The rich infected, the dog and the people. Same props and the same proportions as in ../art.tsx.
const TOPS = ['#66765f', '#7a4f4a', '#4f6384', '#8a8068', '#4a5a5a', '#77603f', '#5c4a66', '#87857e'];
const PANTS = ['#353d50', '#463d35', '#37463f', '#4b4c57', '#5a5040'];
const SKIN = ['#a9b59a', '#b4b196', '#98a79f', '#a59a86'];
const HAIR = ['#1f1b1b', '#43301f', '#6a645b', '#7a6438', '#2c2a30'];

/** The head of an infected in profile, looking right; (0, 0) is the middle of the skull, 1 unit = u. */
const Skull: React.FC<{u: number; skin: string; hair: string; kind: number; jaw: number; eyes: boolean; solid?: string}> = ({u, skin, hair, kind, jaw, eyes, solid}) => {
	const q = (d: string) => d.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(parseFloat(n) * u * 100) / 100));
	const face = q('M-4 9 C-9 6 -10 -2 -8 -6 C-5 -11 3 -11 6.5 -7.5 C7.6 -6 7.8 -4.6 8 -3.2 L10.4 0.9 L8.2 1.8 L8.5 3.4 L4.6 4.2 L1 9 Z');
	const chin = q('M1.4 3.6 L7.9 3.9 L7.4 6.6 C6 8.6 3 8.9 0.6 7.6 Z');
	return (
		<g>
			<g transform={`rotate(${jaw} ${0.5 * u} ${3 * u})`}>
				<path d={chin} fill={solid ?? down(skin, 0.22)} />
			</g>
			{solid ? null : <path data-flat d={q('M2.6 3.6 L8.3 3 L7.8 6 L3.4 6.4 Z')} fill="#1a0a0a" />}
			<path d={face} fill={solid ?? skin} />
			{solid ? null : (
				<>
					<path data-flat d={q('M4 3.9 L4.6 5 L5.2 3.8 L5.9 4.9 L6.5 3.6 L7.2 4.6 L7.8 3.4 Z')} fill="#d8d3ba" />
					<ellipse data-flat cx={4.9 * u} cy={-1.9 * u} rx={2.3 * u} ry={1.9 * u} fill={down(skin, 0.72)} />
					<path d={q('M-1 2 C1 4 1 6 0 8')} stroke={down(skin, 0.4)} strokeWidth={0.7 * u} fill="none" />
					<path d={q('M2.6 -4.6 L7.8 -3.6')} stroke={down(skin, 0.45)} strokeWidth={0.9 * u} fill="none" strokeLinecap="round" />
					<ellipse data-flat cx={-2.4 * u} cy={-0.2 * u} rx={1.3 * u} ry={2 * u} fill={down(skin, 0.3)} />
				</>
			)}
			{kind === 0 ? <path d={q('M-9.4 1 C-12 -6 -8 -12.6 -1 -12.2 C4 -12 7.4 -9.6 7.4 -6.6 L4.6 -7.6 L3.6 -5.4 L1.4 -7.6 L-1 -5 L-3 -7 L-4.6 -1 L-6.4 -3 L-7 3 Z')} fill={solid ?? hair} /> : null}
			{kind === 1 ? <path d={q('M-8 -1 C-10.6 -7 -7 -12.8 0 -12 C5 -11.6 7.6 -9 7 -6 C2 -8.6 -3 -7 -4.4 -2 L-5 9 L-7 13 L-7.6 7 L-10 11 L-9.6 3 Z')} fill={solid ?? hair} /> : null}
			{kind === 2 ? <path d={q('M-9.2 -1 C-11.4 -6.4 -8.6 -11.8 -3 -12.4 C1.6 -13 6.4 -11 7.2 -7.4 L5 -8.6 L4 -6.8 L1.6 -9 L-0.6 -7.2 L-3.4 -8.4 L-5.2 -4.4 L-6.8 -5.4 L-7.4 -0.6 Z')} fill={solid ?? hair} /> : null}
			{kind === 3 && !solid ? <path d={q('M-7 -7 L-3 -9 M-2 -10 L2 -10.4 M-8 -3 L-5 -4')} stroke={hair} strokeWidth={0.6 * u} fill="none" /> : null}
			{eyes && !solid ? (
				<>
					<circle cx={5.6 * u} cy={-1.9 * u} r={6 * u} fill="url(#gWhite)" opacity={0.3} />
					<circle data-flat cx={5.6 * u} cy={-1.9 * u} r={1.15 * u} fill="#f4ffd6" />
				</>
			) : null}
		</g>
	);
};

const Hand: React.FC<{x: number; y: number; a: number; u: number; c: string; curl?: number}> = ({x, y, a, u, c, curl = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${a})`}>
		<ellipse cx={2 * u} cy={0} rx={3.2 * u} ry={2.4 * u} fill={c} />
		<g stroke={c} strokeWidth={1.15 * u} strokeLinecap="round" strokeLinejoin="round" fill="none">
			{[-1.9, -0.7, 0.6, 1.7].map((k, i) => (
				<path key={i} d={`M${3.4 * u} ${k * u} L${6.6 * u} ${(k * 1.5 - 0.4) * u} L${(8.8 - curl) * u} ${(k * 1.5 + 1.5 + curl) * u}`} />
			))}
			<path d={`M${1.4 * u} ${2 * u} L${3.6 * u} ${4.4 * u}`} />
		</g>
	</g>
);

export type WalkerProps = {x: number; y: number; h: number; frame: number; seed?: number; flip?: boolean; color?: string; eyes?: boolean; crawl?: boolean; rim?: string; rimK?: number};
/** A shambling infected from the side; (x, y) is between the feet. color: C.ink for near ones, a haze colour for far ones. */
export const RichWalker: React.FC<WalkerProps> = ({x, y, h, frame, seed = 0, flip = false, color = C.ink, eyes = false, crawl = true, rim = '#a9c0f2', rimK = 0.6}) => {
	const r = (k: number) => hash(seed * 7.31 + k);
	const u = (h / 100) * (0.9 + r(1) * 0.18);
	const wide = 0.88 + r(2) * 0.4;
	const lean = 0.6 + r(3) * 0.9;
	const arms = Math.floor(r(4) * 3);
	const coat = r(5) < 0.3;
	const tilt = (r(6) - 0.5) * 16;
	const speed = 0.07 + r(7) * 0.05;
	const ph = frame * speed + seed * 2.1;
	const far = color === C.ink ? 0.12 : 0.72;
	const tone = (c: string) => mix(c, color === C.ink ? '#1a2030' : color, far);
	const top = tone(TOPS[Math.floor(r(9) * TOPS.length)]);
	const pants = tone(PANTS[Math.floor(r(10) * PANTS.length)]);
	const skin = tone(SKIN[Math.floor(r(11) * SKIN.length)]);
	const hair = tone(HAIR[Math.floor(r(12) * HAIR.length)]);
	const shoe = tone('#24242a');
	const kind = Math.floor(r(13) * 4);
	const jaw = 10 + 8 * Math.sin(ph * 1.3);

	const wrap = (body: (solid?: string) => React.ReactNode, rot = 0) => (
		<g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
			<ellipse cx={6 * u} cy={0.5 * u} rx={34 * u} ry={5 * u} fill="url(#gDark)" />
			<g transform={`rotate(${rot})`}>
				<g transform={`translate(${-1.05 * u} ${-0.75 * u})`} opacity={rimK}>
					{body(rim)}
				</g>
				<Mat dir="left">{body()}</Mat>
			</g>
		</g>
	);

	if (crawl && r(8) < 0.1) {
		const k = Math.sin(ph * 1.4);
		return wrap((solid) => (
			<>
				<path d={limb(-6 * u, -9 * u, -34 * u, -7 * u, 10 * u, 7 * u)} fill={solid ?? down(pants, 0.25)} />
				<path d={limb(-34 * u, -7 * u, -58 * u, -3 * u, 7 * u, 5 * u)} fill={solid ?? down(pants, 0.25)} />
				<path d={limb(30 * u, -18 * u, 48 * u + k * 8 * u, -10 * u, 7.5 * u, 5.5 * u)} fill={solid ?? top} />
				<path d={limb(48 * u + k * 8 * u, -10 * u, 61 * u + k * 12 * u, -2 * u, 5 * u, 3.6 * u)} fill={solid ?? skin} />
				<path d={`M${-10 * u} ${-3 * u} L${-9 * u} ${-17 * u} C${6 * u} ${-24 * u} ${24 * u} ${-28 * u} ${36 * u} ${-25 * u} L${38 * u} ${-11 * u} L${22 * u} ${-5 * u} L${14 * u} ${-7 * u} L${6 * u} ${-2 * u} Z`} fill={solid ?? top} />
				<path d={limb(27 * u, -16 * u, 40 * u - k * 8 * u, -7 * u, 7.5 * u, 5.5 * u)} fill={solid ?? up(top, 0.05)} />
				<path d={limb(40 * u - k * 8 * u, -7 * u, 53 * u - k * 10 * u, -1.6 * u, 5 * u, 3.6 * u)} fill={solid ?? skin} />
				<g transform={`translate(${45 * u} ${-24 * u - Math.abs(k) * 2 * u}) rotate(-14)`}>
					<Skull u={u * 0.95} skin={skin} hair={hair} kind={kind} jaw={jaw} eyes={eyes} solid={solid} />
				</g>
			</>
		));
	}

	const a = Math.sin(ph) * 0.32;
	const bob = Math.abs(Math.sin(ph)) * 1.6;
	const leg = (k: number) => {
		const ang = a * k;
		const kx = Math.sin(ang) * 25 + 1.5;
		const ky = -48 - bob + Math.cos(ang) * 24;
		const fx = kx + Math.sin(ang * 0.4 - 0.08) * 24;
		return {kx, ky, fx, fy: -2.6 - bob * 0.2 - Math.max(0, Math.sin(ph * 1) * k) * 1.6};
	};
	const swing = Math.sin(ph * 0.5 + 1) * 3;
	const shx = 10 * lean;
	const shy = -77 - bob;
	const w = Math.min(1.15, wide);
	const legs = (k: number, solid?: string, shade = 0) => {
		const l = leg(k);
		const c = solid ?? down(pants, shade);
		return (
			<>
				<path d={limb(l.kx * u, (l.ky - 3) * u, l.fx * u, (l.fy - 1.5) * u, 8.6 * w * u, 6.6 * w * u)} fill={c} />
				<path d={limb(0, (-48 - bob) * u, l.kx * u, l.ky * u, 12 * w * u, 8.2 * w * u)} fill={c} />
				{solid ? null : <path d={`M${(l.kx - 2.6) * u} ${(l.ky + 1) * u} l${5 * u} ${1.2 * u} M${(l.fx - 2.4) * u} ${(l.fy - 5) * u} l${4.6 * u} ${-0.6 * u}`} stroke={down(pants, 0.55)} strokeWidth={0.8 * u} />}
				<path d={`M${(l.fx - 4) * u} ${(l.fy - 2) * u} L${(l.fx + 3) * u} ${(l.fy - 3) * u} Q${(l.fx + 10) * u} ${(l.fy - 0.6) * u} ${(l.fx + 9.6) * u} ${(l.fy + 2.6) * u} L${(l.fx - 4.4) * u} ${(l.fy + 2.6) * u} Z`} fill={solid ?? shoe} />
			</>
		);
	};
	const arm = (reach: boolean, dx: number, dy: number, solid?: string, shade = 0) => {
		const sx = shx + dx;
		const sy = shy + dy;
		const ex = reach ? sx + 20 : sx + 3;
		const ey = reach ? -66 - bob + dy + swing : -59 - bob - swing * 0.3;
		const hx = reach ? sx + 38 : sx + 7 + swing * 0.7;
		const hy = reach ? -68 - bob + dy + swing * 1.4 : -42 - bob;
		const cut = 0.42 + r(15) * 0.4; // where the sleeve is torn
		const mx = ex + (hx - ex) * cut;
		const my = ey + (hy - ey) * cut;
		return (
			<>
				<path d={limb(ex * u, ey * u, hx * u, hy * u, 5.2 * u, 3.6 * u)} fill={solid ?? down(skin, shade)} />
				<Hand x={hx * u} y={hy * u} a={reach ? 4 + swing * 3 : 78} u={u} c={solid ?? down(skin, shade)} curl={1 + Math.sin(ph * 0.8 + dx) * 0.9} />
				<path d={limb(ex * u, ey * u, mx * u, my * u, 6.6 * u, 6 * u)} fill={solid ?? down(top, shade + 0.1)} />
				{[-2.4, 0, 2.2].map((k, i) => <path key={i} d={limb(mx * u, (my + k) * u, (mx + (hx - ex) * 0.13) * u, (my + k * 1.25 + (hy - ey) * 0.13) * u, 2.4 * u, 0.4 * u)} fill={solid ?? down(top, shade + 0.1)} />)}
				<path d={limb(sx * u, sy * u, ex * u, ey * u, 9 * u, 6.8 * u)} fill={solid ?? down(top, shade)} />
			</>
		);
	};
	const hem = coat ? -31 : -45;
	const flap = Math.sin(ph * 0.9) * 1.6;
	return wrap(
		(solid) => (
			<>
				{arm(arms === 1, -2, 2, solid, 0.34)}
				{legs(1, solid, 0.32)}
				{legs(-1, solid)}
				<path
					d={`M${-9 * wide * u} ${(hem - bob + flap) * u} L${-6 * wide * u} ${(hem + 6 - bob) * u} L${-2.6 * u} ${(hem + 1 - bob) * u} L${1.6 * u} ${(hem + 6.6 - bob - flap) * u} L${4 * u} ${(hem + 0.6 - bob) * u} L${8 * wide * u} ${(hem + 4.6 - bob) * u} L${10.4 * wide * u} ${(hem - 3 - bob) * u} C${11.6 * wide * u} ${(-60 - bob) * u} ${(shx + 9 * wide) * u} ${(-68 - bob) * u} ${(shx + 7 * wide) * u} ${(-79 - bob) * u} C${(shx + 3) * u} ${(-84.5 - bob) * u} ${(shx - 6) * u} ${(-85 - bob) * u} ${(shx - 10 * wide) * u} ${(-80 - bob) * u} C${(-11 * wide) * u} ${(-68 - bob) * u} ${-10 * wide * u} ${(-56 - bob) * u} ${-9 * wide * u} ${(hem - bob + flap) * u} Z`}
					fill={solid ?? top}
				/>
				{solid ? null : (
					<>
						<path data-flat d={`M${(shx * 0.5 - 2) * u} ${(-62 - bob) * u} L${(shx * 0.5 + 3) * u} ${(-66 - bob) * u} L${(shx * 0.5 + 6) * u} ${(-60 - bob) * u} L${(shx * 0.5 + 2) * u} ${(-55 - bob) * u} Z`} fill={down(skin, 0.45)} />
						<path d={`M${(shx * 0.5 - 1) * u} ${(-61.4 - bob) * u} l${5.4 * u} ${-1.4 * u} M${(shx * 0.5) * u} ${(-58.8 - bob) * u} l${4.8 * u} ${-1.2 * u}`} stroke={down(skin, 0.68)} strokeWidth={0.8 * u} />
						<path d={`M${(shx - 5) * u} ${(-81 - bob) * u} C${2 * u} ${(-70 - bob) * u} ${-3 * u} ${(-60 - bob) * u} ${-5 * u} ${(-49 - bob) * u} M${(shx + 3) * u} ${(-76 - bob) * u} C${9 * u} ${(-66 - bob) * u} ${8 * u} ${(-58 - bob) * u} ${7 * u} ${(-50 - bob) * u}`} stroke={down(top, 0.45)} strokeWidth={0.9 * u} fill="none" opacity={0.8} />
						<path data-flat d={`M${(shx - 1) * u} ${(-78 - bob) * u} q${5 * u} ${3 * u} ${4 * u} ${9 * u} q${-3 * u} ${3 * u} ${-5 * u} ${-1 * u} Z`} fill="#2a1012" opacity={0.6} />
					</>
				)}
				<path d={limb((shx - 1) * u, (-80 - bob) * u, (shx + 4) * u, (-87 - bob) * u, 7.6 * u, 6.4 * u)} fill={solid ?? down(skin, 0.25)} />
				<g transform={`translate(${(shx + 6) * u} ${(-91.5 - bob) * u}) rotate(${tilt + Math.sin(ph * 0.7) * 3})`}>
					<Skull u={u * 0.98} skin={skin} hair={hair} kind={kind} jaw={jaw} eyes={eyes} solid={solid} />
				</g>
				{arm(arms !== 2, 0, 0, solid)}
			</>
		),
		Math.sin(ph * 0.5) * 3,
	);
};

/** An infected from straight above, arms out, with the long shadow of a street lamp. */
export const RichTopWalker: React.FC<{x: number; y: number; s: number; frame: number; seed: number}> = ({x, y, s, frame, seed}) => {
	const rot = hash(seed) * 360 + Math.sin(frame / 40 + seed) * 12;
	const sway = Math.sin(frame * 0.09 + seed) * 3;
	const top = TOPS[Math.floor(hash(seed + 3) * TOPS.length)];
	const skin = SKIN[seed % SKIN.length];
	const hair = HAIR[Math.floor(hash(seed + 5) * HAIR.length)];
	const step = Math.sin(frame * 0.12 + seed * 2);
	return (
		<g transform={`translate(${x} ${y})`}>
			<ellipse cx={26 * s} cy={22 * s} rx={46 * s} ry={14 * s} fill="url(#gDark)" transform={`rotate(38)`} />
			<g transform={`rotate(${rot}) scale(${s})`}>
				<Mat dir="left">
					<ellipse cx={-3 + step * 7} cy={-7} rx={10} ry={5} fill="#26262c" />
					<ellipse cx={-3 - step * 7} cy={7} rx={10} ry={5} fill="#26262c" />
					<path d={limb(4, -20, 26 + sway, -15, 9, 6)} fill={top} />
					<path d={limb(4, 20, 24 - sway, 14, 9, 6)} fill={top} />
					<path d={limb(26 + sway, -15, 38 + sway, -12, 5, 5)} fill={skin} />
					<path d={limb(24 - sway, 14, 36 - sway, 11, 5, 5)} fill={skin} />
					<ellipse cx={0} cy={0} rx={12} ry={26} fill={top} />
					<circle cx={7} cy={sway * 0.4} r={10.5} fill={skin} />
					<path d={`M${10} ${-9 + sway * 0.4} A10.5 10.5 0 1 0 ${10} ${9 + sway * 0.4} Q3 0 10 ${-9 + sway * 0.4} Z`} fill={hair} />
				</Mat>
			</g>
		</g>
	);
};

/** Biscuit, a scruffy terrier. pose: lie, sleep, sit, alert. */
export const RichDog: React.FC<{x: number; y: number; s: number; frame: number; pose: string; light?: number}> = ({x, y, s, frame, pose}) => {
	const fur = '#cf9f68';
	const dark = '#8d6238';
	const pale = '#ecd0a4';
	const breath = Math.sin(frame / 14) * 2;
	const wag = pose === 'alert' ? Math.sin(frame / 2.2) * 3 : Math.sin(frame / 5) * 12;
	const blink = frame % 96 < 4;
	const tufts = (pts: [number, number, number][], c: string) => (
		<g stroke={c} strokeWidth={5} strokeLinecap="round" fill="none">
			{pts.map(([a, b, r], i) => (
				<path key={i} d={`M${a} ${b} q${6} ${6} ${2 + r * 0.1} ${r}`} />
			))}
		</g>
	);
	const Head = ({hx, hy, closed}: {hx: number; hy: number; closed: boolean}) => (
		<g transform={`translate(${hx} ${hy})`}>
			<path d="M34 -30 Q58 -62 66 -24 Q66 6 46 12 Z" fill={dark} />
			<path d="M-54 -4 C-58 -42 -22 -56 8 -50 C44 -46 58 -14 48 16 C40 44 0 50 -24 40 C-46 34 -52 16 -54 -4 Z" fill={fur} />
			<path d="M-18 -46 Q-40 -86 -4 -78 Q18 -66 12 -42 Z" fill={dark} transform={pose === 'alert' ? 'rotate(8)' : `rotate(${Math.sin(frame / 37) * 5 - 8})`} />
			<path d="M-44 -2 C-78 -8 -92 8 -88 22 C-82 40 -46 42 -28 32 C-20 20 -28 2 -44 -2 Z" fill={pale} />
			<path d="M-78 26 Q-58 38 -36 28" stroke="#5a3b22" strokeWidth={4} fill="none" strokeLinecap="round" />
			<ellipse data-flat cx={-88} cy={8} rx={10} ry={8} fill="#1a1414" />
			<ellipse data-flat cx={-91} cy={5} rx={3.4} ry={2} fill="#ffffff" opacity={0.7} />
			{closed || blink ? (
				<path d="M-40 -14 q9 7 18 0" stroke="#2a1a12" strokeWidth={4.5} fill="none" strokeLinecap="round" />
			) : (
				<>
					<circle data-flat cx={-30} cy={-14} r={8.4} fill="#1c120e" />
					<circle data-flat cx={-33} cy={-17} r={2.8} fill="#ffffff" />
				</>
			)}
			<path d="M-44 -28 q10 -8 22 -3" stroke={dark} strokeWidth={5} fill="none" strokeLinecap="round" />
			{tufts([[-10, -56, -10], [4, -56, -12], [30, 34, 14], [16, 42, 14], [0, 44, 12]], pale)}
		</g>
	);
	const Collar = ({cx, cy, a}: {cx: number; cy: number; a: number}) => (
		<g transform={`translate(${cx} ${cy}) rotate(${a})`}>
			<path d="M-34 -6 Q0 10 34 -6 L34 6 Q0 22 -34 6 Z" fill="#b5362e" />
			<circle cx={0} cy={17} r={8} fill="#e6c25a" />
		</g>
	);
	if (pose === 'lie' || pose === 'sleep') {
		return (
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<ellipse cx={0} cy={-4} rx={190} ry={26} fill="url(#gDark)" />
				<Mat>
					<path d={`M122 -34 C160 ${-40 + wag} 182 ${-34 + wag} 188 ${-62 + wag}`} stroke={dark} strokeWidth={18} fill="none" strokeLinecap="round" />
					<path d={`M-92 -12 C-96 -76 -40 ${-104 - breath} 28 ${-100 - breath} C96 -98 138 -64 136 -20 C134 -4 -88 -2 -92 -12 Z`} fill={fur} />
					<path d={`M20 ${-98 - breath} C74 ${-98 - breath} 112 -78 120 -52 C84 -60 40 -62 20 ${-98 - breath} Z`} fill={dark} />
					<ellipse cx={92} cy={-24} rx={46} ry={26} fill={fur} />
					<ellipse cx={62} cy={-8} rx={34} ry={10} fill={pale} />
					<ellipse cx={-64} cy={-10} rx={56} ry={13} fill={pale} />
					{tufts([[-20, -22, 14], [4, -20, 14], [30, -20, 12], [118, -60, 12], [132, -40, 12]], '#a97844')}
					<Collar cx={-78} cy={-58} a={62} />
					<Head hx={-112} hy={-56} closed={pose === 'sleep'} />
				</Mat>
			</g>
		);
	}
	const lift = pose === 'alert' ? -10 : 0;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={4} cy={-2} rx={130} ry={20} fill="url(#gDark)" />
			<Mat>
				<path d={`M66 -30 C104 ${-44 + wag} 112 ${-86 + wag} 96 ${-120 + wag}`} stroke={dark} strokeWidth={18} fill="none" strokeLinecap="round" />
				<path d={`M-58 -24 C-70 -90 -52 ${-150 + lift} -10 ${-158 + lift} C46 ${-150 + lift} 92 -84 84 -22 C80 -4 -52 -4 -58 -24 Z`} fill={fur} />
				<path d={`M-52 -40 C-62 -96 -44 ${-138 + lift} -20 ${-142 + lift} C-10 -100 -14 -60 -22 -20 Z`} fill={pale} />
				<ellipse cx={58} cy={-32} rx={38} ry={34} fill={fur} />
				<path d="M-54 -64 C-58 -30 -54 -10 -58 0 L-28 0 C-26 -20 -24 -50 -22 -66 Z" fill={fur} />
				<path d="M-20 -60 C-20 -30 -18 -12 -20 0 L10 0 C10 -20 12 -44 10 -60 Z" fill={dark} />
				<ellipse cx={-44} cy={-3} rx={22} ry={8} fill={pale} />
				<ellipse cx={-6} cy={-3} rx={20} ry={8} fill={pale} />
				<ellipse cx={62} cy={-5} rx={36} ry={10} fill={pale} />
				{tufts([[-34, -118 + lift, 16], [-26, -98, 16], [-34, -78, 14], [70, -80, 14], [78, -60, 12]], '#a97844')}
				<Collar cx={-34} cy={-146 + lift} a={12} />
				<Head hx={-40} hy={-184 + lift} closed={false} />
			</Mat>
		</g>
	);
};

type Look = {body: string; skin: string; legs: string; hair: string};
const LOOKS: Record<string, Look> = {
	okafor: {body: '#7a5470', skin: '#8a5a42', legs: '#3c3348', hair: '#c9c5bd'},
	leo: {body: '#46608f', skin: '#8a5a42', legs: '#2c3a58', hair: '#1c1614'},
	dev: {body: '#33466e', skin: '#7a4c38', legs: '#232c42', hair: '#17120f'},
	ava: {body: '#94404f', skin: '#d6a27e', legs: '#343846', hair: '#5a3622'},
};
/** A face from the front, worn out and worried; (0, 0) is its middle. */
export const Face: React.FC<{who: string; f: number; scared?: boolean}> = ({who, f, scared = true}) => {
	const l = LOOKS[who] ?? LOOKS.okafor;
	const blink = (f + who.length * 17) % 84 < 4;
	const gx = Math.sin(f / 33) * 2.6;
	const old = who === 'okafor';
	return (
		<g>
			{who === 'ava' ? <path d={`M38 -30 C78 -34 ${74 + Math.sin(f / 11) * 5} 20 ${62 + Math.sin(f / 11) * 7} 62 C54 40 50 10 34 -4 Z`} fill={l.hair} /> : null}
			<ellipse cx={-46} cy={4} rx={8} ry={12} fill={down(l.skin, 0.2)} />
			<ellipse cx={46} cy={4} rx={8} ry={12} fill={down(l.skin, 0.2)} />
			<path d="M-46 -12 C-48 -52 48 -52 46 -12 C47 20 34 52 0 54 C-34 52 -47 20 -46 -12 Z" fill={l.skin} />
			<path data-flat d="M4 -48 C40 -46 48 -24 46 -6 C47 22 34 52 2 54 C22 34 24 -10 4 -48 Z" fill="#000" opacity={0.18} />
			{[-18, 18].map((x) =>
				blink ? (
					<path key={x} d={`M${x - 9} -2 q9 5 18 0`} stroke="#22130e" strokeWidth={3.4} fill="none" strokeLinecap="round" />
				) : (
					<g key={x}>
						<ellipse data-flat cx={x} cy={-3} rx={10} ry={7} fill="#f3eee4" />
						<circle data-flat cx={x + gx} cy={-2.5} r={5} fill="#2a1a12" />
						<circle data-flat cx={x + gx - 1.6} cy={-4.6} r={1.6} fill="#fff" />
						<path d={`M${x - 11} -6 q11 -8 22 0`} stroke="#22130e" strokeWidth={3} fill="none" />
					</g>
				),
			)}
			<path d={scared ? 'M-30 -18 Q-20 -25 -9 -21 M30 -18 Q20 -25 9 -21' : 'M-30 -20 Q-20 -24 -9 -19 M30 -20 Q20 -24 9 -19'} stroke={old ? '#a9a59d' : l.hair} strokeWidth={4.6} fill="none" strokeLinecap="round" />
			<path d="M-1 0 Q-6 14 -5 18 Q0 22 6 18" stroke={down(l.skin, 0.4)} strokeWidth={3} fill="none" strokeLinecap="round" />
			<path d="M-13 34 Q0 29 13 34" stroke={down(l.skin, 0.6)} strokeWidth={4} fill="none" strokeLinecap="round" />
			{old ? <path d="M-32 10 q6 5 12 3 M32 10 q-6 5 -12 3 M-20 26 q-5 6 -4 12 M20 26 q5 6 4 12" stroke={down(l.skin, 0.32)} strokeWidth={2.4} fill="none" strokeLinecap="round" /> : null}
			{who === 'okafor' ? (
				<>
					<circle cx={0} cy={-62} r={23} fill={l.hair} />
					<path d="M-50 -2 C-58 -58 -20 -66 0 -64 C24 -66 58 -58 50 -2 C44 -30 22 -40 0 -40 C-22 -40 -44 -30 -50 -2 Z" fill={l.hair} />
					<path d="M-40 -36 Q-20 -56 0 -52 M40 -36 Q20 -56 0 -52" stroke="#a29d94" strokeWidth={2.6} fill="none" />
				</>
			) : who === 'leo' ? (
				<>
					<path d="M-40 -30 C-30 -46 30 -46 40 -30 C30 -36 -30 -36 -40 -30 Z" fill={l.hair} />
					<path d="M-62 40 C-84 -70 -40 -86 0 -86 C40 -86 84 -70 62 40 L46 34 C56 -20 44 -50 0 -50 C-44 -50 -56 -20 -46 34 Z" fill={l.body} />
				</>
			) : who === 'dev' ? (
				<>
					<path d="M-50 -22 C-54 -74 54 -74 50 -22 Z" fill="#26345a" />
					<path d="M-52 -24 C-30 -34 30 -34 60 -20 C30 -12 -30 -14 -52 -24 Z" fill="#1a2440" />
					<path d="M-9 -52 L0 -58 L9 -52 L7 -40 L0 -36 L-7 -40 Z" fill="#d6b24a" />
				</>
			) : (
				<path d="M-50 6 C-58 -56 -22 -64 4 -62 C36 -62 56 -46 49 4 C44 -20 26 -34 -6 -38 C-24 -34 -42 -20 -50 6 Z" fill={l.hair} />
			)}
		</g>
	);
};

/** A person sitting, hands on their knees. who: okafor, leo, dev or ava. */
export const RichSitter: React.FC<{x: number; y: number; s: number; frame: number; who: string}> = ({x, y, s, frame, who}) => {
	const b = Math.sin(frame / 18) * 2.4;
	const l = LOOKS[who] ?? LOOKS.okafor;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={30} cy={126} rx={170} ry={22} fill="url(#gDark)" />
			<Mat dir="left">
				<path d="M-58 -20 L-62 40 C-20 56 40 50 92 44 L104 128 L150 128 L146 12 C120 -20 30 -30 -58 -20 Z" fill={l.legs} />
				<path d="M-60 6 C-30 24 20 34 70 32 L74 128 L118 128 L116 20 C90 -16 0 -22 -60 6 Z" fill={up(l.legs, 0.1)} />
				<path d="M70 122 L126 122 Q140 128 138 140 L68 140 Z M102 122 L156 122 Q170 128 168 140 L104 140 Z" fill="#23232a" />
				<path d={`M-72 14 C-90 -90 -84 -160 -46 ${-184 + b} C-20 ${-196 + b} 20 ${-196 + b} 46 ${-184 + b} C84 -160 90 -80 74 14 C30 28 -30 28 -72 14 Z`} fill={l.body} />
				<path d={`M-20 ${-190 + b} L0 ${-160 + b} L20 ${-190 + b} Z`} fill={down(l.skin, 0.25)} />
				<path d={`M-34 -60 C-20 -30 -24 -10 -30 12 M36 -70 C24 -36 28 -10 32 12 M-4 -150 L-2 14`} stroke={down(l.body, 0.42)} strokeWidth={4} fill="none" opacity={0.75} />
				<path d={limb(-62, -150 + b, -66, -62, 40, 34)} fill={up(l.body, 0.05)} />
				<path d={limb(-66, -62, 14, -20, 32, 24)} fill={up(l.body, 0.05)} />
				<path d={limb(62, -150 + b, 80, -62, 40, 34)} fill={down(l.body, 0.14)} />
				<path d={limb(80, -62, 46, -8, 32, 24)} fill={down(l.body, 0.14)} />
				<ellipse cx={26} cy={-14} rx={20} ry={14} fill={l.skin} />
				<ellipse cx={44} cy={-4} rx={20} ry={14} fill={down(l.skin, 0.12)} />
				<path d={limb(0, -192 + b, 0, -206 + b, 34, 32)} fill={down(l.skin, 0.3)} />
				<g transform={`translate(0 ${-240 + b}) rotate(${Math.sin(frame / 44) * 2.5})`}>
					<Face who={who} f={frame} />
				</g>
			</Mat>
		</g>
	);
};
export const swayK = (f: number) => clamp(0.5 + 0.5 * Math.sin(f / 20));
