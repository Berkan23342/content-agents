import React from 'react';
import {Grunge, H, Lights, Mat, Motes, SceneProps, Svg, W, clamp, down, flicker, hash, limb, list, num, str} from './kit';

// Things seen close: the phone in a hand, the old radio, the supplies on the floor.
export const Phone: React.FC<SceneProps> = ({p, f}) => {
	const screen = str(p.screen, 'alert');
	const lines = list(p.lines);
	const battery = num(p.battery, 40);
	const alert = screen === 'alert';
	const glow = alert ? '#ff6a5a' : '#9fc0ff';
	const pulse = 0.5 + 0.5 * Math.sin(f / 5);
	const buzz = alert && f < 40 ? Math.sin(f * 2.4) * 4 * (1 - f / 40) : 0;
	const drift = Math.sin(f / 26) * 7;
	const skin = '#c98e6c';
	const at = (i: number, a: number, b: number) => clamp((f - a - i * b) / 8);
	const finger = (y: number, k: number) => (
		<g key={y}>
			<path d={limb(930, y + 26, 826, y, 92 * k, 82 * k)} fill={skin} />
			<path d={limb(832, y, 806, y - 2, 82 * k, 70 * k)} fill={skin} />
			<path d={`M870 ${y - 34 * k} q-8 ${34 * k} 0 ${66 * k}`} stroke={down(skin, 0.4)} strokeWidth={4} fill="none" opacity={0.6} />
			<ellipse cx={792} cy={y - 4} rx={17} ry={22 * k} fill="#f0c4a8" />
		</g>
	);
	return (
		<>
			<Svg>
				<rect width={W} height={H} fill="#5b6684" />
				{Array.from({length: 12}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 5) * H} r={60 + hash(i + 9) * 130} fill={i % 3 ? 'url(#gCool)' : 'url(#gWarm)'} opacity={0.3 + 0.2 * Math.sin(f / 30 + i)} />)}
			</Svg>
			<Lights ambient="#1c2440" lamps={[{x: 540, y: 900, r: 1000, c: glow, k: alert ? 0.45 + 0.3 * pulse : 0.6, bloom: 0.12}]} />
			<div style={{position: 'absolute', inset: 0, transform: `translate(${buzz}px, ${drift}px) rotate(${Math.sin(f / 40) * 0.8}deg)`}}>
				<svg width={W} height={H + 60} viewBox={`0 0 ${W} ${H + 60}`} style={{position: 'absolute', inset: 0}}>
					<Mat dir="left">
						<path d="M300 1980 C250 1800 330 1660 420 1560 L800 1560 C900 1640 960 1780 930 1980 Z" fill={skin} />
						<path d="M230 2000 C220 1900 260 1840 300 1810 L960 1810 C1000 1860 1010 1920 1000 2000 Z" fill="#4a5c84" />
						<path d="M250 1880 H990" stroke="#33436a" strokeWidth={8} />
					</Mat>
				</svg>
				<div style={{position: 'absolute', left: 246, top: 322, width: 588, height: 1256, borderRadius: 88, background: 'linear-gradient(120deg, #aab4c8 0%, #4a5470 18%, #232a3e 50%, #6b7690 84%, #c4ccdc 100%)', boxShadow: `0 40px 90px rgba(0,0,0,0.65), 0 0 180px ${alert ? `rgba(255,80,60,${0.25 + 0.3 * pulse})` : 'rgba(140,175,255,0.4)'}`}} />
				<div style={{position: 'absolute', left: 258, top: 334, width: 564, height: 1232, borderRadius: 78, background: '#05070d'}} />
				<div style={{position: 'absolute', left: 276, top: 352, width: 528, height: 1196, borderRadius: 62, overflow: 'hidden', background: alert ? 'radial-gradient(circle at 50% 30%, #5a1a20 0%, #1c0a12 70%)' : 'linear-gradient(170deg, #26365e 0%, #131b33 50%, #1f1c3c 100%)', fontFamily: 'Inter, sans-serif'}}>
					<div style={{position: 'absolute', left: 184, top: 20, width: 160, height: 42, borderRadius: 24, background: '#04050a'}} />
					<div style={{display: 'flex', justifyContent: 'space-between', padding: '24px 40px', color: '#eef3ff', fontSize: 30, fontWeight: 800}}>
						<span>{screen === 'nosignal' || screen === 'battery' ? 'No SIM' : '03:12'}</span>
						<span style={{color: battery <= 20 ? '#ff6a5a' : '#eef3ff'}}>{battery}%</span>
					</div>
					{alert ? (
						<div style={{margin: '60px 24px 0', borderRadius: 40, padding: '38px 34px', background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,140,120,0.6)', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 24px 50px rgba(0,0,0,0.45), 0 0 ${40 + 50 * pulse}px rgba(255,70,50,0.5)`}}>
							<svg width={130} height={118} viewBox="0 0 130 118" style={{display: 'block', margin: '0 auto 22px', transform: `scale(${1 + 0.08 * pulse})`}}><path d="M65 8 L124 110 H6 Z" fill="#ffb03a" stroke="#fff2c8" strokeWidth={6} strokeLinejoin="round" /><path d="M65 42 V76" stroke="#3a1408" strokeWidth={13} strokeLinecap="round" /><circle cx={65} cy={95} r={7.5} fill="#3a1408" /></svg>
							<div style={{color: '#ffd8cc', fontSize: 42, fontWeight: 800, letterSpacing: 1, textAlign: 'center'}}>EMERGENCY ALERT</div>
							{lines.map((l, i) => <div key={i} style={{color: '#ffffff', fontSize: 40, fontWeight: 800, lineHeight: 1.28, marginTop: 24, opacity: at(i, 10, 12), transform: `translateY(${(1 - at(i, 10, 12)) * 20}px)`}}>{l}</div>)}
						</div>
					) : null}
					{screen === 'message' ? (
						<div style={{padding: '20px 24px'}}>
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 36}}>
								<div style={{width: 104, height: 104, borderRadius: 52, background: 'linear-gradient(140deg, #ffb48a, #b0569a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 20px rgba(0,0,0,0.4)'}}>{(lines[0] ?? '?').slice(0, 1).toUpperCase()}</div>
								<div style={{color: '#dfe8ff', fontSize: 34, fontWeight: 800, marginTop: 12}}>{lines[0] ?? ''}</div>
							</div>
							{lines.slice(1).map((l, i) => <div key={i} style={{background: 'linear-gradient(170deg, #5a6d9c, #3c4c78)', color: '#ffffff', fontSize: 39, fontWeight: 800, lineHeight: 1.22, borderRadius: '34px 34px 34px 10px', padding: '22px 30px', margin: '18px 50px 18px 0', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 10px 22px rgba(0,0,0,0.35)', opacity: at(i, 8, 14), transform: `scale(${0.8 + 0.2 * at(i, 8, 14)})`, transformOrigin: '0 100%'}}>{l}</div>)}
							<div style={{display: 'inline-flex', gap: 12, background: '#3c4c78', borderRadius: 30, padding: '20px 26px', marginTop: 6}}>{[0, 1, 2].map((i) => <span key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#dfe8ff', opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f / 5 - i))}} />)}</div>
						</div>
					) : null}
					{screen === 'nosignal' || screen === 'battery' ? (
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 230, color: '#eef3ff'}}>
							{screen === 'nosignal' ? (
								<svg width={260} height={220} viewBox="0 0 260 220">{[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 58} y={160 - i * 44} width={42} height={44 + i * 44} rx={10} fill="#7d8db8" opacity={0.35 + 0.35 * Math.max(0, Math.sin(f / 7 - i * 0.7))} />)}<circle cx={196} cy={70} r={56} fill="#e0402f" /><path d="M172 46 L220 94 M220 46 L172 94" stroke="#fff" strokeWidth={15} strokeLinecap="round" /></svg>
							) : (
								<svg width={330} height={180} viewBox="0 0 330 180"><rect x={10} y={14} width={276} height={150} rx={34} fill="rgba(255,255,255,0.08)" stroke="#eef3ff" strokeWidth={11} /><rect x={292} y={62} width={26} height={54} rx={10} fill="#eef3ff" /><rect x={30} y={34} width={Math.max(16, (236 * battery) / 100)} height={110} rx={18} fill={battery <= 20 ? '#ff4a38' : '#5fe08a'} opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 10))} /></svg>
							)}
							<div style={{fontSize: 44, fontWeight: 800, marginTop: 40, textAlign: 'center', padding: '0 40px'}}>{lines[0] ?? (screen === 'nosignal' ? 'Searching...' : 'Battery low')}</div>
						</div>
					) : null}
					<div style={{position: 'absolute', left: 164, bottom: 18, width: 200, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.7)'}} />
					<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(118deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 26%, rgba(255,255,255,0) 27%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.07) 61%, rgba(255,255,255,0) 82%)'}} />
				</div>
				<svg width={W} height={H + 60} viewBox={`0 0 ${W} ${H + 60}`} style={{position: 'absolute', inset: 0}}>
					<Mat dir="right">
						<path d="M120 1990 C130 1760 170 1560 214 1420 C230 1330 262 1236 306 1186 C340 1150 392 1176 380 1232 C366 1300 340 1360 338 1420 C330 1540 380 1640 470 1720 L420 1990 Z" fill={skin} />
						<path d="M322 1196 C346 1170 384 1186 374 1230 C366 1262 334 1262 318 1240 Z" fill="#f0c4a8" />
						<path d="M96 1850 C200 1800 420 1800 500 1850 L520 1990 H80 Z" fill="#4a5c84" /><path d="M92 1872 C200 1824 420 1824 506 1872" stroke="#33436a" strokeWidth={8} fill="none" />
						<path d="M250 1400 q40 18 84 8 M240 1440 q40 16 90 8" stroke={down(skin, 0.35)} strokeWidth={5} fill="none" opacity={0.7} />
						{[[1120, 1], [1240, 1.04], [1362, 1], [1476, 0.84]].map(([y, k]) => finger(y, k))}
					</Mat>
					<Motes f={f} n={18} k={0.35} c={glow} />
				</svg>
			</div>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 760px 1240px at 540px 900px, rgba(0,0,0,0) 50%, rgba(0,0,8,0.6) 100%)'}} />
		</>
	);
};

const RADIOS = [['#8a5a3a', '#a87048'], ['#b8392f', '#d04a3c'], ['#5a7a4c', '#6c8f5a'], ['#6d7688', '#8791a4']];
export const Radio: React.FC<SceneProps> = ({p, f, place = 0}) => {
	const [shell, face] = RADIOS[place % RADIOS.length];
	const voice = str(p.mode, 'static') === 'voice';
	const needle = voice ? 470 : 420 + Math.sin(f / 6) * 50 + Math.sin(f / 2.3) * 12;
	const dial = voice ? 1 : 0.55 + 0.45 * flicker(f, 9, 0.8);
	const amp = (i: number) => (voice ? 0.25 + 0.75 * Math.abs(Math.sin(f / 3.1 + i * 1.3) * Math.sin(f / 7 + i * 0.6)) : hash(i + Math.floor(f / 2)) * 0.9);
	const bump = voice ? Math.abs(Math.sin(f / 4)) * 0.012 : 0;
	return (
		<>
			<Svg>
				<rect width={W} height={1240} fill="#6b7694" />
				{Array.from({length: 9}, (_, i) => <path key={i} d={`M${i * 136} 0 V1240`} stroke="#5a6482" strokeWidth={50} opacity={0.4} />)}
				<g><rect x={90} y={210} width={300} height={390} fill="#8a6440" /><rect x={114} y={234} width={252} height={342} fill="#c4d0e4" /><path d="M114 576 V470 L190 370 L250 440 L300 390 L366 470 V576 Z" fill="#6f86a8" /><rect x={700} y={330} width={310} height={26} fill="#8a6440" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={716 + i * 38} y={330 - 120 - hash(i) * 40} width={31} height={120 + hash(i) * 40} fill={['#a84a44', '#4a7a9a', '#c49a4a', '#5a8a5c', '#8a6a9a', '#c8b89a', '#4a5a7a'][i]} />)}</g>
				<rect y={1240} width={W} height={680} fill="#a06c42" />
				{Array.from({length: 6}, (_, i) => <path key={i} d={`M0 ${1270 + (i / 6) ** 1.4 * 640} q400 ${14 + i * 4} ${W} -4`} stroke="#6e4626" strokeWidth={4 + i * 2} fill="none" opacity={0.6} />)}
				<rect y={1232} width={W} height={18} fill="#d09a64" />
				<ellipse cx={540} cy={1262} rx={520} ry={50} fill="url(#gDark)" />
				<g transform={`translate(540 970) scale(${1 + bump}) translate(-540 -970)`}>
					<path d={`M880 720 L${1000 + Math.sin(f / 30) * 6} 330`} stroke="#eef2f8" strokeWidth={10} strokeLinecap="round" /><circle cx={1000 + Math.sin(f / 30) * 6} cy={328} r={11} fill="#ffffff" />
					<path d="M300 700 Q540 520 780 700" stroke={down(shell, 0.4)} strokeWidth={34} fill="none" /><path d="M306 690 Q540 520 774 690" stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.3} />
					<rect x={134} y={700} width={812} height={548} rx={64} fill={shell} />
					<rect x={160} y={724} width={760} height={498} rx={46} fill={face} />
					<path d="M206 740 H870" stroke="#ffffff" strokeWidth={8} opacity={0.4} strokeLinecap="round" />
					<circle cx={370} cy={990} r={196} fill={down(shell, 0.55)} /><circle cx={370} cy={990} r={180} fill="#3a322e" />
					{Array.from({length: 13}, (_, r) => Array.from({length: 13}, (_, c) => { const x = 370 + (c - 6) * 27; const y = 990 + (r - 6) * 27; const d = Math.hypot(x - 370, y - 990); return d < 168 ? <circle key={`${r}${c}`} data-flat cx={x} cy={y} r={7.5 + (voice ? Math.sin(f / 2 - d / 30) * 1.6 : 0)} fill="#0e0b0a" /> : null; }))}
					<circle cx={370} cy={990} r={188} fill="none" stroke="#e9c66c" strokeWidth={9} />
					<rect x={574} y={770} width={330} height={176} rx={20} fill={down(shell, 0.6)} />
					<rect data-flat x={588} y={784} width={302} height={148} rx={12} fill="#ffc45a" opacity={0.35 + 0.65 * dial} />
					{Array.from({length: 13}, (_, i) => <rect key={i} data-flat x={602 + i * 22.6} y={798} width={4} height={i % 3 ? 22 : 38} fill="#4a2c0c" />)}
					{['88', '94', '100', '106'].map((t, i) => <text key={t} x={616 + i * 78} y={862} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={24} fill="#4a2c0c">{t}</text>)}
					{Array.from({length: 18}, (_, i) => <rect key={`a${i}`} data-flat x={604 + i * 15.6} y={918 - amp(i) * 38} width={9} height={amp(i) * 38 + 3} fill="#a83a1c" />)}
					<rect data-flat x={needle + 270} y={790} width={7} height={136} fill="#e0301c" />
					{[660, 818].map((x, i) => <g key={x}><circle cx={x} cy={1080} r={70} fill={down(shell, 0.6)} /><circle cx={x} cy={1076} r={58} fill="#e8dcc4" />{Array.from({length: 16}, (_, k) => <path key={k} d="M0 -58 V-50" stroke="#8a7a5c" strokeWidth={4} transform={`translate(${x} 1076) rotate(${k * 22.5})`} />)}<circle cx={x} cy={1076} r={36} fill="#cfc0a2" /><path d="M0 -34 V-12" stroke="#b0301c" strokeWidth={8} strokeLinecap="round" transform={`translate(${x} 1076) rotate(${i ? 40 : f * 0.5})`} /></g>)}
					<circle data-flat cx={862} cy={1186} r={10} fill={Math.floor(f / 14) % 2 || voice ? '#ff4a30' : '#5a1a10'} />
					<rect x={592} y={1172} width={220} height={26} rx={8} fill={down(shell, 0.6)} /><text x={702} y={1194} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={22} fill="#e9c66c">WAVEMASTER</text>
				</g>
				<g transform="translate(150 1380)"><ellipse cx={0} cy={86} rx={110} ry={17} fill="url(#gDark)" /><path d="M-66 -60 H66 L56 84 H-56 Z" fill="#e4e8f0" /><path d="M64 -30 q54 0 46 44 q-8 40 -58 36" stroke="#e4e8f0" strokeWidth={15} fill="none" /><ellipse cx={0} cy={-60} rx={66} ry={15} fill="#4a2f1c" /></g>
				<g transform="translate(850 1470) rotate(-9)"><rect x={-150} y={-90} width={300} height={200} rx={4} fill="#f4ecd4" /><path d="M-124 -56 H110 M-124 -22 H124 M-124 12 H90 M-124 46 H120" stroke="#5a6a8a" strokeWidth={6} /><path d="M60 100 L190 -50" stroke="#e0a83a" strokeWidth={15} strokeLinecap="round" /></g>
				{voice ? [0, 1, 2].map((i) => { const t = ((f + i * 15) % 45) / 45; return <circle key={i} cx={370} cy={990} r={200 + t * 330} fill="none" stroke="#ffd896" strokeWidth={9 * (1 - t) + 1} opacity={0.65 * (1 - t)} />; }) : null}
				<Motes f={f} n={24} k={0.45} />
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient="#38406a" lamps={[{x: 740, y: 860, r: 620, c: '#ffc060', k: 0.98 * dial, bloom: 0.16}, {x: 740, y: 860, r: 230, c: '#ffd890', k: dial, bloom: 0.5}, {x: 300, y: 500, r: 900, c: '#ffd2a0', k: 0.62, bloom: 0.03}]} />
			{voice ? null : <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{Array.from({length: 26}, (_, i) => <rect key={i} x={hash(i + Math.floor(f / 2)) * W} y={hash(i * 3 + Math.floor(f / 2)) * H} width={60 + hash(i) * 260} height={3} fill="#e4ecff" opacity={0.14} />)}</svg>}
		</>
	);
};

const COLORS: Record<string, string> = {water: '#5ab4f0', can: '#d8483c', dogfood: '#e0843c', medkit: '#e0463a', battery: '#f0c040'};
export const RichItem: React.FC<{name: string; f?: number}> = ({name, f = 0}) => {
	const c = COLORS[name] ?? '#9aa8c4';
	switch (name) {
		case 'can':
			return <g><rect x={-62} y={-84} width={124} height={188} rx={16} fill="#c4ccd8" /><rect x={-62} y={-52} width={124} height={124} fill={c} /><rect data-flat x={-62} y={-16} width={124} height={50} fill="#fff4dc" /><circle cx={0} cy={9} r={19} fill="#4aa868" /><path d="M-62 -66 H62 M-62 86 H62" stroke="#8a94a6" strokeWidth={5} /><rect data-flat x={-46} y={-78} width={15} height={172} fill="#fff" opacity={0.4} /><ellipse cx={0} cy={-84} rx={62} ry={16} fill="#eef2f8" /><ellipse cx={0} cy={-84} rx={47} ry={10} fill="#a4aebe" /><path d="M-8 -86 q20 -14 34 -2" stroke="#eef2f8" strokeWidth={6} fill="none" /></g>;
		case 'water':
			return <g><path d="M-26 -108 C-28 -86 -52 -78 -52 -50 V94 Q-52 112 -34 112 H34 Q52 112 52 94 V-50 C52 -78 28 -86 26 -108 Z" fill={c} opacity={0.88} /><path data-flat d="M-52 -20 Q-20 -30 0 -20 T52 -20 V94 Q52 112 34 112 H-34 Q-52 112 -52 94 Z" fill="#bfe6ff" opacity={0.5} /><rect x={-52} y={0} width={104} height={58} fill="#2a6ab8" /><text x={0} y={40} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={26} fill="#fff">H2O</text><rect x={-29} y={-138} width={58} height={34} rx={8} fill="#f4f8ff" /><rect data-flat x={-40} y={-50} width={12} height={150} rx={6} fill="#fff" opacity={0.6} /></g>;
		case 'dogfood':
			return <g><path d="M-86 -112 L86 -112 C78 -40 112 40 104 112 H-104 C-112 40 -78 -40 -86 -112 Z" fill={c} /><path d="M-86 -112 H86 L82 -78 H-82 Z" fill="#b0602a" /><ellipse cx={0} cy={14} rx={62} ry={58} fill="#fff2d8" /><g fill="#8a5630"><ellipse cx={0} cy={30} rx={24} ry={19} /><circle cx={-27} cy={2} r={10} /><circle cx={-9} cy={-13} r={11} /><circle cx={12} cy={-13} r={11} /><circle cx={29} cy={3} r={10} /></g></g>;
		case 'flashlight':
			return <g transform="rotate(-30)"><path d="M118 -62 L300 -130 V130 L118 62 Z" fill="url(#gWarm)" opacity={0.5 + 0.1 * Math.sin(f / 9)} /><rect x={-122} y={-32} width={186} height={64} rx={14} fill="#4a5470" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-100 + i * 18} -30 V30`} stroke="#2a3146" strokeWidth={6} />)}<rect x={20} y={-40} width={28} height={16} rx={6} fill="#e0463a" /><path d="M60 -40 L112 -62 V62 L60 40 Z" fill="#6d7a9c" /><ellipse data-flat cx={114} cy={0} rx={14} ry={60} fill="#fff6cc" /></g>;
		case 'candle':
			return <g><ellipse cx={0} cy={100} rx={74} ry={17} fill="#c8a24e" /><path d="M-32 -50 Q-32 -64 0 -64 T32 -50 V98 H-32 Z" fill="#fbf4e2" /><path d="M-32 -40 q10 60 16 0 q8 90 18 6 q8 40 16 -4 q6 40 14 -4" stroke="#fff" strokeWidth={8} fill="none" /><circle cx={0} cy={-96} r={110} fill="url(#gWarm)" opacity={0.85} /><path data-flat d={`M0 ${-138 - Math.sin(f / 3) * 5} q22 36 0 70 q-22 -32 0 -70 Z`} fill="#ff9a34" /><path data-flat d="M0 -112 q11 22 0 42 q-11 -18 0 -42 Z" fill="#fff0b0" /></g>;
		case 'radio':
			return <g><path d="M70 -76 L110 -156" stroke="#eef2f8" strokeWidth={6} strokeLinecap="round" /><rect x={-118} y={-78} width={236} height={166} rx={28} fill="#b8392f" /><rect x={-106} y={-66} width={212} height={142} rx={20} fill="#d04a3c" /><circle cx={-50} cy={6} r={49} fill="#2a2422" />{[14, 28, 40].map((r) => <circle key={r} cx={-50} cy={6} r={r} fill="none" stroke="#5a4a44" strokeWidth={4} />)}<rect data-flat x={14} y={-44} width={80} height={38} rx={6} fill="#ffc65a" /><circle cx={34} cy={36} r={17} fill="#f0e4cc" /><circle cx={76} cy={36} r={17} fill="#f0e4cc" /></g>;
		case 'battery':
			return <g>{[-56, 0, 56].map((x) => <g key={x}><rect x={x - 12} y={-94} width={24} height={18} rx={5} fill="#eef2f8" /><rect x={x - 24} y={-78} width={48} height={172} rx={9} fill="#262c3c" /><rect x={x - 24} y={-78} width={48} height={64} rx={9} fill={c} /><text x={x} y={44} textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize={26} fill="#f0c040">AA</text><rect data-flat x={x - 17} y={-72} width={7} height={158} rx={3} fill="#fff" opacity={0.35} /></g>)}</g>;
		case 'medkit':
			return <g><path d="M-42 -78 V-112 Q-42 -128 -26 -128 H26 Q42 -128 42 -112 V-78" stroke="#8a2a22" strokeWidth={16} fill="none" /><rect x={-118} y={-84} width={236} height={186} rx={26} fill={c} /><path d="M-118 0 H118" stroke="#9a2a20" strokeWidth={6} /><circle cx={0} cy={8} r={58} fill="#ffffff" /><path data-flat d="M-14 -32 H14 V-6 H40 V22 H14 V48 H-14 V22 H-40 V-6 H-14 Z" fill="#e0463a" /><rect x={-86} y={-12} width={22} height={26} rx={4} fill="#eef2f8" /><rect x={64} y={-12} width={22} height={26} rx={4} fill="#eef2f8" /></g>;
		case 'map':
			return <g><path d="M-122 -84 L-42 -108 L-42 100 L-122 122 Z" fill="#f0e0b0" /><path d="M-42 -108 L42 -84 L42 122 L-42 100 Z" fill="#d8c48c" /><path d="M42 -84 L122 -108 L122 100 L42 122 Z" fill="#f0e0b0" /><path d="M-122 20 Q-70 -10 -42 30 T42 40 T122 0 V40 Q80 70 42 76 T-42 66 T-122 56 Z" fill="#7ab8d8" opacity={0.8} /><path d="M-90 -50 l30 -8 v34 l-30 8 Z M66 -60 l34 -9 v30 l-34 9 Z" fill="#8ac080" /><path d="M-90 84 Q-20 -30 50 14 T92 -64" stroke="#d8382a" strokeWidth={9} strokeDasharray="17 12" fill="none" /><path d="M78 -82 L108 -52 M108 -82 L78 -52" stroke="#d8382a" strokeWidth={12} strokeLinecap="round" /></g>;
		case 'rope':
			return <g fill="none">{[92, 68, 44].map((r) => <g key={r}><circle r={r} stroke="#7a5426" strokeWidth={24} /><circle r={r} stroke="#d8a860" strokeWidth={17} /><circle r={r} stroke="#8a6030" strokeWidth={17} strokeDasharray="5 13" opacity={0.7} /></g>)}<path d="M70 62 Q120 96 128 60" stroke="#7a5426" strokeWidth={24} strokeLinecap="round" /><path d="M70 62 Q120 96 128 60" stroke="#d8a860" strokeWidth={17} strokeLinecap="round" /></g>;
		case 'bat':
			return <g transform="rotate(-42)"><path d="M-150 -13 H-60 C0 -20 50 -36 120 -36 Q152 -34 152 0 Q152 34 120 36 C50 36 0 20 -60 13 H-150 Z" fill="#c8945a" /><path d="M-20 -8 C40 -14 90 -20 130 -16 M-10 10 C50 14 90 16 134 12" stroke="#8a5c2c" strokeWidth={4} fill="none" opacity={0.6} /><rect x={-152} y={-15} width={76} height={30} fill="#3a4460" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-146 + i * 15} -15 l10 30`} stroke="#6d7a9c" strokeWidth={5} />)}<ellipse cx={-156} cy={0} rx={11} ry={22} fill="#a87040" />{[[88, -20], [112, 12], [70, 16]].map(([x, y]) => <path key={x} d={`M${x} ${y} l5 -26`} stroke="#eef2f8" strokeWidth={5} strokeLinecap="round" />)}</g>;
		case 'backpack':
			return <g><path d="M-42 -108 Q0 -166 42 -108" stroke="#2f5a48" strokeWidth={18} fill="none" /><path d="M-104 -20 C-104 -96 -60 -118 0 -118 C60 -118 104 -96 104 -20 V84 Q104 114 74 114 H-74 Q-104 114 -104 84 Z" fill="#4f8a6c" /><path d="M-92 -32 C-88 -92 88 -92 92 -32 Q0 -2 -92 -32 Z" fill="#62a282" /><rect x={-72} y={16} width={144} height={82} rx={20} fill="#3f7458" /><path d="M-58 40 H58" stroke="#eac96a" strokeWidth={6} /><rect x={-13} y={-24} width={26} height={34} rx={6} fill="#eac96a" /><rect x={-126} y={10} width={30} height={78} rx={12} fill="#3f7458" /><rect x={96} y={10} width={30} height={78} rx={12} fill="#3f7458" /></g>;
		case 'keys':
			return <g><circle cx={-44} cy={-44} r={44} fill="none" stroke="#c4ccd8" strokeWidth={13} />{[[28, '#e9c66c'], [66, '#d0d8e4']].map(([a, k]) => <g key={a} transform={`translate(-44 -44) rotate(${a}) translate(44 0)`}><circle cx={24} cy={0} r={28} fill={String(k)} /><circle data-flat cx={18} cy={0} r={9} fill="#2a2430" /><path d="M46 -8 H148 V8 H136 V22 H122 V8 H110 V18 H96 V8 H46 Z" fill={String(k)} /></g>)}<rect x={-104} y={-10} width={52} height={76} rx={12} fill="#d8483c" transform="rotate(16 -78 28)" /></g>;
		case 'walkie':
			return <g><rect x={20} y={-166} width={20} height={90} rx={9} fill="#2a3146" /><rect x={-42} y={-108} width={30} height={24} rx={7} fill="#2a3146" /><rect x={-62} y={-90} width={124} height={208} rx={24} fill="#4a5470" /><rect data-flat x={-42} y={-68} width={84} height={52} rx={7} fill="#8ff0a8" opacity={0.8 + 0.2 * flicker(f, 3, 0.8)} /><text x={0} y={-31} textAnchor="middle" fontFamily="VT323, monospace" fontSize={42} fill="#0f3a20">CH 7</text>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-36 ${8 + i * 15} H36`} stroke="#1c2234" strokeWidth={7} strokeLinecap="round" />)}<rect x={-74} y={-30} width={15} height={60} rx={7} fill="#e0843c" /><circle data-flat cx={40} cy={94} r={8} fill={Math.floor(f / 12) % 2 ? '#ff4a30' : '#5a1a10'} /></g>;
		default:
			return <rect x={-84} y={-84} width={168} height={168} rx={28} fill={c} />;
	}
};

export const Supplies: React.FC<SceneProps> = ({p, f}) => {
	const items = list(p.items).slice(0, 9);
	const rows = Math.ceil(items.length / 3);
	const swing = Math.sin(f / 30) * 40;
	return (
		<>
			<Svg>
				{Array.from({length: 11}, (_, i) => <g key={i}><rect x={0} y={i * 176} width={W} height={174} fill={i % 2 ? '#8f6540' : '#a0744a'} /><path d={`M0 ${i * 176 + 50 + hash(i) * 40} q300 ${20 - hash(i + 2) * 40} 600 0 t480 -6 M0 ${i * 176 + 120} q260 -14 540 4 t540 2`} stroke="#6a4626" strokeWidth={4} fill="none" opacity={0.55} /><path d={`M${200 + hash(i + 5) * 700} ${i * 176} v174`} stroke="#4a2f18" strokeWidth={5} /><path d={`M0 ${i * 176 + 173} H${W}`} stroke="#3a2412" strokeWidth={7} />{[0, 1].map((k) => <circle key={k} cx={200 + hash(i + 5) * 700 + (k ? 16 : -16)} cy={i * 176 + 30} r={5} fill="#3a2412" />)}</g>)}
				<path d={`M110 ${380} L970 ${360} L${990} ${560 + rows * 360 - 100} L86 ${580 + rows * 360 - 100} Z`} fill="#6f8a9c" /><path d={`M140 410 L942 392 M114 ${540 + rows * 360 - 100} L962 ${526 + rows * 360 - 100}`} stroke="#e4eef4" strokeWidth={7} strokeDasharray="26 16" opacity={0.6} />
				{[300, 540, 780].map((x) => <path key={x} d={`M${x} 372 L${x + (x - 540) * 0.06} ${568 + rows * 360 - 100}`} stroke="#5c7688" strokeWidth={4} opacity={0.7} />)}
				{items.map((raw, i) => {
					const [name, count] = raw.split(':');
					const t = clamp((f - 4 - i * 7) / 9);
					const s = t < 1 ? 1 - (1 - t) ** 3 * Math.cos(t * 5) : 1;
					const lift = (1 - t) * -120;
					return (
						<g key={i} transform={`translate(${[230, 540, 850][i % 3]} ${560 + Math.floor(i / 3) * 360})`}>
							<ellipse cx={18} cy={112} rx={140 * s} ry={26 * s} fill="url(#gDark)" />
							<g transform={`translate(0 ${lift}) scale(${1.12 * s}) rotate(${(hash(i + 3) - 0.5) * 9})`}><Mat dir="left"><RichItemInner name={name} f={f} /></Mat></g>
							{count ? <g transform={`translate(96 -104) scale(${s}) rotate(5)`}><circle r={47} fill="#f6ead0" stroke="#b0301c" strokeWidth={7} /><text x={0} y={20} textAnchor="middle" fill="#b0301c" fontSize={56} fontFamily="Archivo Black, sans-serif">{count}</text></g> : null}
						</g>
					);
				})}
				<Motes f={f} n={34} k={0.5} />
			</Svg>
			<Grunge k={0.6} />
			<Lights ambient="#3c4066" lamps={[{x: 540 + swing, y: 820, r: 980, ry: 1050, c: '#ffd49a', k: 0.98, bloom: 0.07}]} vignette={0.6} />
		</>
	);
};
/** Mat only reaches elements it is given directly, so an item is drawn by calling it, not as a component. */
const RichItemInner: React.FC<{name: string; f: number}> = ({name, f}) => <Mat dir="left">{(RichItem as (q: {name: string; f?: number}) => React.ReactNode)({name, f})}</Mat>;
