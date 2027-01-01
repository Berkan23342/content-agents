import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Look, RAINBOW, Season} from '../common';
import type {Bg} from '../Fun';
import {Ball, Lin, Tone, blend, hash, range} from './kit';

const W = 1920;
const H = 1080;
const Full: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg style={{position: 'absolute', inset: 0, ...style}} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg>
);

// ---------------------------------------------------------------- light and season
type Time = 'day' | 'dusk' | 'night' | 'rain';
/** Every colour of a landscape passes through the light of the scene, so trees, barn and grass belong together. */
const LIGHT: Record<Time, [string, number]> = {day: ['#ffffff', 0], dusk: ['#b8502e', 0.24], night: ['#10205c', 0.62], rain: ['#6d8096', 0.36]};
const SNOW_DUSK: [string, number] = ['#e0508f', 0.2]; // pink snow at sunset; orange light would turn it grey
const Air = React.createContext<{time: Time; season: Season; t: (c: string) => string}>({time: 'day', season: 'spring', t: (c) => c});

type Land = {far1: string[]; far2: string[]; bush: string[]; mid: string[]; front: string[]; blades: string[]; path: string[]};
const LAND: Record<Season, Land> = {
	spring: {far1: ['#8fc3dc', '#c4e6e2'], far2: ['#86cba0', '#bfe8b8'], bush: ['#76bf94', '#8fd0a0', '#b4e3b0'], mid: ['#c6ec72', '#7fce58', '#45a549'], front: ['#a5df58', '#5cba47', '#2b8a40'], blades: ['#4fae45', '#7ccb50', '#379a43', '#a4dc5c'], path: ['#fbe9bd', '#dcb678']},
	summer: {far1: ['#86bfe0', '#c8e8dc'], far2: ['#7cc487', '#b9e29a'], bush: ['#66b47c', '#7dc486', '#a9d98e'], mid: ['#cfe75c', '#84c948', '#3f9a42'], front: ['#aedb4a', '#55b03f', '#24803a'], blades: ['#45a33d', '#86c945', '#2f8f3c', '#b9dd55'], path: ['#fdeabf', '#e0b670']},
	autumn: {far1: ['#a9b6d0', '#ecd9c4'], far2: ['#d9a872', '#f0d6a0'], bush: ['#d98a4a', '#e6a95a', '#f5cd7c'], mid: ['#f7dc7a', '#dcb04a', '#a87c34'], front: ['#ecc55a', '#c08f38', '#865f2c'], blades: ['#c99a3a', '#e6c053', '#a87830', '#f2d774'], path: ['#f7e2b8', '#cfa368']},
	winter: {far1: ['#9dbbe0', '#dfeaf7'], far2: ['#b7cfe8', '#e6f0fa'], bush: ['#a9c4dd', '#bcd3e7', '#f2f8fd'], mid: ['#ffffff', '#eaf2fb', '#b9cfe8'], front: ['#ffffff', '#f1f6fd', '#a9c3e2'], blades: ['#c3d5e8', '#dbe7f3', '#aec5dd'], path: ['#dfe8f3', '#bccde2']},
};
/** Leaf colours of the two kinds of trees in each season: back, middle and sunlit clumps, each [dark, base, light]. */
type Leaves = [string[], string[], string[]];
const LEAF: Record<Season, [Leaves, Leaves]> = {
	spring: [[['#1b663c', '#257c46', '#2f8d4c'], ['#318f47', '#43a94b', '#5cbf4e'], ['#6cc04f', '#8dd255', '#c3ea6a']], [['#a8416e', '#c45a86', '#d87099'], ['#d9709a', '#ee93b4', '#f7acc6'], ['#f5a8c4', '#ffc6d9', '#ffe6ee']]],
	summer: [[['#155a36', '#1d6f3d', '#277f43'], ['#2a8540', '#3a9e44', '#52b548'], ['#62b346', '#83c94c', '#b8e060']], [['#1d6147', '#267551', '#33875b'], ['#35905a', '#4aa963', '#65bf6c'], ['#6cbf68', '#92d576', '#c4eb8c']]],
	autumn: [[['#9a3a1c', '#b84c20', '#cc5c25'], ['#cf5a22', '#e8772a', '#f29038'], ['#f2932f', '#ffb545', '#ffd873']], [['#a8741c', '#c28d24', '#d6a02e'], ['#d99f28', '#efbd38', '#f8cf52'], ['#f5c843', '#ffe06a', '#fff0a0']]],
	winter: [[['#3f6c74', '#4f7f86', '#5f9096'], ['#7ba5b4', '#a6c6d3', '#c9deea'], ['#d5e4f1', '#f3f8fd', '#ffffff']], [['#46707c', '#5a868f', '#6b97a0'], ['#8fb3c4', '#b5d0de', '#d6e6f0'], ['#dce8f4', '#f6fafe', '#ffffff']]],
};

const Clump: React.FC<{id: string; c: string[]}> = ({id, c: [dark, base, light]}) => (
	<g id={id}>
		{range(9).map((i) => {
			const a = (i / 9) * Math.PI * 2;
			const [cx, cy] = [Math.cos(a) * 25, Math.sin(a) * 25];
			return <ellipse key={i} cx={cx} cy={cy} rx={18} ry={11} transform={`rotate(${i * 40} ${cx} ${cy})`} fill={[dark, base, light][i % 3]} />;
		})}
		<circle r={26} fill={base} />
		{[[-8, -6], [9, -10], [3, 8], [-12, 9]].map(([cx, cy], i) => <ellipse key={`l${i}`} cx={cx} cy={cy} rx={10} ry={6} transform={`rotate(${i * 50} ${cx} ${cy})`} fill={i % 2 ? light : blend(base, light, 0.4)} opacity={0.8} />)}
	</g>
);
/** A soft round shadow on the ground (a gradient, much faster than a blur). */
const Shade: React.FC<{x: number; y: number; rx: number; ry?: number; o?: number}> = ({x, y, rx, ry = rx * 0.14, o = 0.4}) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#shade)" opacity={o} />;

// ---------------------------------------------------------------- plants
/** A tree of many leaf clumps, dark behind and sunlit on the upper right, all swaying a little. */
const Tree: React.FC<{x: number; y: number; s: number; seed: number; kind?: 0 | 1}> = ({x, y, s, seed, kind = 0}) => {
	const frame = useCurrentFrame();
	const {season} = React.useContext(Air);
	const clump = (i: number, layer: number) => {
		const a = hash(i + seed * 17 + layer * 91) * Math.PI * 2;
		const d = i < 2 ? 0.16 : Math.sqrt(hash(i + seed * 29 + layer * 53)); // always some leaves in the middle
		const snow = season === 'winter' && layer === 2;
		const cx = Math.cos(a) * d * 122 + (layer === 2 ? 30 : 0) * (1 - d);
		const cy = -290 + Math.sin(a) * d * (snow ? 52 : 96) - layer * (snow ? 26 : 13);
		const r = 40 - layer * 6 + hash(i * 3 + seed) * 12;
		return <use key={`${layer}-${i}`} href={`#cl${kind}${layer}`} transform={`translate(${cx + Math.sin(frame / 22 + i + seed) * 1.6} ${cy}) scale(${r / 40}) rotate(${hash(i + layer) * 360})`} />;
	};
	const fruit = season === 'winter' || season === 'autumn' || (season === 'spring' && kind === 1) ? 0 : 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Shade x={-20} y={4} rx={170} ry={24} />
			<path d="M-30 6 C-14 -60 -18 -140 -22 -200 L22 -200 C16 -140 18 -60 40 6 C20 -2 -10 -2 -30 6Z" fill="url(#bark)" />
			<path d="M-6 -190 Q-40 -230 -74 -246 M8 -190 Q40 -232 80 -250" stroke="url(#bark)" strokeWidth={15} strokeLinecap="round" fill="none" />
			<path d="M-6 -10 Q-2 -80 -8 -170 M12 -20 Q8 -90 10 -150" stroke="#3a2010" strokeWidth={3.5} fill="none" opacity={0.45} />
			<g transform={`rotate(${Math.sin(frame / 38 + seed) * 1.1} 0 -190)`}>
				{range(22).map((i) => clump(i, 0))}
				{range(19).map((i) => clump(i, 1))}
				{range(12).map((i) => clump(i, 2))}
				{range(fruit).map((i) => (
					<g key={`a${i}`} transform={`translate(${(hash(i + seed * 5) - 0.5) * 190} ${-290 + (hash(i + seed * 9) - 0.4) * 130}) rotate(${Math.sin(frame / 18 + i) * 6})`}>
						<circle r={12} fill="url(#apple)" />
						<path d="M0 -11 q2 -8 6 -10" stroke="#50301a" strokeWidth={3} fill="none" />
						<ellipse cx={4} cy={-4} rx={3} ry={4} fill="#fff" opacity={0.7} />
					</g>
				))}
			</g>
		</g>
	);
};

const Pine: React.FC<{x: number; y: number; s: number; seed: number; haze?: number}> = ({x, y, s, seed, haze = 0}) => {
	const frame = useCurrentFrame();
	const {season, t} = React.useContext(Air);
	const fog = (c: string) => blend(t(c), t(season === 'autumn' ? '#e9d3ae' : season === 'winter' ? '#dbe7f4' : '#b9dfc4'), haze);
	const tier = (i: number) => {
		const [y0, w, h] = [-330 + i * 56, 34 + i * 21, 92 + i * 6];
		const edge = range(7).map((k) => {
			const px = w - (k * 2 * w) / 6;
			return `Q${px + w / 9} ${y0 + h + (k % 2 ? 0 : 13)} ${px} ${y0 + h - 5 + (k % 2 ? 9 : 0)}`;
		}).join(' ');
		return (
			<g key={i} transform={`rotate(${Math.sin(frame / 34 + seed + i * 0.4) * (0.9 - i * 0.12)} 0 0)`}>
				<path d={`M0 ${y0} Q${w * 0.35} ${y0 + h * 0.6} ${w} ${y0 + h - 5} ${edge} Q${-w * 0.35} ${y0 + h * 0.6} 0 ${y0}Z`} fill={fog(['#1f6a4a', '#1a5f45', '#1f6a4a', '#195a42', '#1d6446'][i])} />
				<path d={`M0 ${y0} Q${w * 0.35} ${y0 + h * 0.6} ${w} ${y0 + h - 5} Q${w * 0.5} ${y0 + h * 0.86} ${w * 0.18} ${y0 + h * 0.8} Q${w * 0.1} ${y0 + h * 0.4} 0 ${y0}Z`} fill={fog('#55b06a')} opacity={0.75} />
				{season === 'winter' && (haze < 0.3 || i < 2) ? <path d={`M0 ${y0 - 3} Q${w * 0.35} ${y0 + h * 0.56} ${w * 0.9} ${y0 + h * 0.86} Q${w * 0.5} ${y0 + h * 0.74} ${w * 0.24} ${y0 + h * 0.6} Q${w * 0.04} ${y0 + h * 0.5} ${-w * 0.24} ${y0 + h * 0.44} Q${-w * 0.12} ${y0 + h * 0.26} 0 ${y0 - 3}Z`} fill={fog('#ffffff')} /> : null}
			</g>
		);
	};
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{haze < 0.3 ? <Shade x={0} y={2} rx={130} ry={18} /> : null}
			<path d="M-13 4 L-9 -60 H9 L13 4Z" fill={fog('#6e4426')} />
			{[4, 3, 2, 1, 0].map(tier)}
		</g>
	);
};

const Bush: React.FC<{x: number; y: number; s: number; kind?: 0 | 1; seed?: number}> = ({x, y, s, kind = 0, seed = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Shade x={0} y={4} rx={112} ry={15} />
		{[[-52, -28, 0, 1], [52, -28, 0, 1], [0, -44, 0, 1.2], [-28, -26, 1, 1], [30, -28, 1, 1.05], [4, -50, 1, 0.95], [22, -60, 2, 0.75], [50, -42, 2, 0.6], [-20, -52, 2, 0.6]].map(([cx, cy, l, r], i) => (
			<use key={i} href={`#cl${kind}${l}`} transform={`translate(${cx} ${cy}) scale(${r}) rotate(${hash(i + seed) * 360})`} />
		))}
	</g>
);

type Hill = [number, number][][];
/** Height of a hill edge at x: a curve through [start, control, end] pieces. */
const hillY = (x: number, segs: Hill) => {
	const [p, c, e] = segs.find((q) => x <= q[2][0]) ?? segs[segs.length - 1];
	let [lo, hi] = [0, 1];
	for (let k = 0; k < 12; k++) {
		const t = (lo + hi) / 2;
		if ((1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * e[0] < x) lo = t;
		else hi = t;
	}
	return (1 - lo) ** 2 * p[1] + 2 * lo * (1 - lo) * c[1] + lo * lo * e[1];
};
// the characters stand at y=900, so this hill stays above that line everywhere
const MID: Hill = [[[-60, 868], [380, 782], [820, 846]], [[820, 846], [1260, 910], [1980, 822]]];
const FRONT: Hill = [[[-60, 985], [520, 885], [1060, 965]], [[1060, 965], [1600, 1045], [1980, 945]]];

const Blades: React.FC<{n: number; hill: Hill; depth: number; h: number; colors: string[]; seed: number}> = ({n, hill, depth, h, colors, seed}) => {
	const frame = useCurrentFrame();
	const spots = React.useMemo(() => range(n).map((i) => {
		const x = hash(i + seed) * 1980 - 30;
		return {x, y: hillY(x, hill) + 4 + (depth * i) / n};
	}), [n, hill, depth, seed]);
	// one path per colour: hundreds of blades cost only a few shapes
	const d = colors.map(() => '');
	spots.forEach(({x, y}, i) => {
		const k = i / n;
		const hh = h * (0.5 + k * 0.7) * (0.7 + hash(i + seed + 5) * 0.6);
		const wind = Math.sin(frame / 20 + x / 170) * hh * 0.16 + (hash(i + 77) - 0.5) * hh * 0.5;
		const w = 2.5 + k * 3.5;
		d[Math.floor(hash(i + seed + 9) * colors.length)] += `M${(x - w).toFixed(1)} ${y.toFixed(1)}Q${(x - w * 0.4 + wind * 0.3).toFixed(1)} ${(y - hh * 0.6).toFixed(1)} ${(x + wind).toFixed(1)} ${(y - hh).toFixed(1)}Q${(x + w + wind * 0.3).toFixed(1)} ${(y - hh * 0.5).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}Z`;
	});
	return <>{d.map((p, i) => <path key={i} d={p} fill={colors[i]} />)}</>;
};

const Bloom: React.FC<{x: number; y: number; s: number; c: string; k: number}> = ({x, y, s, c, k}) => {
	const frame = useCurrentFrame();
	const n = k % 2 ? 7 : 5;
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 20 + x / 170) * 6})`}>
			<path d="M0 0 Q4 -20 0 -42" stroke="#3c8f35" strokeWidth={4} fill="none" />
			<path d="M1 -14 Q18 -24 20 -34 Q6 -32 1 -14Z" fill="#59b648" />
			{range(n).map((i) => <ellipse key={i} cx={0} cy={-55} rx={k % 2 ? 5.5 : 8} ry={12} fill={i % 2 ? c : blend(c, '#ffffff', 0.25)} transform={`rotate(${(i * 360) / n} 0 -43)`} />)}
			<circle cy={-43} r={6.5} fill="#ffc531" /><circle cx={2} cy={-45} r={2.5} fill="#fff2b0" />
		</g>
	);
};
const Mushroom: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Shade x={0} y={2} rx={46} ry={8} />
		<path d="M-11 0 Q-9 -26 -8 -40 H9 Q10 -24 13 0 Q0 6 -11 0Z" fill="#fbeed8" />
		<path d="M-42 -34 C-36 -76 36 -80 42 -34 Q0 -22 -42 -34Z" fill="url(#apple)" />
		{[[-20, -50, 6], [2, -62, 7], [22, -46, 5]].map(([cx, cy, r]) => <ellipse key={cx} cx={cx} cy={cy} rx={r} ry={r * 0.8} fill="#fff" />)}
	</g>
);

// ---------------------------------------------------------------- sky
const SKY: Record<Season, string[]> = {
	spring: ['#3a97e8 0%, #7cc6f7 34%, #c9ecfb 58%, #fff3d6 74%', '#5a8df0 0%, #a8c4fb 34%, #fcd9e6 58%, #ffeccf 74%', '#2f8fe0 0%, #8fd2f4 36%, #e2f3e8 58%, #ffe9b8 74%'],
	summer: ['#1f86e6 0%, #5fbcf8 36%, #bfe9fb 58%, #fff6d8 74%', '#2b7fdc 0%, #74c4f2 36%, #d6efe6 58%, #ffe6ac 74%'],
	autumn: ['#5a9fe0 0%, #a9cdf0 34%, #fbdcb8 58%, #ffe9c4 74%', '#6f8fd8 0%, #c0c4ec 34%, #ffd0a8 58%, #ffe6c0 74%'],
	winter: ['#6fa3e2 0%, #a9ccf2 36%, #e3eefa 58%, #fdf3ea 74%', '#7d95dc 0%, #bcc8f2 36%, #f3dfea 58%, #fff0e4 74%'],
};
const Cloud: React.FC<{x: number; y: number; s: number; k: number; o?: number}> = ({x, y, s, k, o = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
		<rect x={10} y={84} width={280} height={44} rx={22} fill="url(#puffLow)" />
		{[[60, 88, 40], [238, 86, 42], [190, 62, 50], [112, 52, 60], [158, 84, 44], [90, 92, 34]].map(([cx, cy, r], i) => <circle key={i} cx={cx + hash(i + k * 7) * 12} cy={cy} r={r + hash(i + k * 13) * 8} fill="url(#puff)" />)}
	</g>
);
const CLOUD: Record<Time, [string, string, string]> = {day: ['#ffffff', '#e3eefa', '#c9def2'], dusk: ['#ffe2c4', '#f7a68c', '#c97a92'], night: ['#5b6cb0', '#38488c', '#27356f'], rain: ['#aebccd', '#8291a8', '#66758d']};

const Sky: React.FC<{time: Time; season: Season; seed: number}> = ({time, season, seed}) => {
	const frame = useCurrentFrame();
	const {moonless} = React.useContext(Look);
	const sunX = [1640, 300, 1420][seed % 3];
	const stops = time === 'dusk' ? '#4b3f8f 0%, #a04f93 26%, #f0785f 50%, #ffb765 66%, #ffe3a0 78%' : time === 'night' ? '#070d33 0%, #152258 38%, #2f4590 66%, #5a6fb8 82%' : time === 'rain' ? '#5d7189 0%, #8b9db3 45%, #bccada 75%' : SKY[season][seed % SKY[season].length];
	const c = CLOUD[time];
	return (
		<AbsoluteFill style={{background: `linear-gradient(${stops})`}}>
			<Full>
				<defs>
					<radialGradient id="puff" cx="0.6" cy="0.3" r="0.8"><stop offset="0%" stopColor={c[0]} /><stop offset="55%" stopColor={c[0]} /><stop offset="100%" stopColor={c[1]} /></radialGradient>
					<Lin id="puffLow" stops={[c[1], c[2]]} />
					<radialGradient id="glow"><stop offset="0%" stopColor="#fff6c8" /><stop offset="20%" stopColor="#ffe9a0" stopOpacity={0.8} /><stop offset="45%" stopColor="#fff3cf" stopOpacity={0.3} /><stop offset="100%" stopColor="#ffffff" stopOpacity={0} /></radialGradient>
					<radialGradient id="moonGlow"><stop offset="0%" stopColor="#fff8d8" stopOpacity={0.75} /><stop offset="30%" stopColor="#c9d4ff" stopOpacity={0.32} /><stop offset="100%" stopColor="#8fa2ff" stopOpacity={0} /></radialGradient>
					<Ball id="moon" light="#fffdf0" base="#fdeeb8" dark="#d9bf86" />
				</defs>
				{time === 'night' ? (
					<>
						<path d="M-100 520 C400 300 900 420 1300 180 S1900 40 2100 -40 L2100 160 C1800 240 1600 300 1360 400 S500 520 -100 720Z" fill="#8fa0ff" opacity={0.07} />
						{range(90).map((i) => {
							const [x, y, r] = [hash(i) * W, 16 + hash(i + 50) * 640, 1.4 + hash(i + 99) * 2.6];
							const o = 0.35 + 0.65 * Math.abs(Math.sin(frame / (16 + (i % 7) * 4) + i));
							return i % 9 === 0 ? <path key={i} d={`M${x} ${y - r * 4} Q${x} ${y} ${x + r * 4} ${y} Q${x} ${y} ${x} ${y + r * 4} Q${x} ${y} ${x - r * 4} ${y} Q${x} ${y} ${x} ${y - r * 4}Z`} fill="#fffbe0" opacity={o} /> : <circle key={i} cx={x} cy={y} r={r} fill={i % 4 ? '#fffbe0' : '#cfe0ff'} opacity={o} />;
						})}
						{moonless ? null : <><circle cx={1640} cy={190} r={390} fill="url(#moonGlow)" /><circle cx={1640} cy={190} r={104} fill="url(#moon)" /></>}
						{moonless ? null : [[1605, 160, 20], [1672, 214, 26], [1618, 236, 13], [1680, 150, 11]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.88} fill="#d9c28c" opacity={0.5} />)}
						{frame % 260 < 34 ? <path d={`M${400 + (frame % 260) * 20} ${90 + (frame % 260) * 7} l-150 -52`} stroke="#fff8d8" strokeWidth={4} strokeLinecap="round" opacity={1 - (frame % 260) / 34} /> : null}
					</>
				) : time === 'dusk' ? (
					<><circle cx={960} cy={690} r={620} fill="url(#glow)" /><circle cx={960} cy={690} r={128} fill="#fff0b0" /></>
				) : time === 'day' ? (
					<><circle cx={sunX} cy={170} r={430} fill="url(#glow)" style={{mixBlendMode: 'screen'}} /><circle cx={sunX} cy={170} r={78} fill="#ffe680" /><circle cx={sunX + 8} cy={162} r={64} fill="#fff6c4" /></>
				) : null}
				{(time === 'rain' ? [[0, -10, 1.9, 0.5], [520, 40, 1.6, 0.35], [1050, -20, 2, 0.45], [1600, 50, 1.7, 0.4], [2000, 10, 1.8, 0.5]] : [[seed * 97, 70, 1.25, 0.5], [760 + seed * 31, 180, 0.8, 0.8], [1300 + seed * 53, 40, 1, 0.4], [420 + seed * 71, 270, 0.55, 0.65]]).map(([o, y, s, v], i) => (
					<Cloud key={i} k={i + seed} x={((o + frame * v) % 2500) - 460} y={y} s={s} o={time === 'night' ? 0.55 : 1} />
				))}
			</Full>
			{time === 'day' ? (
				<AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.6 + Math.sin(frame / 50) * 0.1,
					background: `conic-gradient(from ${sunX > 960 ? 188 : 116}deg at ${sunX}px 170px, transparent 0deg, #fff6c0 11deg, transparent 20deg, #fff6c0 31deg, transparent 38deg, #fff6c0 50deg, transparent 62deg)`,
					maskImage: `radial-gradient(circle at ${sunX}px 170px, transparent 120px, black 340px, transparent 1300px)`}} />
			) : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- the world: hills, grass and light shared by the outdoor places
const FLOWERS = ['#ff6fa8', '#ffffff', '#ffb52e', '#b07cff', '#ff5b5b'];
const World: React.FC<{time?: Time; season: Season; seed: number; woods?: boolean; flowers?: number; back?: React.ReactNode; near?: React.ReactNode; children?: React.ReactNode}> = ({time: asked = 'day', season, seed, woods, flowers = 15, back, near, children}) => {
	const time: Time = React.useContext(Look).night ? 'night' : asked; // the sleep video: it is night in every place
	const frame = useCurrentFrame();
	const [lc, la] = time === 'dusk' && season === 'winter' ? SNOW_DUSK : LIGHT[time];
	const t = (c: string) => (la ? blend(c, lc, la) : c);
	const L = LAND[season];
	const drift = Math.sin(frame / 240) * 26; // a slow camera drift; near layers move more
	const flip = seed % 2 ? 'translate(1920 0) scale(-1 1)' : undefined;
	const all = (a: string[]) => a.map(t);
	return (
		<Air.Provider value={{time, season, t}}>
			<Sky time={time} season={season} seed={seed} />
			<Full>
				<defs>
					<radialGradient id="shade"><stop offset="0%" stopColor="#0d2a30" /><stop offset="45%" stopColor="#0d2a30" stopOpacity={0.7} /><stop offset="100%" stopColor="#0d2a30" stopOpacity={0} /></radialGradient>
					<Lin id="far1" stops={all(L.far1)} /><Lin id="far2" stops={all(L.far2)} />
					<Lin id="mid" stops={all(L.mid)} dir="d" /><Lin id="front" stops={all(L.front)} dir="d" /><Lin id="path" stops={all(L.path)} />
					<Lin id="bark" stops={all(['#5a3820', '#8a5a36', '#c08a58'])} dir="h" />
					<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t('#fff6dc')} stopOpacity={0} /><stop offset="55%" stopColor={t('#fff6dc')} stopOpacity={0.4} /><stop offset="100%" stopColor={t('#fff6dc')} stopOpacity={0} /></linearGradient>
					<Ball id="apple" light={t('#ff8a7a')} base={t('#ee3b3b')} dark={t('#a51525')} />
					{LEAF[season].map((kind, k) => kind.map((c, l) => <Clump key={`${k}${l}`} id={`cl${k}${l}`} c={all(c)} />))}
				</defs>
				<g transform={flip}>
					<path d="M-40 720 Q160 520 380 640 Q600 470 860 650 Q1120 520 1330 640 Q1560 500 1960 690 L1960 900 L-40 900Z" fill="url(#far1)" opacity={0.85} transform={`translate(${drift * 0.15} 0)`} />
				</g>
				<g transform={`translate(${drift * 0.3} 0)`}>
					<path d="M-40 770 Q300 650 700 745 T1300 725 T1960 715 L1960 960 L-40 960Z" fill="url(#far2)" />
					{woods ? (
						<>
							{range(24).map((i) => <Pine key={i} x={i * 84 - 20 + hash(i) * 34} y={800 + hash(i + 5) * 20} s={0.78 + hash(i + 2) * 0.28} seed={i} haze={0.62} />)}
							{range(15).map((i) => <Pine key={`n${i}`} x={i * 138 - 10 + hash(i + 40) * 46} y={858 + hash(i + 45) * 16} s={1.05 + hash(i + 42) * 0.35} seed={i + 30} haze={0.34} />)}
						</>
					) : range(34).map((i) => {
						const x = i * 60 + hash(i + seed) * 40 - 30;
						const y = 748 - Math.sin(x / 300) * 14;
						const r = 16 + hash(i + 3 + seed) * 20;
						return <g key={i}><circle cx={x} cy={y - r * 0.6} r={r} fill={t(L.bush[i % 3 ? 0 : 1])} /><circle cx={x + r * 0.3} cy={y - r * 0.9} r={r * 0.55} fill={t(L.bush[2])} opacity={0.7} /></g>;
					})}
				</g>
				<rect y={600} width={W} height={280} fill="url(#haze)" />
				{back}
				<g transform={`translate(${drift * 0.55} 0)`}>
					<path d="M-60 868 Q380 782 820 846 Q1260 910 1980 822 L1980 1100 L-60 1100Z" fill="url(#mid)" />
					<Blades n={season === 'winter' ? 60 : 230} hill={MID} depth={100} h={26} colors={all(L.blades.slice(0, 3))} seed={3 + seed} />
					{children}
				</g>
				<g transform={`translate(${drift * 0.8} 0)`}>
					<path d="M-60 985 Q520 885 1060 965 Q1600 1045 1980 945 L1980 1100 L-60 1100Z" fill="url(#front)" />
					{near ? <><clipPath id="nearClip"><path d="M-60 988 Q520 888 1060 968 Q1600 1048 1980 948 L1980 1100 L-60 1100Z" /></clipPath><g clipPath="url(#nearClip)">{near}</g></> : null}
					{season === 'winter' ? range(46).map((i) => <circle key={i} cx={hash(i + seed) * W} cy={960 + hash(i + 9) * 118} r={1.4 + hash(i + 3) * 2.2} fill="#ffffff" opacity={Math.abs(Math.sin(frame / 17 + i * 2.1))} />) : null}
					<Blades n={season === 'winter' ? 90 : 420} hill={FRONT} depth={150} h={38} colors={all(L.blades)} seed={40 + seed} />
					{season === 'spring' || season === 'summer' ? range(flowers).map((i) => <Bloom key={i} k={i + seed} x={40 + i * (1880 / flowers) + hash(i + 8 + seed) * 60} y={1030 + hash(i + 4) * 44} s={0.7 + hash(i + 2) * 0.45} c={t(FLOWERS[(i + seed) % 5])} />) : null}
					{season === 'autumn' ? range(38).map((i) => <path key={i} d="M0 0 Q9 -11 22 -2 Q12 10 0 0Z" fill={t(['#e2662a', '#f3b53a', '#c94a24', '#f08a30'][i % 4])} transform={`translate(${hash(i + seed) * W} ${985 + hash(i + 12) * 90}) rotate(${hash(i + 7) * 360}) scale(${0.9 + hash(i + 5) * 0.7})`} />) : null}
				</g>
			</Full>
		</Air.Provider>
	);
};
const PathTrack: React.FC = () => (
	<g>
		<path d="M690 1100 C800 1010 960 985 1080 950 C1190 918 1230 890 1216 866 L1268 868 C1300 900 1280 945 1180 985 C1080 1022 1010 1050 980 1100Z" fill="url(#path)" />
		<path d="M690 1100 C800 1010 960 985 1080 950 C1190 918 1230 890 1216 866" fill="none" stroke="#fff" strokeWidth={5} opacity={0.35} />
		{range(12).map((i) => <ellipse key={i} cx={830 + i * 34 + hash(i) * 30} cy={1082 - i * 16 + hash(i + 4) * 18} rx={5 + hash(i + 2) * 6} ry={3 + hash(i + 2) * 3} fill="#a07a4a" opacity={0.35} />)}
	</g>
);
/** Puddles with rings where the drops land. */
const Puddles: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<g>
			{[[430, 1018, 170], [1120, 1040, 210], [1640, 1030, 150]].map(([x, y, r], k) => (
				<g key={x}>
					<ellipse cx={x} cy={y} rx={r} ry={r * 0.17} fill="#3f6650" opacity={0.55} /><ellipse cx={x} cy={y + 2} rx={r * 0.94} ry={r * 0.145} fill="#9fc0d6" /><ellipse cx={x + r * 0.2} cy={y - 3} rx={r * 0.5} ry={r * 0.05} fill="#e3f1fa" opacity={0.7} />
					{range(3).map((i) => { const q = ((frame + i * 13 + k * 7) % 38) / 38; return <ellipse key={i} cx={x + (i - 1) * r * 0.5} cy={y + ((i * 7 + k) % 3) * 4 - 2} rx={6 + q * r * 0.3} ry={1.5 + q * r * 0.045} fill="none" stroke="#fff" strokeWidth={3} opacity={(1 - q) * 0.9} />; })}
				</g>
			))}
		</g>
	);
};

// ---------------------------------------------------------------- what stands in each place (same positions as the flat look)
const useT = () => React.useContext(Air);
const Barn: React.FC = () => {
	const {t, season} = useT();
	const snow = season === 'winter';
	return (
		<g transform="translate(40 425)">
			<defs>
				<Lin id="barnWall" stops={['#b5302b', '#dc4a3d', '#ee6a52'].map(t)} dir="h" /><Lin id="barnRoof" stops={['#8b3a34', '#5c2326'].map(t)} />
				<Lin id="silo" stops={['#8d9fb2', '#d6e0ea', '#f6fafd', '#b3c2d1'].map(t)} dir="h" /><Lin id="cream" stops={['#ffffff', '#f1e4d2'].map(t)} />
			</defs>
			<Shade x={290} y={470} rx={400} ry={34} />
			<rect x={438} y={104} width={116} height={366} fill="url(#silo)" />
			<path d="M432 112 C440 40 552 40 560 112Z" fill={t(snow ? '#ffffff' : '#8296ab')} /><path d="M500 58 C540 62 556 84 560 112 H520Z" fill="#fff" opacity={0.25} />
			{[160, 220, 280, 340, 400].map((y) => <path key={y} d={`M438 ${y} q58 10 116 0`} fill="none" stroke={t('#8295a8')} strokeWidth={3.5} opacity={0.7} />)}
			<path d="M36 176 L110 92 L215 44 L320 92 L394 176 V470 H36Z" fill="url(#barnWall)" />
			{range(17).map((i) => <path key={i} d={`M${56 + i * 20} ${Math.max(70, 176 - Math.min(i, 16 - i) * 20)} V470`} stroke={t('#8e2320')} strokeWidth={2.4} opacity={0.4} />)}
			<path d="M8 190 L98 76 L215 22 L332 76 L422 190 L394 190 L316 100 L215 54 L114 100 L36 190Z" fill={snow ? t('#ffffff') : 'url(#barnRoof)'} />
			<path d="M36 190 L114 100 L215 54 L316 100 L394 190" fill="none" stroke="url(#cream)" strokeWidth={11} strokeLinejoin="round" />
			<rect x={146} y={286} width={138} height={184} rx={4} fill="url(#cream)" /><rect x={158} y={298} width={114} height={172} fill={t('#a02f2b')} />
			<path d="M158 298 L272 470 M272 298 L158 470 M215 298 V470" stroke="url(#cream)" strokeWidth={9} />
			<path d="M172 190 V144 Q215 104 258 144 V190Z" fill="url(#cream)" /><path d="M182 182 V150 Q215 120 248 150 V182Z" fill={t('#3a2320')} />
			<path d="M182 182 V170 Q196 156 214 168 Q232 154 248 170 V182Z" fill={t('#f2c449')} />
			{[56, 316].map((x) => (
				<g key={x}><rect x={x} y={222} width={62} height={56} rx={4} fill="url(#cream)" /><rect x={x + 7} y={229} width={48} height={42} fill={t('#ffdf8a')} /><path d={`M${x + 31} 229 v42 M${x + 7} 250 h48`} stroke="url(#cream)" strokeWidth={5} /></g>
			))}
		</g>
	);
};
const Fence: React.FC<{from: number; to: number; y: (x: number) => number; h: number; step: number; c: [string, string]; pointed?: boolean}> = ({from, to, y, h, step, c, pointed}) => {
	const {t, season} = useT();
	const xs = range(Math.floor((to - from) / step) + 1).map((i) => from + i * step);
	const id = `fence${c[0].slice(1)}`;
	const rail = (dy: number) => xs.slice(0, -1).map((x) => <path key={`${dy}${x}`} d={`M${x} ${y(x) - dy} L${x + step} ${y(x + step) - dy} v13 L${x} ${y(x) - dy + 13}Z`} fill={t(c[1])} />);
	return (
		<g>
			<defs><Lin id={id} stops={[t(c[1]), t(c[0]), t(c[0])]} dir="h" /></defs>
			{rail(h * 0.72)}{rail(h * 0.36)}
			{xs.map((x) => (
				<g key={x} transform={`translate(${x} ${y(x)})`}>
					<path d={pointed ? `M-13 0 V${-h + 14} L0 ${-h - 5} L13 ${-h + 14} V0Z` : `M-11 0 V${-h} Q0 ${-h - 9} 11 ${-h} V0Z`} fill={`url(#${id})`} />
					{season === 'winter' ? <ellipse cx={0} cy={-h + (pointed ? 5 : -2)} rx={14} ry={8} fill={t('#ffffff')} /> : null}
				</g>
			))}
		</g>
	);
};
const Hay: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
	const {t, season} = useT();
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs><Lin id="hay" stops={['#ffe48a', '#efbd48', '#b9832a'].map(t)} /></defs>
			<Shade x={0} y={2} rx={100} ry={14} />
			<path d="M-46 -92 H40 A46 46 0 0 1 40 0 H-46Z" fill="url(#hay)" /><circle cx={-42} cy={-46} r={46} fill={t('#f4cb5c')} />
			{[36, 26, 16, 7].map((r) => <circle key={r} cx={-42} cy={-46} r={r} fill="none" stroke={t('#c08a2c')} strokeWidth={3.4} opacity={0.75} />)}
			{[0, 28].map((dx) => <path key={dx} d={`M${10 + dx} -92 q14 46 0 92`} stroke={t('#a8702a')} strokeWidth={4} fill="none" opacity={0.6} />)}
			{season === 'winter' ? <path d="M-74 -80 Q-60 -106 -30 -101 H44 Q72 -98 78 -72 Q60 -84 44 -78 T0 -80 T-40 -76 T-74 -80Z" fill={t('#ffffff')} /> : null}
		</g>
	);
};
const Pond: React.FC = () => {
	const frame = useCurrentFrame();
	const {t, season} = useT();
	const ice = season === 'winter';
	return (
		<g transform="translate(1410 966)">
			<defs><Lin id="water" stops={(ice ? ['#e8f5ff', '#c3e2f7', '#97c4ea'] : ['#a9e6fb', '#55b8ea', '#2a80cc']).map(t)} /><clipPath id="pondClip"><ellipse rx={414} ry={88} /></clipPath></defs>
			<ellipse rx={452} ry={106} cy={4} fill={t(ice ? '#d6e4f3' : '#c9a873')} /><ellipse rx={430} ry={96} cy={1} fill={t(ice ? '#a9c5e2' : '#8f6f45')} opacity={0.6} />
			<ellipse rx={414} ry={88} fill="url(#water)" />
			<g clipPath="url(#pondClip)">
				{range(9).map((i) => <ellipse key={i} cx={-330 + i * 84 + Math.sin(frame / 30 + i) * 12} cy={-58 + (i % 4) * 34} rx={50 + (i % 3) * 22} ry={3.2} fill="#fff" opacity={ice ? 0.5 : 0.2 + 0.2 * Math.sin(frame / 22 + i * 2)} />)}
				{ice ? <path d="M-240 -20 l70 18 l40 -26 l84 40 M90 30 l60 -30 l80 14" fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} /> : range(3).map((k) => {
					const p = ((frame + k * 32) % 96) / 96;
					return <ellipse key={k} cx={-170 + k * 170} cy={-10 + (k % 2) * 28} rx={14 + p * 96} ry={4 + p * 22} fill="none" stroke="#fff" strokeWidth={3} opacity={(1 - p) * 0.75} />;
				})}
			</g>
			{ice ? null : [[-262, 18, 1], [128, -34, 0.85], [262, 30, 1.05]].map(([x, y, s], i) => (
				<g key={x} transform={`translate(${x} ${y + Math.sin(frame / 26 + i) * 2}) scale(${s})`}>
					<path d="M0 0 L50 -9 A54 21 0 1 0 50 9Z" fill={t('#2f8f48')} /><path d="M0 -3 L49 -12 A54 21 0 1 0 49 6Z" fill={t('#5cc25a')} />
					{[150, 190, 230].map((a) => <path key={a} d={`M0 -3 L${Math.cos((a * Math.PI) / 180) * 46} ${-3 + Math.sin((a * Math.PI) / 180) * 17}`} stroke={t('#a4e07a')} strokeWidth={2.4} />)}
					{i !== 2 ? <g transform="translate(-8 -10)">{[-58, -30, 30, 58, 0].map((r) => <path key={r} d="M0 0 Q-13 -20 0 -40 Q13 -20 0 0Z" fill={t(Math.abs(r) > 40 ? '#f58ab8' : r ? '#ffaed0' : '#ffd3e6')} transform={`rotate(${r})`} />)}<circle cy={-5} r={6} fill={t('#ffd23f')} /></g> : null}
				</g>
			))}
			{[-446, -418, -396, 404, 430, 452].map((x, i) => {
				const bend = Math.sin(frame / 24 + i) * 5 + (i % 2 ? 12 : -8);
				return <g key={x}><path d={`M${x} 26 Q${x + bend * 0.2} -60 ${x + bend} ${-112 - (i % 3) * 26}`} stroke={t(ice ? '#a08a5c' : '#4f9a3a')} strokeWidth={6} fill="none" strokeLinecap="round" /><rect x={x + bend - 8} y={-152 - (i % 3) * 26} width={16} height={46} rx={8} fill={t('#7a4a28')} /><path d={`M${x + 4} 26 Q${x + 26} -30 ${x + 36 + bend} -74`} stroke={t(ice ? '#b9a472' : '#6cba4a')} strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
			})}
			{[[-430, 62, 24], [-392, 82, 17], [396, 70, 26], [352, 92, 18]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r * 1.35} ry={r * 0.85} fill={t('#8d98a8')} /><ellipse cx={x + r * 0.25} cy={y - r * 0.25} rx={r * 0.85} ry={r * 0.42} fill={t(ice ? '#ffffff' : '#c3ccd6')} /></g>)}
		</g>
	);
};
const Garden: React.FC = () => {
	const frame = useCurrentFrame();
	const {t, season} = useT();
	return (
		<g>
			<defs><Lin id="soil" stops={['#8a5a38', '#5c3822'].map(t)} /><Lin id="can" stops={['#1d62bd', '#3f8ff0', '#8fc4ff'].map(t)} dir="h" /><Lin id="carrot" stops={['#c9560f', '#ff8a1f', '#ffb45a'].map(t)} dir="h" /></defs>
			<Fence from={-20} to={1960} y={(x) => hillY(Math.min(1970, Math.max(-50, x)), MID) + 4} h={136} step={62} c={['#ffffff', '#cfd9e6']} pointed />
			{season === 'spring' || season === 'summer' ? [250, 700, 1210, 1560].map((x, i) => (
				<g key={x} transform={`translate(${x} ${hillY(x, MID) + 12}) rotate(${Math.sin(frame / 30 + i) * 2})`}>
					<path d="M0 0 Q6 -110 0 -196" stroke={t('#3c8f35')} strokeWidth={9} fill="none" /><path d="M2 -70 Q46 -96 54 -124 Q14 -118 2 -70Z M0 -100 Q-42 -122 -52 -150 Q-12 -146 0 -100Z" fill={t('#5cb84a')} />
					{range(16).map((k) => <ellipse key={k} cx={0} cy={-246} rx={11} ry={24} fill={t(k % 2 ? '#ffb81f' : '#ffd54a')} transform={`rotate(${k * 22.5} 0 -206)`} />)}<circle cy={-206} r={27} fill={t('#7a4a24')} /><circle cx={6} cy={-213} r={13} fill={t('#a56a36')} />
				</g>
			)) : null}
			<path d="M36 878 Q60 862 420 856 T1180 866 T1650 860 Q1712 866 1700 890 Q1690 906 1240 904 T430 896 T70 908 Q14 900 36 878Z" fill="url(#soil)" />{range(30).map((i) => <ellipse key={i} cx={70 + i * 54} cy={870 + hash(i) * 26} rx={13} ry={5} fill={t(i % 2 ? '#a8744a' : '#4c2d1a')} opacity={0.5} />)}
			{range(11).map((i) => {
				const x = 120 + i * 146;
				const sw = Math.sin(frame / 22 + i) * 3;
				return (
					<g key={i} transform={`translate(${x} 876) scale(1.4)`}>
						<path d="M-13 0 Q0 -12 13 0 L4 22 Q0 28 -4 22Z" fill="url(#carrot)" /><ellipse cx={0} cy={17} rx={22} ry={8} fill={t('#6e452b')} />
						{[-26, -10, 8, 24].map((r) => <path key={r} d="M0 -4 Q-7 -30 0 -50 Q8 -30 0 -4Z" fill={t(season === 'winter' ? '#8fb7a0' : r > 0 ? '#7ccf52' : '#3f9f45')} transform={`rotate(${r + sw})`} />)}
					</g>
				);
			})}
			<g transform="translate(1770 912)">
				<Shade x={0} y={2} rx={110} ry={14} />
				<path d="M44 -52 L112 -104 L122 -94 L50 -24Z" fill="url(#can)" /><path d="M100 -118 L136 -92 L126 -82 L92 -106Z" fill={t('#2f74cc')} />
				<path d="M-52 -82 H46 L56 -4 Q0 6 -62 -4Z" fill="url(#can)" /><ellipse cx={-3} cy={-82} rx={49} ry={10} fill={t('#174c96')} />
				<path d="M-46 -74 C-108 -80 -108 -12 -58 -16" fill="none" stroke={t('#2f74cc')} strokeWidth={11} /><path d="M-40 -88 Q-3 -132 36 -88" fill="none" stroke={t('#3f8ff0')} strokeWidth={9} />
			</g>
		</g>
	);
};
const Playground: React.FC = () => {
	const frame = useCurrentFrame();
	const {t, season} = useT();
	return (
		<g>
			<defs>
				<Lin id="red" stops={['#b51f2a', '#f0483f', '#ff8a72'].map(t)} dir="h" /><Lin id="violet" stops={['#6a35c9', '#9b5cff', '#c9a4ff'].map(t)} dir="h" />
				<Lin id="slide" stops={['#7cc0ff', '#2f8cff', '#1a5fc4'].map(t)} dir="h" /><Lin id="sand" stops={['#ffeab8', '#e3bd78'].map(t)} />
			</defs>
			<g transform="translate(180 892)">
				<Shade x={200} y={0} rx={280} ry={24} />
				<path d="M96 -336 C200 -300 252 -110 392 -34 L430 -30 L430 -4 L376 -4 C230 -78 190 -250 96 -290Z" fill="url(#slide)" /><path d="M96 -350 C214 -312 262 -120 400 -46 L432 -42" fill="none" stroke={t('#a9d8ff')} strokeWidth={12} strokeLinecap="round" />
				{[4, 92].map((x) => <rect key={x} x={x - 9} y={-420} width={18} height={420} rx={9} fill="url(#red)" />)}
				{range(6).map((k) => <rect key={k} x={4} y={-52 - k * 48} width={88} height={11} rx={5} fill={t('#ffd23f')} />)}
				<path d="M-34 -404 L48 -484 L130 -404Z" fill={t(season === 'winter' ? '#ffffff' : '#ffb52e')} /><path d="M48 -484 L130 -404 H70Z" fill={t('#e08a1c')} opacity={0.5} /><circle cx={48} cy={-490} r={11} fill="url(#red)" />
			</g>
			<g transform="translate(1340 886)">
				<Shade x={270} y={2} rx={360} ry={24} />
				{[[0, 60], [120, 60], [420, 480], [540, 480]].map(([x, top]) => <path key={x} d={`M${x} 0 L${top} -384`} stroke="url(#violet)" strokeWidth={18} strokeLinecap="round" />)}
				{[[0, 60], [120, 60], [420, 480], [540, 480]].map(([x, top]) => <path key={`b${x}`} d={`M${x} 0 L${top} -384`} stroke={t('#9b5cff')} strokeWidth={13} strokeLinecap="round" />)}
				<rect x={38} y={-398} width={464} height={22} rx={11} fill={t('#8a48f0')} /><rect x={46} y={-396} width={448} height={7} rx={3} fill={t('#cbaaff')} />
				{[180, 360].map((x, k) => (
					<g key={x} transform={`rotate(${Math.sin(frame / 18 + k * 2) * 16} ${x} -384)`}>
						{[-32, 32].map((d) => <path key={d} d={`M${x + d} -384 V-146`} stroke={t('#6b7488')} strokeWidth={5} strokeDasharray="9 3" />)}
						<rect x={x - 48} y={-152} width={96} height={18} rx={9} fill={t('#ff8a1f')} /><rect x={x - 42} y={-150} width={84} height={6} rx={3} fill={t('#ffc98a')} />
					</g>
				))}
			</g>
			<g transform="translate(940 872)">
				<ellipse rx={150} ry={22} fill={t('#b5713a')} /><ellipse cy={-3} rx={138} ry={17} fill={season === 'winter' ? t('#f4f9ff') : 'url(#sand)'} />
				<path d="M-60 -6 Q-30 -46 0 -6Z" fill={t(season === 'winter' ? '#ffffff' : '#f2d08e')} /><path d="M52 -8 L60 -40 H92 L100 -8 Q76 -2 52 -8Z" fill="url(#red)" /><path d="M58 -40 Q76 -66 94 -40" fill="none" stroke={t('#ffd23f')} strokeWidth={5} />
			</g>
		</g>
	);
};
const ForestFloor: React.FC = () => {
	const frame = useCurrentFrame();
	const {t, season} = useT();
	const fern = (x: number, y: number, s: number) => (
		<g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
			{[-62, -34, -8, 20, 48].map((r, i) => (
				<g key={r} transform={`rotate(${r + Math.sin(frame / 26 + i + x) * 2})`}>
					<path d="M0 0 Q6 -60 0 -112" stroke={t(season === 'winter' ? '#8fb0ba' : '#2f7f3c')} strokeWidth={4} fill="none" />
					{range(8).map((k) => <path key={k} d={`M2 ${-20 - k * 11} q${22 - k * 2} -12 ${28 - k * 3} -4 q-12 10 ${-28 + k * 3} 4Z M2 ${-20 - k * 11} q${-22 + k * 2} -12 ${-28 + k * 3} -4 q12 10 ${28 - k * 3} 4Z`} fill={t(season === 'autumn' ? (i % 2 ? '#c98a34' : '#e0ab4a') : season === 'winter' ? '#b9d3d8' : i % 2 ? '#3f9f4a' : '#6cc258')} />)}
				</g>
			))}
		</g>
	);
	return (
		<g>
			<Tree x={140} y={905} s={1.42} seed={2} /><Tree x={1790} y={912} s={1.5} seed={5} /><Tree x={1500} y={884} s={1.02} seed={9} kind={season === 'spring' ? 0 : 1} />
			{fern(330, 912, 0.8)}{fern(1330, 930, 0.72)}{fern(1660, 924, 0.9)}
			<g transform="translate(980 868)"><Shade x={0} y={2} rx={130} ry={14} /><path d="M-86 0 C-90 -30 -84 -44 -70 -46 H74 C92 -44 92 -4 74 0Z" fill="url(#bark)" /><ellipse cx={76} cy={-23} rx={17} ry={23} fill={t('#e0b888')} />{[15, 9, 4].map((r) => <ellipse key={r} cx={76} cy={-23} rx={r * 0.8} ry={r * 1.15} fill="none" stroke={t('#a8784a')} strokeWidth={2.4} />)}<path d="M-80 -42 Q-40 -58 0 -46 T60 -44 Q20 -36 -80 -42Z" fill={t(season === 'winter' ? '#ffffff' : '#6cba4a')} /></g>
			<Mushroom x={600} y={905} s={1.05} /><Mushroom x={652} y={915} s={0.65} /><Mushroom x={1250} y={948} s={0.9} />
		</g>
	);
};

// ---------------------------------------------------------------- places that are not fields
const Beach: React.FC<{seed: number}> = ({seed}) => {
	const frame = useCurrentFrame();
	const foam = Math.sin(frame / 34) * 12;
	const wave = (y: number, amp: number, sp: number, k: number) => `M-80 ${y} ${range(17).map((i) => `Q${-80 + i * 130 + 65} ${y + Math.sin(frame / sp + i * 1.7 + k) * amp - amp} ${-80 + (i + 1) * 130} ${y}`).join(' ')}`;
	return (
		<AbsoluteFill>
			<Sky time={React.useContext(Look).night ? 'night' : 'day'} season="summer" seed={seed} />
			<Full>
				<defs>
					<Lin id="sea" stops={['#2b8fd6', '#37b3e2', '#7fe0dc']} /><Lin id="beach" stops={['#ffeec2', '#f8d995', '#e2b468']} /><Lin id="wet" stops={['#d9b478', '#efd097']} />
					<radialGradient id="shade"><stop offset="0%" stopColor="#6b3f14" /><stop offset="45%" stopColor="#6b3f14" stopOpacity={0.7} /><stop offset="100%" stopColor="#6b3f14" stopOpacity={0} /></radialGradient>
					<Lin id="umbR" stops={['#ff8a72', '#e03444']} /><Lin id="umbW" stops={['#ffffff', '#e8dfe0']} /><Tone id="bucket" c="#ffc22e" /><Tone id="starA" c="#ff8a5c" /><Tone id="starB" c="#ff9ec4" />
					<Lin id="palm" stops={['#7a4f2c', '#b98350', '#dcb07a']} dir="h" />
				</defs>
				<path d="M-20 612 Q180 540 330 588 Q440 560 560 612Z" fill="#7fb9d6" opacity={0.8} />
				<rect y={606} width={W} height={260} fill="url(#sea)" />
				{range(46).map((i) => {
					const y = 616 + hash(i) * 170;
					const x = (hash(i + 4) * W + frame * (0.3 + hash(i + 6) * 0.5)) % W;
					return <rect key={i} x={x} y={y} width={26 + ((y - 600) / 170) * 70} height={2.5 + ((y - 600) / 170) * 3} rx={2} fill="#ffffff" opacity={0.15 + 0.4 * Math.abs(Math.sin(frame / 24 + i * 1.9))} />;
				})}
				{[[660, 6, 26, 0], [706, 9, 22, 2], [752, 12, 19, 4]].map(([y, a, sp, k]) => <path key={y} d={wave(y, a, sp, k)} fill="none" stroke="#eafcff" strokeWidth={4 + (y - 660) / 26} strokeLinecap="round" opacity={0.6} />)}
				<g transform={`translate(${330 + Math.sin(frame / 90) * 40} ${618 + Math.sin(frame / 22) * 3}) rotate(${Math.sin(frame / 26) * 2.4})`}>
					<path d="M-62 0 H62 L42 26 H-44Z" fill="#c9443a" /><path d="M-62 0 H62 L58 7 H-58Z" fill="#fff" /><path d="M0 -4 V-128" stroke="#7a4f2c" strokeWidth={5} /><path d="M6 -124 Q66 -60 60 -10 H6Z" fill="#ffffff" /><path d="M-6 -112 Q-46 -50 -46 -10 H-6Z" fill="#ffd66b" />
				</g>
				<path d={`M-20 ${806 + foam} Q480 ${770 + foam} 960 ${796 + foam} T1940 ${788 + foam} V1100 H-20Z`} fill="url(#wet)" />
				<path d={`M-20 ${800 + foam} Q480 ${764 + foam} 960 ${790 + foam} T1940 ${782 + foam}`} fill="none" stroke="#ffffff" strokeWidth={13} strokeLinecap="round" opacity={0.9} />
				<path d="M-20 836 Q480 806 960 830 T1940 822 V1100 H-20Z" fill="url(#beach)" />
				{range(130).map((i) => <circle key={i} cx={hash(i) * W} cy={850 + hash(i + 7) * 225} r={1.4 + hash(i + 3) * 2.4} fill={i % 3 ? '#cf9c52' : '#fff7dd'} opacity={0.6} />)}
				{[[330, 1010, 260], [900, 940, 300], [1330, 1040, 280]].map(([x, y, w]) => <path key={x} d={`M${x} ${y} q${w / 4} -14 ${w / 2} 0 t${w / 2} 0`} fill="none" stroke="#d9a95e" strokeWidth={5} strokeLinecap="round" opacity={0.45} />)}
				<g transform="translate(1660 905)">
					<Shade x={-30} y={6} rx={280} ry={26} o={0.45} />
					<path d="M-7 10 L-3 -350 H7 L9 10Z" fill="#c9a274" />
					{range(8).map((i) => {
						const [a, b] = [-230 + i * 57.5, -230 + (i + 1) * 57.5];
						const yy = (x: number) => -250 - Math.sqrt(Math.max(0, 1 - (x / 230) ** 2)) * 20;
						return <path key={i} d={`M0 -390 Q${a * 0.72} -372 ${a} -246 Q${(a + b) / 2} ${yy((a + b) / 2) + 34} ${b} -246 Q${b * 0.72} -372 0 -390Z`} fill={i % 2 ? 'url(#umbW)' : 'url(#umbR)'} />;
					})}
					<circle cy={-392} r={9} fill="#ffd23f" />
					<path d="M-300 30 L-250 -22 L-34 -22 L-44 30Z" fill="#2f8cff" />{[0, 1, 2].map((k) => <path key={k} d={`M${-262 + k * 78} 30 L${-218 + k * 72} -22 h30 L${-226 + k * 78} 30Z`} fill="#ffffff" />)}<path d="M-300 30 H-44 V37 H-300Z" fill="#1c5fb8" />
				</g>
				<g transform="translate(300 985)">
					<Shade x={6} y={0} rx={74} ry={12} o={0.5} />
					<path d="M-38 -72 H38 L28 0 Q0 8 -28 0Z" fill="url(#bucket)" /><ellipse cy={-72} rx={38} ry={10} fill="#a8650c" /><ellipse cy={-74} rx={33} ry={9} fill="#f3d08c" /><path d="M-36 -74 Q0 -134 36 -74" stroke="#ff7a3d" strokeWidth={6} fill="none" /><path d="M66 -4 L86 -66" stroke="#e8433f" strokeWidth={9} strokeLinecap="round" /><path d="M52 -8 Q64 14 84 -2 L80 -28 L60 -30Z" fill="#e8433f" />
				</g>
				{[[570, 1000, 'starA', 34, 10], [1215, 1036, 'starB', 30, -14]].map(([x, y, c, r, rot]) => (
					<g key={x as number} transform={`translate(${x} ${y}) rotate(${rot})`}>
						<path d={range(10).map((i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? (r as number) * 0.48 : (r as number); return `${i ? 'L' : 'M'}${Math.cos(a) * q} ${Math.sin(a) * q}`; }).join(' ') + 'Z'} fill={`url(#${c})`} stroke={`url(#${c})`} strokeWidth={12} strokeLinejoin="round" />
						{range(5).map((i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return <circle key={i} cx={Math.cos(a) * 16} cy={Math.sin(a) * 16} r={2.6} fill="#fff" opacity={0.7} />; })}
					</g>
				))}
				<g transform="translate(905 1040)"><path d="M0 0 C-34 -6 -40 -38 0 -44 C40 -38 34 -6 0 0Z" fill="#ffe0d0" />{[-22, -8, 8, 22].map((d) => <path key={d} d={`M0 -1 Q${d * 0.8} -18 ${d} -36`} stroke="#e8a08a" strokeWidth={3} fill="none" />)}</g>
				{range(3).map((i) => {
					const x = ((frame * (1.5 + i * 0.3) + i * 640) % 2300) - 180;
					const y = 210 + i * 84 + Math.sin(frame / 28 + i) * 18;
					const f = Math.sin(frame * 0.22 + i * 2) * 13;
					return <path key={i} d={`M${x - 34} ${y - f} Q${x - 16} ${y - 13 - f * 0.4} ${x} ${y} Q${x + 16} ${y - 13 - f * 0.4} ${x + 34} ${y - f} Q${x + 14} ${y - 3} ${x} ${y + 7} Q${x - 14} ${y - 3} ${x - 34} ${y - f}Z`} fill="#ffffff" />;
				})}
			</Full>
			{React.useContext(Look).night ? <AbsoluteFill style={{background: '#3d4fa8', mixBlendMode: 'multiply', opacity: 0.85}} /> : null}
		</AbsoluteFill>
	);
};

const Sea: React.FC = () => {
	const frame = useCurrentFrame();
	const weed = (x: number, h: number, c: string, i: number) => {
		// a ribbon: down one side and up the other, waving more towards the tip
		const pts = range(9).map((k) => { const q = k / 8; return [x + Math.sin(q * 6 + i * 1.3 + frame / 26) * (8 + q * 26), 990 - q * h, (1 - q * 0.82) * (15 + (i % 3) * 3) * (1 + 0.35 * Math.sin(q * 14 + i))]; });
		const side = (a: number[][], s: 1 | -1) => a.map(([px, py, w], k) => (k ? `S${px + s * w} ${py + s * 18} ${px + s * w} ${py}` : `L${px + s * w} ${py}`)).join(' ');
		return <g key={`${x}-${i}`}><path d={`M${x} 990 ${side(pts, 1)} ${side([...pts].reverse(), -1)}Z`} fill={`url(#${c})`} /><path d={`M${x} 990 ${pts.slice(1, 8).map(([px, py]) => `L${px} ${py}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={0.22} /></g>;
	};
	const rock = (x: number, y: number, s: number) => (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cy={6} rx={170} ry={22} fill="url(#shade)" opacity={0.6} />
			<path d="M-128 8 C-136 -34 -104 -62 -70 -60 C-52 -92 6 -98 34 -70 C74 -78 104 -52 106 -28 C132 -20 136 0 126 8 Q0 24 -128 8Z" fill="url(#rock)" />
			<path d="M-70 -60 C-52 -92 6 -98 34 -70 C10 -78 -34 -76 -70 -60Z M34 -70 C74 -78 104 -52 106 -28 C88 -50 64 -60 34 -70Z" fill="#a9d6ea" opacity={0.6} />
			<path d="M-60 -20 q18 -12 34 0 M30 -28 q16 -10 30 2" stroke="#255a80" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
		</g>
	);
	const coral = (x: number, y: number, s: number, c: string) => (
		<g key={x} transform={`translate(${x} ${y}) scale(${s})`} stroke={`url(#${c})`} fill="none" strokeLinecap="round">
			<path d="M0 0 C-4 -50 6 -90 0 -132" strokeWidth={26} /><path d="M0 -40 C-40 -52 -52 -80 -50 -112" strokeWidth={20} /><path d="M2 -62 C36 -70 52 -98 52 -132" strokeWidth={20} /><path d="M-44 -78 C-66 -82 -78 -96 -80 -112" strokeWidth={14} /><path d="M46 -96 C66 -100 78 -112 82 -128" strokeWidth={14} />
		</g>
	);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#8ff0f2 0%, #3cc0e4 26%, #1c86c9 60%, #155a9c 100%)'}}>
			<AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.85, background: `repeating-conic-gradient(from ${148 + Math.sin(frame / 90) * 3}deg at 1100px -420px, transparent 0deg, #ffffff 3.4deg, transparent 7.5deg)`, maskImage: 'linear-gradient(black 10%, transparent 88%)'}} />
			<Full>
				<defs>
					<Lin id="w1" stops={['#8be07a', '#2f9e58', '#14654a']} /><Lin id="w2" stops={['#d9e86a', '#7dbb3c', '#2f7a3c']} /><Lin id="w3" stops={['#ff9fc0', '#d0487f', '#7a2560']} />
					<Lin id="cA" stops={['#ffb3c7', '#ff5c8a', '#c22d62']} /><Lin id="cB" stops={['#ffd98a', '#ff8f3a', '#c9541c']} /><Lin id="floor" stops={['#fff0c4', '#efd091', '#b98f5a']} />
					<Tone id="fY" c="#ffc526" /><Tone id="fO" c="#ff7440" /><Tone id="fV" c="#9a62f5" /><Tone id="fP" c="#ff72ad" /><Tone id="rock" c="#4f86ab" />
					<radialGradient id="shade"><stop offset="0%" stopColor="#12406a" /><stop offset="100%" stopColor="#12406a" stopOpacity={0} /></radialGradient>
				</defs>
				<path d="M-20 900 C80 640 240 700 330 820 C420 720 560 760 640 900Z M1180 900 C1280 720 1420 700 1500 800 C1600 600 1800 620 1940 860 V960 H1180Z" fill="#2a7fb4" opacity={0.55} />
				<path d="M-20 902 Q480 862 960 896 T1940 886 V1100 H-20Z" fill="url(#floor)" />
				{range(9).map((i) => <path key={i} d={`M${i * 230 - 40} ${948 + (i % 3) * 42} q60 -16 120 0 t120 0`} fill="none" stroke="#c39a5c" strokeWidth={5} strokeLinecap="round" opacity={0.5} />)}
				{range(16).map((i) => <ellipse key={i} cx={(i * 131 + Math.sin(frame / 40 + i) * 26) % W} cy={930 + (i % 5) * 32} rx={62} ry={9} fill="#fffbe0" opacity={0.16 + 0.12 * Math.sin(frame / 26 + i * 1.7)} />)}
				{weed(90, 420, 'w1', 0)}{weed(150, 300, 'w2', 1)}{weed(210, 380, 'w1', 2)}{weed(1700, 400, 'w1', 3)}{weed(1770, 290, 'w3', 4)}{weed(1835, 440, 'w1', 5)}{weed(1890, 320, 'w2', 6)}
				
				{coral(400, 912, 0.92, 'cA')}{coral(1450, 906, 1.05, 'cB')}{coral(1560, 930, 0.62, 'cA')}{rock(420, 952, 0.86)}{rock(1490, 958, 1)}
				{range(6).map((i) => {
					const dir = i % 2 ? -1 : 1;
					const x = ((((i * 430 + frame * (1.8 + i * 0.4) * dir) % 2400) + 2400) % 2400) - 240;
					const y = 170 + (i * 137) % 480 + Math.sin(frame / 24 + i) * 18;
					const tail = Math.sin(frame / 4 + i) * 8;
					return (
						<g key={i} transform={`translate(${x} ${y}) scale(${dir * (0.8 + (i % 3) * 0.22)} ${0.8 + (i % 3) * 0.22})`}>
							<path d={`M-40 0 C-60 -8 -72 ${-34 + tail} -84 ${-32 + tail} C-78 -6 -78 6 -84 ${32 + tail} C-72 ${34 + tail} -60 8 -40 0Z`} fill={`url(#${['fO', 'fV', 'fP', 'fY'][i % 4]})`} />
							<path d="M-6 -28 Q-22 -54 -36 -44 Q-24 -30 -18 -20Z M-2 28 Q-16 48 -28 40 Q-18 30 -14 20Z" fill={`url(#${['fO', 'fV', 'fP', 'fY'][i % 4]})`} />
							<path d="M54 0 C46 -36 -14 -44 -48 0 C-14 44 46 36 54 0Z" fill={`url(#${['fY', 'fP', 'fO', 'fV'][i % 4]})`} />
							<path d="M10 -31 Q0 0 10 31 M-12 -29 Q-22 0 -12 29" stroke="#fff" strokeWidth={6} fill="none" opacity={0.65} />
							<circle cx={32} cy={-8} r={10} fill="#fff" /><circle cx={34} cy={-8} r={5.5} fill="#1d1a2e" /><circle cx={36} cy={-10.5} r={2} fill="#fff" /><path d="M44 8 Q38 14 32 11" stroke="#1d1a2e" strokeWidth={3} fill="none" strokeLinecap="round" />
						</g>
					);
				})}
			</Full>
		</AbsoluteFill>
	);
};

const Bedroom: React.FC = () => {
	const frame = useCurrentFrame();
	const book = (x: number, y: number, h: number, c: string) => <g key={`${x}-${y}`}><rect x={x} y={y - h} width={27} height={h} rx={3} fill={c} /><rect x={x + 4} y={y - h} width={5} height={h} fill="#fff" opacity={0.28} /><rect x={x + 6} y={y - h + 12} width={15} height={5} fill="#fff" opacity={0.7} /></g>;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#5a4a92 0%, #8f6aa8 48%, #d99a9c 82%)'}}>
			<Full>
				<defs>
					<Lin id="pane" stops={['#0d1547', '#27408f', '#5a74c4']} /><Lin id="cur" stops={['#5a3bb0', '#9a72ea', '#6a48c4', '#a883f2', '#5a3bb0']} dir="h" />
					<Lin id="wood" stops={['#7a4a2c', '#b5784a', '#d9a06c']} dir="h" /><Lin id="woodV" stops={['#d09a68', '#94602f']} /><Lin id="boards" stops={['#a86f47', '#d9a06a', '#e8b47e']} />
					<Lin id="quilt" stops={['#6fb0ff', '#3478e6', '#1f4fae']} /><Lin id="pillow" stops={['#ffffff', '#d5d6f2']} /><Tone id="rug" c="#ff8fb8" />
					<radialGradient id="lampG"><stop offset="0%" stopColor="#ffeeb0" stopOpacity={0.95} /><stop offset="35%" stopColor="#ffd98a" stopOpacity={0.4} /><stop offset="100%" stopColor="#ffc46a" stopOpacity={0} /></radialGradient>
					<radialGradient id="shade"><stop offset="0%" stopColor="#3a1540" /><stop offset="50%" stopColor="#3a1540" stopOpacity={0.65} /><stop offset="100%" stopColor="#3a1540" stopOpacity={0} /></radialGradient>
					<linearGradient id="moonbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#dfe6ff" stopOpacity={0.34} /><stop offset="100%" stopColor="#dfe6ff" stopOpacity={0} /></linearGradient>
					<Ball id="moon" light="#fffdf0" base="#fdeeb8" dark="#d9bf86" /><Tone id="red" c="#f0554a" /><Tone id="blue" c="#4a93f5" /><Tone id="yel" c="#ffc93c" />
				</defs>
				{range(48).map((i) => { const [x, y] = [(i % 12) * 168 + (Math.floor(i / 12) % 2) * 84 + 40, 90 + Math.floor(i / 12) * 175]; return <path key={i} d={`M${x} ${y - 13} Q${x} ${y} ${x + 13} ${y} Q${x} ${y} ${x} ${y + 13} Q${x} ${y} ${x - 13} ${y} Q${x} ${y} ${x} ${y - 13}Z`} fill="#ffe9f2" opacity={0.28} />; })}
				<rect y={812} width={W} height={268} fill="url(#boards)" /><rect y={796} width={W} height={22} fill="#f7e6da" /><rect y={814} width={W} height={7} fill="#7a4a3c" opacity={0.4} />
				{range(9).map((i) => <path key={i} d={`M${i * 250 - 20} 820 L${i * 290 - 200} 1080`} stroke="#8a5432" strokeWidth={4} opacity={0.5} />)}
				<g>
					<rect x={740} y={130} width={440} height={400} rx={24} fill="url(#woodV)" /><rect x={760} y={150} width={400} height={360} rx={12} fill="url(#pane)" />
					{range(22).map((i) => <circle key={i} cx={776 + hash(i) * 368} cy={164 + hash(i + 7) * 300} r={1.6 + hash(i + 3) * 2.6} fill="#fffbe0" opacity={0.35 + 0.65 * Math.abs(Math.sin(frame / 22 + i))} />)}
					{React.useContext(Look).moonless ? null : <><circle cx={1062} cy={246} r={86} fill="#e6ecff" opacity={0.16} /><circle cx={1062} cy={246} r={50} fill="url(#moon)" /><ellipse cx={1046} cy={236} rx={9} ry={8} fill="#d9c28c" opacity={0.5} /><ellipse cx={1078} cy={262} rx={12} ry={10} fill="#d9c28c" opacity={0.5} /></>}
					<path d="M760 460 Q860 404 960 452 T1160 440 V510 H760Z" fill="#15245e" />
					<path d="M960 150 V510 M760 330 H1160" stroke="url(#woodV)" strokeWidth={14} /><rect x={724} y={522} width={472} height={24} rx={10} fill="url(#woodV)" />
					{[0, 1].map((s) => <path key={s} d={s ? 'M1236 112 H1076 C1108 260 1112 400 1150 560 Q1190 574 1236 560Z' : 'M684 112 H844 C812 260 808 400 770 560 Q730 574 684 560Z'} fill="url(#cur)" />)}
					<path d="M660 104 H1260" stroke="#e0b070" strokeWidth={15} strokeLinecap="round" /><circle cx={656} cy={104} r={14} fill="#ffd98a" /><circle cx={1264} cy={104} r={14} fill="#ffd98a" />
				</g>
				{React.useContext(Look).moonless ? null : <path d="M790 520 H1130 L1290 1080 H560Z" fill="url(#moonbeam)" />}
				<path d="M-10 30 Q330 120 660 50 T1300 50 T1940 40" fill="none" stroke="#4a3a70" strokeWidth={4} />
				{range(15).map((i) => { const x = 40 + i * 132; const y = 62 + Math.sin(x / 208 - 0.2) * 24; const o = 0.65 + 0.35 * Math.sin(frame / 15 + i * 1.3); const c = ['#ffd66b', '#ff9fc0', '#9fd8ff', '#b8f09a'][i % 4]; return <g key={i} opacity={o}><circle cx={x} cy={y + 14} r={24} fill={c} opacity={0.22} /><ellipse cx={x} cy={y + 14} rx={9} ry={12} fill={c} /><circle cx={x + 3} cy={y + 10} r={3} fill="#fff" /></g>; })}
				<ellipse cx={940} cy={972} rx={440} ry={78} fill="url(#rug)" /><ellipse cx={940} cy={970} rx={350} ry={58} fill="#ffd7e6" /><ellipse cx={940} cy={968} rx={250} ry={38} fill="#ffa6c8" />
				<g transform="translate(250 610)">
					<Shade x={118} y={292} rx={180} ry={22} /><rect x={-6} y={-8} width={248} height={300} rx={10} fill="url(#wood)" /><rect x={10} y={10} width={216} height={270} fill="#5c3420" />
					{[0, 1, 2].map((r) => <g key={r}><rect x={10} y={92 + r * 88} width={216} height={11} fill="url(#woodV)" />{range(6).map((k) => (r === 1 && k > 3 ? null : book(18 + k * 32, 92 + r * 88, 52 + hash(r * 7 + k) * 20, blend(RAINBOW[(r * 5 + k) % 7], '#6a3a70', 0.22))))}</g>)}
					<circle cx={186} cy={158} r={20} fill="url(#blue)" />
				</g>
				<circle cx={1210} cy={620} r={300} fill="url(#lampG)" opacity={0.9 + Math.sin(frame / 30) * 0.05} />
				<g transform="translate(1160 700)"><rect x={6} y={30} width={84} height={166} rx={8} fill="url(#wood)" /><rect x={16} y={62} width={64} height={48} rx={5} fill="url(#woodV)" /><circle cx={48} cy={86} r={5} fill="#ffd98a" /><path d="M40 32 V-26 H56 V32Z" fill="#c98a50" /><path d="M10 -22 L26 -92 H70 L86 -22Z" fill="#ffe6a0" /><path d="M48 -92 H70 L86 -22 H60Z" fill="#ffd070" /></g>
				<g transform="translate(1262 560)">
					<Shade x={320} y={344} rx={400} ry={28} />
					<path d="M0 60 Q0 0 42 0 Q84 0 84 60 V344 H0Z" fill="url(#wood)" /><path d="M600 130 Q600 92 628 92 Q656 92 656 130 V344 H600Z" fill="url(#wood)" /><rect x={40} y={258} width={590} height={56} rx={12} fill="url(#woodV)" />
					<rect x={70} y={168} width={552} height={100} rx={30} fill="#f3f0ff" />
					<path d="M84 176 C84 122 118 118 166 120 C222 118 256 126 254 172 C252 206 216 206 168 204 C118 206 84 208 84 176Z" fill="url(#pillow)" />
					<path d="M216 178 Q260 146 330 158 Q470 140 612 166 Q640 176 636 288 Q480 312 226 294 Q204 232 216 178Z" fill="url(#quilt)" /><path d="M214 182 Q262 150 312 160 Q296 220 312 298 L226 294 Q204 232 214 182Z" fill="#cfe3ff" />
					{range(8).map((i) => { const [x, y] = [360 + (i % 4) * 68, 198 + Math.floor(i / 4) * 56 + (i % 2) * 8]; return <path key={i} d={`M${x} ${y - 15} l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -1Z`} fill="#ffe27a" />; })}
				</g>
				<g><Shade x={618} y={1006} rx={110} ry={14} />{[[560, 946, 'red', 'A'], [622, 946, 'blue', 'B'], [591, 888, 'yel', 'C']].map(([x, y, c, l]) => <g key={l}><rect x={x as number} y={y as number} width={58} height={58} rx={10} fill={`url(#${c})`} /><text x={(x as number) + 29} y={(y as number) + 43} fontSize={40} fontWeight={700} textAnchor="middle" fill="#fff" fontFamily="Fredoka">{l}</text></g>)}</g>
			</Full>
		</AbsoluteFill>
	);
};

/** The blanket over somebody who lies in the bed of the bedroom (actor at x 1430, y 865, size 300). */
export const Blanket: React.FC = () => (
	<AbsoluteFill><Full><g transform="translate(1262 560)">
		<path d="M66 196 Q110 160 168 168 Q330 146 612 166 Q640 176 636 290 Q360 318 68 300 Q58 240 66 196Z" fill="url(#quilt)" />
		<path d="M62 200 Q110 158 168 166 Q240 156 300 158 Q306 184 296 204 Q180 196 68 226 Q58 214 62 200Z" fill="#cfe3ff" />
		{range(12).map((i) => { const [x, y] = [120 + (i % 6) * 88 + (i > 5 ? 30 : 0), 232 + Math.floor(i / 6) * 44 - (i % 6) * 4]; return <path key={i} d={`M${x} ${y - 15} l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -1Z`} fill="#ffe27a" />; })}
	</g></Full></AbsoluteFill>
);

/** The rich version of a place. The party room keeps its own look (it is only used by the old dance videos). */
export const hasPlace = (bg: string) => bg !== 'party';
export const RichPlace: React.FC<{bg: Bg}> = ({bg}) => {
	const look = React.useContext(Look);
	const {season, seed} = look;
	const w = {season, seed};
	switch (bg) {
		case 'beach': return <Beach seed={seed} />;
		case 'underwater': return <Sea />;
		case 'bedroom': return <Bedroom />;
		case 'night': return <World {...w} time="night" flowers={8}><Tree x={150} y={905} s={0.95} seed={4} /><Bush x={420} y={905} s={0.9} /><Pine x={1700} y={890} s={0.95} seed={2} /><Pine x={1820} y={900} s={1.15} seed={6} /></World>;
		case 'dusk': return <World {...w} time="dusk"><Tree x={130} y={905} s={0.95} seed={6} /><Tree x={1800} y={895} s={1.05} seed={3} /><Bush x={1560} y={900} s={0.8} /></World>;
		// rain with snow on the ground looks wrong, so winter rain falls on green hills
		case 'rain': return <World season={season === 'winter' ? 'spring' : season} seed={seed} time="rain" flowers={8} near={<Puddles />}><Tree x={140} y={905} s={1} seed={7} /><Bush x={1560} y={902} s={0.9} /><Tree x={1790} y={898} s={0.9} seed={1} /></World>;
		case 'park': return <World {...w} near={<PathTrack />}><Tree x={150} y={905} s={1.05} seed={2} /><Bush x={420} y={905} s={0.85} /><Tree x={1500} y={880} s={0.5} seed={8} kind={1} /><PathTrack /><Bush x={1590} y={905} s={0.9} kind={1} seed={3} /><Tree x={1770} y={902} s={1.12} seed={5} /></World>;
		case 'farm': return <World {...w}><Barn /><Fence from={690} to={1950} y={(x) => hillY(Math.min(1970, x), MID) + 2} h={112} step={90} c={['#d9a873', '#a8733f']} /><Hay x={1500} y={935} /><Hay x={1680} y={945} s={1.15} /></World>;
		case 'forest': return <World {...w} woods flowers={5}><ForestFloor /></World>;
		case 'garden': return <World {...w}><Garden /></World>;
		case 'playground': return <World {...w} back={<Playtrees />}><Playground /></World>;
		case 'pond': return <World {...w} flowers={7}><Tree x={150} y={905} s={1} seed={9} kind={1} /><Bush x={400} y={905} s={0.8} /><Pine x={1830} y={870} s={0.8} seed={3} /><Pond /></World>;
		default: return <World {...w}><Tree x={seed % 2 ? 1790 : 130} y={900} s={0.82} seed={11 + (seed % 5)} kind={(seed % 2) as 0 | 1} /><Bush x={seed % 2 ? 1560 : 380} y={905} s={0.8} /><Tree x={seed % 2 ? 260 : 1640} y={868} s={0.42} seed={13} /></World>;
	}
};
const Playtrees: React.FC = () => <g><Tree x={760} y={870} s={0.5} seed={4} /><Tree x={1130} y={900} s={0.46} seed={7} kind={1} /></g>;

// ---------------------------------------------------------------- in front of the characters
/** Weather, light and things close to the lens, drawn over the characters (but under the big words). */
export const RichFront: React.FC<{bg: Bg}> = ({bg: asked}) => {
	const {night} = React.useContext(Look);
	const bg: Bg = night && !['bedroom', 'beach', 'underwater'].includes(asked) ? 'night' : asked;
	const frame = useCurrentFrame();
	const {season} = React.useContext(Look);
	const drift = Math.sin(frame / 240) * 60;
	const indoors = bg === 'bedroom' || bg === 'underwater' || bg === 'beach' || bg === 'party';
	const kind = bg === 'underwater' ? 'bubbles' : bg === 'rain' ? 'rain' : indoors ? 'dust' : season === 'winter' ? 'snow' : season === 'autumn' ? 'leaves' : bg === 'night' ? 'fireflies' : 'dust';
	const [lc, la] = LIGHT[bg === 'night' || bg === 'dusk' || bg === 'rain' ? bg : 'day'];
	const grass = LAND[bg === 'rain' && season === 'winter' ? 'spring' : season].front.map((c) => blend(blend(c, lc, la), '#0d3030', 0.12));
	const grade = bg === 'night' ? 'linear-gradient(rgba(20,34,110,0.26), rgba(16,26,84,0.2))' : bg === 'dusk' ? 'linear-gradient(rgba(255,120,70,0.10), rgba(255,150,80,0.14))' : bg === 'rain' ? 'linear-gradient(rgba(70,92,120,0.16), rgba(70,92,120,0.12))' : bg === 'underwater' ? 'linear-gradient(rgba(40,190,220,0.10), rgba(20,90,170,0.20))' : undefined;
	const tuft = (xs: number[], lean: number) => (
		<g filter="url(#lens)">
			{xs.map((x, i) => {
				const wind = Math.sin(frame / 22 + i) * 14 + lean;
				return <path key={i} d={`M${x - 26} 1100 Q${x + wind * 0.3} 980 ${x + wind} ${940 + (i % 3) * 36} Q${x + 24 + wind * 0.4} 990 ${x + 26} 1100Z`} fill={grass[1 + (i % 2)]} />;
			})}
		</g>
	);
	return (
		<AbsoluteFill style={{pointerEvents: 'none', background: grade}}>
			<Full>
				<defs>
					<filter id="lens" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="6" /></filter>
					<radialGradient id="fly"><stop offset="0%" stopColor="#fbffb0" /><stop offset="30%" stopColor="#eaff7a" stopOpacity={0.6} /><stop offset="100%" stopColor="#eaff7a" stopOpacity={0} /></radialGradient>
				</defs>
				{range({bubbles: 22, rain: 90, dust: 24, snow: 80, leaves: 15, fireflies: 20}[kind]).map((i) => {
					const [a, b, c] = [hash(i), hash(i + 20), hash(i + 5)];
					if (kind === 'rain') {
						const y = ((b * 1300 + frame * (30 + c * 16)) % 1300) - 120;
						return <path key={i} d={`M${a * 2040 - 30 - y * 0.1} ${y} l-5 ${40 + c * 26}`} stroke="#e6f2ff" strokeWidth={2.4 + c * 2} strokeLinecap="round" opacity={0.3 + c * 0.35} />;
					}
					if (kind === 'snow') {
						const near = i % 9 === 0;
						const y = ((b * 1200 + frame * (1.3 + c * 1.5) * (near ? 1.9 : 1)) % 1200) - 60;
						return <circle key={i} cx={a * W + Math.sin(frame / (30 + c * 30) + i) * 46} cy={y} r={near ? 9 + c * 5 : 2.6 + c * 4} fill="#ffffff" opacity={near ? 0.5 : 0.9} />;
					}
					if (kind === 'leaves') {
						const y = ((b * 1200 + frame * (1.8 + c * 1.4)) % 1200) - 60;
						return <g key={i} transform={`translate(${a * W + Math.sin(frame / 34 + i) * 90} ${y}) rotate(${frame * 2 + i * 50}) scale(${1 + c} ${(1 + c) * Math.cos(frame / 13 + i)})`}><path d="M-15 0 Q0 -14 17 0 Q0 14 -15 0Z" fill={['#e2662a', '#f3b53a', '#d6502a', '#ffcf5a'][i % 4]} /><path d="M-20 0 H12" stroke="#8a3f18" strokeWidth={1.6} /></g>;
					}
					if (kind === 'bubbles') {
						const p = (b + (frame * (0.0011 + c * 0.0012))) % 1;
						const r = 6 + c * 13;
						const [x, y] = [a * W + Math.sin(frame / 18 + i) * 14, 1100 - p * 1220];
						return <g key={i}><circle cx={x} cy={y} r={r} fill="#dffaff" fillOpacity={0.16} stroke="#f2feff" strokeWidth={2.4} opacity={0.75} /><ellipse cx={x + r * 0.32} cy={y - r * 0.36} rx={r * 0.24} ry={r * 0.17} fill="#fff" /></g>;
					}
					const x = ((a * 2000 + frame * (0.4 + c * 0.8)) % 2000) - 40;
					if (kind === 'fireflies') return <circle key={i} cx={x + Math.sin(frame / 40 + i) * 50} cy={600 + b * 420 + Math.cos(frame / 34 + i) * 34} r={20 + c * 10} fill="url(#fly)" opacity={Math.max(0, Math.sin(frame / 22 + i * 1.7))} />;
					return <circle key={i} cx={x} cy={300 + b * 680 + Math.sin(frame / 34 + i) * 26} r={2.5 + c * 4} fill="#fffbd6" opacity={0.3 + 0.4 * Math.abs(Math.sin(frame / 30 + i))} />;
				})}
				{indoors || (season === 'winter' && bg !== 'rain') ? null : <g transform={`translate(${drift} 0)`}>{tuft([-70, -30, 15, 60, 110], 24)}{tuft([1810, 1860, 1905, 1950, 1990], -24)}</g>}
			</Full>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 55% 45%, transparent 62%, ${bg === 'bedroom' ? 'rgba(50,20,70,0.34)' : bg === 'night' ? 'rgba(4,8,40,0.5)' : 'rgba(22,40,70,0.24)'} 100%)`}} />
		</AbsoluteFill>
	);
};

/** Filters used by props all over a rich video. Mount once, before the scenes. */
export const RichDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<filter id="plump" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
				<feGaussianBlur in="SourceAlpha" stdDeviation="8" result="b" />
				<feOffset in="b" dx="8" dy="-12" result="o" /><feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
				<feFlood floodColor="#5a2a50" floodOpacity="0.34" /><feComposite in2="edge" operator="in" result="dark" />
				<feOffset in="b" dx="-7" dy="9" result="o2" /><feComposite in="SourceAlpha" in2="o2" operator="out" result="edge2" />
				<feFlood floodColor="#ffffff" floodOpacity="0.36" /><feComposite in2="edge2" operator="in" result="lit" />
				<feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="dark" /><feMergeNode in="lit" /></feMerge>
			</filter>
			<radialGradient id="footShade"><stop offset="0%" stopColor="#10252c" stopOpacity={0.5} /><stop offset="50%" stopColor="#10252c" stopOpacity={0.3} /><stop offset="100%" stopColor="#10252c" stopOpacity={0} /></radialGradient>
		</defs>
	</svg>
);
