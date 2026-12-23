import React, {createContext} from 'react';
import {AbsoluteFill, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/NotoColorEmoji';

// The rich look (since 2026-12-24): a lit stage with depth behind everything, objects that stand on a podium with
// shadow and glow, bevelled cards, 3D lettering and real reveal effects. Switched by `gfx` in the props
// (scripts/snack.py gfx_for): 1 is the flat look (Snack.tsx, Quiz.tsx), 2 is this one.
export const Gfx = createContext(1);

export const W = 1080;
export const H = 1920;
export const HORIZON = 1090; // where the stage floor begins
export const INK = '#1f1b3a';
export const GREEN = '#22C55E';
export const RED = '#EF4444';
export type Theme = {a: string; b: string; accent: string};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const mix = (a: string, b: string, t: number) => interpolateColors(clamp(t), [0, 1], [a, b]);
export const up = (c: string, t: number) => mix(c, '#ffffff', t);
export const down = (c: string, t: number) => mix(c, '#05030f', t);

// The system emoji on the render machine are small bitmaps, blurred when they are shown big. This is the same Noto set
// as vectors: sharp at any size. Loaded only when the rich look is used.
let emojiFont: string | null = null;
export const emojiFamily = () => {
	if (!emojiFont) emojiFont = loadFont('normal', {weights: ['400'], subsets: ['emoji'], ignoreTooManyRequestsWarning: true}).fontFamily;
	return `"${emojiFont}", "Noto Color Emoji", "Apple Color Emoji", sans-serif`;
};

/** An emoji as an object: a thick edge, a soft glow behind it and light from above. */
export const Obj: React.FC<{e: string; size: number; glow?: string | null; style?: React.CSSProperties; depth?: number}> = ({e, size, glow, style, depth}) => {
	const d = depth ?? Math.max(2, Math.round(size / 60));
	return (
		<span style={{position: 'relative', display: 'inline-flex', width: size * 1.18, height: size * 1.12, alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
			{glow ? <span style={{position: 'absolute', left: '50%', top: '50%', width: size * 2, height: size * 2, marginLeft: -size, marginTop: -size, borderRadius: '50%', background: `radial-gradient(circle, ${glow}aa 0%, ${glow}44 32%, ${glow}00 68%)`}} /> : null}
			<span style={{position: 'relative', fontFamily: emojiFamily(), fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', filter: `drop-shadow(0 ${d}px 0 rgba(20,12,50,0.55)) drop-shadow(0 ${d}px 0 rgba(20,12,50,0.4)) drop-shadow(0 ${d * 4}px ${d * 4}px rgba(0,0,0,0.38)) brightness(1.04) saturate(1.08)`, ...style}}>{e}</span>
		</span>
	);
};

/** Lettering with a bevelled edge; `size` sets how thick. */
export const lettering = (size: number, color = '#ffffff', edge = '#4b3f8f'): React.CSSProperties => {
	const n = Math.max(3, Math.round(size / 16));
	const light = mix(color, edge, 0.35);
	return {
		color,
		textShadow: [...Array.from({length: n}, (_, i) => `0 ${i + 1}px 0 ${i < n / 2 ? light : edge}`), `0 ${n + 6}px ${Math.round(size / 5)}px rgba(0,0,0,0.5)`].join(', '),
	};
};

/** A thick, glossy card. */
export const slab = (color = '#ffffff', depth = 14): React.CSSProperties => ({
	background: `linear-gradient(176deg, ${up(color, 0.35)} 0%, ${color} 45%, ${down(color, 0.09)} 100%)`,
	boxShadow: `inset 0 4px 0 rgba(255,255,255,0.85), inset 0 -8px 14px rgba(20,12,50,0.12), 0 ${depth}px 0 ${down(color, 0.36)}, 0 ${depth + 3}px 0 rgba(10,6,30,0.35), 0 ${depth * 2.4}px ${depth * 2.6}px rgba(0,0,0,0.42)`,
});
/** A pane of glass on the stage. */
export const glass = (tint = 'rgba(255,255,255,0.2)'): React.CSSProperties => ({
	background: `linear-gradient(170deg, rgba(255,255,255,0.34) 0%, ${tint} 34%, rgba(255,255,255,0.09) 100%), rgba(16,10,48,0.52)`,
	boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.65), inset 0 0 0 2px rgba(255,255,255,0.2), 0 20px 36px rgba(0,0,0,0.4)',
});

/** Turning rays of light, for a big moment. */
export const Rays: React.FC<{x: number; y: number; r?: number; color?: string; opacity?: number; speed?: number; n?: number}> = ({x, y, r = 900, color = '#ffffff', opacity = 0.3, speed = 0.4, n = 14}) => {
	const f = useCurrentFrame();
	const id = `ray${Math.round(x)}${Math.round(y)}${color.slice(1)}`;
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity, overflow: 'visible'}}>
			<defs>
				<radialGradient id={id} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={r}>
					<stop offset="0%" stopColor={color} stopOpacity={0.95} />
					<stop offset="55%" stopColor={color} stopOpacity={0.35} />
					<stop offset="100%" stopColor={color} stopOpacity={0} />
				</radialGradient>
			</defs>
			<g transform={`translate(${x} ${y}) rotate(${f * speed})`}>
				{Array.from({length: n}, (_, i) => {
					const a = (i / n) * Math.PI * 2;
					const w = Math.PI / n / 1.25;
					return <path key={i} d={`M0 0 L${Math.cos(a - w) * r} ${Math.sin(a - w) * r} L${Math.cos(a + w) * r} ${Math.sin(a + w) * r} Z`} fill={`url(#${id})`} />;
				})}
			</g>
		</svg>
	);
};

/** Confetti that is thrown at frame `at` and falls. */
export const Confetti: React.FC<{at: number; x: number; y: number; n?: number; power?: number}> = ({at, x, y, n = 60, power = 1}) => {
	const f = useCurrentFrame();
	const t = f - at;
	if (t < 0 || t > 75) return null;
	const colors = ['#FACC15', '#22D3EE', '#ffffff', '#F472B6', '#4ADE80', '#A78BFA'];
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			{Array.from({length: n}, (_, i) => {
				const a = -Math.PI / 2 + (hash(i + at) - 0.5) * 2.9;
				const v = (16 + hash(i * 5 + at) * 34) * power;
				const drag = (1 - Math.exp(-t * 0.055)) / 0.055;
				const px = x + Math.cos(a) * v * drag + Math.sin(t / 6 + i) * 10;
				const py = y + Math.sin(a) * v * drag + 0.42 * t * t;
				const s = 0.7 + hash(i + 3) * 0.9;
				const turn = Math.cos(t / 4 + i * 1.3); // it flutters: narrow, then wide
				const c = colors[i % colors.length];
				return (
					<g key={i} transform={`translate(${px} ${py}) rotate(${t * (6 + hash(i) * 10) + i * 40}) scale(${s} ${s * (0.25 + 0.75 * Math.abs(turn))})`} opacity={clamp((75 - t) / 16)}>
						{i % 4 === 0 ? <circle r={9} fill={turn > 0 ? c : down(c, 0.25)} /> : <rect x={-12} y={-8} width={24} height={16} rx={3} fill={turn > 0 ? c : down(c, 0.25)} />}
					</g>
				);
			})}
		</svg>
	);
};

/** A round podium; the object stands on its top at y. */
export const Podium: React.FC<{x: number; y: number; w: number; theme: Theme; shadow?: number; h?: number}> = ({x, y, w, theme, shadow = 1, h = 74}) => {
	const f = useCurrentFrame();
	const ry = w * 0.13;
	const id = `pod${Math.round(x)}${Math.round(w)}`;
	const top = up(mix(theme.a, theme.b, 0.5), 0.55);
	const side = mix(theme.a, theme.b, 0.5);
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<defs>
				<linearGradient id={`${id}s`}><stop offset="0%" stopColor={down(side, 0.45)} /><stop offset="28%" stopColor={up(side, 0.38)} /><stop offset="62%" stopColor={side} /><stop offset="100%" stopColor={down(side, 0.6)} /></linearGradient>
				<radialGradient id={`${id}t`} cx="50%" cy="40%"><stop offset="0%" stopColor={up(top, 0.65)} /><stop offset="100%" stopColor={top} /></radialGradient>
				<radialGradient id={`${id}d`}><stop offset="0%" stopColor="#05030f" stopOpacity={0.62} /><stop offset="100%" stopColor="#05030f" stopOpacity={0} /></radialGradient>
				<radialGradient id={`${id}g`}><stop offset="0%" stopColor={theme.accent} stopOpacity={0.5} /><stop offset="100%" stopColor={theme.accent} stopOpacity={0} /></radialGradient>
			</defs>
			<ellipse cx={x} cy={y + h + ry * 0.7} rx={w * 0.8} ry={ry * 1.9} fill={`url(#${id}d)`} />
			<ellipse cx={x} cy={y + h + ry * 0.4} rx={w * 0.86} ry={ry * 2} fill={`url(#${id}g)`} opacity={0.55 + 0.2 * Math.sin(f / 12)} />
			<path d={`M${x - w / 2} ${y} V${y + h} A${w / 2} ${ry} 0 0 0 ${x + w / 2} ${y + h} V${y} Z`} fill={`url(#${id}s)`} />
			<path d={`M${x - w / 2} ${y + h * 0.5} A${w / 2} ${ry} 0 0 0 ${x + w / 2} ${y + h * 0.5}`} stroke={theme.accent} strokeWidth={h * 0.13} fill="none" />
			<path d={`M${x - w / 2} ${y + h * 0.46} A${w / 2} ${ry} 0 0 0 ${x + w / 2} ${y + h * 0.46}`} stroke="#ffffff" strokeWidth={2.5} fill="none" opacity={0.7} />
			<ellipse cx={x} cy={y} rx={w / 2} ry={ry} fill={`url(#${id}t)`} />
			<ellipse cx={x} cy={y} rx={w / 2 - 3} ry={ry - 2} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.75} />
			<ellipse cx={x} cy={y} rx={w * 0.3 * (0.6 + 0.4 * shadow)} ry={ry * 0.6 * (0.6 + 0.4 * shadow)} fill={`url(#${id}d)`} opacity={0.5 + 0.5 * shadow} />
		</svg>
	);
};

/** A countdown ring with ticks. `left` runs 1 -> 0. */
export const Ring: React.FC<{size: number; left: number; label: React.ReactNode; color: string; done?: boolean; font: string}> = ({size, left, label, color, done, font}) => {
	const f = useCurrentFrame();
	const c = done ? GREEN : left < 0.34 ? RED : color;
	const r = 66;
	const len = 2 * Math.PI * r;
	return (
		<div style={{position: 'relative', width: size, height: size, borderRadius: '50%', ...slab('#ffffff', 10), transform: left < 0.34 && !done ? `rotate(${Math.sin(f * 1.6) * 3}deg)` : undefined}}>
			<svg width={size} height={size} viewBox="-84 -84 168 168" style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 24}, (_, i) => <path key={i} d="M0 -80 V-76" stroke={INK} strokeWidth={i % 6 ? 1.6 : 3.4} opacity={0.35} transform={`rotate(${i * 15})`} />)}
				<circle r={r} fill="none" stroke="#dcd9ee" strokeWidth={15} />
				<circle r={r} fill="none" stroke={c} strokeWidth={15} strokeLinecap="round" strokeDasharray={`${len * (done ? 1 : left)} ${len}`} transform="rotate(-90)" />
				<circle r={r + 3.6} fill="none" stroke="#ffffff" strokeWidth={2.4} opacity={0.6} strokeDasharray={`${(len + 22) * (done ? 1 : left)} ${len * 2}`} transform="rotate(-90)" />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontSize: size * 0.5, color: INK}}>{label}</div>
		</div>
	);
};

/** Springs in from a frame, but is already visible on frame 0 when `at` is 0 (the first picture must not be empty). */
export const Pop: React.FC<{at: number; children?: React.ReactNode; style?: React.CSSProperties; from?: 'scale' | 'left' | 'right' | 'below'}> = ({at, children, style, from = 'scale'}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s0 = spring({frame: f - at, fps, config: {damping: 12, stiffness: 160}});
	const s = at <= 0 ? 0.92 + 0.08 * s0 : s0;
	const t = from === 'scale' ? `scale(${s})` : from === 'below' ? `translateY(${(1 - s) * 160}px)` : `translateX(${(1 - s) * (from === 'left' ? -500 : 500)}px) rotate(${(1 - s) * (from === 'left' ? -6 : 6)}deg)`;
	return <div style={{transform: t, opacity: clamp(s * 2), ...style}}>{children}</div>;
};

/** The mascot as a soft, shaded object. */
export const RichBrain: React.FC<{size: number; blink?: number}> = ({size, blink = 1}) => {
	const id = `rb${Math.round(size)}`;
	return (
		<svg width={size} height={size * 0.86} viewBox="0 0 120 103" style={{overflow: 'visible', filter: `drop-shadow(0 ${size / 40}px 0 #a02a5c) drop-shadow(0 ${size / 16}px ${size / 16}px rgba(0,0,0,0.4))`}}>
			<defs>
				<mask id={`${id}m`}><rect x={-10} y={-10} width={140} height={130} fill="#fff" /><circle cx={104} cy={18} r={15} fill="#000" /><circle cx={114} cy={36} r={11} fill="#000" /></mask>
				<radialGradient id={`${id}l`} cx="36%" cy="26%" r="80%"><stop offset="0%" stopColor="#ffd3e4" /><stop offset="45%" stopColor="#ff8fb8" /><stop offset="100%" stopColor="#d8487f" /></radialGradient>
				<radialGradient id={`${id}c`} cx="45%" cy="35%"><stop offset="0%" stopColor="#ffa9c9" /><stop offset="80%" stopColor="#ff8fb8" stopOpacity={0.9} /><stop offset="100%" stopColor="#ff8fb8" stopOpacity={0} /></radialGradient>
			</defs>
			<g mask={`url(#${id}m)`}>
				<g fill={`url(#${id}l)`} stroke="#c23a72" strokeWidth={2.6}><circle cx={36} cy={46} r={28} /><circle cx={84} cy={46} r={28} /><circle cx={60} cy={32} r={28} /><circle cx={46} cy={68} r={26} /><circle cx={74} cy={68} r={26} /></g>
				<circle cx={60} cy={54} r={34} fill={`url(#${id}c)`} />
				<path d="M60 22 Q52 40 60 50" stroke="#c23a72" strokeWidth={3.6} fill="none" strokeLinecap="round" />
				<path d="M28 40 Q38 36 40 46 M80 34 Q90 32 92 42 M22 56 Q30 60 32 54 M88 60 Q94 64 98 58" stroke="#c23a72" strokeWidth={3} fill="none" strokeLinecap="round" />
				<path d="M20 36 Q26 22 40 20 M50 12 Q60 6 70 10" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.65} />
			</g>
			{[47, 73].map((x) => <g key={x}><ellipse cx={x} cy={60} rx={8.4} ry={10.4 * blink} fill="#fff" /><ellipse cx={x + 0.6} cy={61} rx={5.8} ry={7.8 * blink} fill={INK} /><circle cx={x + 2.6} cy={57.4} r={2.4} fill="#fff" opacity={blink > 0.5 ? 1 : 0} /></g>)}
			<path d="M51 74 Q60 85 69 74 Q60 78 51 74 Z" fill="#7a1840" stroke="#7a1840" strokeWidth={2.4} strokeLinejoin="round" />
			<ellipse cx={36} cy={73} rx={6.5} ry={4.2} fill="#ff4f93" opacity={0.6} /><ellipse cx={84} cy={73} rx={6.5} ry={4.2} fill="#ff4f93" opacity={0.6} />
		</svg>
	);
};
export const blinkAt = (frame: number) => {
	const p = frame % 96;
	return p < 4 ? Math.abs(p - 2) / 2 + 0.1 : 1;
};

export {AbsoluteFill};

// Average letter width of the headline fonts, in em (a little generous: too small is better than off the screen).
const WIDE: Record<string, number> = {bungee: 0.76, archivo: 0.68, marker: 0.66, elite: 0.62, righteous: 0.62, fredoka: 0.58, lilita: 0.55, oswald: 0.53, bangers: 0.52, anton: 0.48, bebas: 0.43};
/** The biggest size (up to `max`) at which `text` fits a box, wrapped at spaces. */
export const fit = (text: string, font: string, max: number, width: number, height: number) => {
	const em = WIDE[font] ?? 0.62;
	for (let size = max; size > 40; size -= 4) {
		const room = Math.floor(width / (size * em));
		let lines = 1;
		let used = 0;
		let ok = true;
		for (const w of text.split(/\s+/)) {
			if (w.length > room) ok = false;
			if (used && used + 1 + w.length > room) {
				lines++;
				used = w.length;
			} else used += (used ? 1 : 0) + w.length;
		}
		if (ok && lines * size * 1.08 <= height) return size;
	}
	return 40;
};
