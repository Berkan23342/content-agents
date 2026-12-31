import React from 'react';
import {C, City, Flames, Fore, Grunge, H, Lights, Mat, Mist, Motes, Plume, RichMoon, SceneProps, Shaft, Sky, Sparks, Svg, W, clamp, down, flicker, hash, lerp, level, mix, num, str, up, Word} from './kit';
import {RichTopWalker, RichWalker} from './people';

// The outdoor places in the rich look. Same settings, and the same things in the same spots, as the flat scenes: the
// camera's close-ups (SHOTS in ../scenes.tsx) must still land on something.
const HAZE = '#5a6f96';

export const Pine: React.FC<{x: number; y: number; h: number; color: string; s?: number}> = ({x, y, h, color, s = 0}) => {
	const tiers = 7;
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect data-flat x={-h * 0.018} y={-h * 0.2} width={h * 0.036} height={h * 0.2} fill={down(color, 0.4)} />
			{Array.from({length: tiers}, (_, i) => {
				const t = i / tiers;
				const w = h * lerp(0.2, 0.045, t) * (0.9 + hash(i + s + x) * 0.2);
				const b = -h * (0.08 + t * 0.8);
				const top = b - h * 0.24;
				const n = 6;
				const pts = Array.from({length: n + 1}, (_, k) => `${lerp(-w, w, k / n)},${b + (k % 2 ? -h * 0.028 : h * 0.012 * hash(k + i + x))}`);
				return (
					<g key={i}>
						<polygon data-flat points={`0,${top} ${pts.join(' ')}`} fill={i % 2 ? color : up(color, 0.035)} />
						<polygon data-flat points={`0,${top} ${-w * 0.9},${b - 2} ${-w * 0.5},${b - h * 0.03} 0,${top + h * 0.05}`} fill="#a9c0f2" opacity={0.09} />
					</g>
				);
			})}
		</g>
	);
};

/** A car seen from the side, about 430 wide; (0, 0) is the ground under its left end. */
export const Car: React.FC<{f: number; body: string; wreck?: boolean; blink?: boolean}> = ({f, body, wreck = false, blink = true}) => {
	const on = blink && Math.floor(f / 14) % 2 === 1;
	return (
		<g>
			<ellipse cx={215} cy={40} rx={290} ry={36} fill="url(#gDark)" />
			<Mat>
				<path d="M-8 -6 C-6 -60 14 -74 58 -82 C96 -128 118 -140 190 -142 C262 -142 292 -128 332 -84 C388 -78 430 -66 436 -34 L436 4 L-6 4 Z" fill={body} />
				<path d="M82 -82 C108 -118 126 -126 184 -127 L184 -80 Z" fill="#1b2333" />
				<path d="M198 -127 C252 -127 278 -118 308 -82 L198 -80 Z" fill="#1b2333" />
				<path d="M90 -84 L122 -118 L138 -122 L104 -84 Z M212 -84 L226 -126 L244 -124 L234 -84 Z" fill="#8fa6cf" opacity={0.35} />
				<path d="M-6 -30 L436 -30 L436 -22 L-6 -22 Z" fill="#000000" opacity={0.25} />
				<path d="M190 -78 L190 -4 M88 -78 L72 -20 M320 -78 L330 -10" stroke={down(body, 0.5)} strokeWidth={3} />
				<rect x={146} y={-62} width={26} height={7} rx={3} fill={down(body, 0.5)} />
				<rect x={270} y={-62} width={26} height={7} rx={3} fill={down(body, 0.5)} />
				<rect x={-12} y={-16} width={60} height={18} rx={8} fill="#6d7484" />
				<rect x={392} y={-16} width={56} height={18} rx={8} fill="#6d7484" />
				<path d="M392 -54 L430 -48 L432 -34 L396 -38 Z" fill={on ? '#ffd27a' : '#8a7a50'} />
				<path d="M-4 -56 L18 -60 L18 -40 L-5 -38 Z" fill="#8a2a26" />
				{[90, 344].map((x) => (
					<g key={x}>
						<path d={`M${x - 56} 4 A56 56 0 0 1 ${x + 56} 4 Z`} fill="#0b0d13" />
						<circle cx={x} cy={2} r={46} fill="#191b21" />
						<circle cx={x} cy={2} r={27} fill="#7d8492" />
						<circle cx={x} cy={2} r={9} fill="#2c3038" />
						{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={x} y1={2} x2={x + Math.cos(i * 1.257) * 25} y2={2 + Math.sin(i * 1.257) * 25} stroke="#3c414c" strokeWidth={5} />)}
					</g>
				))}
				{wreck ? <path d="M330 -84 L352 -110 L372 -92 L396 -98 L410 -70 Z M206 -122 L230 -96 L250 -112 M230 -96 L226 -82" fill={down(body, 0.3)} stroke="#c8d6f0" strokeWidth={2} /> : null}
			</Mat>
			{on ? <ellipse cx={428} cy={-44} rx={120} ry={90} fill="url(#gFire)" opacity={0.75} /> : null}
		</g>
	);
};

const Crowd: React.FC<{n: number; f: number; s: number; y0: number; y1: number; h0: number; h1: number; far?: string}> = ({n, f, s, y0, y1, h0, h1, far = '#46587c'}) => (
	<>
		{Array.from({length: n}, (_, i) => ({i, d: 0.22 + hash(i + 4 + s) * 0.78}))
			.sort((a, b) => a.d - b.d)
			.map(({i, d}) => {
				const dir = hash(i + 8 + s) < 0.5 ? 1 : -1;
				const x = ((((hash(i + 6 + s) * 1400 + f * dir * (0.3 + d * 0.8)) % 1400) + 1400) % 1400) - 160;
				return <RichWalker key={i} x={x} y={lerp(y0, y1, d)} h={lerp(h0, h1, d)} frame={f} seed={i + s} flip={dir < 0} eyes={d > 0.5} color={d < 0.42 ? far : C.ink} rimK={0.35 + d * 0.35} />;
			})}
	</>
);

const Heli: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M0 10 L-260 1000 L260 1000 Z" fill="url(#beamCool)" opacity={0.55} transform={`rotate(${Math.sin(f / 30) * 18})`} />
		<Mat>
			<path d="M-74 0 C-70 -34 -20 -40 24 -32 L60 -16 L176 -26 L190 -54 L200 -52 L196 -8 L70 12 C40 28 -60 30 -74 0 Z" fill="#2b3347" />
			<path d="M-66 -4 C-60 -26 -34 -30 -12 -28 L-14 2 Z" fill="#7f9bc8" />
			<path d="M-50 32 L40 32 M-30 20 L-34 32 M22 20 L24 32" stroke="#1a2030" strokeWidth={5} />
		</Mat>
		<ellipse cx={0} cy={-46} rx={150 * Math.abs(Math.cos(f * 0.9)) + 20} ry={5} fill="#b9c9e8" opacity={0.5} />
		<circle cx={-60} cy={16} r={40} fill="url(#gRed)" opacity={Math.floor(f / 10) % 2 ? 0.9 : 0.1} />
	</g>
);

// ---------------------------------------------------------------- city
export const Building: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const zombies = num(p.zombies, 0);
	const fire = Boolean(p.fire);
	const lit = p.lit !== false;
	const top = 600;
	return (
		<>
			<Svg>
				<Sky f={f} s={s} burn={fire} />
				<RichMoon x={210} y={260} r={62} f={f} />
				<City base={1300} seed={3 + (s % 50)} color="#22315a" maxH={560} lit={0.05} f={f} haze={fire ? '#a05a40' : HAZE} />
				{fire ? <Flames f={f} x={930} y={1230} s={1.5} /> : null}
				<Plume f={f} xs={fire ? [900, 120] : [120]} base={1240} lit={fire} />
				<City base={1520} seed={11 + (s % 31)} color="#18223f" maxH={430} lit={0.04} f={f} haze="#3a4a70" />
				<rect y={1500} width={W} height={420} fill="#2a3354" />
				<Mist f={f} y={1180} h={260} k={0.6} />
				<Mist f={f} y={1480} h={200} k={0.7} seed={3} />
				<rect x={250} y={top - 40} width={580} height={H} fill="#5b678c" />
				<path d={Array.from({length: 46}, (_, i) => `M250 ${top + 20 + i * 30} H830`).join(' ')} stroke="#1c2542" strokeWidth={2} opacity={0.35} />
				<rect x={250} y={top - 40} width={60} height={H} fill="#000000" opacity={0.16} />
				<rect x={232} y={top - 64} width={616} height={34} fill="#7683a8" />
				<rect x={244} y={top - 32} width={592} height={10} fill="#39456a" />
				<rect x={640} y={top - 236} width={140} height={116} rx={10} fill="#55628a" />
				<path d={`M630 ${top - 236} L710 ${top - 286} L790 ${top - 236} Z`} fill="#46527a" />
				<path d={`M654 ${top - 120} L640 ${top - 60} M766 ${top - 120} L780 ${top - 60} M710 ${top - 120} L710 ${top - 60} M650 ${top - 90} L770 ${top - 90}`} stroke="#39456a" strokeWidth={9} />
				<path d={`M330 ${top - 60} L330 ${top - 280} M296 ${top - 220} L364 ${top - 220} M306 ${top - 250} L354 ${top - 250}`} stroke="#39456a" strokeWidth={6} />
				<circle cx={330} cy={top - 282} r={46} fill="url(#gRed)" opacity={Math.floor(f / 20) % 2 ? 0.95 : 0.15} />
				{Array.from({length: 10}, (_, row) =>
					[300, 485, 670].map((x, c) => {
						const y = top + row * 136 + 22;
						const ours = row === 1 && c === 1;
						const tv = !ours && hash(row * 3 + c + 5 + s) < 0.14;
						const broken = !ours && !p.full && hash(row * 5 + c + s + 2) < 0.18;
						const on = (ours && lit) || Boolean(p.full); // full: every window lit (the long hotel story)
						return (
							<g key={`${row}-${c}`}>
								<rect x={x - 9} y={y - 9} width={128} height={110} fill="#444f75" />
								<rect x={x} y={y} width={110} height={92} fill={on ? '#ffd48a' : '#141c33'} />
								{tv ? <rect data-flat x={x} y={y} width={110} height={92} fill="#8fb0f0" opacity={0.2 + 0.4 * flicker(f, row + c)} /> : null}
								{on ? (
									<>
										<rect x={x + 4} y={y} width={28} height={92} fill="#b05c40" />
										<rect x={x + 78} y={y} width={28} height={92} fill="#b05c40" />
										{ours ? <><path data-flat d={`M${x + 46} ${y + 92} L${x + 46} ${y + 52} Q${x + 55} ${y + 32} ${x + 64} ${y + 52} L${x + 64} ${y + 92} Z`} fill="#3a2020" />
										<circle data-flat cx={x + 55} cy={y + 36} r={9} fill="#3a2020" /></> : null}
									</>
								) : (
									<path d={`M${x + 8} ${y + 86} L${x + 60} ${y + 4} L${x + 84} ${y + 4} L${x + 32} ${y + 86} Z`} fill="#8fb0f0" opacity={0.12} />
								)}
								{broken ? <path data-flat d={`M${x + 20} ${y + 92} L${x + 34} ${y + 40} L${x + 52} ${y + 58} L${x + 66} ${y + 22} L${x + 92} ${y + 92} Z`} fill="#05070e" /> : null}
								{hash(row + c * 7 + s) < 0.3 && !ours && !p.full ? <path d={`M${x + 8} ${y + 20} L${x + 102} ${y + 40} L${x + 102} ${y + 56} L${x + 8} ${y + 36} Z`} fill="#6a5034" /> : null}
								<rect x={x + 52} y={y} width={6} height={92} fill="#444f75" />
								<rect x={x - 12} y={y + 92} width={134} height={12} fill="#7683a8" />
							</g>
						);
					}),
				)}
				<path d={`M846 ${top - 30} L846 ${H} M880 ${top + 40} L880 ${H} ${Array.from({length: 24}, (_, i) => `M846 ${top + 50 + i * 56} L880 ${top + 50 + i * 56}`).join(' ')}`} stroke="#39456a" strokeWidth={7} />
				<Mist f={f} y={1700} h={200} k={0.8} seed={4} />
				<Crowd n={zombies} f={f} s={s} y0={1860} y1={1908} h0={120} h1={170} />
			</Svg>
			<Grunge k={0.45} />
			<Lights ambient={fire ? '#4a3f58' : '#3d4a74'} lamps={[...(p.full ? [{x: 540, y: 900, r: 900, ry: 1100, c: '#ffbf6a', k: 0.9, bloom: 0.3}] : []), ...(lit ? [{x: 540, y: 806, r: 460, c: '#ffbf6a', k: 0.95 * flicker(f, 2, 0.99), bloom: 0.5}] : []), {x: 210, y: 260, r: 900, c: '#8fa8e0', k: 0.55, bloom: 0.05}, ...(fire ? [{x: 930, y: 1180, r: 760, c: '#ff8a3a', k: 0.85 + 0.12 * Math.sin(f / 2.7), bloom: 0.25}] : []), {x: 540, y: 1900, r: 620, ry: 260, c: '#8fa8d8', k: 0.5, bloom: 0}]} />
		</>
	);
};

export const WindowView: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const zombies = num(p.zombies, 4);
	const lampK = [1, flicker(f, 4, 0.7)];
	const cars: [number, number, number, string][] = [[160, 820, 8, '#5b7299'], [520, 1130, -6, '#9c4a4e'], [860, 860, 4, '#4f7a70'], [300, 1220, 90, '#8a8a94']];
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#4a5060" />
				{Array.from({length: 11}, (_, i) => <path key={i} data-flat d={`M${hash(i + s) * 1000} ${580 + hash(i + 4) * 800} q${40 + hash(i) * 60} ${20 - hash(i + 2) * 60} ${90 + hash(i + 1) * 120} ${10 + hash(i + 9) * 40}`} stroke="#2a2e3a" strokeWidth={3} fill="none" />)}
				{[[0, 560], [1460, 460]].map(([y, h]) => (
					<g key={y}>
						<rect data-flat x={0} y={y} width={W} height={h} fill="#6f7686" />
						{Array.from({length: 14}, (_, i) => <path key={i} d={`M${i * 84} ${y} V${y + h}`} stroke="#4d5362" strokeWidth={3} />)}
						{Array.from({length: 7}, (_, i) => <path key={`h${i}`} d={`M0 ${y + i * 84} H${W}`} stroke="#4d5362" strokeWidth={3} />)}
					</g>
				))}
				<rect data-flat x={0} y={556} width={W} height={22} fill="#99a1b2" />
				<rect data-flat x={0} y={1442} width={W} height={22} fill="#99a1b2" />
				{Array.from({length: 9}, (_, i) => <rect key={i} data-flat x={i * 130 + 20} y={1000} width={74} height={12} fill="#e8e3c8" opacity={0.75 - hash(i) * 0.4} />)}
				{Array.from({length: 7}, (_, i) => <rect key={`z${i}`} data-flat x={60 + i * 34} y={600} width={18} height={820} fill="#e8e6da" opacity={0.42 - hash(i + 2) * 0.2} />)}
				<ellipse cx={720} cy={1290} rx={210} ry={70} fill="#8fb0e8" opacity={0.28} />
				<ellipse cx={420} cy={690} rx={150} ry={42} fill="#8fb0e8" opacity={0.24} />
				{Array.from({length: 24}, (_, i) => <rect key={`t${i}`} data-flat x={hash(i + s + 50) * 1060} y={590 + hash(i + 70) * 840} width={10 + hash(i) * 22} height={8 + hash(i + 3) * 16} fill={['#d8d2c0', '#8d8674', '#3a3e4a'][i % 3]} opacity={0.6} transform={`rotate(${hash(i) * 90} ${hash(i + s + 50) * 1060} ${590 + hash(i + 70) * 840})`} />)}
				{cars.map(([x, y, rot, color], i) => (
					<g key={i} transform={`translate(${(x + hash(i + s) * 260) % 1000} ${y}) rotate(${rot + (hash(i + s + 9) - 0.5) * 30})`}>
						<rect x={-126} y={-52} width={264} height={136} rx={40} fill="url(#gDark)" />
						<Mat dir="left">
							{[[-78, -60], [70, -60], [-78, 48], [70, 48]].map(([a, b]) => <rect key={`${a}${b}`} x={a - 20} y={b} width={42} height={12} rx={4} fill="#1a1c22" />)}
							<rect x={-118} y={-56} width={236} height={112} rx={34} fill={i === 1 && p.fire ? '#3a3030' : color} />
							<path d="M-70 -44 C-62 -52 40 -52 52 -44 L44 44 C34 52 -60 52 -70 44 Z" fill={down(color, 0.18)} />
							<path d="M56 -44 C80 -40 84 40 56 44 C62 20 62 -20 56 -44 Z" fill="#20293e" />
							<path d="M-74 -42 C-92 -38 -92 38 -74 42 C-78 20 -78 -20 -74 -42 Z" fill="#20293e" />
							<path d="M62 -34 C74 -30 76 0 70 14 Z" fill="#a9c0ec" opacity={0.5} />
							<rect x={104} y={-42} width={12} height={22} rx={5} fill="#f3e6b8" />
							<rect x={104} y={20} width={12} height={22} rx={5} fill="#f3e6b8" />
						</Mat>
						{i === 1 && p.fire ? null : <circle cx={-110} cy={-30} r={64} fill="url(#gFire)" opacity={Math.floor(f / 15) % 2 ? 0.95 : 0.08} />}
					</g>
				))}
				{p.fire ? <><Flames f={f} x={(520 + hash(1 + s) * 260) % 1000} y={1170} s={0.95} /><Plume f={f} xs={[(520 + hash(1 + s) * 260) % 1000]} base={1120} lit /></> : null}
				{Array.from({length: zombies}, (_, i) => {
					const dx = Math.sin(f / (90 + i * 7) + i) * 30 + f * 0.15 * (hash(i) - 0.5);
					return <RichTopWalker key={i} x={hash(i + 20 + s) * 1000 + 40 + dx} y={640 + hash(i + 31 + s) * 760 + Math.cos(f / 70 + i) * 14} s={1.8} frame={f} seed={i + s} />;
				})}
				{p.survivor ? (
					<g transform={`translate(${-120 + ((f * 9) % 1400)} 980)`}>
						<path d="M20 0 L420 -110 L420 110 Z" fill="url(#gWhite)" opacity={0.7} />
						<Mat dir="left"><ellipse cx={Math.sin(f / 3) * 8} cy={-12} rx={16} ry={7} fill="#2c3a58" /><ellipse cx={-Math.sin(f / 3) * 8} cy={12} rx={16} ry={7} fill="#2c3a58" /><ellipse cx={0} cy={0} rx={14} ry={27} fill="#e0b64a" /><circle cx={6} cy={0} r={11} fill="#6a4630" /></Mat>
					</g>
				) : null}
				{[[250, 520], [830, 1500]].map(([x, y]) => <g key={x}><rect x={x - 9} y={y - 9} width={18} height={90} rx={8} fill="#39404f" /><circle cx={x} cy={y + 80} r={18} fill="#fff1c8" /></g>)}
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient="#2f3a60" vignette={0} lamps={[{x: 250, y: 620, r: 520, c: '#ffc878', k: 0.95 * lampK[0], bloom: 0.35}, {x: 830, y: 1430, r: 480, c: '#ffc878', k: 0.9 * lampK[1], bloom: 0.35}, ...(p.fire ? [{x: (520 + hash(1 + s) * 260) % 1000, y: 1120, r: 560, c: '#ff8036', k: 0.95 + 0.05 * Math.sin(f / 2), bloom: 0.25}] : [])]} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<Mat>
					<rect x={0} y={0} width={W} height={112} fill="#2e3547" />
					<rect x={0} y={1808} width={W} height={112} fill="#343c50" />
					<rect x={0} y={0} width={84} height={H} fill="#2a3142" />
					<rect x={W - 84} y={0} width={84} height={H} fill="#262c3c" />
					<rect x={518} y={100} width={44} height={1720} fill="#2e3547" />
					<rect x={80} y={938} width={920} height={40} fill="#2e3547" />
				</Mat>
				<path d="M86 114 H516 V936 H86 Z M564 114 H994 V936 H564 Z M86 980 H516 V1806 H86 Z M564 980 H994 V1806 H564 Z" fill="url(#glass)" opacity={0.55} />
				{Array.from({length: 40}, (_, i) => {
					const x = 100 + hash(i + 70) * 880;
					const v = 0.5 + hash(i) * 1.6;
					const y = ((hash(i + 90) * 1700 + f * v) % 1700) + 110;
					return <g key={i} opacity={0.5}><path d={`M${x} ${y - 60 * v} L${x} ${y}`} stroke="#cfe0ff" strokeWidth={2} opacity={0.35} /><ellipse cx={x} cy={y} rx={5} ry={8} fill="#cfe0ff" /><circle cx={x - 1.6} cy={y - 3} r={1.8} fill="#fff" /></g>;
				})}
			</svg>
		</>
	);
};

export const Street: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const hz = 1000;
	const fire = Boolean(p.fire);
	const lamp = flicker(f, 2, 0.93);
	const face = (left: boolean) => {
		const X = (t: number) => (left ? lerp(0, 340, t) : lerp(W, 740, t));
		const T = (t: number) => lerp(hz - (left ? 700 : 780), hz - 140, t);
		const B = (t: number) => lerp(hz + 560, hz + 40, t);
		const q = (t0: number, t1: number, v0: number, v1: number) => [[t0, v0], [t1, v0], [t1, v1], [t0, v1]].map(([t, v]) => `${X(t)},${lerp(T(t), B(t), v)}`).join(' ');
		return (
			<g key={String(left)}>
				<polygon points={q(0, 1, 0, 1)} fill={left ? '#5a688f' : '#525f84'} />
				<polygon data-flat points={q(0, 1, -0.02, 0.02)} fill="#8a97ba" />
				{[0, 0.17, 0.33, 0.49, 0.64, 0.78].map((t, k) =>
					[0.08, 0.27, 0.46].map((v, r) => {
						const on = hash(k * 3 + r + s + (left ? 0 : 40)) < 0.14;
						return <g key={`${k}${r}`}><polygon data-flat points={q(t + 0.025, t + 0.115, v, v + 0.13)} fill={on ? '#ffcf86' : '#18213a'} opacity={on ? 0.9 * flicker(f, k + r, 0.94) : 1} /><polygon data-flat points={q(t + 0.018, t + 0.122, v + 0.13, v + 0.143)} fill="#8a97ba" /></g>;
					}),
				)}
				{[0.02, 0.3, 0.56].map((t, k) => (
					<g key={`s${k}`}>
						<polygon data-flat points={q(t, t + 0.22, 0.68, 0.98)} fill="#141b2e" />
						<polygon points={q(t - 0.01, t + 0.23, 0.63, 0.7)} fill={['#a8433c', '#3f7a68', '#a88a3c'][(k + s) % 3]} />
						<polygon data-flat points={q(t + 0.02, t + 0.1, 0.72, 0.95)} fill="#7f98c8" opacity={0.25} />
						{hash(k + s + (left ? 1 : 2)) < 0.6 ? <polygon data-flat points={q(t + 0.01, t + 0.2, 0.78, 0.82)} fill="#6a5034" /> : null}
					</g>
				))}
			</g>
		);
	};
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={1200} burn={fire} />
				<City base={hz + 30} seed={21 + (s % 50)} color="#2c3c68" maxH={390} lit={0.05} f={f} haze={fire ? '#b0623e' : HAZE} />
				{fire ? <Flames f={f} x={640} y={hz + 26} s={0.95} sparks={18} /> : null}
				<Plume f={f} xs={[660, 430]} base={hz - 20} lit={fire} />
				{face(true)}
				{face(false)}
				<path d={`M340 ${hz + 40} L740 ${hz + 40} L${W + 700} ${H} L-700 ${H} Z`} fill="#7b8296" />
				<path d={`M392 ${hz + 40} L690 ${hz + 40} L${W + 160} ${H} L-160 ${H} Z`} fill="#4c5264" />
				<path d={`M392 ${hz + 40} L-160 ${H} M690 ${hz + 40} L${W + 160} ${H}`} stroke="#a3abc0" strokeWidth={9} />
				{[0, 1, 2, 3, 4, 5].map((k) => {
					const t = (k / 6) ** 2;
					const t2 = ((k + 0.5) / 6) ** 2;
					const Y = (q: number) => lerp(hz + 46, H, q);
					const w = (q: number) => lerp(3, 28, q);
					return <polygon key={k} data-flat points={`${541 - w(t)},${Y(t)} ${541 + w(t)},${Y(t)} ${541 + w(t2)},${Y(t2)} ${541 - w(t2)},${Y(t2)}`} fill="#efe6c0" opacity={0.75} />;
				})}
				{[[430, 1560, 230, 34], [760, 1290, 150, 18], [640, 1790, 300, 46]].map(([x, y, rx, ry], i) => <g key={i}><ellipse data-flat cx={x} cy={y} rx={rx} ry={ry} fill="#1c2740" opacity={0.7} /><ellipse cx={x + 20} cy={y - 3} rx={rx * 0.7} ry={ry * 0.55} fill={fire ? 'url(#gFire)' : 'url(#gCool)'} opacity={0.6} /></g>)}
				{Array.from({length: 26}, (_, i) => {
					const d = hash(i + s) ** 0.6;
					const y = lerp(hz + 90, 1900, d);
					return <rect key={i} data-flat x={hash(i + 12 + s) * W} y={y} width={8 + d * 40} height={4 + d * 18} fill={['#d9d3c2', '#8f7d5e', '#2c313e'][i % 3]} opacity={0.75} transform={`rotate(${hash(i + 3) * 60 - 30} ${hash(i + 12 + s) * W} ${y})`} />;
				})}
				<g>
					<path d="M842 1330 L842 820 Q842 786 800 786 L742 786" stroke="#343d55" strokeWidth={14} fill="none" strokeLinecap="round" />
					<path d="M770 780 L712 780 L722 804 L762 804 Z" fill="#454f6b" />
					<ellipse data-flat cx={742} cy={806} rx={20} ry={6} fill="#fff1c4" opacity={lamp} />
					<Shaft x={742} y={806} w={40} x2={742} y2={1330} w2={360} warm k={0.55 * lamp} />
				</g>
				<Mist f={f} y={hz - 60} h={240} k={0.7} />
				<g transform="translate(140 1486) scale(1.02)"><Car f={f} body="#6b7fae" wreck /></g>
				<g transform="translate(930 1700) rotate(-72)"><Mat><rect x={-66} y={-96} width={132} height={196} rx={16} fill="#5a7a5c" /><rect x={-76} y={-114} width={152} height={30} rx={10} fill="#6d8f6f" /><path d="M-40 -70 V80 M0 -70 V80 M40 -70 V80" stroke="#3a5240" strokeWidth={6} /></Mat></g>
				<Crowd n={num(p.zombies, 3)} f={f} s={s} y0={hz + 70} y1={1880} h0={130} h1={600} />
				<Mist f={f * 1.4} y={1500} h={260} k={0.35} seed={8} />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient={fire ? '#443c5a' : '#35436c'} lamps={[{x: 742, y: 1060, r: 520, ry: 640, c: '#ffcf8a', k: 0.95 * lamp, bloom: 0.22}, {x: 742, y: 806, r: 130, c: '#ffe2a8', k: lamp, bloom: 0.9}, ...(fire ? [{x: 640, y: 980, r: 780, c: '#ff8038', k: 0.9 + 0.08 * Math.sin(f / 2.5), bloom: 0.28}] : [{x: 540, y: 900, r: 700, c: '#8fa8e0', k: 0.5, bloom: 0.05}]), {x: 570, y: 1450, r: 260, c: '#ffa040', k: Math.floor(f / 14) % 2 ? 0.8 : 0, bloom: 0.2}]} />
			<Fore f={f}><path d="M-60 0 L70 0 L30 320 L-60 420 Z M1140 1920 L900 1920 L980 1800 L1140 1740 Z" /><path d="M-20 150 Q500 330 1120 110 L1120 122 Q500 344 -20 164 Z" opacity={0.8} /></Fore>
		</>
	);
};

export const Rooftop: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const fire = p.fire !== false;
	const [a, b] = [150 + hash(s) * 400, 650 + hash(s + 1) * 350];
	const beacon = Math.floor(f / 20) % 2;
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={1320} burn={fire} />
				<RichMoon x={860} y={280} r={56} f={f} />
				<City base={1240} seed={31 + (s % 50)} color="#2c3a66" maxH={430} lit={0.06} f={f} haze={fire ? '#b0623e' : HAZE} />
				{fire ? <><Flames f={f} x={a} y={1210} s={1.15} sparks={16} /><Flames f={f + 20} x={b} y={1220} s={0.8} /></> : null}
				<Plume f={f} xs={[a, b, 600]} base={1180} lit={fire} />
				<City base={1290} seed={72 + (s % 40)} color="#1b2546" maxH={230} lit={0.05} f={f} haze="#33446c" />
				<Mist f={f} y={1160} h={160} k={0.6} />
				{p.heli ? <Heli f={f} x={-300 + ((f * 4) % 1800)} y={430} s={1.25} /> : null}
				<rect y={1320} width={W} height={600} fill="#6b7389" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1330 + (i / 7) ** 1.6 * 590} H${W}`} stroke="#464d62" strokeWidth={2 + i} opacity={0.55} />)}
				{[-3, -2, -1, 0, 1, 2, 3].map((k) => <path key={k} d={`M${540 + k * 130} 1330 L${540 + k * 400} 1920`} stroke="#464d62" strokeWidth={3} opacity={0.45} />)}
				{Array.from({length: 60}, (_, i) => <ellipse key={i} data-flat cx={hash(i + 5) * W} cy={1350 + hash(i + 9) * 550} rx={4 + hash(i) * 6} ry={2 + hash(i) * 3} fill={i % 2 ? '#8a92a8' : '#3d4458'} />)}
				<ellipse data-flat cx={690} cy={1790} rx={260} ry={42} fill="#1d2845" opacity={0.75} />
				<ellipse cx={690} cy={1786} rx={190} ry={24} fill={fire ? 'url(#gFire)' : 'url(#gCool)'} opacity={0.55} />
				<rect y={1262} width={W} height={76} fill="#868ea6" />
				<rect y={1252} width={W} height={20} fill="#a6aec4" />
				{Array.from({length: 13}, (_, i) => <path key={i} d={`M${i * 90 - 20} 1272 V1338`} stroke="#5b6379" strokeWidth={3} />)}
				<g transform="translate(90 760)">
					<ellipse cx={150} cy={560} rx={210} ry={26} fill="url(#gDark)" />
					<path d="M46 320 L22 560 M254 320 L278 560 M150 320 L150 560 M34 440 L266 440 M40 330 L262 440 M260 330 L38 440" stroke="#3b4257" strokeWidth={13} strokeLinecap="round" />
					<path d="M6 0 L150 -86 L294 0 Z" fill="#5f5346" />
					<rect x={20} y={-4} width={260} height={334} rx={14} fill="#8a745a" />
					{Array.from({length: 9}, (_, i) => <path key={i} d={`M${48 + i * 26} 0 V328`} stroke="#5a4835" strokeWidth={3} />)}
					{[40, 160, 280].map((y) => <rect key={y} x={14} y={y} width={272} height={11} rx={4} fill="#4b5166" />)}
					<path d="M296 40 V560 M322 40 V560 M296 90 H322 M296 150 H322 M296 210 H322 M296 270 H322 M296 330 H322 M296 390 H322 M296 450 H322 M296 510 H322" stroke="#4b5166" strokeWidth={6} />
				</g>
				<g>
					<path d="M860 1290 L860 820 M806 930 L914 930 M818 1000 L902 1000 M830 866 L890 866 M860 1290 L800 1330 M860 1290 L920 1330" stroke="#3f465c" strokeWidth={9} strokeLinecap="round" />
					<circle cx={860} cy={812} r={70} fill="url(#gRed)" opacity={beacon ? 1 : 0.12} />
				</g>
				<g transform="translate(590 1400)">
					<ellipse cx={95} cy={150} rx={160} ry={24} fill="url(#gDark)" />
					<rect width={190} height={140} rx={8} fill="#7a8299" />
					<path d="M190 6 L226 -14 L226 116 L190 140 Z" fill="#535b72" />
					<path d="M4 0 L40 -20 L226 -14 L190 4 Z" fill="#9aa2b8" />
					<circle cx={95} cy={70} r={52} fill="#2b3145" />
					<g transform={`rotate(${f * 7} 95 70)`}>{[0, 90, 180, 270].map((r) => <path key={r} d="M95 70 Q112 40 100 22 Q80 30 95 70 Z" fill="#8a92a8" transform={`rotate(${r} 95 70)`} />)}</g>
				</g>
				{p.flare ? (
					<g>
						<ellipse cx={520} cy={1640} rx={330} ry={90} fill="url(#gRed)" opacity={0.85} />
						<g transform="rotate(25 520 1600)"><rect x={511} y={1562} width={17} height={74} rx={5} fill="#c83030" /><rect x={511} y={1610} width={17} height={12} fill="#f0e0c0" /></g>
						<g transform="translate(536 1572)"><circle r={120} fill="url(#gRed)" opacity={0.9} /><circle r={26 + Math.sin(f) * 5} fill="url(#gWhite)" /><Sparks f={f * 1.6} n={16} w={90} h={300} /></g>
						<Plume f={f * 1.4} xs={[540]} base={1560} k={0.5} />
					</g>
				) : null}
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient={fire ? '#4c4060' : '#36446c'} lamps={[{x: 860, y: 280, r: 1000, c: '#8fa8e0', k: 0.6, bloom: 0.05}, ...(fire ? [{x: a, y: 1180, r: 760, c: '#ff8038', k: 0.9 + 0.08 * Math.sin(f / 2.4), bloom: 0.28}, {x: b, y: 1190, r: 560, c: '#ff8038', k: 0.8, bloom: 0.22}] : [{x: 540, y: 1240, r: 760, ry: 360, c: '#7f98cc', k: 0.55, bloom: 0.05}]), ...(p.flare ? [{x: 530, y: 1580, r: 640, c: '#ff4030', k: 0.95 + 0.05 * Math.sin(f), bloom: 0.35}] : []), {x: 860, y: 812, r: 200, c: '#ff4030', k: beacon ? 0.8 : 0, bloom: 0.3}]} />
			<Fore f={f}><path d="M1140 1500 L980 1540 L1010 1920 L1140 1920 Z" /><path d="M-20 60 Q600 260 1120 40 L1120 50 Q600 274 -20 72 Z" opacity={0.8} /></Fore>
		</>
	);
};

export const Tower: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const fire = Boolean(p.fire);
	const top = 140;
	const litY = 470;
	const lamp = flicker(f, 41, 0.97);
	return (
		<>
			<Svg>
				<Sky f={f} s={s} burn={fire} />
				{fire ? <Flames f={f} x={150} y={1420} s={1.6} sparks={18} /> : null}
				<City base={1500} seed={51 + (s % 40)} color="#24345f" maxH={760} lit={0.07} f={f} haze={fire ? '#a05a40' : HAZE} />
				<Plume f={f} xs={[130, 960]} base={1380} lit={fire} />
				<rect y={1480} width={W} height={440} fill="#2a3354" />
				<Mist f={f} y={1240} h={300} k={0.7} />
				<Mist f={f} y={1470} h={200} k={0.7} seed={3} />
				<path d={`M300 ${top} L640 ${top + 44} L640 ${H} L300 ${H} Z`} fill="#51699f" />
				<path d={`M640 ${top + 44} L790 ${top + 4} L790 ${H} L640 ${H} Z`} fill="#2f4170" />
				{Array.from({length: 52}, (_, i) => {
					const y = top + 60 + i * 34;
					return <path key={i} d={`M300 ${y} L640 ${y + 20} L790 ${y - 6}`} stroke="#1a2748" strokeWidth={4} fill="none" />;
				})}
				{Array.from({length: 9}, (_, i) => <path key={`v${i}`} d={`M${300 + i * 42.5} ${top + i * 5.5} V${H}`} stroke="#1f2e54" strokeWidth={3} />)}
				{Array.from({length: 4}, (_, i) => <path key={`w${i}`} d={`M${670 + i * 34} ${top + 36 - i * 9} V${H}`} stroke="#18244a" strokeWidth={3} />)}
				{Array.from({length: 46}, (_, i) => {
					const c = Math.floor(hash(i + s) * 8);
					const r = Math.floor(hash(i + 9 + s) * 46);
					return <rect key={`l${i}`} data-flat x={303 + c * 42.5} y={top + 66 + r * 34 + c * 2.6} width={37} height={26} fill={hash(i) < 0.3 ? '#ffd48a' : '#8fb4ff'} opacity={hash(i) < 0.3 ? 0.65 * flicker(f, i, 0.95) : 0.12 + hash(i + 4) * 0.2} />;
				})}
				<path d={`M300 ${top + 420} L640 ${top + 130} L640 ${top + 430} L300 ${top + 760} Z`} fill="url(#glass)" />
				<path d={`M302 ${litY} L640 ${litY + 20} L788 ${litY - 6} L788 ${litY + 26} L640 ${litY + 52} L302 ${litY + 32} Z`} fill="#ffd48a" opacity={lamp} />
				<path data-flat d={`M440 ${litY + 38} v-14 q6 -10 12 0 v15 Z M520 ${litY + 42} v-16 q6 -10 12 0 v17 Z`} fill="#4a2a18" />
				<path d={`M300 ${top} L640 ${top + 44} L790 ${top + 4} L450 ${top - 34} Z`} fill="#7d92c4" />
				<path d={`M540 ${top + 10} L540 ${top - 128} M520 ${top - 40} H560 M526 ${top - 80} H554`} stroke="#2a3a66" strokeWidth={8} />
				<circle cx={540} cy={top - 112} r={60} fill="url(#gRed)" opacity={Math.floor(f / 20) % 2 ? 1 : 0.15} />
				{p.heli ? <Heli f={f} x={-200 + ((f * 5) % 1500)} y={top + 40} /> : null}
				<rect x={286} y={1640} width={520} height={280} fill="#46567f" />
				<rect x={270} y={1620} width={552} height={30} fill="#7d8db4" />
				<rect x={420} y={1690} width={240} height={230} fill="#a9c6f4" opacity={0.65} />
				<path d="M540 1690 V1920 M420 1690 H660" stroke="#26345a" strokeWidth={8} />
				<Mist f={f} y={1700} h={220} k={0.7} seed={6} />
				<Crowd n={num(p.zombies, 0)} f={f} s={s} y0={1850} y1={1908} h0={130} h1={220} />
			</Svg>
			<Grunge k={0.35} />
			<Lights ambient={fire ? '#4c4262' : '#3c4a78'} lamps={[{x: 540, y: litY + 20, r: 520, ry: 330, c: '#ffc878', k: 0.95 * lamp, bloom: 0.4}, {x: 540, y: 1800, r: 420, ry: 300, c: '#a9c6ff', k: 0.7 * flicker(f, 5), bloom: 0.15}, ...(fire ? [{x: 150, y: 1340, r: 800, c: '#ff8038', k: 0.92, bloom: 0.25}] : [])]} />
		</>
	);
};

// ---------------------------------------------------------------- nature
export const Forest: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const mx = 220 + hash(s) * 640;
	const my = 250 + hash(s + 1) * 200;
	const fire = Boolean(p.fire);
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={1350} burn={fire} />
				<RichMoon x={mx} y={my} r={54 + hash(s + 2) * 26} f={f} />
				{Array.from({length: 18}, (_, i) => <Pine key={`z${i}`} x={i * 66 - 20 + hash(i + s + 40) * 40} y={1230} h={330 + hash(i + 33 + s) * 190} color="#4a5f8c" s={i} />)}
				<Mist f={f} y={1050} h={200} k={0.8} />
				{fire ? <><Flames f={f} x={300} y={1240} s={1.3} sparks={20} /><Plume f={f} xs={[300]} base={1180} lit /></> : null}
				{Array.from({length: 12}, (_, i) => <Pine key={`a${i}`} x={i * 100 - 20 + hash(i + s) * 50} y={1270} h={(470 + hash(i + 3 + s) * 280) * (Math.abs(i * 100 - 535) < 150 ? 0.55 : 1)} color="#2e4168" s={i} />)}
				{p.cabin ? (
					<g>
						<path d="M452 1176 L540 1096 L628 1176 Z" fill="#4a3a30" />
						<rect x={468} y={1172} width={144} height={80} fill="#6a4c34" />
						<path d="M468 1190 H612 M468 1208 H612 M468 1226 H612" stroke="#3a2a1c" strokeWidth={3} />
						<rect data-flat x={506} y={1184} width={38} height={34} fill="#ffd48a" />
						<path d="M525 1184 V1218 M506 1201 H544" stroke="#4a3018" strokeWidth={4} />
						<rect x={566} y={1186} width={30} height={64} fill="#3a2618" />
						<rect x={580} y={1096} width={20} height={44} fill="#5a5a60" />
						<Plume f={f * 0.7} xs={[590]} base={1100} k={0.4} />
					</g>
				) : null}
				<Mist f={f} y={1170} h={150} k={0.8} seed={5} />
				<path d={`M0 1290 C200 1240 420 1270 540 1262 C760 1250 900 1290 ${W} 1262 V${H} H0 Z`} fill="#4d6070" />
				<path d={`M300 1920 C560 1640 470 1420 520 1262 L566 1262 C600 1420 760 1660 800 1920 Z`} fill="#7c8296" />
				{Array.from({length: 7}, (_, i) => <ellipse key={i} data-flat cx={560 + Math.sin(i * 2.2) * 60} cy={1340 + i * 84} rx={30 + i * 14} ry={5 + i * 2} fill="#5a6074" opacity={0.7} />)}
				{Array.from({length: 8}, (_, i) => <Pine key={`b${i}`} x={(i < 4 ? i * 92 - 90 : i * 92 + 440) + hash(i + 20 + s) * 40} y={1500 + hash(i) * 60} h={820 + hash(i + 8 + s) * 300} color="#1c2a48" s={i + 5} />)}
				{Array.from({length: 40}, (_, i) => {
					const y = 1320 + hash(i + 7) * 580;
					const x = hash(i + s) * W;
					const k = (y - 1200) / 400;
					return <path key={`g${i}`} data-flat d={`M${x} ${y} q${-6 * k} ${-22 * k} ${-14 * k} ${-34 * k} q${12 * k} ${8 * k} ${16 * k} ${30 * k} q${4 * k} ${-26 * k} ${14 * k} ${-38 * k} q${2 * k} ${20 * k} ${-6 * k} ${42 * k} Z`} fill="#33465a" />;
				})}
				<Crowd n={num(p.zombies, 0)} f={f} s={s} y0={1300} y1={1890} h0={170} h1={560} />
				<Mist f={f * 1.5} y={1420} h={300} k={0.55} seed={9} />
			</Svg>
			<Grunge k={0.35} />
			<Lights ambient={fire ? '#443a58' : '#33426c'} lamps={[{x: mx, y: my, r: 1300, c: '#8fa8e4', k: 0.75, bloom: 0.08}, {x: 560, y: 1500, r: 520, ry: 420, c: '#8fa4d4', k: 0.5, bloom: 0}, ...(p.cabin ? [{x: 525, y: 1202, r: 330, c: '#ffbf6a', k: 1, bloom: 0.55}] : []), ...(fire ? [{x: 300, y: 1180, r: 820, c: '#ff8038', k: 0.95, bloom: 0.28}] : [])]} />
			<Fore f={f} k={1.6}><path d="M-60 0 L54 0 L30 700 L44 1920 L-60 1920 Z M1140 0 L1046 0 L1060 900 L1036 1920 L1140 1920 Z" /></Fore>
		</>
	);
};

export const Lake: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const zombies = num(p.zombies, 0);
	const mx = 260 + hash(s) * 560;
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={930} />
				<RichMoon x={mx} y={300} r={62} f={f} />
				<path d={`M0 830 C160 700 300 780 420 720 C560 650 700 770 820 730 C940 690 1020 760 ${W} 720 V930 H0 Z`} fill="#4a6090" />
				<Mist f={f} y={800} h={90} k={0.7} />
				{Array.from({length: 22}, (_, i) => <Pine key={i} x={i * 52 - 20 + hash(i + s) * 30} y={930} h={150 + hash(i + 7 + s) * 170} color="#263a60" s={i} />)}
				<rect y={920} width={W} height={1000} fill="#36507e" />
				<g transform="translate(0 1846) scale(1 -1)" opacity={0.3}>{Array.from({length: 22}, (_, i) => <Pine key={i} x={i * 52 - 20 + hash(i + s) * 30 + Math.sin(f / 14 + i) * 4} y={920} h={150 + hash(i + 7 + s) * 170} color="#10192e" s={i} />)}</g>
				{Array.from({length: 34}, (_, i) => {
					const t = i / 34;
					const w = lerp(50, 190, t) * (0.5 + hash(i) * 0.6);
					return <ellipse key={i} data-flat cx={mx + Math.sin(f / 11 + i * 1.9) * lerp(8, 54, t)} cy={936 + t * t * 860} rx={w} ry={2 + t * 5} fill="#fbf3d8" opacity={0.75 - t * 0.45} />;
				})}
				{Array.from({length: 46}, (_, i) => {
					const t = hash(i + 3) ** 1.5;
					const y = 940 + t * 940;
					return <path key={`r${i}`} d={`M${((hash(i) * 1300 + f * (0.3 + t)) % 1300) - 110} ${y} q${20 + t * 40} ${-3 - t * 6} ${40 + t * 90} 0`} stroke="#a9c4f2" strokeWidth={1.5 + t * 3} fill="none" opacity={0.35} />;
				})}
				{Array.from({length: zombies}, (_, i) => {
					const x = i % 2 ? 90 + hash(i + s + 3) * 270 : 730 + hash(i + s + 3) * 260;
					const y = 1030 + hash(i + s + 5) * 300;
					const k = 0.7 + (y - 1040) / 420;
					const rise = 0.5 + 0.5 * Math.sin(f / 50 + i * 2);
					return (
						<g key={i}>
							{[0, 1].map((r) => <ellipse key={r} cx={x} cy={y + 6} rx={(70 + ((f + r * 40 + i * 13) % 80)) * k} ry={(14 + ((f + r * 40 + i * 13) % 80) * 0.2) * k} fill="none" stroke="#c9dcff" strokeWidth={2.5} opacity={0.5 * (1 - ((f + r * 40 + i * 13) % 80) / 80)} />)}
							<clipPath id={`lk${i}`}><rect x={x - 200} y={y - 400} width={400} height={404} /></clipPath>
							<g clipPath={`url(#lk${i})`}><RichWalker x={x - 10} y={y + (300 - rise * 110) * k} h={400 * k} frame={f * 0.4} seed={i + s + 2} flip={i % 2 === 1} eyes crawl={false} rimK={0.75} /></g>
							<ellipse cx={x + 6} cy={y + 4} rx={74 * k} ry={9 * k} fill="#c9dcff" opacity={0.22} />
						</g>
					);
				})}
				<Mist f={f} y={960} h={190} k={0.65} seed={2} />
				<path d="M470 1180 L436 1500 M612 1180 L650 1500 M402 1640 L384 1920 M684 1640 L704 1920" stroke="#4a3522" strokeWidth={26} strokeLinecap="round" />
				<path d="M380 1920 L470 1180 L610 1180 L700 1920 Z" fill="#94704c" />
				{Array.from({length: 17}, (_, i) => {
					const t = (i / 17) ** 1.7;
					const y = lerp(1182, 1920, t);
					return <g key={i}><path d={`M${lerp(470, 380, t)} ${y} H${lerp(610, 700, t)}`} stroke="#3c2a1a" strokeWidth={lerp(2, 10, t)} /><path d={`M${lerp(474, 390, t) + hash(i) * 60} ${y + lerp(3, 22, t)} h${lerp(20, 90, t)}`} stroke="#6a4d30" strokeWidth={2} /></g>;
				})}
				{[[470, 1180, 1], [610, 1180, 1], [424, 1560, 1.7], [656, 1560, 1.7]].map(([x, y, k], i) => <g key={i}><rect x={x - 11 * k} y={y - 74 * k} width={22 * k} height={96 * k} rx={5} fill="#7a5a3a" /><ellipse cx={x} cy={y - 74 * k} rx={11 * k} ry={5 * k} fill="#b08a5c" /><path d={`M${x - 11 * k} ${y - 44 * k} h${22 * k} M${x - 11 * k} ${y - 38 * k} h${22 * k}`} stroke="#d0b48a" strokeWidth={4 * k} /></g>)}
				{p.canoe ? (
					<g transform={`translate(810 1440) rotate(-10) translate(0 ${Math.sin(f / 20) * 6}) scale(1.25)`}>
						<ellipse cx={0} cy={36} rx={170} ry={18} fill="url(#gDark)" />
						<path d="M-160 -14 Q-140 46 0 48 Q140 46 160 -14 Q80 22 0 22 Q-80 22 -160 -14 Z" fill="#b2542f" />
						<path d="M-160 -14 Q0 40 160 -14 Q80 8 0 8 Q-80 8 -160 -14 Z" fill="#4a2a18" />
						<path d="M-60 12 L-56 -2 M50 12 L46 -2 M-150 -8 Q-40 60 -260 40" stroke="#d8b888" strokeWidth={5} fill="none" />
						<path d="M-90 -6 L90 -30 M90 -30 l34 -14 l6 12 l-34 12 Z" stroke="#c89a62" strokeWidth={7} fill="#c89a62" />
					</g>
				) : null}
			</Svg>
			<Grunge k={0.3} />
			<Lights ambient="#3a4a7a" lamps={[{x: mx, y: 300, r: 1200, c: '#a4baf0', k: 0.8, bloom: 0.08}, {x: mx, y: 1200, r: 420, ry: 700, c: '#c4d2f6', k: 0.6, bloom: 0.05}, {x: 540, y: 1560, r: 420, ry: 480, c: '#a9b8dc', k: 0.5, bloom: 0}]} />
			<Fore f={f} k={1.4}><path d="M-40 1920 L-40 1500 L10 1920 Z M40 1920 L70 1420 L84 1920 Z M110 1920 L190 1560 L150 1920 Z M1000 1920 L960 1480 L1030 1920 Z M1060 1920 L1090 1380 L1120 1920 Z" /><ellipse cx={72} cy={1430} rx={14} ry={56} /><ellipse cx={962} cy={1490} rx={13} ry={50} /></Fore>
		</>
	);
};

// ---------------------------------------------------------------- on the road
export const GasStation: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const on = level(str(p.light, 'flicker'), f, 13);
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={1200} />
				<City base={1170} seed={60 + (s % 40)} color="#2c3c66" maxH={210} lit={0.03} f={f} />
				{Array.from({length: 9}, (_, i) => <Pine key={i} x={i * 130 + hash(i + s) * 60} y={1180} h={180 + hash(i + 3 + s) * 170} color="#24365c" s={i} />)}
				<Mist f={f} y={1080} h={130} k={0.7} />
				<rect y={1160} width={W} height={760} fill="#5c6376" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1180 + (i / 7) ** 1.7 * 740} H${W}`} stroke="#444a5c" strokeWidth={2 + i} opacity={0.5} />)}
				<path data-flat d="M560 1540 L1080 1470 L1080 1500 L560 1576 Z M-20 1700 L430 1640 L430 1660 L-20 1726 Z" fill="#e0c860" opacity={0.4} />
				<ellipse data-flat cx={690} cy={1690} rx={270} ry={46} fill="#1e2944" opacity={0.75} />
				<ellipse cx={690} cy={1686} rx={200} ry={30} fill="url(#gWarm)" opacity={0.7 * on} />
				<rect x={680} y={760} width={420} height={420} fill="#8a92a6" />
				<rect x={664} y={736} width={440} height={56} fill="#b5473c" />
				<Word x={884} y={776} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={38} fill="#fff2d6" opacity={0.35 + 0.65 * on}>MARKET</Word>
				{[716, 850].map((x, i) => (
					<g key={i}>
						<rect x={x} y={840} width={122} height={190} fill={mix('#26304a', '#ffe9b4', on * flicker(f, i + 40, 0.9))} />
						{[880, 930, 980].map((y) => <g key={y}><rect data-flat x={x} y={y} width={122} height={5} fill="#4a5268" />{Array.from({length: 7}, (_, k) => hash(k + y + i + s) < 0.55 ? <rect key={k} data-flat x={x + 6 + k * 16} y={y - 24} width={11} height={24} fill={['#c0453a', '#3a8f5a', '#e0a53a', '#3a6fae'][Math.floor(hash(k * 3 + y) * 4)]} opacity={0.85} /> : null)}</g>)}
						<path d={`M${x + 10} 1030 L${x + 60} 840 L${x + 84} 840 L${x + 34} 1030 Z`} fill="#ffffff" opacity={0.14} />
					</g>
				))}
				<rect x={984} y={840} width={92} height={340} fill={mix('#1c2438', '#f0dcae', on * 0.8)} />
				<path d="M984 840 H1076 V1180 H984 Z M1030 840 V1180" stroke="#5a6278" strokeWidth={9} fill="none" />
				<rect x={62} y={640} width={34} height={560} fill="#6c7488" />
				<rect x={4} y={470} width={152} height={210} rx={14} fill="#c8483a" />
				<rect x={18} y={486} width={124} height={62} rx={6} fill="#fff0cc" opacity={0.3 + 0.7 * on} />
				<Word x={80} y={532} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={46} fill="#c8483a">GAS</Word>
				{['1.89', '2.04'].map((t, i) => <g key={t}><rect data-flat x={18} y={562 + i * 54} width={124} height={44} rx={4} fill="#14181f" /><Word x={80} y={597 + i * 54} textAnchor="middle" fontFamily="VT323, monospace" fontSize={44} fill="#ff6a4a" opacity={0.3 + 0.7 * on}>{t}</Word></g>)}
				<path d="M20 700 L740 700 L720 780 L40 780 Z" fill="#cfd5e2" />
				<rect x={20} y={690} width={720} height={26} fill="#c8483a" />
				<rect x={40} y={774} width={680} height={16} fill="#8d95a8" />
				{[130, 300, 470, 640].map((x, i) => <g key={x}><rect data-flat x={x - 50} y={776} width={100} height={12} fill="#fff8de" opacity={0.15 + 0.85 * on * flicker(f, i + 60, 0.93)} /><Shaft x={x} y={788} w={90} x2={x} y2={1340} w2={330} warm k={0.34 * on} /></g>)}
				{[220, 520].map((x, i) => (
					<g key={i}>
						<ellipse cx={x} cy={1258} rx={130} ry={24} fill="url(#gDark)" />
						<rect x={x - 22} y={788} width={44} height={460} fill="#7d8598" />
						<rect x={x - 100} y={1236} width={200} height={24} rx={6} fill="#a8afbe" />
						<rect x={x - 64} y={980} width={128} height={262} rx={16} fill="#c8483a" />
						<rect x={x - 54} y={1090} width={108} height={140} rx={8} fill="#d8dce6" />
						<rect data-flat x={x - 46} y={998} width={92} height={72} rx={8} fill={on > 0.3 ? '#a8e0c4' : '#1c2a28'} />
						<Word x={x} y={1046} textAnchor="middle" fontFamily="VT323, monospace" fontSize={33} fill="#12312a">{i ? '00.00' : '13.07'}</Word>
						<path d={`M${x + 60} 1040 q52 10 40 90 q-10 70 -44 60`} stroke="#20232c" strokeWidth={10} fill="none" />
						<rect x={x + 50} y={1020} width={26} height={44} rx={6} fill="#2a2e3a" />
					</g>
				))}
				{p.car ? <g transform="translate(130 1450) scale(1.04)"><Car f={f} body="#5f86a8" /></g> : null}
				<Crowd n={num(p.zombies, 0)} f={f} s={s} y0={1300} y1={1890} h0={220} h1={600} />
				<Mist f={f * 1.3} y={1420} h={300} k={0.35} seed={7} />
				{on > 0.3 ? <Motes f={f} n={30} x={60} y={800} w={680} h={600} k={0.6} /> : null}
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient="#323f68" lamps={[{x: 380, y: 1080, r: 640, ry: 620, c: '#ffe0a4', k: 0.95 * on, bloom: 0.18}, {x: 840, y: 960, r: 380, c: '#ffe4b0', k: 0.9 * on, bloom: 0.2}, {x: 80, y: 560, r: 260, c: '#ffb090', k: 0.4 + 0.6 * on, bloom: 0.2}, {x: 640, y: 1500, r: 700, ry: 360, c: '#8fa4d8', k: 0.45, bloom: 0}]} />
			<Fore f={f}><path d="M1140 1640 L1000 1700 L960 1920 L1140 1920 Z" /></Fore>
		</>
	);
};

export const Skybridge: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const on = level(str(p.light, 'off'), f, 66);
	const L = (t: number, v: number, left: boolean): [number, number] => [left ? lerp(0, 430, t) : lerp(W, 650, t), lerp(lerp(0, 760, t), lerp(H, 1000, t), v)];
	const ribs = [0.02, 0.26, 0.45, 0.6, 0.72, 0.82, 0.9];
	return (
		<>
			<Svg>
				<Sky f={f} s={s} burn />
				<City base={1500} seed={70 + (s % 40)} color="#26366a" maxH={960} lit={0.1} f={f} haze="#a8603f" />
				<Flames f={f} x={200 + hash(s) * 600} y={1420} s={1.1} />
				<Plume f={f} xs={[200 + hash(s) * 600]} base={1380} lit />
				<rect x={400} y={430} width={280} height={600} fill="#3a4c80" />
				{Array.from({length: 45}, (_, i) => <rect key={i} data-flat x={412 + (i % 5) * 52} y={448 + Math.floor(i / 5) * 62} width={40} height={44} fill={hash(i + s) < 0.3 ? '#ffd48a' : '#8fb0f0'} opacity={hash(i + s) < 0.3 ? 0.8 * flicker(f, i, 0.96) : 0.16} />)}
				<path d={`M0 0 L430 760 L650 760 L${W} 0 Z`} fill="#4a5672" />
				<path d={`M0 ${H} L430 1000 L650 1000 L${W} ${H} Z`} fill="#7a8299" />
				{ribs.map((t, i) => <path key={`f${i}`} d={`M${L(t, 1, true).join(' ')} L${L(t, 1, false).join(' ')}`} stroke="#4d556c" strokeWidth={lerp(12, 2, t)} />)}
				<path d="M340 1920 L516 1000 L564 1000 L740 1920 Z" fill="#a04a44" opacity={0.75} />
				{[true, false].map((left) => (
					<g key={String(left)}>
						{ribs.slice(0, -1).map((t, i) => {
							const t1 = ribs[i + 1];
							return <polygon key={i} points={[L(t, 0, left), L(t1, 0, left), L(t1, 1, left), L(t, 1, left)].map((q) => q.join(',')).join(' ')} fill="url(#glass)" opacity={0.75} />;
						})}
						<path d={`M${L(0, 0.62, left).join(' ')} L${L(1, 0.62, left).join(' ')}`} stroke="#c0c8dc" strokeWidth={12} />
						<path d={`M${L(0, 0.97, left).join(' ')} L${L(1, 0.97, left).join(' ')}`} stroke="#5d6680" strokeWidth={26} />
					</g>
				))}
				{ribs.map((t, i) => <path key={i} d={`M${L(t, 1, true).join(' ')} L${L(t, 0, true).join(' ')} L${L(t, 0, false).join(' ')} L${L(t, 1, false).join(' ')}`} stroke="#8a93ac" strokeWidth={lerp(30, 5, t)} fill="none" strokeLinejoin="round" />)}
				{ribs.slice(0, 5).map((t, i) => <ellipse key={`l${i}`} data-flat cx={540} cy={lerp(0, 760, t) + 16} rx={lerp(110, 26, t)} ry={lerp(15, 4, t)} fill="#fff6da" opacity={0.12 + 0.88 * on} />)}
				{p.cracks ? (
					<g fill="none" stroke="#f2f7ff" strokeLinecap="round">
						{[[250, 640, 1], [770, 860, 0.8]].map(([x, y, k], j) => (
							<g key={j} transform={`translate(${x} ${y}) scale(${k})`}>
								{Array.from({length: 11}, (_, i) => {
									const a = i * 0.571 + hash(i + j) * 0.4;
									const r = 70 + hash(i + j * 5) * 130;
									return <path key={i} strokeWidth={3} opacity={0.85} d={`M0 0 L${Math.cos(a) * r * 0.5 + hash(i) * 14} ${Math.sin(a) * r * 0.5} L${Math.cos(a + 0.16) * r} ${Math.sin(a + 0.16) * r}`} />;
								})}
								{[28, 58, 92].map((r) => <path key={r} strokeWidth={2} opacity={0.6} d={`M${r} 0 ${[1, 2, 3, 4, 5, 6].map((i) => `L${Math.cos(i * 1.047) * r * (0.85 + hash(i + r) * 0.3)} ${Math.sin(i * 1.047) * r * (0.85 + hash(i + r) * 0.3)}`).join(' ')}`} />)}
								<circle r={90} fill="url(#gWhite)" opacity={0.18} stroke="none" />
							</g>
						))}
					</g>
				) : null}
				{Array.from({length: num(p.zombies, 0)}, (_, i) => ({i, d: 0.15 + hash(i + s + 31) * 0.6})).sort((a, b) => a.d - b.d).map(({i, d}) => <RichWalker key={i} x={540 + (hash(i + s) - 0.5) * lerp(120, 700, d)} y={lerp(1000, 1800, d)} h={lerp(200, 800, d)} frame={f} seed={i + s} flip={hash(i + s + 2) < 0.5} eyes={d > 0.3} />)}
			</Svg>
			<Grunge k={0.4} />
			<Lights ambient={mix('#40406a', '#8a8ca4', on)} lamps={[{x: 200 + hash(s) * 600, y: 1360, r: 700, c: '#ff8a48', k: 0.75, bloom: 0.18}, {x: 540, y: 700, r: 700, c: '#a9bcf0', k: 0.6, bloom: 0.06}, ...(on ? [{x: 540, y: 300, r: 900, c: '#fff0cc', k: 0.8 * on, bloom: 0.1}] : [])]} />
		</>
	);
};

export const Truck: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const lights = p.lights !== false;
	const wipe = p.wipers ? Math.abs((f % 40) / 20 - 1) : 0;
	const hz = 760;
	const shake = Math.sin(f / 2.1) * 1.6;
	return (
		<>
			<Svg>
				<Sky f={f} s={s} h={900} />
				{Array.from({length: 16}, (_, i) => <Pine key={`b${i}`} x={i * 74 - 20 + hash(i + s) * 30} y={hz + 14} h={130 + hash(i + 4 + s) * 130} color="#3d5282" s={i} />)}
				<rect y={hz} width={W} height={560} fill="#4a5a66" />
				<path d={`M500 ${hz} L580 ${hz} L1160 1310 L-80 1310 Z`} fill="#6a7084" />
				<path d={`M504 ${hz} L-50 1310 M576 ${hz} L1130 1310`} stroke="#e8e2c8" strokeWidth={7} opacity={0.7} />
				<Mist f={f} y={hz - 20} h={90} k={0.7} />
				{[0, 1, 2, 3, 4, 5].map((k) => {
					const t = ((k / 6 + f * 0.02) % 1) ** 2;
					const t2 = Math.min(1, t + 0.03 + t * 0.08);
					const w = (q: number) => lerp(1.5, 13, q);
					return <polygon key={k} data-flat points={`${540 - w(t)},${lerp(hz + 6, 1310, t)} ${540 + w(t)},${lerp(hz + 6, 1310, t)} ${540 + w(t2)},${lerp(hz + 6, 1310, t2)} ${540 - w(t2)},${lerp(hz + 6, 1310, t2)}`} fill="#fff2b8" opacity={0.9} />;
				})}
				{[0, 1, 2, 3, 4, 5].flatMap((k) => [-1, 1].map((side) => {
					const t = ((k / 6 + f * 0.012 + hash(k + s) * 0.05) % 1) ** 2;
					return {k, side, t};
				})).sort((a, b) => a.t - b.t).map(({k, side, t}) => <Pine key={`${k}${side}`} x={540 + side * lerp(70, 900, t) + side * hash(k + s) * 40} y={lerp(hz + 10, 1420, t)} h={lerp(120, 1500, t)} color={mix('#33486f', '#141e34', t)} s={k} />)}
				{Array.from({length: num(p.zombies, 0)}, (_, i) => ({i, d: ((hash(i + 7) + f * 0.004) % 1) * 0.8 + 0.1})).sort((a, b) => a.d - b.d).map(({i, d}) => <RichWalker key={i} x={540 + (hash(i + 2) - 0.5) * lerp(200, 900, d)} y={lerp(hz + 30, 1290, d)} h={lerp(90, 600, d)} frame={f} seed={i + 9 + s} flip={hash(i + s) < 0.5} eyes crawl={false} rim="#fff0c8" rimK={lights ? 0.9 : 0.5} />)}
			</Svg>
			<Lights ambient={lights ? '#26325a' : '#3a4874'} vignette={0} lamps={lights ? [{x: 400, y: 1080, r: 460, ry: 420, c: '#fff0c4', k: 1, bloom: 0.16}, {x: 680, y: 1080, r: 460, ry: 420, c: '#fff0c4', k: 1, bloom: 0.16}, {x: 540, y: 880, r: 420, ry: 240, c: '#ffeec0', k: 0.8, bloom: 0.1}] : [{x: 540, y: 700, r: 900, c: '#8fa8e0', k: 0.6, bloom: 0}]} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateY(${shake}px)`}}>
				<path d="M100 170 L980 170 L1020 1290 L60 1290 Z" fill="url(#glass)" opacity={0.4} />
				{p.rain ? <g clipPath="url(#screen)"><clipPath id="screen"><path d="M100 170 L980 170 L1020 1250 L60 1250 Z" /></clipPath>{Array.from({length: 70}, (_, i) => { const y = ((hash(i + 9) * 1100 + f * (3 + hash(i) * 6)) % 1100) + 170; const x = 90 + hash(i + 3) * 900 + (hash(i + 3) - 0.5) * (y - 170) * 0.3; const r = 3 + hash(i + 5) * 7; return <g key={i}><path d={`M${x} ${y} l${(hash(i + 3) - 0.5) * -14} ${-10 - r * 4}`} stroke="#dbe8ff" strokeWidth={r} opacity={0.1} strokeLinecap="round" /><ellipse cx={x} cy={y} rx={r * 0.9} ry={r * 1.1} fill="#cfe0ff" opacity={0.3} /><circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.28} fill="#fff" opacity={0.7} /></g>; })}</g> : null}
				{p.wipers ? <g transform="translate(300 1290)"><path d={`M0 0 L${Math.cos(Math.PI * (1 - wipe * 0.8)) * 540} ${-Math.sin(Math.PI * (1 - wipe * 0.8)) * 540}`} stroke="#0b0d14" strokeWidth={16} strokeLinecap="round" /><path d={`M${Math.cos(Math.PI * (1 - wipe * 0.8)) * 160} ${-Math.sin(Math.PI * (1 - wipe * 0.8)) * 160} L${Math.cos(Math.PI * (1 - wipe * 0.8)) * 560} ${-Math.sin(Math.PI * (1 - wipe * 0.8)) * 560}`} stroke="#3a4054" strokeWidth={7} /></g> : null}
				<Mat>
					<path d={`M0 0 L${W} 0 L${W} 210 Q540 120 0 210 Z`} fill="#242936" />
					<path d="M0 0 L130 0 L66 1310 L0 1310 Z" fill="#20242f" />
					<path d={`M${W} 0 L${W - 130} 0 L${W - 66} 1310 L${W} 1310 Z`} fill="#1a1e28" />
					<rect x={420} y={176} width={240} height={84} rx={24} fill="#2c3240" />
					<rect x={434} y={188} width={212} height={60} rx={16} fill="#5c6f98" />
					<path d={`M540 160 L${540 + Math.sin(f / 9) * 14} 330`} stroke="#8a7a50" strokeWidth={3} />
					<path d={`M${540 + Math.sin(f / 9) * 14} 320 l24 54 l-16 -4 l18 44 l-52 0 l18 -44 l-16 4 Z`} fill="#4f8a58" />
					<path d={`M0 1300 Q540 1180 ${W} 1300 L${W} ${H} L0 ${H} Z`} fill="#3a4152" />
					<path d={`M0 1326 Q540 1206 ${W} 1326 L${W} 1352 Q540 1232 0 1352 Z`} fill="#4c556b" />
					<path d="M240 1360 Q540 1290 840 1360 L820 1560 L260 1560 Z" fill="#1c202a" />
				</Mat>
				{[380, 700].map((x, i) => (
					<g key={i}>
						<circle cx={x} cy={1450} r={140} fill="url(#gWarm)" opacity={0.4} />
						<circle cx={x} cy={1450} r={88} fill="#0c0e14" stroke="#7d8598" strokeWidth={7} />
						{Array.from({length: 11}, (_, k) => { const a = -3.7 + k * 0.42; return <path key={k} d={`M${x + Math.cos(a) * 74} ${1450 + Math.sin(a) * 74} L${x + Math.cos(a) * (k % 2 ? 64 : 56)} ${1450 + Math.sin(a) * (k % 2 ? 64 : 56)}`} stroke={k > 8 ? '#ff5a40' : '#ffe6b8'} strokeWidth={4} />; })}
						<path d={`M${x} 1450 L${x + Math.cos(-2.4 + i * 0.9 + Math.sin(f / 30) * 0.05) * 62} ${1450 + Math.sin(-2.4 + i * 0.9 + Math.sin(f / 30) * 0.05) * 62}`} stroke="#ff7a30" strokeWidth={6} strokeLinecap="round" />
						<circle cx={x} cy={1450} r={10} fill="#8a92a6" />
					</g>
				))}
				<Mat>
					<rect x={850} y={1400} width={180} height={150} rx={10} fill="#20242f" />
					<rect data-flat x={864} y={1414} width={152} height={52} rx={5} fill="#16301e" />
					<circle cx={888} cy={1508} r={20} fill="#59617a" />
					<circle cx={992} cy={1508} r={20} fill="#59617a" />
					<path d="M126 1920 Q116 1620 540 1584 Q964 1620 954 1920 L886 1920 Q890 1690 540 1656 Q190 1690 194 1920 Z" fill="#191c24" />
					<path d="M440 1800 Q540 1750 640 1800 L660 1920 L420 1920 Z" fill="#262a36" />
				</Mat>
				<Word x={940} y={1454} textAnchor="middle" fontFamily="VT323, monospace" fontSize={46} fill="#7ff0a0" opacity={0.6 + 0.4 * flicker(f, 8, 0.9)}>--.- FM</Word>
				<path d="M170 1790 Q210 1640 380 1606" stroke="#7d8598" strokeWidth={6} fill="none" opacity={0.4} />
			</svg>
			<Lights ambient="#8d94ac" vignette={0.55} lamps={[{x: 540, y: 1450, r: 420, ry: 220, c: '#ffb870', k: 0.7, bloom: 0.08}, {x: 540, y: 900, r: 900, c: '#ffffff', k: 0.9, bloom: 0}]} />
		</>
	);
};
export {clamp};
