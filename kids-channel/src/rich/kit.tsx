import React from 'react';
import type {Pose} from '../critter';

/** Which drawing style to use: 1 = the flat look, 2 = the rich look (src/rich). */
export const Gfx = React.createContext<1 | 2>(1);

export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);

const rgb = (c: string): number[] => {
	if (c[0] !== '#') return (c.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
	const full = c.length === 4 ? '#' + [...c.slice(1)].map((k) => k + k).join('') : c;
	return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16));
};
/** Moves a colour towards another one (0-1); takes and gives any colour, so blends can be chained. */
export const blend = (c: string, target: string, amount: number) => {
	const [a, b] = [rgb(c), rgb(target)];
	return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('');
};

/** A ball-like shading, lit from the upper right (where the sun is). */
export const Ball: React.FC<{id: string; light: string; base: string; dark: string}> = ({id, light, base, dark}) => (
	<radialGradient id={id} cx="0.62" cy="0.3" r="0.78">
		<stop offset="0%" stopColor={light} />
		<stop offset="45%" stopColor={base} />
		<stop offset="100%" stopColor={dark} />
	</radialGradient>
);
/** The same from one colour: shadows go towards a warm purple, never grey. */
export const Tone: React.FC<{id: string; c: string; k?: number}> = ({id, c, k = 1}) => (
	<Ball id={id} light={blend(c, '#ffffff', 0.38 * k)} base={c} dark={blend(c, '#4a1f52', 0.36 * k)} />
);
export const Lin: React.FC<{id: string; stops: string[]; dir?: 'v' | 'h' | 'd'}> = ({id, stops, dir = 'v'}) => (
	<linearGradient id={id} x1={dir === 'd' ? '1' : '0'} y1="0" x2={dir === 'h' ? '1' : '0'} y2={dir === 'h' ? '0' : '1'}>
		{stops.map((c, i) => <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={c} />)}
	</linearGradient>
);

export const armAngles = (pose: Pose): [number, number] => {
	const f = pose.frame ?? 0;
	const w = pose.walk ?? 0;
	switch (pose.arms) {
		case 'swing':
			return [20 + Math.sin(w) * 30, -20 + Math.sin(w) * 30];
		case 'wave':
			return [18, -120 + Math.sin(f * 0.42) * 22];
		case 'up':
			return [148 + Math.sin(f * 0.5) * 12, -148 - Math.sin(f * 0.5) * 12];
		case 'clap': {
			const c = Math.abs(Math.sin(w));
			return [-28 + c * 70, 28 - c * 70];
		}
		case 'flap': {
			const a = 72 + Math.sin(f * 0.55) * 34;
			return [a, -a];
		}
		default:
			return [18 + Math.sin(f / 19) * 3, -18 - Math.sin(f / 19) * 3];
	}
};

/** A big glossy eye that looks around a little. */
export const Eye: React.FC<{x: number; y: number; r: number; blink: number; frame: number; iris: string; lid: string}> = ({x, y, r, blink, frame, iris, lid}) => {
	const look = Math.floor(frame / 70);
	const lx = (hash(look) - 0.5) * r * 0.32;
	const ly = (hash(look + 40) - 0.5) * r * 0.2;
	const id = `iris-${iris.slice(1)}`;
	return (
		<g transform={`translate(${x} ${y})`}>
			<defs>
				<radialGradient id={id} cx="0.5" cy="0.75" r="0.75">
					<stop offset="0%" stopColor={blend(iris, '#ffffff', 0.45)} />
					<stop offset="60%" stopColor={iris} />
					<stop offset="100%" stopColor={blend(iris, '#000000', 0.55)} />
				</radialGradient>
			</defs>
			{blink < 0.25 ? (
				<path d={`M${-r} 0 Q0 ${r * 0.75} ${r} 0`} fill="none" stroke={lid} strokeWidth={r * 0.26} strokeLinecap="round" />
			) : (
				<g transform={`scale(1 ${Math.min(1, blink)})`}>
					<ellipse cy={r * 0.1} rx={r * 1.08} ry={r * 1.18} fill="#000" opacity={0.18} />
					<ellipse rx={r} ry={r * 1.12} fill="#fff" />
					<g transform={`translate(${lx} ${ly})`}>
						<circle r={r * 0.72} fill={`url(#${id})`} />
						<circle r={r * 0.4} fill="#17131f" />
						<circle cx={r * 0.26} cy={-r * 0.3} r={r * 0.24} fill="#fff" />
						<circle cx={-r * 0.26} cy={r * 0.3} r={r * 0.11} fill="#fff" opacity={0.85} />
					</g>
					<path d={`M${-r * 0.8} ${-r * 0.78} Q0 ${-r * 1.52} ${r * 0.8} ${-r * 0.78}`} fill="none" stroke={lid} strokeWidth={r * 0.17} strokeLinecap="round" />
				</g>
			)}
		</g>
	);
};

export const Mouth: React.FC<{x: number; y: number; talk: number; line: string}> = ({x, y, talk, line}) =>
	talk > 0.08 ? (
		<g transform={`translate(${x} ${y})`}>
			<path d={`M${-13 - talk * 2} 0 Q0 -5 ${13 + talk * 2} 0 Q${11 + talk * 2} ${8 + talk * 18} 0 ${9 + talk * 19} Q${-11 - talk * 2} ${8 + talk * 18} ${-13 - talk * 2} 0Z`} fill="#6d1f33" />
			{talk > 0.3 ? <ellipse cy={5 + talk * 13} rx={8} ry={2 + talk * 5} fill="#ff7f9d" /> : null}
		</g>
	) : (
		<path d={`M${x - 14} ${y - 2} Q${x} ${y + 13} ${x + 14} ${y - 2}`} fill="none" stroke={line} strokeWidth={4.5} strokeLinecap="round" />
	);

