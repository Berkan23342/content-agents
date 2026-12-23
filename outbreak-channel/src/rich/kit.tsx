import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, H, W, clamp, flicker, hash, lerp} from '../art';

// The rich look of Outbreak Diary (gfx 2, scripts/diary.py RICH_FROM). A scene is painted in its own, fairly light
// colours; then <Lights> multiplies the whole picture by a light map (a dark ambient colour with pools of light in it)
// and adds the glow of the lamps. So one drawing works by day, by candle and in the dark.
export const Gfx = createContext(1);
/** True while Diary.tsx shows the scene mirrored. */
export const Mirrored = createContext(false);
/** Words in a scene that may be mirrored (FLIPPABLE): they turn themselves back so they can still be read. Needs a middle anchor. */
export const Word: React.FC<React.SVGProps<SVGTextElement>> = (p) => {
	const m = useContext(Mirrored);
	return <g transform={m ? `translate(${2 * Number(p.x)} 0) scale(-1 1)` : undefined}><text textAnchor="middle" {...(p as object)} /></g>;
};
/** Where the torch points, in the scene's own coordinates (Diary.tsx BeatView), or null. */
export const TorchAt = createContext<{x: number; y: number; s: number} | null>(null);

export type SceneProps = {p: Record<string, unknown>; f: number; s?: number; place?: number};
export const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
export const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
export const list = (v: unknown) => (Array.isArray(v) ? (v as unknown[]).map(String) : []);

// ---------------------------------------------------------------- colour
const rgb = (c: string) => {
	const h = c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1, 7);
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
export const mix = (a: string, b: string, t: number) => {
	const [x, y] = [rgb(a), rgb(b)];
	return '#' + x.map((v, i) => Math.round(clamp(lerp(v, y[i], t), 0, 255)).toString(16).padStart(2, '0')).join('');
};
export const up = (c: string, k = 0.2) => mix(c, '#ffffff', k);
export const down = (c: string, k = 0.3) => mix(c, '#04060c', k);

// ---------------------------------------------------------------- material: every flat fill inside becomes a soft gradient
const SHAPES = new Set(['rect', 'path', 'polygon', 'ellipse', 'circle']);
type Dir = 'down' | 'right' | 'left';
const AXIS: Record<Dir, object> = {down: {x1: 0.1, y1: 0, x2: 0, y2: 1}, right: {x1: 1, y1: 0.1, x2: 0, y2: 0.5}, left: {x1: 0, y1: 0.1, x2: 1, y2: 0.5}};
type El = React.ReactElement<{fill?: string; children?: React.ReactNode; 'data-flat'?: boolean}>;
const paint = (node: React.ReactNode, used: Set<string>, dir: Dir): React.ReactNode =>
	React.Children.map(node, (c) => {
		if (!React.isValidElement(c)) return c;
		const el = c as El;
		const host = typeof el.type === 'string';
		if ((!host && el.type !== React.Fragment) || el.props['data-flat']) return el;
		const kids = el.props.children === undefined ? undefined : paint(el.props.children, used, dir);
		const fill = el.props.fill;
		if (host && fill && (el.type === 'g' || SHAPES.has(el.type as string)) && /^#[0-9a-f]{6}$/i.test(fill)) {
			used.add(fill);
			return React.cloneElement(el, {fill: `url(#m${dir}${fill.slice(1)})`}, kids);
		}
		return kids === undefined ? el : React.cloneElement(el, {}, kids);
	});
/** Everything drawn directly inside gets light on one side and shade on the other. data-flat on an element keeps it flat. */
export const Mat: React.FC<{children: React.ReactNode; dir?: Dir; k?: number}> = ({children, dir = 'down', k = 1}) => {
	const used = new Set<string>();
	const out = paint(children, used, dir);
	return (
		<>
			<defs>
				{[...used].map((c) => (
					<linearGradient key={c} id={`m${dir}${c.slice(1)}`} {...AXIS[dir]}>
						<stop offset="0%" stopColor={up(c, 0.16 * k)} />
						<stop offset="45%" stopColor={c} />
						<stop offset="100%" stopColor={down(c, 0.42 * k)} />
					</linearGradient>
				))}
			</defs>
			{out}
		</>
	);
};

export const Svg: React.FC<{children: React.ReactNode; dir?: Dir}> = ({children, dir}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
		<RichDefs />
		<Mat dir={dir}>{children}</Mat>
	</svg>
);

const soft = (id: string, c: string, a: number) => (
	<radialGradient key={id} id={id}>
		<stop offset="0%" stopColor={c} stopOpacity={a} />
		<stop offset="45%" stopColor={c} stopOpacity={a * 0.42} />
		<stop offset="100%" stopColor={c} stopOpacity={0} />
	</radialGradient>
);
const lin = (id: string, stops: [number, string, number][], x2 = 0, y2 = 1) => (
	<linearGradient key={id} id={id} x1={0} y1={0} x2={x2} y2={y2}>
		{stops.map(([o, c, a], i) => (
			<stop key={i} offset={`${o}%`} stopColor={c} stopOpacity={a} />
		))}
	</linearGradient>
);
export const RichDefs: React.FC = () => (
	<defs>
		{soft('gWarm', '#ffc878', 0.95)}
		{soft('gCool', '#a9c6ff', 0.8)}
		{soft('gFire', '#ff7a2a', 0.95)}
		{soft('gRed', '#ff3020', 0.9)}
		{soft('gGreen', '#48f08c', 0.8)}
		{soft('gWhite', '#ffffff', 0.9)}
		{soft('gDark', '#000000', 0.75)}
		{soft('gMist', '#8fa2c8', 0.5)}
		{soft('gSmoke', '#10131c', 0.75)}
		{soft('gSmokeLit', '#5b3a34', 0.6)}
		{lin('richSky', [[0, '#050a1a', 1], [38, '#122046', 1], [70, '#2b4070', 1], [100, '#5a6f96', 1]])}
		{lin('burnSky', [[0, '#070816', 1], [40, '#1c1c3c', 1], [72, '#5a3140', 1], [100, '#c06a3c', 1]])}
		{lin('fadeDown', [[0, '#ffffff', 0.55], [100, '#ffffff', 0]])}
		{lin('beamWarm', [[0, '#ffe2a6', 0.7], [100, '#ffe2a6', 0]])}
		{lin('beamCool', [[0, '#cfe0ff', 0.55], [100, '#cfe0ff', 0]])}
		{lin('shadeUp', [[0, '#000000', 0], [100, '#000000', 0.75]])}
		{lin('shadeDown', [[0, '#000000', 0.75], [100, '#000000', 0]])}
		{lin('glass', [[0, '#cfe2ff', 0.3], [35, '#cfe2ff', 0.04], [55, '#cfe2ff', 0.16], [100, '#cfe2ff', 0.02]], 1, 1)}
		{lin('floorGloss', [[0, '#ffffff', 0.35], [100, '#ffffff', 0]])}
	</defs>
);

// ---------------------------------------------------------------- light
export type Lamp = {x: number; y: number; r: number; c?: string; k?: number; ry?: number; bloom?: number};
const rgba = (c: string, a: number) => `rgba(${rgb(c).join(',')},${clamp(a).toFixed(3)})`;
/** The light map: ambient colour everywhere, a pool around each lamp. bloom: the lamp's own glow on top. */
export const Lights: React.FC<{ambient: string; lamps?: Lamp[]; vignette?: number}> = ({ambient: base, lamps: own = [], vignette = 0.2}) => {
	const torch = useContext(TorchAt);
	// phones are watched in daylight: never let the dark parts fall to black
	const ambient = mix(base, '#9fb0e0', 0.24);
	const lamps = torch ? [...own, {x: torch.x, y: torch.y, r: 430 / torch.s, c: '#fff2d2', k: 1, bloom: 0.1}] : own;
	const pool = (l: Lamp) => `radial-gradient(ellipse ${l.r}px ${l.ry ?? l.r}px at ${l.x}px ${l.y}px, ${rgba(l.c ?? '#fff0d0', l.k ?? 1)} 0%, ${rgba(l.c ?? '#fff0d0', (l.k ?? 1) * 0.62)} 30%, ${rgba(l.c ?? '#fff0d0', (l.k ?? 1) * 0.2)} 65%, ${rgba(l.c ?? '#fff0d0', 0)} 100%)`;
	const glow = lamps.filter((l) => (l.bloom ?? 0.25) > 0);
	return (
		<>
			<AbsoluteFill style={{backgroundColor: ambient, backgroundImage: lamps.map(pool).join(', ') || undefined, backgroundBlendMode: lamps.map(() => 'screen').join(', ') || undefined, mixBlendMode: 'multiply'}} />
			{glow.length ? (
				<AbsoluteFill
					style={{
						backgroundImage: glow.map((l) => `radial-gradient(ellipse ${l.r * 0.62}px ${(l.ry ?? l.r) * 0.62}px at ${l.x}px ${l.y}px, ${rgba(l.c ?? '#fff0d0', (l.k ?? 1) * (l.bloom ?? 0.25))} 0%, ${rgba(l.c ?? '#fff0d0', (l.k ?? 1) * (l.bloom ?? 0.25) * 0.3)} 35%, ${rgba(l.c ?? '#fff0d0', 0)} 100%)`).join(', '),
						mixBlendMode: 'screen',
					}}
				/>
			) : null}
			{vignette ? <AbsoluteFill style={{background: `radial-gradient(ellipse 760px 1240px at 540px 900px, rgba(0,0,0,0) 45%, rgba(0,0,8,${vignette}) 100%)`}} /> : null}
		</>
	);
};

/** Dirt, scratches and stains over every surface (public/tex/grunge.jpg, drawn by us with noise). */
export const Grunge: React.FC<{k?: number}> = ({k = 0.5}) => (
	<Img src={staticFile('tex/grunge.jpg')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, mixBlendMode: 'overlay', opacity: k * 0.7}} />
);

/** A lamp level 0..1 from a scene's light setting. */
export const level = (light: string, f: number, seed: number) => (light === 'on' ? 1 : light === 'off' ? 0 : flicker(f, seed, 0.72));

// ---------------------------------------------------------------- air
/** Soft banks of mist drifting sideways between y and y + h. */
export const Mist: React.FC<{f: number; y: number; h: number; k?: number; n?: number; seed?: number; fill?: string}> = ({f, y, h, k = 0.6, n = 6, seed = 0, fill = 'url(#gMist)'}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const w = 700 + hash(i + seed) * 700;
			const x = ((hash(i + seed + 5) * 2400 + f * (0.5 + hash(i + seed + 2) * 1.1)) % 2400) - 660;
			return <ellipse key={i} cx={x} cy={y + hash(i + seed + 9) * h} rx={w / 2} ry={h * (0.35 + hash(i + 4) * 0.35)} fill={fill} opacity={k} />;
		})}
	</g>
);

/** Dust floating in the light. */
export const Motes: React.FC<{f: number; n?: number; x?: number; y?: number; w?: number; h?: number; c?: string; k?: number}> = ({f, n = 40, x = 0, y = 0, w = W, h = H, c = '#fff2cf', k = 0.5}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const px = x + ((hash(i + 3) * w + Math.sin(f / (40 + (i % 7) * 9) + i) * 40 + f * 0.25 + w) % w);
			const py = y + ((hash(i + 60) * h - f * (0.25 + hash(i + 8) * 0.5) + h * 9) % h);
			return <circle key={i} cx={px} cy={py} r={1.2 + hash(i + 21) * 2.8} fill={c} opacity={k * (0.25 + 0.75 * Math.abs(Math.sin(f / 25 + i * 1.7)))} />;
		})}
	</g>
);

/** Smoke: soft puffs climbing from each x. lit: the fire below colours it. */
export const Plume: React.FC<{f: number; xs: number[]; base: number; lit?: boolean; k?: number}> = ({f, xs, base, lit = false, k = 1}) => (
	<g>
		{xs.map((x0, j) =>
			Array.from({length: 11}, (_, i) => {
				const p = ((f * 0.42 + i * 40 + j * 57) % 440) / 440;
				const r = 60 + p * 230;
				return <circle key={`${j}-${i}`} cx={x0 + Math.sin(p * 5 + j + i) * 34 + p * p * 260} cy={base - p * 980} r={r} fill={lit && p < 0.4 ? 'url(#gSmokeLit)' : 'url(#gSmoke)'} opacity={k * 0.85 * (1 - p) * clamp(p * 9)} />;
			}),
		)}
	</g>
);

/** Real flames with sparks; (x, y) is the middle of the base, s the size (1 = about 200 px tall). */
export const Flames: React.FC<{f: number; x: number; y: number; s?: number; sparks?: number}> = ({f, x, y, s = 1, sparks = 10}) => {
	const tongue = (k: number, w: number, h: number, c: string) => {
		const a = Math.sin(f / 3.1 + k * 2.1) * 0.12 + Math.sin(f / 1.9 + k) * 0.06;
		const top = -h * (0.86 + 0.2 * Math.sin(f / 2.6 + k * 1.7));
		const dx = (k - 1) * w * 0.62;
		return <path key={`${c}${k}`} data-flat d={`M${dx - w / 2} 0 C${dx - w * 0.75} ${top * 0.4} ${dx - w * 0.1 + a * h} ${top * 0.55} ${dx + a * h} ${top} C${dx + w * 0.2 + a * h} ${top * 0.55} ${dx + w * 0.8} ${top * 0.4} ${dx + w / 2} 0 Z`} fill={c} />;
	};
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={-60} rx={330} ry={270} fill="url(#gFire)" opacity={0.75 + 0.15 * Math.sin(f / 2.3)} />
			{[0, 1, 2].map((k) => tongue(k, 100, k === 1 ? 210 : 140, '#d8401a'))}
			{[0, 1, 2].map((k) => tongue(k, 74, k === 1 ? 160 : 104, '#ff8a26'))}
			{[0, 1, 2].map((k) => tongue(k, 44, k === 1 ? 104 : 62, '#ffe08a'))}
			<Sparks f={f} n={sparks} />
		</g>
	);
};
export const Sparks: React.FC<{f: number; n?: number; w?: number; h?: number}> = ({f, n = 12, w = 220, h = 620}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const p = ((f * (0.9 + hash(i) * 0.8) + hash(i + 7) * 120) % 120) / 120;
			return <circle key={i} cx={(hash(i + 3) - 0.5) * w + Math.sin(p * 7 + i) * 38} cy={-40 - p * h} r={(1 - p) * 4.4 + 1} fill="#ffc26a" opacity={1 - p} />;
		})}
	</g>
);

/** A shaft of light: from a slot at the top to a wider foot. */
export const Shaft: React.FC<{x: number; y: number; w: number; x2: number; y2: number; w2: number; warm?: boolean; k?: number}> = ({x, y, w, x2, y2, w2, warm = false, k = 0.5}) => (
	<path d={`M${x - w / 2} ${y} L${x + w / 2} ${y} L${x2 + w2 / 2} ${y2} L${x2 - w2 / 2} ${y2} Z`} fill={warm ? 'url(#beamWarm)' : 'url(#beamCool)'} opacity={k} />
);

/** Rain in three depths, with splashes low in the picture. */
export const RichRain: React.FC<{f: number}> = ({f}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
		{[0, 1, 2].map((d) => (
			<g key={d} stroke="#c9dafa" strokeWidth={[1.4, 2.4, 4.2][d]} opacity={[0.24, 0.3, 0.26][d]} strokeLinecap="round">
				{Array.from({length: [90, 60, 22][d]}, (_, i) => {
					const v = [30, 46, 74][d] * (0.85 + hash(i + d * 100) * 0.3);
					const x = ((hash(i + d * 31) * 1400 + f * v * 0.16) % 1400) - 160;
					const y = ((hash(i + 50 + d * 17) * 2200 + f * v) % 2200) - 140;
					const l = [34, 66, 130][d];
					return <line key={i} x1={x} y1={y} x2={x + l * 0.16} y2={y + l} />;
				})}
			</g>
		))}
		{Array.from({length: 26}, (_, i) => {
			const t = ((f + hash(i) * 16) % 16) / 16;
			const cyc = Math.floor((f + hash(i) * 16) / 16);
			const x = hash(i * 3 + cyc) * W;
			const y = 1420 + hash(i * 5 + cyc) * 480;
			return <ellipse key={i} cx={x} cy={y} rx={4 + t * 24} ry={1.5 + t * 7} fill="none" stroke="#d6e4ff" strokeWidth={2} opacity={0.5 * (1 - t)} />;
		})}
	</svg>
);

export const RichFog: React.FC<{f: number}> = ({f}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
		<Mist f={f} y={980} h={300} k={0.5} seed={3} />
		<Mist f={f * 1.8} y={1360} h={420} k={0.75} seed={11} />
	</svg>
);

/** A torch beam: a hot centre with a ring, dust in it, and near-black outside. */
export const Torch: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
	<>
		<AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,244,214,0.3) 0px, rgba(255,236,196,0.12) 150px, rgba(255,230,180,0.05) 300px, rgba(255,232,190,0.1) 344px, rgba(255,230,180,0) 430px)`, mixBlendMode: 'screen'}} />
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<Motes f={f} n={26} x={x - 260} y={y - 260} w={520} h={520} k={0.7} />
		</svg>
		<AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(2,3,8,0) 0px, rgba(2,3,8,0.05) 300px, rgba(2,3,8,0.34) 480px, rgba(2,3,8,0.52) 820px)`}} />
	</>
);

// ---------------------------------------------------------------- geometry
/** A tapered limb from one point to another, round at both ends. */
export const limb = (x1: number, y1: number, x2: number, y2: number, w1: number, w2: number) => {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const nx = -Math.sin(a) / 2;
	const ny = Math.cos(a) / 2;
	return `M${x1 + nx * w1} ${y1 + ny * w1} L${x2 + nx * w2} ${y2 + ny * w2} A${w2 / 2} ${w2 / 2} 0 0 0 ${x2 - nx * w2} ${y2 - ny * w2} L${x1 - nx * w1} ${y1 - ny * w1} A${w1 / 2} ${w1 / 2} 0 0 0 ${x1 + nx * w1} ${y1 + ny * w1} Z`;
};

/** One-point perspective box: a corridor whose far end is the rectangle x0..x1, y0..y1. t: 0 at the viewer, 1 far. */
export type Box = {x0: number; x1: number; y0: number; y1: number};
export const BOX: Box = {x0: 430, x1: 650, y0: 760, y1: 1000};
/** Steps that get closer together with distance, as in a real corridor. */
export const pz = (i: number, k = 0.42) => 1 - 1 / (1 + k * i);
export const wallAt = (b: Box, t: number, v: number, left: boolean): [number, number] => [left ? lerp(0, b.x0, t) : lerp(W, b.x1, t), lerp(lerp(0, b.y0, t), lerp(H, b.y1, t), v)];
export const wallQuad = (b: Box, t0: number, t1: number, v0: number, v1: number, left: boolean) =>
	[wallAt(b, t0, v0, left), wallAt(b, t1, v0, left), wallAt(b, t1, v1, left), wallAt(b, t0, v1, left)].map((q) => q.join(',')).join(' ');
export const floorAt = (b: Box, t: number, u: number, top = false): [number, number] => [lerp(lerp(0, b.x0, t), lerp(W, b.x1, t), u), top ? lerp(0, b.y0, t) : lerp(H, b.y1, t)];
export const floorQuad = (b: Box, t0: number, t1: number, u0: number, u1: number, top = false) =>
	[floorAt(b, t0, u0, top), floorAt(b, t0, u1, top), floorAt(b, t1, u1, top), floorAt(b, t1, u0, top)].map((q) => q.join(',')).join(' ');

// ---------------------------------------------------------------- sky and city
export const Sky: React.FC<{f: number; s?: number; h?: number; burn?: boolean; stars?: number; clouds?: number}> = ({f, s = 0, h = H, burn = false, stars = 110, clouds = 6}) => (
	<g>
		<rect width={W} height={h} fill={burn ? 'url(#burnSky)' : 'url(#richSky)'} />
		{Array.from({length: stars}, (_, i) => {
			const y = hash(i + 40 + s) * h * 0.5;
			return <circle key={i} cx={hash(i + s) * W} cy={y} r={0.7 + hash(i + 7) ** 3 * 3} fill="#eaf0ff" opacity={(0.3 + 0.7 * Math.abs(Math.sin(f / (20 + (i % 9) * 4) + i))) * (1 - y / (h * 0.55))} />;
		})}
		{Array.from({length: clouds}, (_, i) => {
			const x = ((hash(i + s + 2) * 2000 + f * (0.35 + hash(i) * 0.4)) % 2000) - 460;
			const y = h * (0.1 + hash(i + s + 14) * 0.38);
			return (
				<g key={`c${i}`} opacity={0.42}>
					<ellipse cx={x} cy={y} rx={420} ry={56} fill="url(#gMist)" />
					<ellipse cx={x + 150} cy={y - 26} rx={260} ry={46} fill="url(#gMist)" />
					<ellipse cx={x - 40} cy={y + 24} rx={380} ry={34} fill="url(#gSmoke)" />
				</g>
			);
		})}
	</g>
);

export const RichMoon: React.FC<{x: number; y: number; r: number; f?: number}> = ({x, y, r, f = 0}) => (
	<g>
		<circle cx={x} cy={y} r={r * 6} fill="url(#gCool)" opacity={0.3} />
		<circle cx={x} cy={y} r={r * 2.6} fill="url(#gWhite)" opacity={0.42} />
		<circle cx={x} cy={y} r={r} fill="#f4efdc" data-flat />
		<path data-flat d={`M${x + r * 0.2} ${y - r * 0.98} A${r} ${r} 0 1 1 ${x - r * 0.55} ${y + r * 0.83} A${r * 1.25} ${r * 1.25} 0 0 0 ${x + r * 0.2} ${y - r * 0.98} Z`} fill="#c9c3b0" opacity={0.55} />
		{[[-0.35, -0.3, 0.2], [0.3, 0.32, 0.15], [-0.1, 0.45, 0.11], [0.42, -0.28, 0.1], [-0.55, 0.2, 0.09]].map(([a, b, c], i) => (
			<g key={i}>
				<circle data-flat cx={x + a * r} cy={y + b * r} r={c * r} fill="#cfc7ae" />
				<circle data-flat cx={x + a * r + c * r * 0.22} cy={y + b * r + c * r * 0.22} r={c * r * 0.78} fill="#ddd6c0" />
			</g>
		))}
		<ellipse cx={x + Math.sin(f / 90) * r} cy={y + r * 0.55} rx={r * 2.4} ry={r * 0.24} fill="url(#gSmoke)" opacity={0.8} />
	</g>
);

/** A row of buildings with roofs, window rows and a few lights; far rows melt into the haze. */
export const City: React.FC<{base: number; seed: number; color: string; maxH: number; lit?: number; haze?: string; f?: number}> = ({base, seed, color, maxH, lit = 0.08, haze = '#5a6f96', f = 0}) => {
	const id = `ct${color.slice(1)}${haze.slice(1)}`;
	const out: React.ReactNode[] = [];
	let x = -30;
	for (let i = 0; x < W + 30; i++) {
		const w = 80 + hash(seed + i) * 130;
		const h = maxH * (0.35 + hash(seed + i + 50) * 0.65);
		const top = base - h;
		const cols = Math.max(2, Math.floor((w - 16) / 22));
		const kind = Math.floor(hash(seed + i + 77) * 5);
		out.push(
			<g key={i}>
				{kind === 0 ? <path d={`M${x + w * 0.5} ${top} L${x + w * 0.5} ${top - 70} M${x + w * 0.42} ${top - 40} L${x + w * 0.58} ${top - 40}`} stroke={color} strokeWidth={4} /> : null}
				{kind === 1 ? <rect data-flat x={x + w * 0.2} y={top - 26} width={w * 0.34} height={28} fill={color} /> : null}
				{kind === 2 ? <path data-flat d={`M${x + 10} ${top + 2} L${x + 10} ${top - 22} L${x + w * 0.5} ${top - 44} L${x + w * 0.5} ${top + 2} Z`} fill={color} /> : null}
				<rect data-flat x={x} y={top} width={w + 2} height={h + 20} fill={`url(#${id})`} />
				<rect data-flat x={x} y={top} width={4} height={h} fill="#ffffff" opacity={0.07} />
				<path d={Array.from({length: Math.floor(h / 34)}, (_, r) => `M${x + 10} ${top + 20 + r * 34} H${x + w - 10}`).join(' ')} stroke="#000" strokeWidth={9} strokeDasharray="10 12" opacity={0.2} />
				{Array.from({length: Math.floor(h / 34) * cols}, (_, k) => {
					if (hash(seed + i * 13 + k * 1.7) > lit) return null;
					const wx = x + 10 + (k % cols) * 22;
					const wy = top + 15 + Math.floor(k / cols) * 34;
					const c = hash(k + i) < 0.75 ? '#ffc978' : '#a8c8ff';
					return (
						<g key={k} opacity={0.55 + 0.45 * flicker(f, k + i, 0.95)}>
							<circle cx={wx + 5} cy={wy + 5} r={24} fill={c === '#ffc978' ? 'url(#gWarm)' : 'url(#gCool)'} opacity={0.4} />
							<rect data-flat x={wx} y={wy} width={10} height={11} fill={c} />
						</g>
					);
				})}
			</g>,
		);
		x += w;
	}
	return (
		<g>
			<defs>
				<linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>
					<stop offset="0%" stopColor={color} />
					<stop offset="100%" stopColor={mix(color, haze, 0.55)} />
				</linearGradient>
			</defs>
			{out}
		</g>
	);
};

/** Blurred dark shapes right in front of the lens; they slide against the picture and give it depth. */
export const Fore: React.FC<{f: number; children: React.ReactNode; k?: number}> = ({f, children, k = 1}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'blur(7px)', transform: `translate(${Math.sin(f / 70) * 16 * k}px, ${Math.cos(f / 90) * 7 * k}px)`}}>
		<g fill="#020308">{children}</g>
	</svg>
);

export {C, H, W, clamp, flicker, hash, lerp};
