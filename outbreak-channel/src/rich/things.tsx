import React from 'react';
import {Grunge, Lights, Mat, Motes, SceneProps, Svg, W, H, hash, list, mix, str} from './kit';
import {RichItem} from './closeup';

// One important thing, large: what the sentence is about (the key, the note, the book...). Also what people hold.
const NEW = new Set(['book', 'key', 'note', 'padlock', 'photo', 'tape', 'bell', 'badge', 'clock', 'phone', 'lantern', 'crowbar', 'matches', 'cup', 'bag', 'box', 'toy', 'mask']);
const hand = 'Permanent Marker, cursive';
const shape = (name: string, f: number, lines: string[]): React.ReactNode => {
	const one = lines[0] ?? '';
	switch (name) {
		case 'book':
			return <g><path d="M-96 -124 H84 Q100 -124 100 -108 V116 H-96 Z" fill="#8a3a34" /><path d="M-90 104 H96 V126 H-84 Q-98 120 -90 104 Z" fill="#efe6cc" /><rect x={-96} y={-124} width={28} height={250} fill="#5f2422" /><rect x={-48} y={-84} width={128} height={74} fill="#e8d8a8" /><path d="M-48 30 H80 M-48 54 H56" stroke="#d8b45c" strokeWidth={7} /><text x={16} y={-36} textAnchor="middle" fontFamily="Special Elite, monospace" fontSize={one.length > 8 ? 19 : 28} fill="#3a2418">{one}</text></g>;
		case 'key':
			return <g transform="rotate(-24)"><circle cx={-92} cy={0} r={46} fill="none" stroke="#e0b850" strokeWidth={22} /><path d="M-46 -12 H142 V12 H124 V46 H100 V12 H84 V34 H62 V12 H-46 Z" fill="#e0b850" /><path d="M-40 -6 H136" stroke="#fff2c0" strokeWidth={5} />{one ? <g transform="translate(-92 84)"><path d="M0 -44 V-22" stroke="#d8d0c0" strokeWidth={5} /><rect x={-66} y={-24} width={132} height={58} rx={10} fill="#f2e8cc" /><text y={17} textAnchor="middle" fontFamily={hand} fontSize={one.length > 7 ? 22 : 32} fill="#a8281c">{one}</text></g> : null}</g>;
		case 'note':
			return <g transform="rotate(-4)"><path d="M-120 -140 L112 -146 L124 136 L60 146 L-114 140 Z" fill="#f4ecd2" /><path d="M-106 -76 H112 M-106 -28 H114 M-106 20 H116 M-106 68 H118" stroke="#a9bcd8" strokeWidth={3} />{lines.slice(0, 4).map((t, i) => <text key={i} x={-98} y={-84 + i * 48} fontFamily={hand} fontSize={Math.min(34, 380 / Math.max(8, t.length))} fill="#33261e">{t}</text>)}<path d="M60 146 L70 106 L124 136 Z" fill="#cfc3a0" /></g>;
		case 'padlock':
			return <g><path d="M-52 -20 V-74 C-52 -142 52 -142 52 -74 V-20" stroke="#c9d2df" strokeWidth={26} fill="none" /><rect x={-92} y={-30} width={184} height={152} rx={20} fill="#c89a3c" /><path d="M-76 -10 H76" stroke="#ffe6a0" strokeWidth={7} /><circle data-flat cx={0} cy={36} r={20} fill="#2a1c0c" /><path data-flat d="M-9 42 H9 L14 86 H-14 Z" fill="#2a1c0c" /></g>;
		case 'photo':
			return <g transform="rotate(5)"><rect x={-112} y={-130} width={224} height={264} fill="#f6f1e4" /><rect x={-94} y={-112} width={188} height={184} fill="#7fa7b4" /><path d="M-94 40 Q0 8 94 40 V72 H-94 Z" fill="#6d9460" /><circle cx={-32} cy={-26} r={26} fill="#c99770" /><path d="M-74 72 C-74 14 10 14 10 72 Z" fill="#a84c4c" /><path d="M-60 -24 C-60 -66 -4 -66 -4 -24 C-16 -42 -48 -42 -60 -24 Z" fill="#4a2c1c" /><circle cx={42} cy={6} r={20} fill="#c99770" /><path d="M12 72 C12 30 72 30 72 72 Z" fill="#d8a840" /><path d="M21 6 C21 -26 63 -26 63 6 C52 -8 32 -8 21 6 Z" fill="#4a2c1c" /><text y={112} textAnchor="middle" fontFamily={hand} fontSize={28} fill="#33261e">{one}</text></g>;
		case 'tape':
			return <g><rect x={-140} y={-88} width={280} height={180} rx={16} fill="#3a4050" /><rect x={-118} y={-70} width={236} height={104} rx={8} fill="#efe4c4" /><text y={-38} textAnchor="middle" fontFamily={hand} fontSize={28} fill="#a8281c">{one}</text><rect x={-72} y={-22} width={144} height={46} rx={22} fill="#2a2e3a" />{[-46, 46].map((x) => <g key={x} transform={`translate(${x} 1) rotate(${f * 5})`}><circle r={18} fill="#e8ecf2" /><path d="M-18 0 H18 M0 -18 V18" stroke="#3a4050" strokeWidth={7} /></g>)}<path d="M-76 92 L-62 50 H62 L76 92 Z" fill="#59617a" /></g>;
		case 'bell':
			return <g transform={`rotate(${Math.sin(f / 3) * 3})`}><path d="M-112 62 C-112 -70 112 -70 112 62 Z" fill="#e0b850" /><rect x={-126} y={62} width={252} height={26} rx={12} fill="#6e4a2a" /><rect x={-12} y={-66} width={24} height={34} rx={8} fill="#c89a3c" /><path d="M-82 40 C-78 -16 -50 -32 -22 -36" stroke="#fff6d0" strokeWidth={10} fill="none" strokeLinecap="round" /></g>;
		case 'badge':
			return <g><path d="M-26 -140 L0 -84 L26 -140" stroke="#3f67a8" strokeWidth={14} fill="none" /><rect x={-92} y={-86} width={184} height={222} rx={16} fill="#f0f2f4" /><rect x={-92} y={-86} width={184} height={46} rx={14} fill="#3f67a8" /><circle cx={0} cy={6} r={27} fill="#c99770" /><path d="M-44 76 C-44 24 44 24 44 76 Z" fill="#5a6f8c" /><text y={114} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={one.length > 9 ? 18 : 26} fill="#26304a">{one}</text></g>;
		case 'clock':
			return <g><circle r={126} fill="#6e4a2a" /><circle r={106} fill="#f4eedc" />{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -94 V-76" stroke="#33261e" strokeWidth={7} transform={`rotate(${i * 30})`} />)}<path d="M0 8 L-34 -44" stroke="#1c1a16" strokeWidth={12} strokeLinecap="round" /><path d="M0 12 V-76" stroke="#1c1a16" strokeWidth={8} strokeLinecap="round" /><path d="M0 18 V-84" stroke="#d8382a" strokeWidth={4} transform={`rotate(${Math.floor(f / 30) * 6})`} /><circle r={10} fill="#1c1a16" /></g>;
		case 'phone':
			return <g transform={`rotate(${Math.sin(f * 1.4) * 1.6})`}><rect x={-74} y={-142} width={148} height={284} rx={22} fill="#262b38" /><rect data-flat x={-62} y={-122} width={124} height={240} rx={8} fill="#86b8f0" /><text data-flat y={-46} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={one.length > 7 ? 18 : 28} fill="#0e1c38">{one || 'CALLING'}</text><circle data-flat cx={-30} cy={62} r={20} fill="#e0463a" /><circle data-flat cx={30} cy={62} r={20} fill="#3aa860" /></g>;
		case 'lantern':
			return <g><circle r={190} fill="url(#gWarm)" opacity={0.8 + 0.1 * Math.sin(f / 4)} /><path d="M-52 -84 C-52 -150 52 -150 52 -84" stroke="#59617a" strokeWidth={9} fill="none" /><rect x={-58} y={-92} width={116} height={28} rx={8} fill="#8a2f28" /><path d="M-48 -64 H48 L60 72 H-60 Z" fill="#ffe0a0" opacity={0.7} /><path data-flat d={`M0 ${-26 - Math.sin(f / 3) * 6} q24 42 0 78 q-24 -36 0 -78 Z`} fill="#ff9a34" /><path d="M-48 -64 L-60 72 M48 -64 L60 72 M0 -64 V72" stroke="#59617a" strokeWidth={6} /><rect x={-72} y={70} width={144} height={42} rx={10} fill="#8a2f28" /></g>;
		case 'crowbar':
			return <g transform="rotate(-38)"><path d="M-150 30 C-168 -14 -142 -36 -112 -14 H150 L172 -32 M-150 30 L-136 42" stroke="#a83a30" strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-100 -20 H140" stroke="#e88a78" strokeWidth={5} /></g>;
		case 'matches':
			return <g><rect x={-122} y={-48} width={220} height={120} rx={6} fill="#c8a060" /><rect x={-122} y={-48} width={150} height={120} fill="#b8443c" /><path d="M-122 52 H98" stroke="#4a3428" strokeWidth={18} /><path d="M70 -20 L140 -104" stroke="#e8d0a0" strokeWidth={10} /><circle cx={142} cy={-112} r={70} fill="url(#gWarm)" /><path data-flat d={`M142 ${-162 + Math.sin(f / 3) * 5} q26 40 0 66 q-26 -26 0 -66 Z`} fill="#ff9a34" /></g>;
		case 'cup':
			return <g><path d="M62 -36 C130 -40 124 60 54 52" stroke="#d8d8d2" strokeWidth={18} fill="none" /><path d="M-78 -64 H74 L60 104 H-62 Z" fill="#e8e6de" /><ellipse cx={-2} cy={-64} rx={76} ry={18} fill="#4a2c1c" />{[-28, 14].map((x) => <path key={x} d={`M${x} -92 q${12 * Math.sin(f / 14 + x)} -26 0 -52`} stroke="#fff" strokeWidth={8} opacity={0.35} fill="none" />)}</g>;
		case 'bag':
			return <g><path d="M-58 -52 C-58 -130 58 -130 58 -52" stroke="#5a3a24" strokeWidth={16} fill="none" /><path d="M-130 -46 H130 L116 110 H-116 Z" fill="#8a5a38" /><path d="M-130 -46 H130 L122 6 H-122 Z" fill="#a06c44" /><rect x={-22} y={-20} width={44} height={40} rx={6} fill="#e0b850" /></g>;
		case 'box':
			return <g><path d="M-130 -56 H130 V110 H-130 Z" fill="#b98a58" /><path d="M-130 -56 L-96 -100 H96 L130 -56 Z" fill="#d2a672" /><rect x={-22} y={-100} width={44} height={210} fill="#e4cfa0" /><text x={0} y={64} textAnchor="middle" fontFamily={hand} fontSize={34} fill="#4a2c1c">{one}</text></g>;
		case 'toy':
			return <g fill="#b07a48"><circle cx={-50} cy={-106} r={26} /><circle cx={50} cy={-106} r={26} /><ellipse cx={-76} cy={28} rx={26} ry={46} /><ellipse cx={76} cy={28} rx={26} ry={46} /><ellipse cx={-44} cy={112} rx={36} ry={28} /><ellipse cx={44} cy={112} rx={36} ry={28} /><ellipse cx={0} cy={42} rx={72} ry={80} /><circle cx={0} cy={-64} r={64} /><ellipse cx={0} cy={-44} rx={28} ry={22} fill="#e0bc8c" /><circle data-flat cx={-24} cy={-78} r={8} fill="#1c1a16" /><circle data-flat cx={24} cy={-78} r={8} fill="#1c1a16" /><ellipse data-flat cx={0} cy={-52} rx={9} ry={7} fill="#1c1a16" /></g>;
		default: // mask
			return <g><path d="M-112 -60 C-60 -90 60 -90 112 -60 L100 46 C60 100 -60 100 -100 46 Z" fill="#a8d0d8" /><path d="M-100 -24 H102 M-98 10 H98 M-88 44 H88" stroke="#6a9aa8" strokeWidth={5} /><path d="M-112 -56 C-170 -40 -168 30 -102 40 M112 -56 C170 -40 168 30 102 40" stroke="#e8f0f2" strokeWidth={7} fill="none" /></g>;
	}
};
export const Thing: React.FC<{name: string; f: number; lines?: string[]}> = ({name, f, lines = []}) =>
	NEW.has(name) ? <Mat dir="left">{shape(name, f, lines)}</Mat> : <Mat dir="left">{(RichItem as (q: {name: string; f?: number}) => React.ReactNode)({name, f})}</Mat>;

const TOPS: Record<string, [string, string]> = {wood: ['#a0744a', '#5f3e22'], metal: ['#8d99ab', '#566275'], stone: ['#a7a195', '#6c675e'], cloth: ['#7c4a52', '#4f2c34']};
export const Item: React.FC<SceneProps> = ({p, f, s = 0}) => {
	const on = str(p.on, 'wood');
	const [a, b] = TOPS[on] ?? TOPS.wood;
	const t = Math.min(1, f / 9);
	const k = 1 - (1 - t) ** 3;
	const glow = str(p.item, '') === 'lantern' || str(p.item, '') === 'candle';
	return (
		<>
			<Svg>
				{on === 'wood' ? Array.from({length: 9}, (_, i) => <g key={i}><rect y={i * 216} width={W} height={214} fill={mix(a, b, hash(i + s) * 0.4)} /><path d={`M0 ${i * 216 + 60} q300 ${30 - hash(i) * 50} 600 4 t480 -8 M0 ${i * 216 + 150} q280 -16 560 6 t520 0`} stroke={b} strokeWidth={4} fill="none" opacity={0.5} /><path d={`M0 ${i * 216 + 213} H${W}`} stroke={b} strokeWidth={8} /></g>) : <rect width={W} height={H} fill={a} />}
				{on === 'metal' ? Array.from({length: 24}, (_, i) => <circle key={i} cx={90 + (i % 4) * 300} cy={100 + Math.floor(i / 4) * 340} r={12} fill={b} />) : null}
				{on === 'metal' ? <path d={Array.from({length: 6}, (_, i) => `M0 ${270 + i * 340} H${W}`).join(' ')} stroke={b} strokeWidth={6} /> : null}
				{on === 'stone' ? <path d={Array.from({length: 8}, (_, i) => `M0 ${i * 250} H${W} M${i % 2 ? 300 : 560} ${i * 250} v250 M${i % 2 ? 820 : 1000} ${i * 250} v250`).join(' ')} stroke={b} strokeWidth={9} fill="none" /> : null}
				{on === 'cloth' ? Array.from({length: 7}, (_, i) => <path key={i} d={`M${i * 190 - 60} 0 q${60 + hash(i) * 80} 900 ${-20 + hash(i + 4) * 90} 1920`} stroke={b} strokeWidth={26} fill="none" opacity={0.4} />) : null}
				<ellipse cx={580} cy={1010} rx={400} ry={130} fill="url(#gDark)" />
				<g transform={`translate(540 ${790 - (1 - k) * 90}) rotate(${(1 - k) * 7}) scale(${2.5 * (0.86 + 0.14 * k)})`}><Thing name={str(p.item, 'key')} f={f} lines={list(p.lines)} /></g>
				<Motes f={f} n={30} k={0.5} />
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient="#3c4066" lamps={[{x: 540 + Math.sin(f / 30) * 30, y: 800, r: 880, c: glow ? '#ffc070' : '#ffdcae', k: 1, bloom: 0.06}]} vignette={0.5} />
		</>
	);
};
