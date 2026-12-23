import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {H, HORIZON, Theme, W, down, hash, mix, up} from './kit';

// The set behind a Brain Snack: one for each format's background (scripts/snack.py LOOKS), with a wall, a lit floor and
// things between them. `shift` changes with every beat: the camera then stands a little to the side.
const Dust: React.FC<{f: number; n?: number; c?: string; seed: number; k?: number}> = ({f, n = 34, c = '#ffffff', seed, k = 1}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const z = hash(i + seed);
			const y = (((hash(i * 3 + 1 + seed) * 2000 - f * (0.35 + z * 0.9)) % 2000) + 2000) % 2000 - 40;
			const x = hash(i * 7 + seed) * W + Math.sin(f / (50 + i * 3) + i) * 40;
			return <circle key={i} cx={x} cy={y} r={z > 0.88 ? 22 + z * 16 : 2 + z * 5} fill={c} opacity={(z > 0.88 ? 0.07 : 0.18 + 0.3 * Math.abs(Math.sin(f / (18 + (i % 5) * 6) + i))) * k} />;
		})}
	</g>
);
const Beam: React.FC<{x: number; a: number; w: number; o: number; id: string}> = ({x, a, w, o, id}) => <path d={`M${x - 26} -40 L${x + 26} -40 L${x + w} 1500 L${x - w} 1500 Z`} fill={`url(#${id})`} opacity={o} transform={`rotate(${a} ${x} -40)`} />;

const Gear: React.FC<{x: number; y: number; r: number; turn: number; c: string; teeth?: number}> = ({x, y, r, turn, c, teeth = 12}) => {
	const pts: string[] = [];
	for (let i = 0; i < teeth; i++) {
		const a = (i / teeth) * Math.PI * 2;
		const s = (Math.PI * 2) / teeth;
		for (const [q, k] of [[0.02, 0.84], [0.14, 1], [0.4, 1], [0.52, 0.84]]) pts.push(`${Math.cos(a + s * q) * r * k} ${Math.sin(a + s * q) * r * k}`);
	}
	return (
		<g transform={`translate(${x} ${y})`}>
			<path d={`M${pts.join(' L')} Z`} fill="#02061a" opacity={0.35} transform={`translate(10 18) rotate(${turn})`} />
			<g transform={`rotate(${turn})`}><path d={`M${pts.join(' L')} Z`} fill={c} stroke={up(c, 0.4)} strokeWidth={4} strokeLinejoin="round" />
				{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={Math.cos(i * 1.257) * r * 0.5} cy={Math.sin(i * 1.257) * r * 0.5} r={r * 0.15} fill={down(c, 0.45)} stroke={up(c, 0.2)} strokeWidth={3} />)}</g>
			<circle r={r * 0.24} fill={up(c, 0.25)} /><circle r={r * 0.12} fill={down(c, 0.6)} />
		</g>
	);
};
const Ball: React.FC<{x: number; y: number; r: number; c: string; blur?: number; k: number}> = ({x, y, r, c, blur = 0, k}) => (
	<g style={blur ? {filter: `blur(${blur}px)`} : undefined}>
		<defs><radialGradient id={`ball${k}`} cx="34%" cy="28%" r="78%"><stop offset="0%" stopColor={up(c, 0.8)} /><stop offset="26%" stopColor={up(c, 0.25)} /><stop offset="70%" stopColor={down(c, 0.25)} /><stop offset="100%" stopColor={down(c, 0.6)} /></radialGradient></defs>
		<circle cx={x} cy={y} r={r} fill={`url(#ball${k})`} />
		<ellipse cx={x - r * 0.32} cy={y - r * 0.44} rx={r * 0.26} ry={r * 0.14} fill="#fff" opacity={0.75} transform={`rotate(-32 ${x - r * 0.32} ${y - r * 0.44})`} />
	</g>
);

export const Stage: React.FC<{theme: Theme; shift: number; bg: string; seed: number}> = ({theme, shift, bg, seed}) => {
	const f = useCurrentFrame();
	const {a, b, accent} = theme;
	const wall = mix(a, b, 0.5);
	const side = ((shift % 4) - 1.5) * 34 + Math.sin(f / 90) * 14; // the parallax
	const far = `translate(${side * 0.5} 0)`;
	const near = `translate(${side * 1.4} 0)`;
	const defs = (
		<defs>
			<linearGradient id="sBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="70%" stopColor="#fff" stopOpacity={0.09} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></linearGradient>
			<linearGradient id="sFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={up(b, 0.24)} /><stop offset="30%" stopColor={b} /><stop offset="100%" stopColor={down(b, 0.62)} /></linearGradient>
			<radialGradient id="sPool"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="60%" stopColor="#fff" stopOpacity={0.12} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></radialGradient>
			<linearGradient id="sWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b9793f" /><stop offset="100%" stopColor="#5b3418" /></linearGradient>
		</defs>
	);
	/** A shiny floor with boards running to the middle. */
	const floor = (color = 'url(#sFloor)', lines = '#ffffff', o = 0.14) => (
		<g>
			<rect y={HORIZON} width={W} height={H - HORIZON} fill={color} />
			{Array.from({length: 15}, (_, i) => <path key={i} d={`M${540 + (i - 7) * 90} ${HORIZON} L${540 + (i - 7) * 330} ${H}`} stroke={lines} strokeWidth={3} opacity={o} />)}
			{Array.from({length: 7}, (_, i) => { const y = HORIZON + ((i + 1) / 7) ** 1.8 * (H - HORIZON); return <path key={`h${i}`} d={`M0 ${y} H${W}`} stroke={lines} strokeWidth={2 + i * 0.6} opacity={o * 0.8} />; })}
			<rect y={HORIZON - 3} width={W} height={7} fill="#fff" opacity={0.35} />
			<ellipse cx={540} cy={HORIZON + 170} rx={620} ry={170} fill="url(#sPool)" opacity={0.6} />
		</g>
	);
	let set: React.ReactNode;
	let base = `linear-gradient(180deg, ${down(a, 0.32)} 0%, ${a} 30%, ${up(b, 0.12)} 57%, ${b} 100%)`;
	let edge = 0.5; // how dark the corners are
	let front: React.ReactNode = <Dust f={f} seed={seed} />;
	switch (bg) {
		case 'grid': {
			// a blueprint wall with turning gears
			set = (
				<>
					<g transform={far}>
						{Array.from({length: 40}, (_, i) => <path key={i} d={`M${i * 40 - 200} 0 V${HORIZON}`} stroke="#fff" strokeWidth={i % 4 ? 1 : 3} opacity={i % 4 ? 0.07 : 0.17} />)}
						{Array.from({length: 28}, (_, i) => <path key={`r${i}`} d={`M-200 ${i * 40} H1300`} stroke="#fff" strokeWidth={i % 4 ? 1 : 3} opacity={i % 4 ? 0.07 : 0.17} />)}
						<g fill="none" stroke="#fff" strokeWidth={3} opacity={0.3}><circle cx={210} cy={840} r={150} strokeDasharray="16 12" /><path d="M210 660 V1020 M30 840 H390 M840 930 h180 v-160 h-60 v70 h-120 Z M840 960 v30 M1020 960 v30 M840 976 h180" /></g>
					</g>
					<g transform={near}>
						<Gear x={70} y={330} r={170} turn={f * 0.5} c={up(wall, 0.12)} />
						<Gear x={300} y={180} r={106} turn={-f * 0.8 + 14} c={mix(wall, accent, 0.35)} teeth={8} />
						<Gear x={1020} y={560} r={150} turn={f * 0.6} c={up(wall, 0.18)} />
						<Gear x={960} y={310} r={92} turn={-f * 0.98 + 9} c={mix(wall, accent, 0.28)} teeth={8} />
					</g>
					{floor(undefined, '#9fe0ff', 0.32)}
					<Beam id="sBeam" x={540} a={Math.sin(f / 70) * 5} w={430} o={0.3} />
				</>
			);
			break;
		}
		case 'spotlight': {
			// a detective's room at night: a lamp on a cord, blinds, smoke
			const sw = Math.sin(f / 34) * 7;
			base = `linear-gradient(180deg, ${down(a, 0.55)} 0%, ${mix(a, b, 0.4)} 48%, ${down(b, 0.2)} 100%)`;
			edge = 0.66;
			set = (
				<>
					<g transform={far}>
						<rect x={-60} width={1200} y={690} height={HORIZON - 690} fill={down(wall, 0.35)} opacity={0.7} />
						{Array.from({length: 7}, (_, i) => <rect key={i} x={-30 + i * 172} y={730} width={138} height={HORIZON - 780} rx={6} fill="none" stroke={up(wall, 0.25)} strokeWidth={5} opacity={0.35} />)}
						<rect x={-60} y={676} width={1200} height={16} fill={up(wall, 0.18)} opacity={0.6} />
						<g transform="skewY(-9) translate(620 260)">{Array.from({length: 11}, (_, i) => <rect key={i} x={0} y={i * 48} width={440} height={25} fill="#cfe0ff" opacity={0.17 + 0.03 * Math.sin(f / 25 + i)} />)}<rect x={210} y={-10} width={16} height={530} fill={down(wall, 0.3)} opacity={0.7} /></g>
						<g transform="translate(70 560) rotate(-3)" opacity={0.6}><rect width={330} height={250} rx={8} fill="#7a4c28" /><rect x={14} y={14} width={302} height={222} fill="#b98a55" />{[[34, 34, 80, 64, -5], [190, 40, 96, 70, 4], [60, 134, 100, 72, 3], [208, 142, 76, 74, -6]].map(([x, y, w, h, r]) => <g key={x} transform={`rotate(${r} ${x} ${y})`}><rect x={x} y={y} width={w} height={h} fill="#f3ead6" /><path d={`M${x + 10} ${y + 20} h${w - 24} M${x + 10} ${y + 34} h${w - 34} M${x + 10} ${y + 48} h${w - 20}`} stroke="#8a7a60" strokeWidth={4} /><circle cx={x + w / 2} cy={y + 4} r={7} fill="#e0463a" /></g>)}<path d="M74 38 L238 44 L110 138 L246 146" stroke="#e0463a" strokeWidth={4} fill="none" /></g>
					</g>
					{floor('url(#sWood)', '#2b1608', 0.5)}
					<g transform={`rotate(${sw} 540 -60)`}>
						<path d="M400 236 L680 236 L1080 1500 L0 1500 Z" fill="url(#sBeam)" opacity={0.62} />
						<path d="M540 -60 V150" stroke="#0a0818" strokeWidth={9} /><path d="M396 240 Q410 140 540 136 Q670 140 684 240 Z" fill={mix(accent, '#2a1a40', 0.55)} /><path d="M396 240 Q410 140 540 136 Q500 160 486 240 Z" fill="#fff" opacity={0.22} /><ellipse cx={540} cy={240} rx={144} ry={20} fill="#fff6d8" /><circle cx={540} cy={250} r={210} fill="url(#sPool)" />
					</g>
					<g style={{filter: 'blur(38px)'}} opacity={0.3}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((hash(i + seed) * 1500 + f * (0.7 + i * 0.2)) % 1500) - 200} cy={520 + i * 170} rx={330} ry={60} fill="#cdd6ff" />)}</g>
				</>
			);
			break;
		}
		case 'stripes': {
			// a game show: rays, an arch of bulbs, a shiny stage
			const bulbs = 25;
			set = (
				<>
					<g transform={`translate(540 700) rotate(${f * 0.12})`}>{Array.from({length: 12}, (_, i) => { const g = (i / 12) * Math.PI * 2; return <path key={i} d={`M0 0 L${Math.cos(g) * 1700} ${Math.sin(g) * 1700} L${Math.cos(g + 0.262) * 1700} ${Math.sin(g + 0.262) * 1700} Z`} fill="#fff" opacity={0.1} />; })}</g>
					<circle cx={540} cy={700} r={560} fill="url(#sPool)" opacity={0.7} />
					<g transform={far}>
						<path d={`M-10 ${HORIZON} V640 A550 550 0 0 1 1090 640 V${HORIZON} H1010 V640 A470 470 0 0 0 70 640 V${HORIZON} Z`} fill={down(a, 0.28)} />
						<path d={`M-10 ${HORIZON} V640 A550 550 0 0 1 1090 640 V${HORIZON}`} stroke={up(a, 0.4)} strokeWidth={7} fill="none" />
						<path d={`M70 ${HORIZON} V640 A470 470 0 0 1 1010 640 V${HORIZON}`} stroke={accent} strokeWidth={7} fill="none" />
						{Array.from({length: bulbs}, (_, i) => {
							const g = Math.PI + (i / (bulbs - 1)) * Math.PI;
							const [x, y] = [540 + Math.cos(g) * 510, 640 + Math.sin(g) * 510];
							const on = (i + Math.floor(f / 6)) % 3 === 0;
							return <g key={i}>{on ? <circle cx={x} cy={y} r={46} fill="url(#sPool)" /> : null}<circle cx={x} cy={y} r={14} fill={on ? '#fff8dc' : mix(accent, a, 0.45)} /></g>;
						})}
						{[0, 1, 2, 3].map((i) => [30, 1050].map((x) => { const on = (i + Math.floor(f / 6)) % 3 === 0; return <g key={`${i}${x}`}>{on ? <circle cx={x} cy={730 + i * 100} r={46} fill="url(#sPool)" /> : null}<circle cx={x} cy={730 + i * 100} r={14} fill={on ? '#fff8dc' : mix(accent, a, 0.45)} /></g>; }))}
					</g>
					{floor()}
					<Beam id="sBeam" x={130} a={-16 + Math.sin(f / 40) * 7} w={210} o={0.42} /><Beam id="sBeam" x={950} a={16 - Math.sin(f / 40) * 7} w={210} o={0.42} />
				</>
			);
			break;
		}
		case 'dots': {
			// layers of cut paper with halftone, and a warm light in the middle
			const wave = (y: number, k: number, top: boolean) => {
				const p = Array.from({length: 14}, (_, i) => `${i * 100 - 110} ${y + Math.sin(i * 0.9 + k + f / (60 + k * 9)) * 44}`);
				return top ? `M-120 -60 L${p.join(' L')} L1200 -60 Z` : `M-120 ${H} L${p.join(' L')} L1200 ${H} Z`;
			};
			base = `radial-gradient(circle at 50% 37%, ${up(b, 0.5)} 0%, ${b} 38%, ${a} 82%)`;
			edge = 0.32;
			set = (
				<>
					<defs><pattern id="sTone" width={44} height={44} patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx={22} cy={22} r={8 + Math.sin(f / 20)} fill="#fff" /></pattern></defs>
					<rect width={W} height={H} fill="url(#sTone)" opacity={0.12} />
					{[0, 1, 2].map((i) => <circle key={i} cx={540} cy={710} r={330 + i * 120 + Math.sin(f / 26 + i) * 12} fill="none" stroke="#fff" strokeWidth={26 - i * 6} opacity={0.12} />)}
					{[[430, 4], [330, 2], [210, 0]].map(([y, k], i) => <g key={y} transform={`translate(${side * (0.4 + i * 0.4)} 0)`} style={{filter: 'drop-shadow(0 16px 12px rgba(20,5,30,0.32))'}}><path d={wave(y - 170, k, true)} fill={mix(a, '#ffffff', 0.04 + (2 - i) * 0.15)} /></g>)}
					{[[HORIZON + 60, 1], [HORIZON + 190, 3], [HORIZON + 350, 5]].map(([y, k], i) => <g key={y} transform={`translate(${-side * (0.4 + i * 0.4)} 0)`} style={{filter: 'drop-shadow(0 -14px 12px rgba(20,5,30,0.32))'}}><path d={wave(y, k, false)} fill={mix(a, i ? '#000000' : '#ffffff', i ? 0.05 + i * 0.09 : 0.14)} /></g>)}
				</>
			);
			break;
		}
		case 'stars': {
			// space: a nebula, a ringed planet, and the edge of a world underfoot
			base = `radial-gradient(ellipse at 60% 32%, ${up(b, 0.18)} 0%, ${b} 30%, ${a} 78%)`;
			edge = 0.4;
			const px = 880 + side * 0.8;
			const shoot = (f + seed * 7) % 170;
			set = (
				<>
					<g style={{filter: 'blur(60px)'}} opacity={0.5}><ellipse cx={260} cy={420} rx={330} ry={190} fill={mix(b, accent, 0.45)} transform="rotate(-24 260 420)" /><ellipse cx={820} cy={860} rx={360} ry={150} fill={up(b, 0.22)} transform="rotate(18 820 860)" /><ellipse cx={560} cy={180} rx={260} ry={100} fill={mix(b, '#ff5fb0', 0.4)} /></g>
					{Array.from({length: 130}, (_, i) => { const r = 1 + hash(i * 7 + seed) ** 3 * 5; const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (12 + (i % 7) * 3) + i)); const [x, y] = [hash(i + seed) * W, hash(i * 3 + 1 + seed) * 1300]; return <g key={i} opacity={tw}><circle cx={x} cy={y} r={r} fill="#fff" />{r > 4 ? <path d={`M${x - r * 5} ${y} H${x + r * 5} M${x} ${y - r * 5} V${y + r * 5}`} stroke="#fff" strokeWidth={1.4} opacity={0.7} /> : null}</g>; })}
					{shoot < 22 ? <path d={`M${200 + shoot * 30} ${170 + shoot * 13} l-190 -82`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8 * (1 - shoot / 22)} /> : null}
					<g transform={`translate(${px} 330) rotate(-18)`}><path d="M-190 0 A190 44 0 0 1 190 0" stroke={up(accent, 0.3)} strokeWidth={17} fill="none" opacity={0.75} /><Ball x={0} y={0} r={112} c={mix(accent, b, 0.4)} k={1} /><path d="M-106 -26 Q0 14 108 -20 M-110 16 Q0 58 106 26" stroke="#fff" strokeWidth={9} fill="none" opacity={0.16} /><path d="M-190 0 A190 44 0 0 0 190 0" stroke={up(accent, 0.45)} strokeWidth={17} fill="none" /></g>
					<Ball x={130 - side * 0.5} y={700} r={44} c="#c9c4dc" k={2} />
					<ellipse cx={540} cy={2350} rx={1500} ry={1262} fill={mix(b, accent, 0.5)} style={{filter: 'blur(26px)'}} />
					<ellipse cx={540} cy={2360} rx={1490} ry={1250} fill={down(b, 0.35)} /><ellipse cx={540} cy={2374} rx={1480} ry={1250} fill={down(b, 0.55)} />
					{[[190, 1330, 70], [860, 1300, 48], [560, 1560, 110], [930, 1630, 80], [130, 1660, 90]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry={r * 0.3} fill={down(b, 0.75)} /><path d={`M${x - r} ${y} A${r} ${r * 0.3} 0 0 0 ${x + r} ${y}`} stroke={up(b, 0.3)} strokeWidth={5} fill="none" opacity={0.6} /></g>)}
				</>
			);
			front = <Dust f={f} seed={seed} n={18} />;
			break;
		}
		case 'chalk': {
			// a real board: wooden frame, smudges, drawings, a tray with chalk
			base = '#3a2413';
			edge = 0.42;
			set = (
				<>
					<defs><linearGradient id="sBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={up(a, 0.14)} /><stop offset="55%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient></defs>
					<rect width={W} height={H} fill="url(#sWood)" />
					{Array.from({length: 18}, (_, i) => <path key={i} d={`M0 ${i * 110 + 30} q300 ${hash(i) * 40 - 20} 560 0 t560 0`} stroke="#3a200e" strokeWidth={4} fill="none" opacity={0.35} />)}
					<rect x={22} y={26} width={1036} height={1474} rx={10} fill="#4a2a12" /><rect x={34} y={38} width={1012} height={1450} rx={8} fill="url(#sBoard)" /><rect x={34} y={38} width={1012} height={1450} rx={8} fill="none" stroke="#000" strokeWidth={16} opacity={0.28} />
					<g style={{filter: 'blur(26px)'}}>{Array.from({length: 11}, (_, i) => <ellipse key={i} cx={hash(i + seed) * 1000 + 40} cy={hash(i + 5 + seed) * 1380 + 80} rx={230} ry={56} fill="#fff" opacity={0.075} transform={`rotate(${hash(i + 2) * 50 - 25} ${hash(i + seed) * 1000} ${hash(i + 5 + seed) * 1380})`} />)}</g>
					<g fill="none" stroke="#f4f6ee" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.36} transform={far}>
						<path d="M90 300 L190 300 L140 210 Z M96 330 h90" /><circle cx={950} cy={260} r={54} /><path d="M950 260 L950 206 M950 260 L990 286" /><path d="M70 1010 q30 -70 70 -20 t70 -24 t60 20" /><path d="M900 1010 h110 M955 960 v100 M905 965 l100 92" opacity={0.8} /><path d="M80 640 l26 26 l54 -66 M960 620 q-46 -52 6 -76 q58 -6 46 50 q-8 30 -36 34 v24 M976 676 v4" />
					</g>
					<rect x={0} y={1488} width={W} height={40} fill="#a86c38" /><rect x={0} y={1488} width={W} height={9} fill="#dba468" /><rect x={0} y={1528} width={W} height={16} fill="#2a1508" opacity={0.6} />
					{[[170, '#ffffff'], [320, '#ffe48a'], [830, '#a8d4ff']].map(([x, c]) => <g key={String(x)}><rect x={Number(x)} y={1466} width={106} height={24} rx={11} fill={String(c)} /><rect x={Number(x)} y={1466} width={106} height={8} rx={4} fill="#fff" opacity={0.7} /></g>)}
					<g><rect x={560} y={1440} width={150} height={50} rx={8} fill="#6d4a9a" /><rect x={560} y={1474} width={150} height={18} fill="#e8e2d4" /></g>
				</>
			);
			front = <Dust f={f} seed={seed} n={40} c="#f6f6ea" k={0.8} />;
			break;
		}
		case 'paper': {
			// an explorer's desk: an old map under a candle
			base = 'linear-gradient(180deg, #6b4020 0%, #3a1f0d 100%)';
			edge = 0.6;
			const flame = 0.86 + 0.14 * Math.sin(f / 2.7) * Math.sin(f / 4.3);
			const paper = down(mix(up(a, 0.45), '#d9b77c', 0.5), 0.16);
			set = (
				<>
					<rect width={W} height={H} fill="url(#sWood)" />{Array.from({length: 16}, (_, i) => <path key={i} d={`M0 ${i * 124 + 20} H${W}`} stroke="#2a1407" strokeWidth={6} opacity={0.5} />)}
					<g transform={far} style={{filter: 'drop-shadow(0 26px 24px rgba(0,0,0,0.5))'}}><path d={`M44 176 ${Array.from({length: 18}, (_, i) => `L${44 + i * 58} ${172 + hash(i + seed) * 26}`).join(' ')} ${Array.from({length: 18}, (_, i) => `L${1034 - hash(i + 9) * 22} ${200 + i * 72}`).join(' ')} ${Array.from({length: 18}, (_, i) => `L${1030 - i * 58} ${1486 - hash(i + 30) * 28}`).join(' ')} ${Array.from({length: 17}, (_, i) => `L${46 + hash(i + 50) * 22} ${1440 - i * 74}`).join(' ')} Z`} fill={paper} stroke={down(paper, 0.45)} strokeWidth={8} /></g>
					<g transform={far}>
						<g style={{filter: 'blur(30px)'}} opacity={0.32}><ellipse cx={180} cy={380} rx={170} ry={120} fill="#a86a2c" /><ellipse cx={900} cy={1250} rx={190} ry={130} fill="#8a5220" /><ellipse cx={860} cy={300} rx={130} ry={80} fill="#a86a2c" /></g>
						<g fill="none" stroke="#7a4c22" strokeWidth={5} opacity={0.38}><path d="M110 640 Q210 560 250 660 T400 700 Q360 820 230 800 T110 640 Z M720 980 Q840 900 940 990 Q990 1090 880 1130 Q760 1120 720 980 Z M130 1130 q70 -50 130 10 t140 -10" /><path d="M250 720 Q440 860 540 760 T840 1010" strokeDasharray="20 16" strokeWidth={7} stroke="#b0402a" /><path d="M820 990 l44 44 M864 990 l-44 44" strokeWidth={11} stroke="#b0402a" /></g>
						<g transform={`translate(890 420) rotate(${Math.sin(f / 50) * 5})`} opacity={0.6}><circle r={92} fill="none" stroke="#7a4c22" strokeWidth={6} />{[0, 90, 180, 270].map((r) => <path key={r} d="M0 -112 L15 -15 L0 0 L-15 -15 Z" fill="#7a4c22" transform={`rotate(${r})`} />)}{[45, 135, 225, 315].map((r) => <path key={r} d="M0 -70 L10 -10 L0 0 L-10 -10 Z" fill="#b98a55" transform={`rotate(${r})`} />)}</g>
					</g>
					<g><circle cx={120} cy={1380} r={760} fill="url(#sPool)" opacity={0.42 * flame} /><rect x={74} y={1420} width={92} height={190} rx={12} fill="#f4e6c4" /><path d="M74 1436 q16 60 24 0 q12 80 26 0 q12 50 42 -4 v-12 h-92 Z" fill="#fffaf0" /><path d={`M120 ${1310 - flame * 16} q40 62 0 112 q-38 -52 0 -112 Z`} fill="#ff9a34" /><path d="M120 1350 q20 34 0 66 q-18 -30 0 -66 Z" fill="#fff2b8" /></g>
				</>
			);
			front = <Dust f={f} seed={seed} n={26} c="#ffe2a8" />;
			break;
		}
		default: {
			// 'blobs': a bright studio with glossy balls hanging in the air
			const balls = [[90, 330, 92, 0, accent], [990, 420, 120, 0, up(b, 0.12)], [960, 960, 70, 0, mix(a, '#22d3ee', 0.5)], [70, 900, 110, 4, up(a, 0.1)], [250, 120, 50, 3, mix(b, '#ff7ac0', 0.5)], [800, 170, 40, 5, accent]] as const;
			set = (
				<>
					<circle cx={540} cy={680} r={680} fill="url(#sPool)" opacity={0.75} />
					{floor()}
					{balls.map(([x, y, r, blur, c], i) => {
						const yy = y + Math.sin(f / (26 + i * 5) + i * 2) * 26;
						return <g key={i} transform={`translate(${side * (0.4 + r / 90)} 0)`}>{y > 800 ? <ellipse cx={x} cy={HORIZON + 40} rx={r * 0.9} ry={r * 0.16} fill="#05030f" opacity={0.28} /> : null}<Ball x={x} y={yy} r={r} c={c} blur={blur} k={10 + i} /></g>;
					})}
					<Beam id="sBeam" x={300} a={-14 + Math.sin(f / 60) * 4} w={230} o={0.34} /><Beam id="sBeam" x={780} a={14 - Math.sin(f / 60) * 4} w={230} o={0.34} />
				</>
			);
		}
	}
	return (
		<AbsoluteFill style={{background: base, overflow: 'hidden'}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
				{defs}
				{set}
				{front}
			</svg>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 820px 1180px at 50% 40%, rgba(5,2,20,0) 52%, rgba(5,2,20,${edge}) 118%)`}} />
		</AbsoluteFill>
	);
};
