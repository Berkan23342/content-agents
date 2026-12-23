import React from 'react';
import {BOX, Box, C, City, Flames, Fore, Grunge, H, Lamp, Lights, Mat, Mist, Motes, Plume, RichMoon, SceneProps, Shaft, Sky, Svg, W, clamp, down, flicker, floorAt, floorQuad, hash, lerp, level, mix, num, pz, str, up, wallAt, wallQuad, Word} from './kit';
import {Face, RichDog, RichSitter, RichWalker} from './people';
import {Pine} from './outside';

// The rooms and corridors in the rich look. Same settings and the same layout as the flat scenes.

// ---------------------------------------------------------------- one-point corridors
type CorridorLook = {wall: string; low?: string; rail?: string; floor: string; floor2?: string; ceil: string; tiles?: number; lampC?: string};
/** Walls with panels and a skirting, a tiled floor that mirrors the lamps, a ceiling with light panels. */
const Corridor: React.FC<{b: Box; look: CorridorLook; lamps: number[]; steps?: number; children?: React.ReactNode}> = ({b, look, lamps, steps = 9, children}) => {
	const T = Array.from({length: steps + 1}, (_, i) => pz(i));
	const cols = look.tiles ?? 6;
	return (
		<g>
			<polygon points={floorQuad(b, 0, 1, 0, 1, true)} fill={look.ceil} />
			<polygon points={floorQuad(b, 0, 1, 0, 1)} fill={look.floor} />
			{[true, false].map((l) => (
				<g key={String(l)}>
					<polygon points={wallQuad(b, 0, 1, 0, 1, l)} fill={l ? look.wall : down(look.wall, 0.12)} />
					{look.low ? <polygon points={wallQuad(b, 0, 1, 0.58, 1, l)} fill={l ? look.low : down(look.low, 0.12)} /> : null}
					{look.rail ? <polygon data-flat points={wallQuad(b, 0, 1, 0.565, 0.585, l)} fill={look.rail} /> : null}
					<polygon data-flat points={wallQuad(b, 0, 1, 0.965, 1, l)} fill={down(look.wall, 0.55)} />
					<polygon data-flat points={wallQuad(b, 0, 1, 0, 0.035, l)} fill={down(look.wall, 0.35)} />
				</g>
			))}
			{T.slice(0, -1).map((t, i) => (
				<g key={i}>
					{Array.from({length: cols}, (_, k) => ((i + k) % 2 ? <polygon key={k} data-flat points={floorQuad(b, t, T[i + 1], k / cols, (k + 1) / cols)} fill={look.floor2 ?? down(look.floor, 0.22)} opacity={0.75} /> : null))}
					<path d={`M${floorAt(b, t, 0, true).join(' ')} L${floorAt(b, t, 1, true).join(' ')}`} stroke={down(look.ceil, 0.4)} strokeWidth={lerp(7, 1, t)} />
				</g>
			))}
			{[0.25, 0.5, 0.75].map((u) => <path key={u} d={`M${floorAt(b, 0, u, true).join(' ')} L${floorAt(b, 1, u, true).join(' ')}`} stroke={down(look.ceil, 0.4)} strokeWidth={2.5} />)}
			{children}
			<rect x={b.x0} y={b.y0} width={b.x1 - b.x0} height={b.y1 - b.y0} fill="#04060c" opacity={0.35} />
			{lamps.map((o, i) => {
				const t = pz(i * 1.6 + 0.35);
				const t2 = pz(i * 1.6 + 1.0);
				return (
					<g key={i}>
						<polygon data-flat points={floorQuad(b, t, t2, 0.36, 0.64, true)} fill={mix('#3a4152', look.lampC ?? '#fffbe8', o)} />
						<ellipse cx={540} cy={(floorAt(b, t, 0)[1] + floorAt(b, t2, 0)[1]) / 2} rx={lerp(300, 56, t)} ry={lerp(110, 13, t)} fill="url(#gWhite)" opacity={0.42 * o} />
					</g>
				);
			})}
		</g>
	);
};
/** The lamps of a corridor as pools of light. */
const lampPools = (b: Box, lamps: number[], c: string): Lamp[] =>
	lamps.flatMap((o, i) => {
		const t = pz(i * 1.6 + 0.7);
		const [, y] = floorAt(b, t, 0.5, true);
		const [, yf] = floorAt(b, t, 0.5);
		return o > 0.03 ? [{x: 540, y: lerp(y, yf, 0.5), r: lerp(900, 190, t), ry: lerp(1150, 210, t), c, k: 0.92 * o, bloom: 0}, {x: 540, y: y + 6, r: lerp(330, 70, t), ry: lerp(150, 34, t), c, k: 0.85 * o, bloom: 0.75}] : [];
	});
const lampLevels = (light: string, f: number, seed: number) => [0, 1, 2, 3].map((i) => (light === 'flicker' ? flicker(f, seed + i * 5, 0.74) : light === 'off' ? 0 : flicker(f, seed + i, 0.985)));
const inDark = (light: string, f: number, seed: number) => mix('#2e3a5c', '#6c7690', level(light, f, seed));

const CorridorCrowd: React.FC<{n: number; f: number; s: number}> = ({n, f, s}) => (
	<>
		{Array.from({length: n}, (_, i) => ({i, d: clamp(0.1 + ((i + 0.5) / n) * 0.62 + (hash(i + s + 31) - 0.5) * 0.12)}))
			.map(({i, d}) => {
				const lane = ((i + (s % 2)) % 2 ? 1 : -1) * (n === 1 ? 0.12 : 0.34 + hash(i + s) * 0.3);
				return <RichWalker key={i} x={540 + lane * lerp(150, 620, d)} y={lerp(1005, 1800, d)} h={lerp(200, 800, d)} frame={f} seed={i + s} flip={hash(s + 2) < 0.5} eyes={d > 0.3} crawl={false} />;
			})}
	</>
);

export const Hallway: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const light = str(p.light, 'flicker');
	const b: Box = {x0: 420, x1: 660, y0: 700, y1: 960};
	const lamps = lampLevels(light, f, 3);
	const z = p.zombie ? clamp(f / 240) : 0;
	return (
		<>
			<Svg>
				<Corridor b={b} lamps={lamps} look={{wall: '#8f8a72', low: '#6c4f42', rail: '#4a342a', floor: '#7a6a5a', floor2: '#6c5c4e', ceil: '#8b8f98', tiles: 4, lampC: '#fff3d2'}}>
					<polygon points={floorQuad(b, 0, 1, 0.24, 0.76)} fill="#8a3b40" />
					<polygon data-flat points={floorQuad(b, 0, 1, 0.26, 0.28)} fill="#d6a85a" opacity={0.7} />
					<polygon data-flat points={floorQuad(b, 0, 1, 0.72, 0.74)} fill="#d6a85a" opacity={0.7} />
					{[0.12, 0.4, 0.6, 0.76].map((t, i) =>
						[true, false].map((l) => {
							const t1 = t + lerp(0.17, 0.05, t);
							const m = (t + t1) / 2;
							const [px, py] = wallAt(b, m, 0.4, l);
							const [kx, ky] = wallAt(b, lerp(t, t1, 0.86), 0.62, l);
							const ajar = i === 1 && l === (s % 2 === 0);
							return (
								<g key={`${i}${l}`}>
									<polygon points={wallQuad(b, t - 0.014, t1 + 0.012, 0.2, 1, l)} fill="#4a3428" />
									<polygon points={wallQuad(b, t, t1, 0.225, 0.985, l)} fill={ajar ? '#0a0c14' : '#8a5a3c'} />
									{ajar ? null : <><polygon points={wallQuad(b, lerp(t, t1, 0.14), lerp(t, t1, 0.86), 0.28, 0.55, l)} fill="#744830" /><polygon points={wallQuad(b, lerp(t, t1, 0.14), lerp(t, t1, 0.86), 0.68, 0.93, l)} fill="#744830" /><circle cx={kx} cy={ky} r={lerp(17, 3, t)} fill="#e0bc62" /></>}
									<Word x={px} y={py - lerp(60, 8, t)} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={lerp(46, 9, t)} fill="#e8d2a0">{ajar ? '' : 900 + i * 2 + (l ? 1 : 2)}</Word>
								</g>
							);
						}),
					)}
				</Corridor>
				<rect x={b.x0 + 60} y={b.y0 + 44} width={120} height={216} fill="#59453a" />
				<path d={`M540 ${b.y0 + 44} V${b.y1}`} stroke="#2a1f1a" strokeWidth={4} />
				<rect data-flat x={b.x0 + 72} y={b.y0 + 62} width={38} height={60} fill="#9fb8e8" opacity={0.5} />
				<rect data-flat x={b.x0 + 130} y={b.y0 + 62} width={38} height={60} fill="#9fb8e8" opacity={0.5} />
				<rect x={488} y={b.y0 - 8} width={104} height={38} rx={5} fill="#1c7a44" />
				<Word x={540} y={b.y0 + 21} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={28} fill="#d8ffe4">EXIT</Word>
				{Array.from({length: 9}, (_, i) => { const [x, y] = floorAt(b, hash(i + s) * 0.5, 0.1 + hash(i + 3) * 0.8); return <rect key={i} data-flat x={x} y={y} width={44} height={26} fill={i % 3 ? '#d8d0bc' : '#4a4038'} opacity={0.75} transform={`rotate(${hash(i) * 90 - 45} ${x} ${y})`} />; })}
				{p.zombie ? <RichWalker x={540} y={lerp(b.y1 - 2, 1520, z * z)} h={lerp(230, 940, z * z)} frame={f} seed={2 + s} eyes crawl={false} /> : null}
				<Motes f={f} n={34} k={0.45} />
			</Svg>
			<Grunge k={0.7} />
			<Lights ambient={inDark(light, f, 3)} lamps={[...lampPools(b, lamps, '#ffe9c0'), {x: 540, y: b.y0 + 12, r: 260, c: '#4cf08c', k: 0.75, bloom: 0.4}]} />
		</>
	);
};

const shelfColors = ['#c8463a', '#e88a34', '#f0c840', '#3fae66', '#3a8ac8', '#9a5ab8', '#ece8dc'];
export const Supermarket: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const light = str(p.light, 'flicker');
	const lamps = lampLevels(light, f, 21);
	const fill = p.empty ? 0.16 : 0.84;
	const T = Array.from({length: 15}, (_, i) => pz(i * 0.55));
	return (
		<>
			<Svg>
				<Corridor b={BOX} lamps={lamps} look={{wall: '#59627a', floor: '#b4b9c4', floor2: '#9aa0ae', ceil: '#7d8598', tiles: 6}}>
					{[true, false].map((l) =>
						[0, 1, 2, 3, 4].map((row) => {
							const v0 = 0.12 + row * 0.165;
							return (
								<g key={`${l}${row}`}>
									<polygon points={wallQuad(BOX, 0, 1, v0, v0 + 0.15, l)} fill="#363d50" />
									{T.slice(0, -1).map((t, k) => {
										if (hash(row * 31 + k + s + (l ? 0 : 99)) > fill) return null;
										const c = shelfColors[Math.floor(hash(k * 7 + row * 3 + s) * shelfColors.length)];
										const t1 = lerp(t, T[k + 1], 0.88);
										const kind = Math.floor(hash(k * 5 + row + s) * 3);
										const top = v0 + 0.018 + hash(k + row * 9) * 0.034;
										return (
											<g key={k}>
												{kind === 0 ? [0, 1, 2].map((j) => <polygon key={j} points={wallQuad(BOX, lerp(t, t1, j / 3), lerp(t, t1, (j + 0.86) / 3), top + 0.02, v0 + 0.148, l)} fill={c} />) : <polygon points={wallQuad(BOX, t, t1, top, v0 + 0.148, l)} fill={c} />}
												<polygon data-flat points={wallQuad(BOX, lerp(t, t1, 0.12), lerp(t, t1, 0.88), v0 + 0.075, v0 + 0.115, l)} fill="#fff6e0" opacity={0.75} />
											</g>
										);
									})}
									<polygon data-flat points={wallQuad(BOX, 0, 1, v0 + 0.148, v0 + 0.166, l)} fill="#c3cad8" />
									{T.slice(0, 11).map((t, k) => hash(k + row * 3) < 0.6 ? <polygon key={`p${k}`} data-flat points={wallQuad(BOX, t + 0.004, lerp(t, T[k + 1], 0.45), v0 + 0.151, v0 + 0.163, l)} fill="#ffe14a" /> : null)}
								</g>
							);
						}),
					)}
				</Corridor>
				<rect x={430} y={760} width={220} height={240} fill="#3a4662" />
				{[0, 1, 2, 3].map((i) => <g key={`fr${i}`}><rect data-flat x={438 + i * 52} y={786} width={47} height={200} fill="#dff2ff" opacity={0.35 + 0.6 * level(light, f, 21)} />{[826, 872, 918].map((y) => <g key={y}><rect data-flat x={438 + i * 52} y={y} width={47} height={4} fill="#3a4662" />{[0, 1, 2].map((k) => <rect key={k} data-flat x={442 + i * 52 + k * 14} y={y - 24} width={10} height={24} fill={shelfColors[(i * 2 + k + y) % 7]} />)}</g>)}</g>)}
				<rect x={350} y={250} width={380} height={104} rx={8} fill="#2f7a4c" />
				<path d="M400 250 V120 M680 250 V120" stroke="#3a4152" strokeWidth={6} />
				<Word x={540} y={322} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={54} fill="#f2fff4">AISLE {1 + (s % 9)}</Word>
				{Array.from({length: p.empty ? 18 : 9}, (_, i) => { const [x, y] = floorAt(BOX, hash(i + s) * 0.55, 0.12 + hash(i + 3 + s) * 0.76); const k = (y - 900) / 700; return <g key={i} transform={`translate(${x} ${y}) rotate(${hash(i) * 180}) scale(${k})`}><rect x={-34} y={-22} width={68} height={44} rx={10} fill={shelfColors[i % 7]} /><rect data-flat x={-34} y={-8} width={68} height={16} fill="#fff6e0" opacity={0.7} /></g>; })}
				<g transform="translate(850 1560) rotate(14)">
					<ellipse cx={0} cy={150} rx={190} ry={26} fill="url(#gDark)" />
					<path d="M-150 -90 L130 -70 L100 70 L-110 70 Z" fill="#8d95a8" opacity={0.45} />
					<path d={`M-150 -90 L130 -70 L100 70 L-110 70 Z M130 -70 L190 -120 ${Array.from({length: 7}, (_, i) => `M${-140 + i * 40} ${-88 + i * 3} L${-104 + i * 31} 70`).join(' ')} M-140 -50 L124 -36 M-130 -10 L114 0 M-120 34 L106 36 M-110 70 L-90 120 L110 120 M100 70 L110 120`} stroke="#d4dae8" strokeWidth={6} fill="none" />
					<circle cx={-84} cy={136} r={17} fill="#22252e" /><circle cx={104} cy={136} r={17} fill="#22252e" />
				</g>
				<CorridorCrowd n={num(p.zombies, 0)} f={f} s={s} />
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient={inDark(light, f, 21)} lamps={lampPools(BOX, lamps, '#f2fbff')} />
		</>
	);
};

export const Hospital: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const light = str(p.light, 'flicker');
	const lamps = lampLevels(light, f, 33);
	const lv = level(light, f, 33);
	return (
		<>
			<Svg>
				<Corridor b={BOX} lamps={lamps} look={{wall: '#b9cdc2', low: '#5f9a8c', rail: '#e8efe8', floor: '#aebfb8', floor2: '#9cb0a8', ceil: '#a5b2b0', tiles: 6, lampC: '#f2fff8'}}>
					<polygon data-flat points={floorQuad(BOX, 0, 1, 0.3, 0.325)} fill="#c8463a" opacity={0.8} />
					<polygon data-flat points={floorQuad(BOX, 0, 1, 0.35, 0.375)} fill="#3a78b8" opacity={0.8} />
					{[0.16, 0.5, 0.7].map((t, i) =>
						[true, false].map((l) => {
							const t1 = t + lerp(0.2, 0.06, t);
							const [cx, cy] = wallAt(BOX, lerp(t, t1, 0.5), 0.4, l);
							return (
								<g key={`${i}${l}`}>
									<polygon points={wallQuad(BOX, t - 0.012, t1 + 0.01, 0.19, 1, l)} fill="#dfe8e4" />
									<polygon points={wallQuad(BOX, t, t1, 0.215, 0.99, l)} fill="#7fa898" />
									<ellipse cx={cx} cy={cy} rx={lerp(34, 8, t)} ry={lerp(70, 13, t)} fill="#1a2a30" />
									<ellipse cx={cx - 4} cy={cy - 8} rx={lerp(14, 3, t)} ry={lerp(40, 7, t)} fill="#cfeee4" opacity={0.35} />
									<polygon points={wallQuad(BOX, lerp(t, t1, 0.78), lerp(t, t1, 0.9), 0.56, 0.68, l)} fill="#dfe6ea" />
								</g>
							);
						}),
					)}
					{[true, false].map((l) => <polygon key={`r${l}`} points={wallQuad(BOX, 0, 1, 0.555, 0.59, l)} fill="#d8b890" />)}
				</Corridor>
				<rect x={452} y={786} width={176} height={214} fill="#dfe8e4" />
				<rect x={462} y={796} width={76} height={204} fill="#8fb4a6" />
				<rect x={542} y={796} width={76} height={204} fill="#83a89a" />
				<circle data-flat cx={500} cy={860} r={22} fill={mix('#1a2a30', '#e8fff6', lv * 0.8)} />
				<circle data-flat cx={580} cy={860} r={22} fill={mix('#1a2a30', '#e8fff6', lv * 0.8)} />
				<path d="M506 910 v40 M574 910 v40" stroke="#e4ecea" strokeWidth={7} />
				<rect x={446} y={738} width={188} height={36} rx={4} fill="#b03a34" />
				<Word x={540} y={766} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={28} fill="#fff2ea">EMERGENCY</Word>
				<g transform="translate(820 1500)">
					<ellipse cx={0} cy={186} rx={260} ry={30} fill="url(#gDark)" />
					<path d="M-180 0 L-120 150 M180 0 L120 150 M-120 0 L-180 150 M120 0 L180 150 M-150 90 H150" stroke="#8a97a0" strokeWidth={11} strokeLinecap="round" />
					{[-180, -120, 120, 180].map((x) => <g key={x}><circle cx={x} cy={166} r={18} fill="#22262e" /><circle cx={x} cy={166} r={7} fill="#aab4bc" /></g>)}
					<rect x={-226} y={-36} width={452} height={34} rx={14} fill="#c4d0d4" />
					<rect x={-216} y={-74} width={432} height={44} rx={18} fill="#eef4f2" />
					<path d="M-60 -76 C10 -112 120 -92 214 -70 L206 34 C190 52 178 30 160 44 C140 58 120 34 96 46 C70 58 40 30 10 40 C-20 50 -40 20 -60 30 Z" fill="#a9cfe0" />
					<path d="M-20 -84 C0 -40 0 0 -10 34 M60 -96 C76 -40 70 0 80 42 M140 -88 C150 -40 150 0 150 44" stroke="#7fa8bc" strokeWidth={4} fill="none" />
					<rect x={-206} y={-104} width={110} height={40} rx={18} fill="#ffffff" />
					<path d="M-210 -20 V-240 M-210 -240 h50 M-160 -240 v18" stroke="#b8c4ca" strokeWidth={8} fill="none" />
					<path d="M-184 -222 h48 v62 q-24 26 -48 0 Z" fill="#cfe8f0" opacity={0.85} />
					<path d={`M-160 -150 C-170 -110 -120 -110 -130 -76`} stroke="#d8ecf4" strokeWidth={4} fill="none" />
				</g>
				{Array.from({length: 8}, (_, i) => { const [x, y] = floorAt(BOX, hash(i + s) * 0.5, 0.1 + hash(i + 3) * 0.55); return <rect key={i} data-flat x={x} y={y} width={52} height={34} fill="#f4f7f4" opacity={0.8} transform={`rotate(${hash(i) * 90 - 45} ${x} ${y})`} />; })}
				<CorridorCrowd n={num(p.zombies, 0)} f={f} s={s} />
				<Motes f={f} n={26} k={0.35} c="#e8fff6" />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient={mix('#24343f', '#64787c', lv)} lamps={[...lampPools(BOX, lamps, '#e6fff4'), {x: 540, y: 756, r: 190, c: '#ff6a5a', k: 0.7, bloom: 0.35}]} />
		</>
	);
};

export const School: React.FC<SceneProps> = ({p, f, s = 0, place = 0}) => {
	const light = str(p.light, 'flicker');
	const lamps = lampLevels(light, f, 44);
	const locker = ['#4a86c0', '#c0504a', '#4aa870', '#c09a3e'][place % 4];
	const T = Array.from({length: 17}, (_, i) => pz(i * 0.5));
	return (
		<>
			<Svg>
				<Corridor b={BOX} lamps={lamps} look={{wall: '#c4b698', floor: '#a89c84', floor2: '#978a72', ceil: '#a09a8c', tiles: 6, lampC: '#fff6dc'}}>
					{[true, false].map((l) => (
						<g key={String(l)}>
							<polygon points={wallQuad(BOX, 0, 1, 0.2, 0.225, l)} fill={down(locker, 0.35)} />
							{T.slice(0, -1).map((t, k) => {
								const t1 = lerp(t, T[k + 1], 0.94);
								const open = hash(k + s + (l ? 0 : 50)) < 0.12;
								const vents = [0.27, 0.29, 0.31, 0.33];
								const [hx, hy] = wallAt(BOX, lerp(t, t1, 0.84), 0.55, l);
								return (
									<g key={k}>
										<polygon points={wallQuad(BOX, t, t1, 0.225, 0.94, l)} fill={open ? '#141822' : hash(k * 3 + s) < 0.15 ? down(locker, 0.2) : locker} />
										{open ? <polygon points={wallQuad(BOX, lerp(t, t1, 0.1), lerp(t, t1, 0.6), 0.62, 0.9, l)} fill="#a8503a" /> : vents.map((v) => <polygon key={v} data-flat points={wallQuad(BOX, lerp(t, t1, 0.24), lerp(t, t1, 0.76), v, v + 0.008, l)} fill={down(locker, 0.6)} />)}
										<polygon data-flat points={wallQuad(BOX, t, lerp(t, t1, 0.07), 0.225, 0.94, l)} fill="#ffffff" opacity={0.22} />
										{open ? null : <circle cx={hx} cy={hy} r={lerp(11, 2, t)} fill="#dfe4ea" />}
									</g>
								);
							})}
							<polygon points={wallQuad(BOX, 0, 1, 0.94, 0.985, l)} fill={down(locker, 0.55)} />
						</g>
					))}
				</Corridor>
				<path d={Array.from({length: 13}, (_, i) => { const [x, y] = [lerp(40, 1040, i / 12), 300 + Math.sin((i / 12) * Math.PI) * 90]; return `${i ? 'L' : 'M'}${x} ${y}`; }).join(' ')} stroke="#5a4a3a" strokeWidth={4} fill="none" />
				{Array.from({length: 12}, (_, i) => { const x = lerp(80, 1000, i / 11); const y = 304 + Math.sin(((x - 40) / 1000) * Math.PI) * 88; return <path key={i} d={`M${x - 30} ${y} L${x + 30} ${y} L${x + Math.sin(f / 20 + i) * 4} ${y + 62} Z`} fill={shelfColors[i % 6]} />; })}
				<rect x={455} y={790} width={170} height={210} fill="#7a5a40" />
				<path d="M540 790 V1000" stroke="#3a2a1c" strokeWidth={5} />
				<rect data-flat x={470} y={810} width={54} height={80} fill="#a9c6f4" opacity={0.7} /><rect data-flat x={556} y={810} width={54} height={80} fill="#a9c6f4" opacity={0.7} />
				<g transform="translate(540 560)"><circle r={62} fill="#f4f0e2" /><circle r={62} fill="none" stroke="#3a342a" strokeWidth={9} />{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -50 V-40" stroke="#3a342a" strokeWidth={4} transform={`rotate(${i * 30})`} />)}<path d="M0 0 L20 24 M0 0 L-8 -40" stroke="#1c1a16" strokeWidth={6} strokeLinecap="round" /></g>
				{Array.from({length: 14}, (_, i) => { const [x, y] = floorAt(BOX, hash(i + s) * 0.55, 0.12 + hash(i + 3 + s) * 0.76); const k = (y - 900) / 800; return <g key={i} transform={`translate(${x} ${y}) rotate(${hash(i + s + 6) * 120 - 60}) scale(${k})`}><rect x={-46} y={-30} width={92} height={60} rx={3} fill={i % 5 === 0 ? '#c8504a' : '#f6f2e6'} />{i % 5 ? <path d="M-34 -14 H30 M-34 0 H34 M-34 14 H16" stroke="#8a94a8" strokeWidth={4} /> : null}</g>; })}
				<g transform="translate(260 1600) rotate(-8)"><ellipse cx={0} cy={66} rx={120} ry={18} fill="url(#gDark)" /><path d="M-82 60 C-96 -40 -60 -84 0 -84 C60 -84 96 -40 82 60 Z" fill="#c8883a" /><path d="M-56 56 V6 Q0 -14 56 6 V56 Z" fill="#a86c28" /><path d="M-26 -84 Q0 -128 26 -84" stroke="#7a4c1c" strokeWidth={11} fill="none" /></g>
				<CorridorCrowd n={num(p.zombies, 0)} f={f} s={s} />
				<Motes f={f} n={30} k={0.4} />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient={inDark(light, f, 44)} lamps={lampPools(BOX, lamps, '#fff0cc')} />
		</>
	);
};

export const Subway: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const light = str(p.light, 'on');
	const red = light === 'off';
	const lamps = red ? [0, 0, 0, 0] : lampLevels(light, f, 55);
	const sway = p.moving ? Math.sin(f / 7) * 5 : 0;
	const T = Array.from({length: 7}, (_, i) => pz(i * 0.95));
	return (
		<>
			<Svg>
				<g transform={`rotate(${sway * 0.08} 540 960)`}>
				<Corridor b={BOX} lamps={lamps} look={{wall: '#a9b3c2', floor: '#6f7686', floor2: '#7d8494', ceil: '#b4bcc8', tiles: 8, lampC: '#f4faff'}}>
					{[true, false].map((l) => (
						<g key={String(l)}>
							<polygon points={wallQuad(BOX, 0, 1, 0.1, 0.24, l)} fill="#c4ccd8" />
							{T.slice(0, -1).map((t, k) => hash(k + s + (l ? 0 : 20)) < 0.75 ? <polygon key={`ad${k}`} points={wallQuad(BOX, t + 0.012, lerp(t, T[k + 1], 0.85), 0.12, 0.22, l)} fill={shelfColors[(k * 2 + s + (l ? 1 : 0)) % 7]} /> : null)}
							{T.slice(0, -1).map((t, k) => {
								const t1 = lerp(t, T[k + 1], 0.9);
								return (
									<g key={k}>
										<polygon points={wallQuad(BOX, t, t1, 0.27, 0.54, l)} fill="#dfe5ee" />
										<polygon data-flat points={wallQuad(BOX, lerp(t, t1, 0.05), lerp(t, t1, 0.95), 0.285, 0.525, l)} fill="#0c1120" />
										{p.moving ? [0, 1].map((j) => { const q = (f * 0.05 + j / 2 + k * 0.21) % 1; const a = lerp(t1, t, q); return <polygon key={j} data-flat points={wallQuad(BOX, clamp(a, t, t1), clamp(a + (t1 - t) * 0.32, t, t1), 0.36, 0.39, l)} fill="#ffe2a0" opacity={0.85} />; }) : null}
										<polygon points={wallQuad(BOX, lerp(t, t1, 0.1), lerp(t, t1, 0.36), 0.29, 0.52, l)} fill="#cfe0ff" opacity={0.13} />
										<polygon points={wallQuad(BOX, t, t1, 0.6, 0.73, l)} fill={k % 2 ? '#e08a3a' : '#3a7ab8'} />
										<polygon points={wallQuad(BOX, t, t1, 0.73, 0.79, l)} fill={k % 2 ? '#b0662a' : '#2a5a8c'} />
									</g>
								);
							})}
							<polygon data-flat points={wallQuad(BOX, 0, 1, 0.8, 0.97, l)} fill="#3a4152" />
						</g>
					))}
				</Corridor>
				{T.slice(0, 5).map((t, i) => (
					<g key={i}>
						{[lerp(190, 480, t), W - lerp(190, 480, t)].map((x) => <g key={x}><path d={`M${x} ${lerp(0, 760, t)} V${lerp(H, 1000, t)}`} stroke="#8a93a4" strokeWidth={lerp(24, 4, t)} /><path d={`M${x - lerp(5, 1, t)} ${lerp(0, 760, t)} V${lerp(H, 1000, t)}`} stroke="#f6fbff" strokeWidth={lerp(6, 1, t)} /></g>)}
						{[-1, 1].map((d) => { const x = 540 + d * lerp(210, 46, t); const y = lerp(250, 800, t); const k = lerp(1, 0.2, t); return <g key={d} transform={`translate(${x} ${y}) rotate(${sway * 2.4 + Math.sin(f / 13 + i) * 3}) scale(${k})`}><path d="M0 -60 V70" stroke="#2c3242" strokeWidth={13} /><path d="M-34 124 L0 66 L34 124 Z" fill="none" stroke="#eef2f8" strokeWidth={13} strokeLinejoin="round" /></g>; })}
					</g>
				))}
				<rect x={452} y={782} width={176} height={218} fill="#8d97a8" />
				<rect x={478} y={800} width={124} height={200} rx={8} fill="#6d7688" />
				<rect data-flat x={496} y={816} width={88} height={88} rx={6} fill="#0c1120" />
				<rect x={430} y={722} width={220} height={42} rx={5} fill="#14181f" />
				<Word x={540} y={753} textAnchor="middle" fontFamily="VT323, monospace" fontSize={29} fill="#ffb03a">{p.moving ? 'NEXT STOP --' : 'NO SERVICE'}</Word>
				{Array.from({length: 7}, (_, i) => { const [x, y] = floorAt(BOX, hash(i + s) * 0.5, 0.25 + hash(i + 3) * 0.5); return <rect key={i} data-flat x={x} y={y} width={56} height={34} fill="#e8e4d6" opacity={0.7} transform={`rotate(${hash(i) * 100 - 50} ${x} ${y})`} />; })}
				<CorridorCrowd n={num(p.zombies, 0)} f={f} s={s} />
				</g>
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient={red ? '#3a2036' : inDark(light, f, 55)} lamps={red ? [{x: 540, y: 820, r: 760, ry: 1100, c: '#ff3a2a', k: 0.7 + 0.25 * Math.sin(f / 6), bloom: 0.12}, {x: 540, y: 740, r: 200, c: '#ffa030', k: 0.7, bloom: 0.4}] : [...lampPools(BOX, lamps, '#eef6ff'), {x: 540, y: 744, r: 170, c: '#ffb04a', k: 0.7, bloom: 0.3}]} />
		</>
	);
};

// ---------------------------------------------------------------- the block of flats
export const Stairwell: React.FC<SceneProps> = ({p, f, place = 0}) => {
	const rail = ['#c0563c', '#d0b03c', '#3ca06c', '#8a94ac'][place % 4];
	const rings = 9;
	const ring = (i: number) => {
		const t = 1 - 1 / (1 + 0.36 * i);
		const t0 = t / (1 - 1 / (1 + 0.36 * rings));
		const x = lerp(-90, 400, t0);
		const y = lerp(-170, 830, t0);
		return {x, y, w: W - 2 * x, h: lerp(2260, 250, t0), t: t0};
	};
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#3a4258" />
				<g transform={`rotate(${Math.sin(f / 60) * 1.5} 540 960)`}>
					{Array.from({length: rings}, (_, i) => {
						const a = ring(i);
						const n = ring(i + 1);
						const m = (q: number) => ({x: lerp(a.x, n.x, q), y: lerp(a.y, n.y, q), w: lerp(a.w, n.w, q), h: lerp(a.h, n.h, q)});
						const steps = 9;
						const k = lerp(1, 0.12, a.t);
						const e = m(0.62);
						return (
							<g key={i}>
								<rect data-flat x={a.x} y={a.y} width={a.w} height={a.h} fill={mix('#8a93aa', '#2a3148', a.t)} />
								<path data-flat d={`M${a.x} ${a.y} H${a.x + a.w} L${e.x + e.w} ${e.y} H${e.x} Z`} fill={mix('#aab2c6', '#38405a', a.t)} />
								<path data-flat d={`M${a.x} ${a.y + a.h} H${a.x + a.w} L${e.x + e.w} ${e.y + e.h} H${e.x} Z`} fill={mix('#6b7389', '#222940', a.t)} />
								{Array.from({length: steps}, (_, j) => {
									const u0 = j / steps;
									const side = i % 2 === 0;
									const xA = side ? a.x : a.x + a.w;
									const xB = side ? e.x : e.x + e.w;
									const y0 = lerp(a.y, a.y + a.h, u0);
									const y1 = lerp(a.y, a.y + a.h, (j + 1) / steps);
									const z0 = lerp(e.y, e.y + e.h, u0);
									const z1 = lerp(e.y, e.y + e.h, (j + 1) / steps);
									return <g key={j}><polygon data-flat points={`${xA},${y0} ${xB},${z0} ${xB},${z1} ${xA},${y1}`} fill={mix(j % 2 ? '#99a1b6' : '#7b849b', '#2a3148', a.t)} /><path d={`M${xA} ${y0} L${xB} ${z0}`} stroke="#e4e9f4" strokeWidth={5 * k + 0.6} opacity={0.6} /></g>;
								})}
								<rect data-flat x={e.x - 6 * k} y={e.y - 6 * k} width={e.w + 12 * k} height={e.h + 12 * k} fill="none" stroke="#1a2036" strokeWidth={34 * k} opacity={0.55} />
								<path d={Array.from({length: 13}, (_, j) => { const u = j / 12; return `M${lerp(e.x, e.x + e.w, u)} ${e.y} L${lerp(n.x, n.x + n.w, u)} ${n.y} M${lerp(e.x, e.x + e.w, u)} ${e.y + e.h} L${lerp(n.x, n.x + n.w, u)} ${n.y + n.h} M${e.x} ${lerp(e.y, e.y + e.h, u)} L${n.x} ${lerp(n.y, n.y + n.h, u)} M${e.x + e.w} ${lerp(e.y, e.y + e.h, u)} L${n.x + n.w} ${lerp(n.y, n.y + n.h, u)}`; }).join(' ')} stroke={down(rail, 0.35)} strokeWidth={7 * k + 0.6} />
								<rect x={e.x} y={e.y} width={e.w} height={e.h} rx={14 * k} fill="none" stroke={rail} strokeWidth={26 * k + 1.5} />
								<rect x={e.x - 7 * k} y={e.y - 7 * k} width={e.w} height={e.h} rx={14 * k} fill="none" stroke="#ffffff" strokeWidth={5 * k} opacity={0.4} />
								{i < rings - 2 ? <Word textAnchor="start" x={lerp(a.x, e.x, 0.45) + 60 * k} y={lerp(a.y, e.y, 0.62) + 64 * k} fill="#f2f4fa" opacity={0.85 - a.t * 0.5} fontSize={118 * k} fontFamily="Archivo Black, sans-serif">{9 - i}</Word> : null}
								{i > 0 && i < 7 ? <g><circle cx={i % 2 ? e.x + e.w * 0.82 : e.x + e.w * 0.2} cy={a.y + 26 * k} r={190 * k} fill="url(#gWarm)" opacity={0.6 * flicker(f, i * 3, 0.93)} /><ellipse data-flat cx={i % 2 ? e.x + e.w * 0.82 : e.x + e.w * 0.2} cy={a.y + 26 * k} rx={34 * k} ry={13 * k} fill="#fff2cc" /></g> : null}
							</g>
						);
					})}
					<rect data-flat x={ring(rings).x} y={ring(rings).y} width={ring(rings).w} height={ring(rings).h} fill="#05070e" />
					<ellipse cx={540} cy={955} rx={190} ry={190} fill="url(#gDark)" />
					{p.zombies ? Array.from({length: 6}, (_, i) => (
						<g key={i} transform={`translate(${462 + hash(i) * 156 + Math.sin(f / 20 + i) * 8} ${872 + hash(i + 3) * 150}) scale(1.25)`}>
							<path d={`M-9 4 L-15 ${-20 - Math.sin(f / 9 + i) * 6} M9 4 L15 ${-18 - Math.cos(f / 9 + i) * 6}`} stroke="#9aa890" strokeWidth={5} strokeLinecap="round" />
							<ellipse cx={0} cy={6} rx={15} ry={10} fill={['#6a5a50', '#4a5a70', '#5a6a50'][i % 3]} />
							<circle cx={0} cy={0} r={9} fill="#a4ae98" />
							<circle data-flat cx={-3} cy={-2} r={1.7} fill="#f4ffd6" /><circle data-flat cx={3} cy={-2} r={1.7} fill="#f4ffd6" />
						</g>
					)) : null}
				</g>
				<Motes f={f} n={36} k={0.5} />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient="#5a668c" lamps={[{x: 540, y: 120, r: 1000, ry: 1000, c: '#ffe2b4', k: 0.9 * flicker(f, 6, 0.96), bloom: 0.05}, {x: 200, y: 1300, r: 640, c: '#ffd9a0', k: 0.8, bloom: 0.05}, ...(p.zombies ? [{x: 540, y: 950, r: 170, c: '#ff5a40', k: 0.6 + 0.2 * Math.sin(f / 8), bloom: 0.3}] : [])]} vignette={0.5} />
		</>
	);
};

const DOORS = [['#a8693c', '#8a5230'], ['#4f8a68', '#3d7054'], ['#a84a44', '#883a36'], ['#8a94a8', '#707a90']];
export const Door: React.FC<SceneProps> = ({p, f, place = 0}) => {
	const [door, panel] = DOORS[place % DOORS.length];
	const bang = p.banging ? Math.max(0, Math.sin(f * 0.55)) ** 8 : 0;
	const feetX = 470 + Math.sin(f / 22) * 40;
	const gap = p.shadow ? 0.8 : 1;
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#7d8694" />
				{Array.from({length: 14}, (_, i) => <path key={i} d={`M${i * 84} 0 V1770`} stroke="#6b7484" strokeWidth={30} opacity={0.35} />)}
				<rect y={1700} width={W} height={74} fill="#dfe3ea" />
				<rect y={1772} width={W} height={148} fill="#8a6a4c" />
				{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${1784 + i * 40} H${W}`} stroke="#5a4330" strokeWidth={4} />)}
				<rect x={156} y={160} width={768} height={1620} fill="#d8dce6" />
				<rect x={196} y={204} width={688} height={1576} fill="#9aa2b4" />
				<rect x={222} y={232} width={636} height={1526} fill="#10131c" />
				<g transform={`translate(${bang * 9} ${bang * -4}) rotate(${bang * 0.6} 540 1000)`}>
					<rect x={230} y={240} width={620} height={1512} rx={4} fill={door} />
					{Array.from({length: 11}, (_, i) => <path key={i} d={`M${250 + i * 57} 250 C${240 + i * 57 + hash(i) * 30} 700 ${264 + i * 57 - hash(i + 2) * 30} 1200 ${252 + i * 57} 1744`} stroke={down(door, 0.35)} strokeWidth={3} fill="none" opacity={0.45} />)}
					{[[310, 560], [960, 700]].map(([y, h]) => (
						<g key={y}>
							<rect x={286} y={y - 4} width={508} height={h + 8} rx={8} fill={down(door, 0.45)} />
							<rect x={300} y={y + 10} width={480} height={h - 20} rx={6} fill={panel} />
							<path d={`M318 ${y + 28} H762 M318 ${y + 28} V${y + h - 28}`} stroke={up(door, 0.3)} strokeWidth={6} opacity={0.6} fill="none" />
						</g>
					))}
					<Word x={540} y={500} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={92} fill="#e9c66c">{100 + (place * 37) % 800}</Word>
					<circle cx={540} cy={640} r={27} fill="#d8b45c" /><circle data-flat cx={540} cy={640} r={14} fill="#0b0d14" /><circle data-flat cx={536} cy={635} r={5} fill="#ffeec0" opacity={0.6 + 0.4 * Math.sin(f / 20)} />
					<rect x={752} y={940} width={76} height={170} rx={16} fill="#d8b45c" />
					<circle cx={790} cy={1030} r={36} fill="#f0d27c" /><circle cx={780} cy={1020} r={12} fill="#fff6d8" />
					<path data-flat d="M786 1078 h8 l4 20 h-16 Z" fill="#2a2010" />
					<rect x={760} y={846} width={64} height={64} rx={10} fill="#d8b45c" /><circle cx={792} cy={878} r={19} fill="#f0d27c" />
					<rect x={742} y={756} width={96} height={30} rx={8} fill="#c8a24e" />
					{Array.from({length: 10}, (_, i) => <ellipse key={i} cx={842 + i * 10 + Math.sin(f / 7 + i) * bang * 6} cy={776 + Math.sin((i / 9) * Math.PI) * (26 + bang * 12)} rx={9} ry={6} fill="none" stroke="#e8ebf2" strokeWidth={4} transform={`rotate(${i % 2 ? 40 : -30} ${842 + i * 10} ${776 + Math.sin((i / 9) * Math.PI) * 26})`} />)}
					{p.banging ? <path d={`M430 ${1130} l40 60 l-26 50 l44 80 M470 1190 l50 20 l30 -34 M444 1240 l-50 24`} stroke="#1a0f08" strokeWidth={5} fill="none" opacity={0.75} /> : null}
				</g>
				{[330, 980, 1600].map((y) => <rect key={y} x={214} y={y} width={26} height={104} rx={6} fill="#b8bfcc" />)}
				<rect data-flat x={230} y={1748} width={620} height={16} fill="#ffe2a4" opacity={gap} />
				<path d="M230 1764 L850 1764 L960 1920 L120 1920 Z" fill="url(#beamWarm)" opacity={0.95} />
				{p.shadow ? <g><path data-flat d={`M${feetX - 74} 1746 h70 v18 l-20 150 h-90 Z M${feetX + 24} 1746 h70 l40 168 h-90 l-20 -150 Z`} fill="#0a0c14" opacity={0.85} /></g> : null}
				{p.banging ? Array.from({length: 26}, (_, i) => { const t = ((f * 3 + i * 23) % 120) / 120; return <circle key={i} cx={220 + hash(i) * 640} cy={210 + t * 620} r={2 + hash(i + 3) * 4} fill="#f0e8d4" opacity={0.8 * (1 - t) * (bang > 0.05 ? 1 : 0.5)} />; }) : null}
				<g transform="translate(990 760)"><path d="M-40 0 H60" stroke="#5a4330" strokeWidth={20} /><path d="M-20 0 v30 q0 24 -20 20" stroke="#c8ccd6" strokeWidth={9} fill="none" /><path d="M-66 40 C-80 200 -86 420 -60 560 L70 560 L90 60 Z" fill="#5a6a48" /><path d="M-20 60 C-30 260 -20 420 -10 560" stroke="#3a4630" strokeWidth={6} fill="none" /></g>
			</Svg>
			<Grunge k={0.65} />
			<Lights ambient="#3c4566" lamps={[{x: 540, y: 1790, r: 620, ry: 330, c: '#ffcf86', k: 0.95 * gap, bloom: 0.35}, {x: 430, y: 760, r: 760, ry: 900, c: '#a4b4dc', k: 0.62, bloom: 0}, ...(p.banging ? [{x: 540, y: 900, r: 600, c: '#ff7050', k: 0.35 * bang, bloom: 0.1}] : [])]} vignette={0.5} />
		</>
	);
};

export const Peephole: React.FC<SceneProps> = ({p, f}) => {
	const who = str(p.who, 'empty');
	const sway = Math.sin(f / 20) * 10;
	const on = flicker(f, 7, 0.9);
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#0a0c12" />
				<defs>
					<clipPath id="reye"><circle cx={540} cy={900} r={430} /></clipPath>
					<radialGradient id="rlens"><stop offset="52%" stopColor="#000" stopOpacity={0} /><stop offset="82%" stopColor="#020308" stopOpacity={0.62} /><stop offset="100%" stopColor="#000" stopOpacity={0.98} /></radialGradient>
				</defs>
				<g clipPath="url(#reye)">
					<rect x={100} y={460} width={880} height={880} fill="#a39a80" />
					<path d="M100 460 L410 750 L670 750 L980 460 Z" fill="#8d929e" />
					<path d="M100 1340 L410 1050 L670 1050 L980 1340 Z" fill="#8a3b40" />
					<path d="M100 460 Q270 700 410 750 L410 1050 Q270 1110 100 1340 Z" fill="#8f866c" />
					<path d="M980 460 Q810 700 670 750 L670 1050 Q810 1110 980 1340 Z" fill="#7a725c" />
					<path d="M200 640 L330 720 L330 1090 L200 1190 Z M880 640 L750 720 L750 1090 L880 1190 Z" fill="#7a4c34" />
					<rect x={410} y={750} width={260} height={300} fill="#4a4e5c" />
					<rect x={470} y={800} width={140} height={250} fill="#6a4a38" />
					<rect x={484} y={742} width={112} height={36} rx={4} fill="#1c8a4a" />
					<ellipse data-flat cx={540} cy={620} rx={120} ry={18} fill="#fff6da" opacity={0.2 + 0.8 * on} />
					{who === 'okafor' || who === 'leo' ? (
						<g transform={`translate(${540 + sway} 1300)`}>
							<path d="M-300 40 C-290 -200 -190 -290 -90 -310 L90 -310 C190 -290 290 -200 300 40 Z" fill={who === 'leo' ? '#46608f' : '#7a5470'} />
							<path d="M-46 -330 L0 -230 L46 -330 Z" fill="#6a4030" />
							<g transform={`translate(0 -470) scale(2.7)`}><Face who={who} f={f} /></g>
						</g>
					) : null}
					{who === 'zombie' ? (
						<g transform={`translate(${540 + sway * 2} 1320) rotate(${-8 + Math.sin(f / 15) * 4})`}>
							<path d="M-300 20 C-290 -220 -170 -300 -80 -320 L80 -320 C180 -300 290 -220 300 20 Z" fill="#5c6a56" />
							<path d="M-60 -320 L-10 -200 L30 -260 L70 -320 Z" fill="#6f7a66" />
							<g transform="translate(0 -480) scale(2.9)">
								<path d="M-46 -14 C-50 -58 50 -60 46 -14 C50 10 40 26 34 40 C28 60 -24 62 -32 40 C-40 26 -48 10 -46 -14 Z" fill="#a4ae96" />
								<path d="M-50 0 C-60 -60 -20 -72 4 -66 C40 -70 58 -44 50 -6 C44 -28 34 -40 20 -44 L10 -32 L0 -46 L-14 -34 L-24 -44 C-40 -36 -44 -20 -50 0 Z" fill="#2a2422" />
								{[-18, 18].map((x) => <g key={x}><ellipse data-flat cx={x} cy={-4} rx={13} ry={11} fill="#2a2a26" /><circle cx={x} cy={-4} r={22} fill="url(#gWhite)" opacity={0.45} /><circle data-flat cx={x + Math.sin(f / 40) * 2} cy={-4} r={4.4} fill="#f6ffd8" /></g>)}
								<path d="M-4 6 L0 16 L5 6 Z" fill="#4a4a40" />
								<path data-flat d={`M-15 24 Q2 17 17 25 L${20 + Math.sin(f / 9) * 2} ${50 + Math.sin(f / 9) * 7} Q3 ${60 + Math.sin(f / 9) * 7} -12 ${49 + Math.sin(f / 9) * 7} Z`} fill="#140606" />
								<path data-flat d="M-13 24 l3 7 l4 -8 l3 9 l5 -9 l4 7 l4 -7 l5 7 l2 -6 Z" fill="#b8b090" />
								<path d="M-34 14 q8 6 6 18 M30 10 q-6 8 -2 20 M-30 -30 l14 6 M12 -30 l16 -4" stroke="#5a6252" strokeWidth={2.6} fill="none" />
							</g>
						</g>
					) : null}
				</g>
			</Svg>
			<Lights ambient={who === 'zombie' ? '#4a5a5c' : '#5a6076'} lamps={[{x: 540, y: 700, r: 640, c: '#fff0cc', k: 0.35 + 0.6 * on, bloom: 0.1}]} vignette={0} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<g clipPath="url(#reye)"><circle cx={540} cy={900} r={430} fill="url(#rlens)" /><path d="M250 640 Q400 500 610 510 Q420 560 290 760 Z" fill="#fff" opacity={0.13} /></g>
				<path fillRule="evenodd" d={`M0 0 H${W} V${H} H0 Z M110 900 A430 430 0 1 0 970 900 A430 430 0 1 0 110 900 Z`} fill="#06070b" />
				<Mat dir="left"><path fillRule="evenodd" d="M70 900 A470 470 0 1 0 1010 900 A470 470 0 1 0 70 900 Z M116 900 A424 424 0 1 0 964 900 A424 424 0 1 0 116 900 Z" fill="#a8863e" /></Mat>
				<circle cx={540} cy={900} r={428} fill="none" stroke="#2a1f0c" strokeWidth={10} />
				<path d="M150 660 A450 450 0 0 1 420 466" stroke="#ffe9b0" strokeWidth={9} fill="none" opacity={0.6} strokeLinecap="round" />
			</svg>
		</>
	);
};

export const Elevator: React.FC<SceneProps> = ({p, f, place = 0}) => {
	const [wall, line, doorC] = [['#8a94a4', '#a4aebe', '#b8c0cc'], ['#8a6246', '#a87c58', '#c49a6c'], ['#5a667e', '#75829c', '#93a0ba']][place % 3];
	const doors = str(p.doors, 'closed');
	const power = p.power !== false;
	const open = doors === 'open' ? 260 : doors === 'gap' ? 40 + Math.sin(f / 6) * 6 : 0;
	const lamp = flicker(f, 21, 0.93);
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill={wall} />
				{[0, 1, 2, 3].map((r) => [0, 1].map((k) => <g key={`${r}${k}`}><rect x={k ? 870 : 14} y={150 + r * 390} width={196} height={370} rx={8} fill={line} /><path d={`M${(k ? 870 : 14) + 14} ${164 + r * 390} h168`} stroke="#ffffff" strokeWidth={3} opacity={0.35} /></g>))}
				<rect width={W} height={130} fill="#c4cad6" />
				{[200, 540, 880].map((x) => <ellipse key={x} data-flat cx={x} cy={92} rx={96} ry={18} fill={power ? '#fffae4' : '#6a2020'} opacity={power ? 0.3 + 0.7 * lamp : 1} />)}
				<rect y={1718} width={W} height={202} fill="#5c6274" />
				{Array.from({length: 9}, (_, i) => <path key={i} d={`M${540 + (i - 4) * 110} 1720 L${540 + (i - 4) * 190} 1920`} stroke="#454b5c" strokeWidth={4} />)}
				<rect x={206} y={410} width={668} height={1312} fill="#6d7688" />
				<rect x={240} y={440} width={600} height={1280} fill="#06080f" />
				{doors === 'closed' ? null : (
					<g>
						<rect x={250} y={440} width={580} height={1280} fill="#141a2c" />
						<path d="M250 1720 L420 1420 L660 1420 L830 1720 Z" fill="#4a3a3a" />
						<path d="M250 440 L420 760 L420 1420 L250 1720 Z" fill="#3a4058" />
						<path d="M830 440 L660 760 L660 1420 L830 1720 Z" fill="#30364c" />
						<rect x={420} y={760} width={240} height={660} fill="#0c101c" />
						<ellipse data-flat cx={540} cy={740} rx={60} ry={8} fill="#cfe0ff" opacity={flicker(f, 3, 0.7)} />
						{doors === 'gap' ? <RichWalker x={540} y={1700} h={920} frame={f} seed={place + 4} eyes crawl={false} rimK={0.5} /> : null}
					</g>
				)}
				{[[540 - open - 300, 1], [540 + open, 0]].map(([x, l]) => (
					<g key={l}>
						<clipPath id={`ed${l}`}><rect x={240} y={440} width={600} height={1280} /></clipPath>
						<g clipPath={`url(#ed${l})`}>
							<rect x={x} y={440} width={300} height={1280} fill={doorC} />
							{Array.from({length: 12}, (_, i) => <path key={i} d={`M${x + 14 + i * 25} 440 V1720`} stroke="#ffffff" strokeWidth={2} opacity={0.12} />)}
							<path d={`M${x + 60} 440 L${x + 170} 440 L${x + 40} 1720 L${x - 70} 1720 Z`} fill="#ffffff" opacity={0.13} />
							<rect data-flat x={l ? x + 290 : x} y={440} width={10} height={1280} fill="#23283a" />
							{l ? null : <path d={`M${x + 90} 1090 q30 50 10 130 M${x + 130} 1070 q34 60 14 150 M${x + 170} 1080 q26 50 10 120`} stroke="#6a2a28" strokeWidth={14} fill="none" opacity={0.6} strokeLinecap="round" />}
						</g>
					</g>
				))}
				{doors === 'gap' ? [0, 1, 2, 3].map((i) => {
					const y = 740 + i * 200;
					const l = i % 2 === 0;
					const x = l ? 540 - open - 8 : 540 + open + 8;
					const d = l ? 1 : -1;
					const g = Math.sin(f / 5 + i * 1.4) * 12;
					return (
						<g key={i} transform={`translate(${x} ${y}) scale(${d} 1)`}>
							<path d={`M60 -26 C30 -30 0 -34 ${-34 - g} -30 L${-34 - g} 26 C0 34 30 30 60 26 Z`} fill="#9aa68c" />
							{[30, 19].map((w) => [-24, -8, 9, 24].map((k, j) => <path key={`${w}${j}`} d={`M${-20 - g} ${k} Q${-66 - g} ${k * 1.25 - 8} ${-88 - g * 1.4 - (j === 1 || j === 2 ? 14 : 0)} ${k * 1.5 + 5}`} stroke={w === 30 ? '#241a18' : '#cbd5b8'} strokeWidth={w === 30 ? 25 : 17} fill="none" strokeLinecap="round" />))}
							{[-24, -8, 9, 24].map((k, j) => <path key={`j${j}`} d={`M${-58 - g} ${k * 1.2 - 12} v12`} stroke="#7c8a6e" strokeWidth={4} strokeLinecap="round" />)}
							{[-24, -8, 9, 24].map((k, j) => <path key={`n${j}`} d={`M${-88 - g * 1.4 - (j === 1 || j === 2 ? 14 : 0)} ${k * 1.5 + 5} l-9 3`} stroke="#4a4636" strokeWidth={9} strokeLinecap="round" />)}
							<path d={`M${-6 - g} 28 Q${-28 - g} 54 ${-54 - g} 50`} stroke="#a8b49a" strokeWidth={17} fill="none" strokeLinecap="round" />
						</g>
					);
				}) : null}
				<rect x={400} y={282} width={280} height={112} rx={14} fill="#2a3040" />
				<rect data-flat x={414} y={296} width={252} height={84} rx={8} fill="#0a0506" />
				<Word x={560} y={366} textAnchor="middle" fill="#ff5a3a" fontSize={92} fontFamily="VT323, monospace" opacity={power ? 1 : 0.45 + 0.4 * flicker(f, 5, 0.5)}>{num(p.floor, 41)}</Word>
				<path data-flat d="M446 318 l24 36 h-48 Z" fill="#ff5a3a" opacity={Math.floor(f / 12) % 2 ? 0.95 : 0.2} />
				<rect x={0} y={1180} width={206} height={26} rx={12} fill="#e2e7f0" /><rect x={874} y={1230} width={206} height={26} rx={12} fill="#e2e7f0" />
				<rect x={890} y={740} width={126} height={460} rx={16} fill="#c8d0dc" />
				<rect x={906} y={756} width={94} height={50} rx={6} fill="#141820" />
				{Array.from({length: 10}, (_, i) => { const lit = i === 3 && power; const [x, y] = [926 + (i % 2) * 54, 848 + Math.floor(i / 2) * 66]; return <g key={i}><circle cx={x} cy={y} r={22} fill="#8a94a6" /><circle cx={x} cy={y} r={16} fill={lit ? '#ffc04a' : '#e8edf4'} />{lit ? <circle cx={x} cy={y} r={60} fill="url(#gWarm)" /> : null}</g>; })}
				<circle cx={953} cy={1172} r={17} fill="#d8362a" />
			</Svg>
			<Grunge k={0.55} />
			<Lights ambient={power ? '#4a5470' : '#321a2a'} lamps={power ? [{x: 540, y: 90, r: 1100, ry: 1500, c: '#fff2d4', k: 0.85 * lamp, bloom: 0.05}, {x: 540, y: 90, r: 520, ry: 200, c: '#fff2d4', k: 0.8 * lamp, bloom: 0.5}] : [{x: 540, y: 90, r: 1000, ry: 1500, c: '#ff3a2a', k: 0.72 + 0.25 * Math.sin(f / 8), bloom: 0.14}, ...(doors === 'closed' ? [] : [{x: 540, y: 1000, r: 260, ry: 700, c: '#a9c4ff', k: 0.7, bloom: 0.1}])]} />
		</>
	);
};

export const Lobby: React.FC<SceneProps> = ({p, f, s = 0, place = 0}) => {
	const light = str(p.light, 'flicker');
	const lv = level(light, f, 77);
	const zombies = num(p.zombies, 0);
	const [tile, tile2] = [['#a89484', '#8a7666'], ['#8aa4a4', '#6c8686'], ['#a490b0', '#847090']][place % 3];
	const street = flicker(f, 7, 0.85);
	return (
		<>
			<Svg>
				<rect width={W} height={1310} fill="#a59c88" />
				<rect y={900} width={W} height={410} fill="#6c4f42" />
				<rect y={884} width={W} height={20} fill="#4a342a" />
				<rect width={W} height={210} fill="#b8bcc6" />
				<rect y={200} width={W} height={26} fill="#dfe3ea" />
				{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => Array.from({length: 6}, (_, r) => { const y = (q: number) => 1300 + (q / 6) ** 1.5 * 620; const x = (c: number, q: number) => 540 + c * lerp(130, 300, (y(q) - 1300) / 620); return <polygon key={`${k}${r}`} data-flat points={`${x(k - 0.5, r)},${y(r)} ${x(k + 0.5, r)},${y(r)} ${x(k + 0.5, r + 1)},${y(r + 1)} ${x(k - 0.5, r + 1)},${y(r + 1)}`} fill={(k + r) % 2 ? tile : tile2} />; }))}
				<path d="M320 1300 L760 1300 L880 1920 L200 1920 Z" fill="url(#beamCool)" opacity={0.7} />
				<clipPath id="lobbyglass"><rect x={300} y={500} width={480} height={800} /></clipPath>
				<g clipPath="url(#lobbyglass)">
					<Sky f={f} s={s} h={1300} burn />
					<City base={1130} seed={17 + (s % 20)} color="#2a3a64" maxH={420} lit={0.08} f={f} haze="#8a5a50" />
					<rect x={300} y={1120} width={480} height={190} fill="#5a6276" />
					<path d="M430 1130 V720 q0 -26 30 -26 h30" stroke="#2a3248" strokeWidth={11} fill="none" />
					<circle cx={490} cy={704} r={190} fill="url(#gWarm)" opacity={0.95 * street} />
					<Mist f={f} y={1040} h={150} k={0.8} />
					{Array.from({length: zombies}, (_, i) => {
						const x = 340 + hash(i + s) * 400;
						return <RichWalker key={i} x={x} y={1330} h={720} frame={f} seed={i + s} eyes crawl={false} flip={x > 540} rim="#ffd9a0" />;
					})}
				</g>
				{Array.from({length: zombies}, (_, i) => {
					const x = 350 + hash(i + s) * 380;
					return [-36, 38].map((d, j) => {
						const y = 850 + i * 34 + j * 24 + Math.sin(f / 12 + i + j) * 7;
						return <g key={`${i}${j}`} transform={`translate(${x + d} ${y}) rotate(${d / 3})`}><ellipse cx={0} cy={0} rx={19} ry={23} fill="#b4bea2" />{[-15, -5, 5, 15].map((k) => <path key={k} d={`M${k} -14 L${k * 1.35} ${-46 + Math.abs(k) * 0.5}`} stroke="#b4bea2" strokeWidth={9.5} strokeLinecap="round" />)}<path d={`M${d > 0 ? 15 : -15} 6 L${d > 0 ? 33 : -33} -10`} stroke="#b4bea2" strokeWidth={9.5} strokeLinecap="round" /><path d="M-6 30 V120" stroke="#8a9a80" strokeWidth={5} opacity={0.3} /></g>;
					});
				})}
				<rect x={300} y={500} width={480} height={800} fill="url(#glass)" />
				<path d="M289 489 H791 V1311 H289 Z M540 489 V1311 M289 1180 H791" stroke="#4a5268" strokeWidth={24} fill="none" />
				<path d="M284 484 H796 M284 484 V1311" stroke="#cfd6e4" strokeWidth={5} fill="none" opacity={0.7} />
				<path d="M512 830 V1010 M568 830 V1010" stroke="#e9c66c" strokeWidth={14} strokeLinecap="round" />
				<Word x={540} y={462} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={44} fill="#e9c66c">{['HARBOR VIEW', 'THE CALDER', 'MILL HOUSE'][place % 3]}</Word>
				{p.broken ? (
					<g transform="translate(452 720)" fill="none" stroke="#f6faff" strokeLinecap="round">
						{Array.from({length: 13}, (_, i) => { const a = i * 0.483 + hash(i) * 0.3; const r = 60 + hash(i + 5) * 120; return <path key={i} strokeWidth={3.4} d={`M0 0 L${Math.cos(a) * r * 0.5} ${Math.sin(a) * r * 0.5} L${Math.cos(a + 0.14) * r} ${Math.sin(a + 0.14) * r}`} />; })}
						{[24, 52, 86].map((r) => <path key={r} strokeWidth={2.2} opacity={0.75} d={`M${r} 0 ${[1, 2, 3, 4, 5, 6, 7].map((i) => `L${Math.cos(i * 0.9) * r * (0.85 + hash(i + r) * 0.3)} ${Math.sin(i * 0.9) * r * (0.85 + hash(i + r) * 0.3)}`).join(' ')}`} />)}
						<path data-flat d="M-10 -12 L12 -8 L8 14 L-12 10 Z" fill="#05070e" />
					</g>
				) : null}
				<rect x={10} y={540} width={262} height={580} rx={6} fill="#5a4a30" />
				{Array.from({length: 24}, (_, i) => {
					const [x, y] = [20 + (i % 4) * 62, 552 + Math.floor(i / 4) * 94];
					const ajar = hash(i + s) < 0.12;
					return <g key={i}><rect x={x} y={y} width={56} height={86} rx={4} fill={ajar ? '#1a160e' : '#c8a868'} />{ajar ? <path d={`M${x + 8} ${y + 50} l36 -8 l4 34 l-36 6 Z`} fill="#f0ead8" /> : <><rect x={x + 10} y={y + 14} width={36} height={8} fill="#6a5430" /><circle cx={x + 28} cy={y + 56} r={6} fill="#6a5430" /></>}</g>;
				})}
				<rect x={834} y={540} width={232} height={770} fill="#6d7688" />
				<rect x={850} y={560} width={98} height={750} fill="#c0c8d4" /><rect x={952} y={560} width={98} height={750} fill="#b0b8c6" />
				<path d="M870 560 L910 560 L880 1310 L850 1310 L850 1000 Z" fill="#fff" opacity={0.2} />
				<rect x={890} y={470} width={120} height={54} rx={6} fill="#141820" /><Word x={950} y={514} textAnchor="middle" fontFamily="VT323, monospace" fontSize={52} fill="#ff6a4a">{light === 'off' ? '--' : 'G'}</Word>
				<rect x={798} y={900} width={26} height={66} rx={8} fill="#dfe5ee" /><circle cx={811} cy={933} r={8} fill="#ffb04a" />
				<g transform="translate(150 1420)"><ellipse cx={0} cy={110} rx={110} ry={20} fill="url(#gDark)" /><path d="M-60 0 L60 0 L46 110 L-46 110 Z" fill="#b0603c" />{Array.from({length: 9}, (_, i) => <path key={i} d={`M0 0 Q${(i - 4) * 26} ${-90 - hash(i) * 60} ${(i - 4) * 46} ${-70 - hash(i + 3) * 60 + Math.abs(i - 4) * 26} Q${(i - 4) * 22} -50 0 0 Z`} fill={i % 2 ? '#4f8a58' : '#3f744a'} />)}</g>
				<g><path d="M540 226 V300" stroke="#4a5268" strokeWidth={8} /><path d="M460 340 Q540 270 620 340 Z" fill="#e9c66c" /><ellipse data-flat cx={540} cy={342} rx={80} ry={11} fill="#fff6da" opacity={0.15 + 0.85 * lv} /></g>
				<Shaft x={540} y={346} w={150} x2={540} y2={1500} w2={900} warm k={0.35 * lv} />
				<Motes f={f} n={30} k={0.4} />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient={mix('#2f3a5c', '#666c84', lv)} lamps={[{x: 540, y: 620, r: 900, ry: 1100, c: '#ffe6b8', k: 0.72 * lv, bloom: 0.03}, {x: 540, y: 340, r: 260, c: '#ffe6b8', k: lv, bloom: 0.45}, {x: 490, y: 760, r: 520, ry: 640, c: '#ffc48a', k: 0.75 * street, bloom: 0.1}, {x: 540, y: 1560, r: 460, ry: 300, c: '#a9bcec', k: 0.6, bloom: 0}]} />
		</>
	);
};

// ---------------------------------------------------------------- rooms
export const Room: React.FC<SceneProps> = ({p, f}) => {
	const light = str(p.light, 'lamp');
	const lamp = light === 'lamp' ? (hash(Math.floor(f / 4)) > 0.96 ? 0.7 : 0.94 + 0.06 * Math.sin(f / 9)) : 0;
	const candle = light === 'candle' ? 0.85 + 0.15 * Math.sin(f / 2.7) * Math.sin(f / 4.1) : 0;
	const dog = str(p.dog, 'lie');
	const guest = str(p.guest, '');
	return (
		<>
			<Svg>
				<rect width={W} height={1380} fill="#7f86a4" />
				{Array.from({length: 13}, (_, i) => Array.from({length: 11}, (_, k) => <path key={`${i}${k}`} d={`M${i * 90 + (k % 2) * 45} ${k * 120 + 30} q14 -22 0 -44 q-14 22 0 44 Z`} fill="#959cba" opacity={0.6} />))}
				<rect y={1110} width={W} height={270} fill="#c9c3b4" />
				{Array.from({length: 8}, (_, i) => <rect key={i} x={i * 140 + 12} y={1146} width={116} height={180} fill="#b8b1a0" />)}
				<rect y={1100} width={W} height={18} fill="#e6e0d0" />
				<rect y={1356} width={W} height={34} fill="#e6e0d0" />
				<rect y={1390} width={W} height={530} fill="#8a6446" />
				{Array.from({length: 6}, (_, i) => <path key={i} d={`M0 ${1400 + (i / 6) ** 1.4 * 520} H${W}`} stroke="#5a3f2a" strokeWidth={3 + i} />)}
				{Array.from({length: 18}, (_, i) => { const r = i % 6; const y = 1400 + (r / 6) ** 1.4 * 520; return <path key={`j${i}`} d={`M${hash(i) * W} ${y} v${28 + r * 13}`} stroke="#5a3f2a" strokeWidth={3} />; })}
				<g>
					<clipPath id="roomwin"><rect x={330} y={300} width={420} height={600} /></clipPath>
					<g clipPath="url(#roomwin)">
						<g transform="translate(330 300) scale(0.42 0.42)"><Sky f={f} h={1500} burn /><RichMoon x={700} y={300} r={80} f={f} /><City base={1460} seed={8} color="#2a3a64" maxH={620} lit={0.08} f={f} haze="#a8603f" /></g>
						<Plume f={f} xs={[420]} base={860} k={0.6} />
						<rect x={330} y={300} width={420} height={600} fill="url(#glass)" />
					</g>
					{p.boarded ? [[380, -8], [560, 5], [700, -3], [830, 6]].map(([y, r]) => <g key={y} transform={`rotate(${r} 540 ${y})`}><rect x={284} y={y - 32} width={512} height={64} fill="#a87a4e" /><path d={`M300 ${y - 10} q240 12 480 -4 M300 ${y + 12} q200 -10 480 6`} stroke="#6e4a2a" strokeWidth={3} fill="none" />{[312, 766].map((x) => <g key={x}><circle cx={x} cy={y - 12} r={6} fill="#dfe4ec" /><circle cx={x} cy={y + 14} r={6} fill="#dfe4ec" /></g>)}</g>) : null}
					<path d="M330 300 H750 V900 H330 Z M540 300 V900 M330 590 H750" stroke="#ece6d6" strokeWidth={24} fill="none" />
					<rect x={300} y={896} width={480} height={34} rx={4} fill="#ece6d6" />
					{[[-1, 290], [1, 790]].map(([d, x]) => (
						<g key={x}>
							<path d={`M${x} 262 C${x + d * 8 + Math.sin(f / 40) * 6} 560 ${x + d * 26} 800 ${x + d * 12} 1010 L${x - d * 96} 1010 C${x - d * 60} 800 ${x - d * 84} 540 ${x - d * 78} 262 Z`} fill="#b0505a" />
							{[0.2, 0.42, 0.66, 0.86].map((q) => <path key={q} d={`M${x - d * 78 * q} 266 C${x - d * 70 * q} 560 ${x - d * 80 * q} 800 ${x - d * 92 * q} 1008`} stroke="#7a2f3a" strokeWidth={8} fill="none" opacity={0.6} />)}
						</g>
					))}
					<rect x={230} y={246} width={620} height={18} rx={9} fill="#d8b45c" /><circle cx={230} cy={255} r={17} fill="#d8b45c" /><circle cx={850} cy={255} r={17} fill="#d8b45c" />
				</g>
				{light === 'lamp' ? null : <path d="M330 930 L750 930 L1010 1920 L100 1920 Z" fill="url(#beamCool)" opacity={0.5} />}
				<g><rect x={92} y={420} width={170} height={210} fill="#8a6440" /><rect x={108} y={436} width={138} height={178} fill="#dfe8f0" /><path d="M108 614 V560 L150 500 L186 546 L210 520 L246 566 V614 Z" fill="#6a9a78" /><circle cx={206} cy={476} r={16} fill="#f4c860" /></g>
				<g><rect x={860} y={330} width={190} height={14} fill="#8a6440" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={868 + i * 27} y={330 - 76 - hash(i) * 26} width={22} height={76 + hash(i) * 26} fill={shelfColors[i]} />)}<rect x={1034} y={270} width={14} height={60} fill="#e8e2d0" /></g>
				<ellipse cx={560} cy={1670} rx={450} ry={132} fill="#7a5a8a" /><ellipse cx={560} cy={1666} rx={400} ry={110} fill="none" stroke="#d8b890" strokeWidth={9} /><ellipse cx={560} cy={1664} rx={330} ry={84} fill="#8d6c9e" />
				<g>
					<ellipse cx={380} cy={1430} rx={390} ry={30} fill="url(#gDark)" />
					<path d="M74 1080 Q80 1044 130 1044 H630 Q680 1044 686 1080 L696 1290 H64 Z" fill="#4a8290" />
					<path d="M380 1050 V1240" stroke="#2f5a66" strokeWidth={5} />
					<path d="M96 1070 Q240 1056 366 1070 L360 1230 H104 Z M394 1070 Q540 1056 664 1070 L656 1230 H400 Z" fill="#549098" />
					<path d="M30 1186 Q26 1140 78 1136 Q132 1140 130 1190 L136 1412 H34 Z M730 1186 Q734 1140 682 1136 Q628 1140 630 1190 L624 1412 H726 Z" fill="#3f7482" />
					<path d="M126 1226 Q250 1206 376 1226 V1320 H126 Z M384 1226 Q510 1206 634 1226 V1320 H384 Z" fill="#5c9aa6" />
					<rect x={120} y={1318} width={520} height={90} rx={10} fill="#447a88" />
					<rect x={80} y={1410} width={26} height={34} fill="#3a2a1c" /><rect x={654} y={1410} width={26} height={34} fill="#3a2a1c" />
					<path d="M470 1130 L590 1100 L620 1216 L500 1246 Z" fill="#e0a850" />
					<path d="M610 1160 C640 1200 700 1180 716 1230 L706 1400 C680 1420 650 1380 622 1396 Z" fill="#b0505a" /><path d="M622 1230 L712 1250 M620 1300 L708 1316 M622 1360 L706 1370" stroke="#e8c8a0" strokeWidth={6} />
				</g>
				{guest ? <RichSitter x={270} y={1250} s={1.12} frame={f} who={guest} /> : null}
				<g>
					<ellipse cx={826} cy={1412} rx={120} ry={18} fill="url(#gDark)" />
					<rect x={734} y={1256} width={184} height={22} rx={5} fill="#a87448" /><rect x={748} y={1278} width={156} height={128} fill="#8a5c38" /><rect x={760} y={1292} width={132} height={44} fill="#a06c42" /><circle cx={826} cy={1314} r={7} fill="#e9c66c" />
					<rect x={752} y={1180} width={124} height={76} rx={10} fill="#b0483c" /><circle cx={786} cy={1218} r={26} fill="#3a2a26" /><rect data-flat x={822} y={1196} width={44} height={20} rx={3} fill={light === 'off' ? '#4a3a20' : '#ffc65a'} /><path d="M860 1180 L900 1110" stroke="#dfe4ec" strokeWidth={4} />
				</g>
				<g>
					<rect x={964} y={760} width={14} height={640} fill="#b08a4a" /><ellipse cx={971} cy={1402} rx={56} ry={13} fill="#b08a4a" />
					<path d="M916 620 L1026 620 L1062 774 L880 774 Z" fill={lamp ? '#ffd896' : '#b8a88c'} /><path d="M880 774 L1062 774 L1058 760 L884 760 Z" fill="#8a6440" /><path d={`M944 774 V${826}`} stroke="#e9c66c" strokeWidth={3} />
				</g>
				{light === 'candle' ? <g><path d="M800 1180 h34 v-62 h-34 Z" fill="#f6efdc" /><ellipse cx={817} cy={1182} rx={34} ry={7} fill="#c8a24e" /><path data-flat d={`M817 ${1072 - candle * 16} q16 24 0 44 q-16 -20 0 -44 Z`} fill="#ffcf6b" /><circle cx={817} cy={1100} r={70} fill="url(#gWarm)" /></g> : null}
				{dog !== 'none' ? <RichDog x={600} y={1712} s={1.3} frame={f} pose={dog} /> : null}
				{lamp ? <><Shaft x={971} y={776} w={170} x2={960} y2={1500} w2={760} warm k={0.35 * lamp} /><Motes f={f} n={26} x={620} y={700} w={440} h={700} k={0.6} /></> : null}
			</Svg>
			<Grunge k={0.4} />
			<Lights ambient={light === 'lamp' ? '#4a4f74' : light === 'candle' ? '#2c3358' : '#36426a'} lamps={[...(lamp ? [{x: 960, y: 800, r: 1050, c: '#ffce8a', k: 0.98 * lamp, bloom: 0.1}, {x: 971, y: 700, r: 240, c: '#ffe2ae', k: lamp, bloom: 0.55}] : []), ...(candle ? [{x: 817, y: 1100, r: 760, c: '#ffb866', k: candle, bloom: 0.2}] : []), {x: 540, y: 600, r: 520, c: '#9fb4ea', k: light === 'lamp' ? 0.45 : 0.75, bloom: 0.04}, ...(light === 'off' ? [{x: 540, y: 1450, r: 520, ry: 460, c: '#9fb4ea', k: 0.6, bloom: 0}] : [])]} />
		</>
	);
};

export const Kitchen: React.FC<SceneProps> = ({p, f}) => {
	const power = p.power !== false;
	const cans = num(p.cans, 3);
	const drip = (f % 45) / 45;
	const canC = ['#d8483c', '#4aa868', '#e89a34', '#4a80c8', '#b05aa8', '#c8ccd4'];
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#8a93a8" />
				{Array.from({length: 11}, (_, r) => Array.from({length: 9}, (_, k) => <rect key={`${r}${k}`} x={k * 88 - (r % 2) * 44} y={640 + r * 46} width={84} height={42} rx={3} fill={hash(r * 9 + k) < 0.16 ? '#8fb4b8' : '#c9d2da'} />))}
				<rect y={0} width={W} height={300} fill="#a4acbe" />
				<rect x={24} y={300} width={722} height={336} fill="#5a4030" />
				{[[40, 0], [286, 0], [516, 1]].map(([x, o], i) => (
					<g key={i}>
						{o ? <><rect x={x} y={312} width={214} height={312} fill="#2a1c14" />{[420, 520].map((y) => <rect key={y} x={x} y={y} width={214} height={10} fill="#8a6242" />)}<rect x={x + 24} y={362} width={40} height={58} fill="#d8b45c" /><rect x={x + 90} y={372} width={52} height={48} rx={8} fill="#dfe5ee" /><ellipse cx={x + 100} cy={514} rx={56} ry={10} fill="#e8edf4" /><path d={`M${x} 312 L${x - 74} 344 L${x - 74} 600 L${x} 624 Z`} fill="#9a6c48" /></> : <><rect x={x} y={312} width={i === 1 ? 156 : 232} height={312} fill="#a87850" /><rect x={x + 18} y={334} width={(i === 1 ? 156 : 232) - 36} height={268} fill="#96683f" /><rect x={x + (i === 1 ? 122 : 198)} y={540} width={12} height={54} rx={6} fill="#dfe5ee" /></>}
					</g>
				))}
				<rect x={24} y={634} width={722} height={16} fill="#3a281c" />
				<g><rect x={330} y={700} width={150} height={190} fill="#f0ece0" /><rect x={330} y={700} width={150} height={44} fill="#c8483a" /><Word x={405} y={734} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={28} fill="#fff">OCT</Word>{Array.from({length: 20}, (_, i) => <Word key={i} x={348 + (i % 5) * 28} y={776 + Math.floor(i / 5) * 30} textAnchor="middle" fontSize={20} fontFamily="Archivo Black, sans-serif" fill={i < 13 ? '#c8483a' : '#5a6276'}>{i < 13 ? '×' : i + 1}</Word>)}</g>
				<rect x={20} y={1136} width={722} height={30} rx={6} fill="#e4e0d4" /><rect x={24} y={1166} width={714} height={16} fill="#8a8578" />
				<rect x={30} y={1182} width={704} height={548} fill="#8a5e3e" />
				{[[56, 306], [392, 316]].map(([x, w]) => <g key={x}><rect x={x} y={1210} width={w} height={96} rx={6} fill="#a87850" /><rect x={x + w / 2 - 44} y={1250} width={88} height={12} rx={6} fill="#dfe5ee" /><rect x={x} y={1322} width={w} height={384} rx={6} fill="#a87850" /><rect x={x + 22} y={1346} width={w - 44} height={336} fill="#96683f" /><rect x={x + w - 34} y={1370} width={12} height={90} rx={6} fill="#dfe5ee" /></g>)}
				<rect y={1730} width={W} height={190} fill="#6a6f80" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M${540 + (i - 3) * 170} 1730 L${540 + (i - 3) * 290} 1920`} stroke="#4d5262" strokeWidth={4} />)}<path d="M0 1810 H1080" stroke="#4d5262" strokeWidth={4} />
				<path d="M440 1136 L452 1092 H632 L644 1136 Z" fill="#c4ccd8" /><path d="M462 1100 H622 L630 1130 H454 Z" fill="#6d7688" />
				<path d="M600 1100 V1030 Q600 986 566 986 Q536 986 536 1020" stroke="#eef2f8" strokeWidth={17} fill="none" strokeLinecap="round" /><path d="M590 1050 h36" stroke="#eef2f8" strokeWidth={13} strokeLinecap="round" />
				<path data-flat d={`M536 ${1030 + drip * 84} q9 14 0 22 q-9 -8 0 -22 Z`} fill="#bfe0ff" opacity={1 - drip * 0.4} />
				{Array.from({length: cans}, (_, i) => (
					<g key={i} transform={`translate(${60 + (i % 5) * 76 + (i > 4 ? 38 : 0)} ${i > 4 ? 946 : 1040})`}>
						<ellipse cx={34} cy={96} rx={46} ry={9} fill="url(#gDark)" />
						<rect width={68} height={94} rx={9} fill="#c4ccd8" /><rect y={17} width={68} height={60} fill={canC[i % 6]} /><rect data-flat y={36} width={68} height={22} fill="#fff6e0" opacity={0.85} /><rect data-flat x={9} y={4} width={9} height={86} fill="#fff" opacity={0.35} /><ellipse cx={34} cy={2} rx={34} ry={9} fill="#eef2f8" /><ellipse cx={34} cy={2} rx={24} ry={5} fill="#a4aebe" />
					</g>
				))}
				<g>
					<ellipse cx={900} cy={1732} rx={210} ry={24} fill="url(#gDark)" />
					<rect x={752} y={500} width={310} height={1232} rx={26} fill="#dfe5ee" />
					{power ? (
						<>
							<rect data-flat x={776} y={524} width={262} height={1184} rx={12} fill="#f8fcff" />
							{[760, 960, 1160, 1360].map((y) => <g key={y}><rect x={776} y={y} width={262} height={12} fill="#b8cce4" /><rect data-flat x={776} y={y + 12} width={262} height={10} fill="#8fa8c8" opacity={0.3} /></g>)}
							<rect x={806} y={678} width={52} height={82} rx={8} fill="#f0c840" /><rect x={880} y={650} width={46} height={110} rx={10} fill="#8fd0a0" opacity={0.85} /><path d="M960 760 q-6 -54 30 -54 q34 0 28 54 Z" fill="#d8483c" />
							<rect x={820} y={1090} width={84} height={70} rx={8} fill="#e8d6a0" /><ellipse cx={968} cy={1140} rx={36} ry={20} fill="#e89a34" />
							<rect x={790} y={1450} width={234} height={120} rx={10} fill="#d4e4f4" /><path d="M810 1500 q30 -40 60 0 q30 -34 60 0 q30 -36 60 6" stroke="#5aa868" strokeWidth={18} fill="none" />
							<path d="M752 520 L566 590 L566 1680 L752 1712 Z" fill="#c4ccd8" /><path d="M744 540 L584 606 L584 1660 L744 1690 Z" fill="#e4eaf2" />
							{[820, 1180].map((y) => <path key={y} d={`M738 ${y} L592 ${y + 26} L592 ${y + 86} L738 ${y + 70} Z`} fill="#b4c4d8" />)}
						</>
					) : (
						<>
							<path d="M752 860 H1062" stroke="#8a94a6" strokeWidth={9} /><rect x={1010} y={640} width={18} height={180} rx={9} fill="#8a94a6" /><rect x={1010} y={920} width={18} height={280} rx={9} fill="#8a94a6" />
							<path d="M800 940 h110 v130 h-110 Z" fill="#fff2a8" transform="rotate(-4 855 1000)" /><path d="M816 970 h74 M816 992 h64 M816 1014 h74" stroke="#7a6a40" strokeWidth={5} transform="rotate(-4 855 1000)" /><circle cx={856} cy={944} r={9} fill="#d8483c" />
							<path d="M790 600 q40 -50 80 0 q-40 60 -80 0 Z" fill="#8fd0a0" />
						</>
					)}
				</g>
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient={power ? '#38446c' : '#303c62'} lamps={power ? [{x: 900, y: 1060, r: 1050, c: '#dcebff', k: 0.95, bloom: 0.1}, {x: 900, y: 1000, r: 420, ry: 760, c: '#eaf4ff', k: 0.9, bloom: 0.3}] : [{x: 200, y: 700, r: 900, c: '#9fb4ea', k: 0.75, bloom: 0.04}, {x: 760, y: 1500, r: 500, c: '#9fb4ea', k: 0.4, bloom: 0}]} />
		</>
	);
};

export const Office: React.FC<SceneProps> = ({p, f, place = 0}) => {
	const screen = ['#7ab4ff', '#7ff0c8', '#ffc07a'][place % 3];
	const glassX = place % 2 ? 0 : 720;
	const light = str(p.light, 'off');
	const on = light === 'on' ? 1 : light === 'off' ? 0 : flicker(f, 11, 0.6);
	const fire = p.fire !== false;
	const desk = (x: number, y: number, k: number, row: number, i: number) => (
		<g key={`${row}${i}`} transform={`translate(${x} ${y}) scale(${k})`}>
			<ellipse cx={150} cy={172} rx={200} ry={22} fill="url(#gDark)" />
			<rect x={12} y={20} width={16} height={150} fill="#5a6276" /><rect x={272} y={20} width={16} height={150} fill="#5a6276" />
			<rect x={190} y={26} width={86} height={130} rx={4} fill="#8a94a8" /><path d="M200 66 h66 M200 108 h66" stroke="#4d566c" strokeWidth={4} />
			<rect x={-8} y={0} width={316} height={26} rx={6} fill="#c49a6c" />
			<rect x={82} y={-134} width={146} height={104} rx={9} fill="#1a2030" />
			<rect data-flat x={90} y={-126} width={130} height={88} rx={3} fill={screen} opacity={0.35 + 0.65 * flicker(f, row * 2 + i + 50, 0.88)} />
			<path d="M100 -110 h70 M100 -94 h96 M100 -78 h54 M100 -62 h84" stroke="#0c1426" strokeWidth={6} opacity={0.55} />
			<path d="M146 -30 h18 l8 30 h-34 Z" fill="#1a2030" />
			<rect x={84} y={-10} width={130} height={12} rx={4} fill="#dfe5ee" />
			<rect x={16} y={-34} width={34} height={36} rx={5} fill={shelfColors[(row * 2 + i) % 7]} />
			<path d="M244 0 l46 -8 l4 -10 l-46 6 Z" fill="#f6f2e6" />
			<g transform="translate(146 60)"><path d="M-54 -40 Q0 -64 54 -40 L46 50 H-46 Z" fill="#3a4460" /><rect x={-60} y={50} width={120} height={24} rx={11} fill="#46527a" /><path d="M0 74 V110 M-40 124 L0 106 L40 124" stroke="#2a3040" strokeWidth={10} fill="none" /></g>
		</g>
	);
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#7a8296" />
				<clipPath id="offwin"><rect x={0} y={200} width={W} height={900} /></clipPath>
				<g clipPath="url(#offwin)">
					<Sky f={f} s={place} h={1200} burn={fire} />
					<City base={1100} seed={41 + (place % 30)} color="#2a3a68" maxH={620} lit={0.1} f={f} haze={fire ? '#b0623e' : '#5a6f96'} />
					{fire ? <><Flames f={f} x={760} y={1060} s={1.05} sparks={14} /><Plume f={f} xs={[760, 300]} base={1010} lit /></> : <Plume f={f} xs={[760]} base={1010} />}
					<City base={1110} seed={91} color="#1b2648" maxH={250} lit={0.07} f={f} haze="#3a4a74" />
					<rect y={200} width={W} height={900} fill="url(#glass)" opacity={0.7} />
				</g>
				{Array.from({length: 7}, (_, i) => <rect key={i} x={i * 180 - 11} y={200} width={22} height={900} fill="#5d6680" />)}
				<rect y={640} width={W} height={12} fill="#5d6680" /><rect y={180} width={W} height={26} fill="#5d6680" /><rect y={1086} width={W} height={40} fill="#8d96ac" />
				<rect width={W} height={182} fill="#a9b0c0" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M${i * 180} 0 V182`} stroke="#7d8598" strokeWidth={3} />)}<path d="M0 92 H1080" stroke="#7d8598" strokeWidth={3} />
				{[200, 540, 880].map((x, i) => <rect key={x} data-flat x={x - 124} y={40} width={248} height={48} rx={5} fill={mix('#5a6276', '#fffbea', on * flicker(f, i + 30, 0.9))} />)}
				<rect y={1126} width={W} height={794} fill="#6c7288" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1130 + (i / 7) ** 1.5 * 790} H${W}`} stroke="#5a6078" strokeWidth={3} />)}{Array.from({length: 9}, (_, i) => <path key={`v${i}`} d={`M${540 + (i - 4) * 130} 1126 L${540 + (i - 4) * 270} 1920`} stroke="#5a6078" strokeWidth={3} />)}
				{Array.from({length: 16}, (_, i) => <rect key={i} data-flat x={hash(i + place) * 1000} y={1420 + hash(i + 5) * 460} width={62} height={40} fill="#f4f0e4" opacity={0.75} transform={`rotate(${hash(i) * 120 - 60} ${hash(i + place) * 1000} ${1420 + hash(i + 5) * 460})`} />)}
				{p.zombie ? (
					<g>
						<rect x={glassX} y={740} width={360} height={740} fill="#3a4664" />
						<ellipse cx={glassX + 180} cy={1000} rx={200} ry={360} fill="url(#gCool)" opacity={0.75} />
						<g style={{filter: 'blur(7px)'}}><RichWalker x={glassX + 160 + Math.sin(f / 40) * 40} y={1470} h={620} frame={f} seed={4 + place} crawl={false} rimK={0.2} /></g>
						<rect data-flat x={glassX} y={740} width={360} height={740} fill="#b4c6e4" opacity={0.26} />
						<rect data-flat x={glassX} y={1000} width={360} height={130} fill="#dfe8f6" opacity={0.3} />
						<g transform={`translate(${glassX + 220 + Math.sin(f / 40) * 40} 960)`} opacity={0.75}><ellipse rx={26} ry={30} fill="#b4bea2" />{[-20, -7, 7, 20].map((k) => <path key={k} d={`M${k} -20 L${k * 1.3} -62`} stroke="#b4bea2" strokeWidth={12} strokeLinecap="round" />)}</g>
						<path d={`M${glassX} 740 h360 v740 h-360 Z M${glassX + 180} 740 v740`} stroke="#8d96ac" strokeWidth={14} fill="none" />
					</g>
				) : null}
				{[[120, 1270], [470, 1270]].map(([x, y], i) => desk(x, y, 0.92, 0, i))}
				{[[70, 1600], [500, 1600]].map(([x, y], i) => (p.guest && i === 0 ? null : desk(x, y, 1.2, 1, i)))}
				{p.guest ? <g><ellipse cx={250} cy={1716} rx={190} ry={26} fill="url(#gDark)" /><path d="M140 1380 Q230 1340 320 1380 L330 1560 H130 Z" fill="#3a4460" /><path d="M118 1560 H350 V1600 H118 Z" fill="#46527a" /><path d="M234 1600 V1680 M150 1706 L234 1672 L320 1706" stroke="#2a3040" strokeWidth={18} fill="none" strokeLinecap="round" /><RichSitter x={230} y={1566} s={1.12} frame={f} who={str(p.guest, 'dev')} /></g> : null}
				<Motes f={f} n={24} k={0.35} />
			</Svg>
			<Grunge k={0.4} />
			<Lights ambient={mix('#303c64', '#8a8ea4', on)} lamps={[...(fire ? [{x: 760, y: 960, r: 800, c: '#ff9048', k: 0.78 + 0.08 * Math.sin(f / 2.6), bloom: 0.16}] : [{x: 540, y: 700, r: 900, c: '#8fa8e0', k: 0.6, bloom: 0.03}]), {x: 260, y: 1200, r: 360, c: screen, k: 0.8 * flicker(f, 50, 0.88), bloom: 0.25}, {x: 600, y: 1200, r: 360, c: screen, k: 0.8 * flicker(f, 51, 0.88), bloom: 0.25}, {x: 250, y: 1500, r: 440, c: screen, k: 0.85 * flicker(f, 52, 0.88), bloom: 0.25}, {x: 690, y: 1500, r: 440, c: screen, k: 0.85 * flicker(f, 53, 0.88), bloom: 0.25}, ...(on ? [{x: 540, y: 100, r: 1100, ry: 1500, c: '#fff6e0', k: 0.75 * on, bloom: 0.04}] : [])]} />
		</>
	);
};

export const Cabin: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const light = str(p.light, 'fire');
	const flame = 0.85 + 0.15 * Math.sin(f / 2.3) * Math.sin(f / 3.7);
	const winC = p.zombie ? '#8fa8e4' : '#7f98d0';
	return (
		<>
			<Svg>
				{Array.from({length: 16}, (_, i) => <g key={i}><rect x={-10} y={i * 90} width={W + 20} height={90} rx={36} fill={i % 2 ? '#a8713f' : '#b87e4a'} /><path d={`M${hash(i) * 300} ${i * 90 + 30} q300 14 620 -4 M${200 + hash(i + 3) * 300} ${i * 90 + 58} q200 -10 500 6`} stroke="#6e4622" strokeWidth={3} fill="none" opacity={0.6} />{hash(i + 7) < 0.6 ? <ellipse cx={hash(i + 2) * W} cy={i * 90 + 44} rx={17} ry={11} fill="#6e4622" opacity={0.7} /> : null}<path d={`M0 ${i * 90 + 88} H${W}`} stroke="#3a2412" strokeWidth={7} opacity={0.75} /></g>)}
				<rect y={1430} width={W} height={490} fill="#8a5c36" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1440 + (i / 7) ** 1.3 * 480} H${W}`} stroke="#4a2f18" strokeWidth={4 + i} />)}
				<ellipse cx={470} cy={1700} rx={390} ry={110} fill="#a84a3c" /><ellipse cx={470} cy={1696} rx={330} ry={84} fill="#d8b078" /><ellipse cx={470} cy={1692} rx={250} ry={58} fill="#7a3a34" />
				<g>
					<clipPath id="cabwin"><rect x={90} y={360} width={360} height={460} /></clipPath>
					<g clipPath="url(#cabwin)">
						<g transform="translate(90 360) scale(0.36)"><Sky f={f} h={1350} /><RichMoon x={680} y={300} r={86} f={f} /></g>
						{[0, 1, 2, 3, 4, 5].map((i) => <Pine key={i} x={100 + i * 70} y={830} h={220 + hash(i) * 150} color={i % 2 ? '#2e4168' : '#3d5282'} s={i} />)}
						<Mist f={f} y={740} h={80} k={0.8} />
						{p.zombie ? <RichWalker x={250 + Math.sin(f / 50) * 30} y={900} h={480} frame={f} seed={6 + s} eyes crawl={false} rimK={0.8} /> : null}
						<rect x={90} y={360} width={360} height={460} fill="url(#glass)" />
					</g>
					<path d="M90 360 H450 V820 H90 Z M270 360 V820 M90 590 H450" stroke="#6e4622" strokeWidth={26} fill="none" /><rect x={62} y={820} width={416} height={34} rx={5} fill="#8a5c36" />
					<path d="M60 336 C90 480 70 640 40 850 L0 850 V336 Z" fill="#c05a48" /><path d="M480 336 C450 480 470 640 500 850 L540 850 V336 Z" fill="#c05a48" /><path d="M0 330 H550" stroke="#3a2412" strokeWidth={14} strokeLinecap="round" />
				</g>
				<g>
					<path d="M640 0 H1020 V690 H640 Z" fill="#7d8290" />
					{Array.from({length: 27}, (_, i) => { const r = Math.floor(i / 3); const x = 626 + (i % 3) * 134 + (r % 2) * 40 - 20; const w = 126 + hash(i) * 24 - 12; return <rect key={i} x={x} y={r * 78 + 4} width={w} height={70} rx={18} fill={['#8f94a4', '#7a7f90', '#a29c92'][i % 3]} />; })}
					<rect x={606} y={690} width={474} height={780} fill="#5a5e6c" />
					{Array.from({length: 24}, (_, i) => { const r = Math.floor(i / 4); return <rect key={`s${i}`} x={606 + (i % 4) * 122 - (r % 2) * 34} y={700 + r * 126} width={114} height={116} rx={24} fill={['#8f94a4', '#7a7f90', '#a29c92', '#868c9e'][(i + r) % 4]} />; })}
					<path data-flat d="M690 1460 V1210 Q830 1090 970 1210 V1460 Z" fill="#120a08" />
					<path d="M676 1460 V1206 Q830 1070 984 1206 V1460" stroke="#b8b0a4" strokeWidth={26} fill="none" />
					<rect x={596} y={1050} width={484} height={46} rx={6} fill="#8a5a34" /><path d="M606 1066 H1070" stroke="#5a3a1c" strokeWidth={4} />
					<rect x={660} y={960} width={66} height={90} fill="#c49a6c" /><rect x={670} y={970} width={46} height={70} fill="#dfe8f0" /><path d="M940 1050 q-30 -70 0 -110 q30 40 0 110 Z" fill="#c05a48" /><rect x={840} y={990} width={26} height={60} fill="#f6efdc" />
					<rect x={740} y={1410} width={190} height={34} rx={16} fill="#6e4622" transform="rotate(-4 830 1430)" /><rect x={750} y={1390} width={180} height={32} rx={16} fill="#8a5c36" transform="rotate(7 830 1400)" />
					{light === 'fire' ? <Flames f={f} x={830} y={1416} s={0.95} sparks={14} /> : <ellipse cx={830} cy={1416} rx={90} ry={16} fill="url(#gFire)" opacity={0.6 + 0.3 * Math.sin(f / 13)} />}
				</g>
				<g>
					<ellipse cx={420} cy={1536} rx={230} ry={24} fill="url(#gDark)" />
					<rect x={262} y={1326} width={26} height={206} fill="#7a4f2c" /><rect x={552} y={1326} width={26} height={206} fill="#7a4f2c" /><rect x={228} y={1294} width={384} height={36} rx={7} fill="#a8713f" />
					<path d="M480 1294 q-4 -44 30 -44 q34 0 30 44 Z" fill="#dfe5ee" /><path d="M540 1272 q24 -4 18 14" stroke="#dfe5ee" strokeWidth={6} fill="none" />
					<path d="M280 1292 l90 -12 l10 -26 l-92 12 Z" fill="#e0c890" />
					{light === 'lantern' ? <g><path d="M396 1294 h62 l-6 -16 h-50 Z M404 1206 h46 l-8 -18 h-30 Z" fill="#c8a24e" /><rect data-flat x={404} y={1206} width={46} height={72} rx={8} fill="#ffe6a8" opacity={0.9 * flame} /><path d="M404 1206 V1278 M450 1206 V1278 M427 1206 V1278" stroke="#c8a24e" strokeWidth={4} /><path d="M406 1190 Q427 1140 448 1190" stroke="#c8a24e" strokeWidth={5} fill="none" /><path data-flat d={`M427 ${1222 - 8 * flame} q12 20 0 38 q-12 -18 0 -38 Z`} fill="#ff9a34" /></g> : null}
				</g>
				{p.guest ? <RichSitter x={200} y={1570} s={1.08} frame={f} who={str(p.guest, 'ava')} /> : null}
				<Motes f={f} n={26} k={0.45} />
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient={light === 'off' ? '#2c375c' : '#40385a'} lamps={[...(light === 'fire' ? [{x: 830, y: 1340, r: 1250, c: '#ffa050', k: 0.98 * flame, bloom: 0.1}, {x: 830, y: 1360, r: 460, c: '#ffb870', k: flame, bloom: 0.3}] : light === 'lantern' ? [{x: 427, y: 1240, r: 980, c: '#ffc070', k: 0.98 * flame, bloom: 0.12}, {x: 427, y: 1240, r: 220, c: '#ffe0a0', k: flame, bloom: 0.6}] : [{x: 830, y: 1420, r: 340, c: '#ff7a3a', k: 0.7, bloom: 0.15}]), {x: 270, y: 600, r: 460, c: winC, k: light === 'off' ? 0.95 : 0.7, bloom: 0.05}, ...(light === 'off' ? [{x: 380, y: 1500, r: 560, ry: 400, c: '#8fa4d8', k: 0.6, bloom: 0}] : [])]} />
		</>
	);
};
export {C, Fore};
