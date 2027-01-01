import React from 'react';
import {Grunge, Lights, Lamp, Motes, RichMoon, SceneProps, Svg, clamp, down, flicker, hash, lerp, mix, num, str, up} from './kit';
import {RichWalker} from './people';
import {Look, Person} from './cast';

// The night train (story/long/bayloop.json), drawn for the wide film only: every scene is painted in 1920x1080 and put in
// the middle band of the 1080x1920 drawing, where the wide camera looks ([540, 960, 1] in src/Long.tsx WIDE).
const K = 1080 / 1920;
const TOP = 656;
type Who = {look: Look; pose?: string; mood?: string; item?: string};
const folk = (p: Record<string, unknown>) => (Array.isArray(p.people) ? (p.people as Who[]) : []);
const at = (l: Lamp): Lamp => ({...l, x: l.x * K, y: TOP + l.y * K, r: l.r * K, ry: l.ry ? l.ry * K : undefined});
const Stage: React.FC<{children: React.ReactNode; ambient: string; lamps: Lamp[]; grunge?: number}> = ({children, ambient, lamps, grunge = 0.35}) => (
	<>
		<Svg><g transform={`translate(0 ${TOP}) scale(${K})`}>{children}</g></Svg>
		<Grunge k={grunge} />
		<Lights ambient={ambient} lamps={lamps.map(at)} vignette={0} />
	</>
);
const wrap = (v: number, n: number) => ((v % n) + n) % n;
const FONT = 'Archivo Black, sans-serif';

const Night: React.FC<{f: number; horizon: number; dawn?: boolean; v?: number; sea?: boolean; seed?: number}> = ({f, horizon, dawn, v = 0, sea, seed = 0}) => (
	<g>
		<rect data-flat x={-200} y={-300} width={2320} height={horizon + 320} fill={dawn ? 'url(#burnSky)' : 'url(#richSky)'} />
		{dawn ? null : Array.from({length: 60}, (_, i) => <circle key={i} data-flat cx={hash(i) * 1920} cy={hash(i + 90) * horizon * 0.8} r={1.5 + hash(i + 7) * 2.5} fill="#dfe8ff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 40 + i))} />)}
		{dawn ? <circle data-flat cx={1380} cy={horizon - 10} r={150} fill="url(#gWarm)" /> : <RichMoon x={1480} y={170} r={74} f={f} />}
		<path d={`M-200 ${horizon + 20} V${horizon - 90} ${Array.from({length: 13}, (_, i) => `Q${-120 + i * 190} ${horizon - 130 - hash(i + seed) * 190} ${-20 + i * 190} ${horizon - 70 - hash(i + 4) * 60}`).join(' ')} V${horizon + 20} Z`} fill={dawn ? '#4a3c58' : '#2c3c66'} />
		{sea ? <g><rect x={-200} y={horizon - 50} width={2320} height={230} fill={dawn ? '#7a5a72' : '#35568a'} />{Array.from({length: 40}, (_, i) => <path key={i} d={`M${wrap(hash(i) * 2200 - f * v * 0.12, 2200) - 150} ${horizon - 36 + hash(i + 7) * 190} q46 -10 92 0`} stroke="#c8d8f8" strokeWidth={4} fill="none" opacity={0.5} />)}</g> : null}
	</g>
);

const Carriage: React.FC<{x: number; y: number; w: number; f: number; c: string; lit?: boolean; seed: number; loco?: boolean; roll: number; empty?: boolean}> = ({x, y, w, f, c, lit = true, seed, loco, roll, empty}) => (
	<g transform={`translate(${x} ${y + Math.sin(f / 5 + seed) * (roll ? 2.2 : 0)})`}>
		<ellipse cx={w / 2} cy={18} rx={w * 0.55} ry={22} fill="url(#gDark)" />
		<rect x={18} y={-60} width={w - 36} height={34} fill="#2a2f3c" />
		<path d={loco ? `M8 -52 V-300 Q8 -326 36 -326 H${w - 150} Q${w - 76} -326 ${w - 40} -236 L${w - 6} -150 V-52 Z` : `M8 -52 V-296 Q8 -326 40 -326 H${w - 40} Q${w - 8} -326 ${w - 8} -296 V-52 Z`} fill={c} />
		<path d={loco ? `M36 -326 H${w - 150}` : `M40 -326 H${w - 40}`} stroke={up(c, 0.35)} strokeWidth={10} />
		<rect x={8} y={-132} width={w - 16} height={26} fill="#f0dfb0" />
		{Array.from({length: loco ? 2 : Math.floor((w - 60) / 104)}, (_, i) => {
			const wx = 42 + i * 104;
			const on = lit ? flicker(f, seed * 9 + i, 0.97) : 0.08;
			return <g key={i}><rect x={wx - 7} y={-277} width={88} height={114} rx={12} fill={down(c, 0.45)} /><rect data-flat x={wx} y={-270} width={74} height={100} rx={8} fill={mix('#1b2340', '#ffd690', on)} />{lit && !empty && hash(seed * 5 + i) < 0.62 ? <g data-flat fill="#4a3428"><circle cx={wx + 37} cy={-216} r={16} /><path d={`M${wx + 10} -170 q4 -34 27 -34 q23 0 27 34 Z`} /></g> : null}</g>;
		})}
		{loco ? <g><path data-flat d={`M${w - 190} -282 H${w - 130} Q${w - 98} -280 ${w - 74} -208 H${w - 190} Z`} fill="#9fc0e8" /><circle data-flat cx={w - 26} cy={-128} r={17} fill="#fff6d4" /><path d="M60 -326 V-356 H170 V-326 Z" fill={down(c, 0.3)} /></g> : null}
		{[90, 190, w - 200, w - 100].map((wx) => <g key={wx} transform={`translate(${wx} -28) rotate(${f * roll})`}><circle r={37} fill="#1c202a" /><circle r={25} fill="#7d8798" /><path d="M-25 0 H25 M0 -25 V25" stroke="#1c202a" strokeWidth={7} /></g>)}
	</g>
);

/** The train from the side. cars, stopped, bridge, sea, dawn, zombies; roll: one carriage rolling away on its own. */
export const Rail: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const stopped = !!p.stopped;
	const roll = !!p.roll;
	const v = stopped ? 0 : roll ? -15 : 24;
	const g = 800;
	const cars = num(p.cars, 3);
	const lone = roll ? [{x: 560, w: 760, c: '#8a3f3a', loco: false}] : [...Array.from({length: cars}, (_, i) => ({x: 1010 - (i + 1) * 720, w: 708, c: i % 2 ? '#39678a' : '#8a3f3a', loco: false})), {x: 1020, w: 700, c: '#39678a', loco: true}];
	const zs = num(p.zombies, 0);
	return (
		<Stage ambient={p.dawn ? '#8a7488' : '#4a5a8a'} lamps={[{x: 760, y: 600, r: 900, c: '#ffd9a0', k: 0.7, bloom: 0.08}, ...(roll ? [] : [{x: 1760, y: 690, r: 620, c: '#fff0c8', k: 1, bloom: 0.35}])]}>
			<Night f={f} horizon={560} dawn={!!p.dawn} sea={!!p.sea || !!p.bridge} v={v} seed={s} />
			{p.sea || p.bridge ? null : <rect x={-200} y={556} width={2320} height={400} fill={p.dawn ? '#4f4a58' : '#2f4460'} />}
			{p.bridge ? (
				<g>
					<rect x={-200} y={700} width={2320} height={500} fill="#2c4a7a" />
					{Array.from({length: 8}, (_, i) => { const x = wrap(i * 420 - f * v * 0.9, 3360) - 600; return <g key={i}><path d={`M${x} 840 L${x + 60} 1200 M${x + 130} 840 L${x + 70} 1200 M${x} 940 H${x + 110}`} stroke="#5b6680" strokeWidth={22} /><path d={`M${x} 840 L${x + 210} 430 L${x + 420} 840`} stroke="#6d7890" strokeWidth={16} fill="none" opacity={0.85} /></g>; })}
					{p.broken ? <g><rect x={1180} y={850} width={330} height={260} fill="#2c4a7a" /><path d={`M1250 ${900 + Math.sin(f / 30) * 5} L1520 1120 M1330 880 L1580 1060`} stroke="#7a86a0" strokeWidth={26} /><path data-flat d="M1420 1040 q60 -24 130 0 M1390 1066 q90 -30 210 0" stroke="#cfe0ff" strokeWidth={7} fill="none" /></g> : null}
					<rect x={-200} y={826} width={2320} height={44} fill="#4a546c" />
				</g>
			) : (
				<g>
					{Array.from({length: 14}, (_, i) => { const x = wrap(i * 200 + hash(i) * 90 - f * v * 0.35, 2800) - 400; const h = 110 + hash(i + 3) * 150; return <path key={i} d={`M${x} ${g - 30} q20 ${-h} 90 ${-h} q80 0 110 ${h} Z`} fill={i % 2 ? '#2c4a4c' : '#26403f'} />; })}
					<rect x={-200} y={g - 40} width={2320} height={600} fill="#4a5a50" />
					<path d={`M-200 ${g + 44} L-200 ${g + 2} H2120 V${g + 44} Z`} fill="#7c7a78" />
				</g>
			)}
			{Array.from({length: 22}, (_, i) => <rect key={i} x={wrap(i * 110 - f * v, 2420) - 250} y={g + 12} width={62} height={22} fill="#5b4332" />)}
			<rect x={-200} y={g} width={2320} height={13} fill="#c8d0dc" />
			{Array.from({length: Math.min(zs, 4)}, (_, i) => <RichWalker key={`b${i}`} x={wrap(200 + i * 540 - (stopped ? 0 : f * v * 0.7), 2400) - 240} y={g - 30} h={250} frame={f} seed={i * 3 + s} crawl={false} eyes color="#46587c" />)}
			{lone.map((c, i) => <Carriage key={i} x={c.x + (roll ? Math.sin(f / 30) * 20 : 0)} y={g} w={c.w} f={f} c={c.c} seed={i + 2} loco={c.loco} roll={v * 1.5} lit={!p.dark} empty={!!p.empty} />)}
			{roll || stopped ? null : <path data-flat d={`M1700 ${g - 130} L2200 ${g - 260} V${g + 60} Z`} fill="url(#gWarm)" opacity={0.6} />}
			{p.bridge ? null : Array.from({length: 3}, (_, i) => { const x = wrap(i * 1100 - f * v * 1.5, 3300) - 500; return <g key={i}><rect x={x} y={330} width={24} height={720} fill="#2c2620" /><rect x={x - 70} y={380} width={164} height={17} fill="#2c2620" /></g>; })}
			{Array.from({length: zs}, (_, i) => <RichWalker key={i} x={stopped ? 150 + ((i * 337) % 1640) + f * 0.8 * (i % 2 ? 1 : -1) : wrap(i * 430 + hash(i) * 200 - f * v * 1.2, 2800) - 440} y={1010 + hash(i + 5) * 80} h={380 + hash(i + 2) * 60} frame={f} seed={i * 5 + s + 1} flip={i % 2 === 0} crawl={false} eyes />)}
			<Motes f={f} n={20} x={0} y={0} w={1920} h={1000} k={0.3} />
		</Stage>
	);
};

/** What the driver sees. zombies on the track, signal green|red, stopped, lamps: a row of green lights up the mountain. */
export const Cab: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const v = p.stopped ? 0 : 0.055;
	const hy = 400;
	const px = (x: number, z: number) => 960 + x / z;
	const py = (z: number) => hy + 330 / z;
	const zs = num(p.zombies, 0);
	const sig = str(p.signal, '');
	const many = !!p.lamps;
	const sz = p.stopped ? 1.6 : Math.max(1.0, 3.4 - f * 0.012);
	const col = sig === 'red' ? '#ff4030' : '#4cff8c';
	const people = folk(p);
	return (
		<Stage ambient={p.dawn ? '#85708a' : '#45558a'} lamps={[{x: 960, y: 640, r: 760, ry: 420, c: '#fff0cc', k: 1, bloom: 0.12}, {x: 960, y: 960, r: 900, ry: 260, c: '#ffc890', k: 0.6, bloom: 0}, ...(sig ? [{x: px(560, sz), y: py(sz) - 560 / sz, r: 330, c: col, k: 1, bloom: 0.6}] : [])]}>
			<Night f={f} horizon={hy + 16} dawn={!!p.dawn} seed={s + 3} />
			{many ? <g><path d={`M300 ${hy + 20} L760 120 L960 30 L1180 130 L1640 ${hy + 20} Z`} fill="#31406a" />{Array.from({length: 9}, (_, i) => { const on = f > i * 9; const x = 960 + Math.sin(i * 1.15) * (150 - i * 14); const y = hy - 10 - i * 40; return <g key={i}><circle cx={x} cy={y} r={on ? 54 - i * 4 : 0} fill="url(#gGreen)" /><circle data-flat cx={x} cy={y} r={on ? 11 - i * 0.7 : 4} fill={on ? '#a8ffc8' : '#2a3a50'} /></g>; })}</g> : null}
			<rect x={-200} y={hy} width={2320} height={900} fill="#46564e" />
			{[-1, 1].map((d) => Array.from({length: 9}, (_, i) => { const z = 0.5 + wrap(i * 0.6 - f * v * 0.6, 5.4); return {z, d, i}; })).flat().sort((a, b) => b.z - a.z).map(({z, d, i}) => <path key={`${d}${i}`} d={`M${px(d * 900, z) - 130 / z} ${py(z)} L${px(d * 900, z)} ${py(z) - 520 / z} L${px(d * 900, z) + 130 / z} ${py(z)} Z`} fill={mix('#243c42', '#3c527c', clamp(z / 5.5))} />)}
			<path d={`M${px(-34, 9)} ${hy + 30} L-260 1180 H2180 L${px(34, 9)} ${hy + 30} Z`} fill="#807d7a" />
			{Array.from({length: 26}, (_, i) => 0.36 + wrap(i * 0.25 - f * v, 6.5)).sort((a, b) => b - a).map((z, i) => <rect key={i} x={px(-330, z)} y={py(z)} width={660 / z} height={Math.max(2, 26 / z)} fill="#584030" />)}
			{[-1, 1].map((d) => <path key={d} d={`M${px(d * 218, 9)} ${py(9)} L${px(d * 218, 0.36)} ${py(0.36)} H${px(d * 246, 0.36)} L${px(d * 228, 9)} ${py(9)} Z`} fill="#d8dee8" />)}
			{sig ? <g><rect x={px(560, sz) - 12 / sz} y={py(sz) - 600 / sz} width={24 / sz} height={600 / sz} fill="#3a4050" /><rect x={px(560, sz) - 52 / sz} y={py(sz) - 690 / sz} width={104 / sz} height={210 / sz} rx={22 / sz} fill="#1c202a" /><circle data-flat cx={px(560, sz)} cy={py(sz) - (sig === 'red' ? 635 : 540) / sz} r={34 / sz} fill={col} /><circle cx={px(560, sz)} cy={py(sz) - (sig === 'red' ? 635 : 540) / sz} r={170 / sz} fill={sig === 'red' ? 'url(#gRed)' : 'url(#gGreen)'} /></g> : null}
			{Array.from({length: zs}, (_, i) => { const z = 1.7 + (i / zs) * 3.4 - f * 0.004; return {i, z: Math.max(0.95, z), x: (((i * 0.618) % 1) - 0.5) * (700 + 620 * (i / zs))}; }).sort((a, b) => b.z - a.z).map(({i, z, x}) => <RichWalker key={i} x={px(x, z)} y={py(z)} h={560 / z} frame={f} seed={i * 3 + s} flip={x > 0} crawl={false} eyes color={z > 2.8 ? '#46587c' : undefined} />)}
			<path d="M-200 -300 H2120 V1400 H-200 Z M96 70 Q100 40 140 40 H1780 Q1820 40 1824 70 L1860 800 H60 Z" fillRule="evenodd" fill="#3a4250" />
			<path data-flat d="M200 40 L480 40 L190 800 H70 Z M1150 40 H1230 L1060 560 V330 Z" fill="#dfeaff" opacity={0.07} />
			<path d="M-200 1400 V820 Q960 760 2120 820 V1400 Z" fill="#59616f" /><path d="M-200 842 Q960 782 2120 842 V866 Q960 806 -200 866 Z" fill="#8792a6" />
			{[420, 610, 1330, 1520].map((x, i) => <g key={x}><circle cx={x} cy={930} r={66} fill="#1d222c" /><circle data-flat cx={x} cy={930} r={54} fill="#f2e8cc" /><path data-flat d={`M${x} 930 L${x + 42 * Math.cos(2.6 + i + Math.sin(f / 20 + i) * 0.1)} ${930 - Math.abs(42 * Math.sin(1 + i * 0.7))}`} stroke="#c03428" strokeWidth={7} /></g>)}
			{[1680, 1740, 1800].map((x, i) => <circle key={x} data-flat cx={x} cy={930} r={17} fill={['#4ad07a', '#f0c040', '#ff5040'][(i + Math.floor(f / 18)) % 3]} />)}
			<g transform={`rotate(${p.stopped ? -34 : 24} 1130 960)`}><rect x={1114} y={800} width={32} height={170} fill="#aab4c4" /><rect x={1086} y={776} width={88} height={44} rx={20} fill="#c03a30" /></g>
			{people.map((w, i) => <Person key={i} x={i ? 1600 : 800} y={1700} s={1.45} f={f} l={w.look} pose={w.pose} mood={w.mood} item={w.item} flip={i > 0} seed={i * 5 + 2} />)}
		</Stage>
	);
};

const RIDERS: Look[] = [
	{skin: 'light', hair: 'blonde', style: 'long', outfit: 'coat', color: 'purple'}, {skin: 'dark', hair: 'black', style: 'short', outfit: 'shirt', color: 'teal', glasses: true},
	{skin: 'tan', hair: 'brown', style: 'short', outfit: 'hoodie', color: 'orange', beard: true}, {skin: 'brown', hair: 'grey', style: 'bun', outfit: 'cardigan', color: 'pink', age: 'old'},
	{skin: 'light', hair: 'brown', style: 'cap', outfit: 'vest', color: 'grey'},
];
/** Inside a carriage: three windows with the night going past, seats, people. zombies: outside the glass. sign: paint on a blanket. */
export const TrainCar: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const v = p.stopped || num(p.zombies, 0) ? 0 : 26;
	const light = str(p.light, 'on');
	const on = light === 'on' ? flicker(f, s, 0.98) : light === 'off' ? 0.12 : flicker(f, s, 0.72);
	const people = folk(p);
	const slots = [[960], [620, 1290], [420, 960, 1500], [330, 760, 1180, 1600]][Math.max(0, Math.min(3, people.length - 1))];
	const jig = v ? Math.sin(f / 4) * 2 : 0;
	const word = str(p.blanket, '');
	return (
		<Stage ambient={light === 'off' ? '#3c4874' : '#5a5668'} lamps={[...[330, 960, 1590].map((x) => ({x, y: 150, r: 800, c: '#ffe2b4', k: 0.85 * on, bloom: 0.12})), {x: 960, y: 620, r: 900, c: '#aebfee', k: 0.5, bloom: 0}]}>
			<g transform={`translate(0 ${jig})`}>
				<rect x={-200} y={-300} width={2320} height={1700} fill="#a8785a" />
				<rect x={-200} y={-300} width={2320} height={390} fill="#e4d6b8" />
				<rect x={-200} y={640} width={2320} height={22} fill="#e4d6b8" />
				{[330, 960, 1590].map((x, i) => (
					<g key={x}>
						<rect x={x - 256} y={154} width={512} height={432} rx={42} fill="#d8c8a4" />
						<clipPath id={`tw${i}`}><rect x={x - 232} y={178} width={464} height={384} rx={28} /></clipPath>
						<g clipPath={`url(#tw${i})`}>
							<rect data-flat x={x - 240} y={170} width={480} height={400} fill={p.dawn ? 'url(#burnSky)' : 'url(#richSky)'} />
							{Array.from({length: 9}, (_, k) => { const q = wrap(k * 260 + hash(k) * 120 - f * v * 0.5, 2340) - 210; return <path key={k} data-flat d={`M${q} 580 q30 ${-130 - hash(k + 3) * 120} 120 ${-130 - hash(k + 3) * 120} q100 0 140 ${130 + hash(k + 3) * 120} Z`} fill="#1e3044" />; })}
							{Array.from({length: 3}, (_, k) => <rect key={k} data-flat x={wrap(k * 900 - f * v * 1.6, 2700) - 300} y={170} width={22} height={400} fill="#121826" />)}
							{num(p.zombies, 0) ? [0, 1].map((k) => <RichWalker key={k} x={x - 110 + k * 220 + Math.sin(f / 25 + k + i) * 14} y={880} h={640} frame={f} seed={i * 4 + k + s} flip={k === 1} crawl={false} eyes />) : null}
							<rect data-flat x={x - 240} y={170} width={480} height={400} fill="url(#glass)" />
						</g>
						{p.laps ? Array.from({length: 24}, (_, k) => <path key={k} d={`M${x - 205 + (k % 12) * 36} ${440 + Math.floor(k / 12) * 54} v38`} stroke="#ffe9a8" strokeWidth={7} strokeLinecap="round" />) : null}
						<rect data-flat x={x - 130} y={64} width={260} height={30} rx={15} fill={mix('#5a5448', '#fff3d0', on)} />
					</g>
				))}
				<path d="M-200 118 H2120" stroke="#c89a3c" strokeWidth={12} />{Array.from({length: 11}, (_, i) => <g key={i} transform={`rotate(${Math.sin(f / 14 + i * 0.4) * (v ? 8 : 1)} ${60 + i * 180} 118)`}><path d={`M${60 + i * 180} 118 v52`} stroke="#4a3020" strokeWidth={8} /><circle cx={60 + i * 180} cy={188} r={20} fill="none" stroke="#e8dcc0" strokeWidth={8} /></g>)}
				<rect x={-200} y={960} width={2320} height={500} fill="#5c4a44" />
				<clipPath id="riders"><rect x={-200} y={-300} width={2320} height={1260} /></clipPath>
				<g clipPath="url(#riders)">{p.alone ? null : [70, 645, 1275, 1850].map((x, i) => (hash(i + s * 3 + 1) < 0.72 ? <Person key={x} x={x} y={1105} s={0.84} f={f} l={RIDERS[(i + s) % RIDERS.length]} mood={num(p.zombies, 0) ? 'scared' : 'calm'} seed={i * 7 + s} /> : null))}</g>
				{[70, 645, 1275, 1850].map((x) => <g key={x}><path d={`M${x - 130} 960 V650 Q${x - 130} 606 ${x - 86} 606 H${x + 86} Q${x + 130} 606 ${x + 130} 650 V960 Z`} fill="#3f7068" /><rect x={x - 146} y={800} width={292} height={74} rx={24} fill="#548a80" /></g>)}
			</g>
			{word ? <g><path d={`M420 210 Q960 250 1500 210 V640 Q960 ${680 + Math.sin(f / 14) * 10} 420 640 Z`} fill="#efe8d6" /><text x={960} y={520} textAnchor="middle" fontFamily={FONT} fontSize={Math.min(300, 1250 / word.length)} fill="#b8322a">{word}</text></g> : null}
			{people.map((w, i) => { const kid = w.look.age === 'child'; return <Person key={i} x={slots[i] ?? 960} y={kid ? 1085 : 1240} s={kid ? 0.95 : 1.05} f={f} l={w.look} pose={w.pose} mood={w.mood} item={w.item} flip={i > 0 && i >= people.length / 2} seed={i * 5 + 2} />; })}
			<Motes f={f} n={24} w={1920} h={1080} k={0.4} />
		</Stage>
	);
};

/** The signal box at Marsh Junction. sheet: the word hanging under its window; nell: she is at the window; wave; blink. */
export const SignalBox: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const word = str(p.sheet, '');
	const nell = p.nell as Who | undefined;
	const lit = p.dark ? 0.1 : p.blink ? (Math.floor(f / 11) % 4 < 2 && f > 20 ? 1 : 0.25) : 1;
	const zs = num(p.zombies, 0);
	return (
		<Stage ambient={p.dawn ? '#85708a' : '#43528a'} lamps={[{x: 1080, y: 320, r: 760, c: '#ffd08a', k: lit, bloom: 0.2}, {x: 560, y: 330, r: 420, c: p.red ? '#ff4030' : '#4cff8c', k: 0.9, bloom: 0.5}, {x: 960, y: 860, r: 900, ry: 420, c: '#a8baf0', k: 0.55, bloom: 0}]}>
			<Night f={f} horizon={700} dawn={!!p.dawn} sea seed={s + 8} />
			<rect x={-200} y={800} width={2320} height={600} fill="#47584c" />
			<path d="M-200 960 H2120 V1030 H-200 Z" fill="#7c7a78" />{Array.from({length: 19}, (_, i) => <rect key={i} x={-120 + i * 112} y={978} width={60} height={30} fill="#5b4332" />)}<rect x={-200} y={966} width={2320} height={13} fill="#c8d0dc" /><rect x={-200} y={1012} width={2320} height={15} fill="#dfe5ee" />
			<path d="M810 860 L850 500 M1350 860 L1310 500 M810 860 L1310 500 M1350 860 L850 500" stroke="#5b4634" strokeWidth={30} />
			<path d={Array.from({length: 9}, (_, i) => `M${1370 + i * 44} ${510 + i * 39} h60`).join(' ')} stroke="#8a6a4c" strokeWidth={17} /><path d="M1350 400 L1770 776 M1360 510 L1780 880" stroke="#6b5038" strokeWidth={14} />
			<rect x={770} y={170} width={620} height={350} fill="#8a4a3c" />{Array.from({length: 8}, (_, i) => <rect key={i} x={770} y={440 + i * 11} width={620} height={4} fill="#5f3028" />)}
			<path d="M720 180 L820 60 H1340 L1440 180 Z" fill="#4a5668" /><rect x={720} y={172} width={720} height={20} fill="#dcd2b8" />
			<clipPath id="boxwin"><rect x={810} y={214} width={540} height={210} /></clipPath>
			<rect x={796} y={200} width={568} height={238} fill="#dcd2b8" />
			<rect data-flat x={810} y={214} width={540} height={210} fill={mix('#1b2340', '#ffcf80', lit)} />
			<g clipPath="url(#boxwin)">{[850, 900, 1250, 1300].map((x, i) => <rect key={x} x={x} y={330} width={13} height={110} fill={['#a8342c', '#3f67a8', '#a8342c', '#e0b040'][i]} />)}{nell ? <Person x={1080} y={650} s={0.5} f={f} l={nell.look} pose={nell.pose ?? 'reach'} mood={nell.mood ?? 'calm'} item={nell.item} /> : null}</g>
			<path d="M990 214 V424 M1170 214 V424" stroke="#dcd2b8" strokeWidth={10} />
			<rect x={920} y={124} width={320} height={56} fill="#2f5a48" /><text x={1080} y={166} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#f6efd8">{str(p.name, 'MARSH JCT')}</text>
			{word ? <g><path d={`M800 446 Q1080 462 1360 446 V${690 + Math.sin(f / 15) * 8} Q1080 ${716 + Math.sin(f / 12) * 12} 800 ${690 - Math.sin(f / 15) * 8} Z`} fill="#f2ecdc" /><text x={1080} y={634} textAnchor="middle" fontFamily={FONT} fontSize={Math.min(180, 620 / word.length)} fill="#1f2a4a">{word}</text></g> : null}
			<rect x={548} y={300} width={24} height={680} fill="#3a4050" /><rect x={510} y={230} width={100} height={210} rx={22} fill="#1c202a" /><circle data-flat cx={560} cy={p.red ? 284 : 380} r={32} fill={p.red ? '#ff4030' : '#4cff8c'} />
			{Array.from({length: zs}, (_, i) => <RichWalker key={i} x={130 + ((i * 397) % 1660) + Math.sin(f / 60 + i) * 30} y={900 + hash(i + 2) * 160} h={300 + hash(i + 2) * 90} frame={f} seed={i * 3 + s} flip={i % 2 === 0} crawl={false} eyes />)}
		</Stage>
	);
};

/** Inside the signal box: the row of levers. tied: a tie holds the red one down. */
export const Levers: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const people = folk(p);
	return (
		<Stage ambient="#4c4a66" lamps={[{x: 960, y: 180, r: 1100, c: '#ffd89a', k: 0.95, bloom: 0.12}, {x: 960, y: 760, r: 800, c: '#a8b8ee', k: 0.45, bloom: 0}]}>
			<rect x={-200} y={-300} width={2320} height={1300} fill="#7a6248" />
			{Array.from({length: 15}, (_, i) => <rect key={i} x={-100 + i * 150} y={-300} width={6} height={1200} fill="#55402c" />)}
			<rect x={180} y={90} width={1560} height={400} fill="#dcd2b8" />{[0, 1, 2].map((i) => <rect key={i} data-flat x={204 + i * 512} y={114} width={488} height={352} fill="url(#richSky)" />)}
			{num(p.zombies, 0) ? null : <circle data-flat cx={1500} cy={210} r={36} fill="#f4efdc" />}
			<rect x={-200} y={880} width={2320} height={500} fill="#5a4432" /><rect x={120} y={820} width={1680} height={84} fill="#39404e" />
			{Array.from({length: 11}, (_, i) => { const x = 210 + i * 150; const hot = i === 5; return <g key={i} transform={`rotate(${hot ? 24 : hash(i) < 0.3 ? 14 : -7} ${x} 860)`}><rect x={x - 13} y={500} width={26} height={360} fill={['#a8342c', '#3f67a8', '#e0b040', '#4a4f5c'][hot ? 0 : (i * 3 + 1) % 4]} /><rect x={x - 11} y={430} width={22} height={90} rx={10} fill="#dfe5ee" /></g>; })}
			{people.map((w, i) => <Person key={i} x={[800, 1450][i] ?? 960} y={1240} s={1.08} f={f} l={w.look} pose={w.pose} mood={w.mood} item={w.item} flip={i > 0} seed={i * 5 + s} />)}
			{p.tied ? <g><path d="M1106 540 Q1180 660 1110 840 M1096 560 Q1010 700 1084 840" stroke="#3f67a8" strokeWidth={26} fill="none" /><circle cx={1100} cy={556} r={30} fill="#3f67a8" /><path d="M1100 560 l66 110 l-46 24 Z" fill="#54a" /></g> : null}
		</Stage>
	);
};

/** The fuel gauge. level 0..1 */
export const Gauge: React.FC<SceneProps> = ({p, f}) => {
	const k = num(p.level, 0.2);
	const a = lerp(-120, 120, k) + Math.sin(f / 9) * 1.6;
	return (
		<Stage ambient="#4a4c68" lamps={[{x: 960, y: 500, r: 900, c: '#ffe0a8', k: 1, bloom: 0.08}]}>
			<rect x={-200} y={-300} width={2320} height={1700} fill="#59616f" />{[120, 1800].map((x) => [110, 960].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={26} fill="#8792a6" />))}
			<circle cx={960} cy={540} r={440} fill="#1d222c" /><circle data-flat cx={960} cy={540} r={394} fill="#f2e8cc" />
			{Array.from({length: 13}, (_, i) => <path key={i} transform={`rotate(${-120 + i * 20} 960 540)`} d="M960 176 V236" stroke={i < 3 ? '#c03428' : '#2a2620'} strokeWidth={i % 3 ? 10 : 20} />)}
			<text x={690} y={790} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#c03428">E</text><text x={1230} y={790} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#2a2620">F</text><text x={960} y={720} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#2a2620">FUEL</text>
			<g transform={`rotate(${a} 960 540)`}><path d="M944 600 L954 210 H966 L976 600 Z" fill="#c03428" /></g><circle cx={960} cy={540} r={46} fill="#2a2e38" />
			<path data-flat d="M700 230 Q960 90 1210 240 Q960 190 700 230 Z" fill="#ffffff" opacity={0.25} />
		</Stage>
	);
};
