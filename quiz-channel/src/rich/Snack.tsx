import React from 'react';
import {AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ASK, DEFAULT_LOOK, LookCtx, LookProps, SnackBeat, SnackProps, TAGS, Visual, anton, body, card, display, useLook} from '../Snack';
import {Confetti, GREEN, INK, Obj, Podium, Pop, RED, Rays, RichBrain, Ring, Theme, blinkAt, clamp, down, fit, glass, lettering, mix, slab, up} from './kit';
import {Stage} from './stage';

// Brain Snacks in the rich look: the same visuals and timing as ../Snack.tsx, on a lit stage.
const Words: React.FC<{text?: string; size: number; color?: string; edge?: string; style?: React.CSSProperties; font?: string}> = ({text, size, color, edge, style, font}) => {
	const l = useLook();
	return text ? <div style={{fontFamily: font ?? l.headFont, fontSize: size, lineHeight: 1.06, textAlign: 'center', ...lettering(size, color, edge), ...style}}>{text}</div> : null;
};
const Badge: React.FC<{text: string; theme: Theme; size?: number; tilt?: number; style?: React.CSSProperties}> = ({text, theme, size = 60, tilt = -3, style}) => {
	const l = useLook();
	return <div style={{fontFamily: l.headFont, fontSize: size, color: INK, padding: '10px 34px', borderRadius: 40, whiteSpace: 'nowrap', transform: `rotate(${tilt}deg)`, ...slab(theme.accent, 10), ...style}}>{text}</div>;
};
/** `card` of the look, with the rich surface on top (the sticker keeps its white rim). */
const surface = (l: LookProps, i: number, radius: number, look: React.CSSProperties): React.CSSProperties => ({...card(l, i, radius), ...look});

const VisualView: React.FC<{v: Visual; duration: number; theme: Theme}> = ({v, duration, theme}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const l = useLook();
	const edge = down(mix(theme.a, theme.b, 0.5), 0.35);
	const stagger = (n: number, i: number) => Math.round((i * Math.min(duration * 0.55, n * 24)) / Math.max(1, n));
	const center: React.CSSProperties = {position: 'absolute', left: 60, right: 60, top: 300, height: 860, display: 'flex', alignItems: 'center', justifyContent: 'center'};
	const at = (y: number, h: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 50, right: 50, top: y, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...extra});
	switch (v.kind) {
		case 'hook': {
			if (v.options?.length) {
				// everything is on the screen on frame 0, as in the flat look (see ../Snack.tsx)
				const n = v.options.length;
				const cols = n === 3 ? 3 : 2;
				const w = cols === 3 ? 298 : 452;
				const left = clamp(1 - f / Math.max(1, duration - 4));
				const qSize = fit(v.text, l.head, v.text.length > 40 ? 92 : v.text.length > 26 ? 110 : 128, 960, n > 3 ? 250 : 290);
				return (
					<>
						<Rays x={540} y={470} r={980} color={theme.accent} opacity={0.34} />
						<div style={at(190, 1030, {gap: n > 3 ? 26 : 38})}>
							<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
								<Obj e={v.emoji} size={130} glow={theme.accent} style={{transform: `rotate(${Math.sin(f / 7) * 10}deg) translateY(${Math.abs(Math.sin(f / 8)) * -10}px)`}} />
								<div style={{transform: `scale(${1 + 0.07 * Math.sin(f / 4)})`}}><Badge text="⏸ PAUSE & GUESS" theme={theme} size={62} /></div>
							</div>
							<Words text={v.text} size={qSize} edge={edge} style={{transform: `scale(${1 + 0.015 * Math.sin(f / 6)})`}} />
							<div style={{display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', width: cols * w + (cols - 1) * 24}}>
								{v.options.map((o, i) => (
									<div key={i} style={{position: 'relative', width: w, height: cols === 3 ? 340 : n > 2 ? 240 : 360, ...surface(l, i, 40, slab('#ffffff', 16)), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', translate: `0 ${Math.sin(f / 9 + i * 1.7) * 8}px`}}>
										<div style={{position: 'absolute', left: 16, top: 12, width: 64, height: 64, borderRadius: 32, color: INK, fontFamily: l.headFont, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', ...slab(theme.accent, 5)}}>{'ABCD'[i]}</div>
										<Obj e={o.emoji} size={cols === 3 ? 128 : n > 2 ? 104 : 156} glow={theme.accent} />
										<div style={{fontFamily: body, fontWeight: 900, fontSize: cols === 3 ? 44 : n > 2 ? 48 : 56, color: INK, marginTop: 6, textAlign: 'center', lineHeight: 1.08, padding: '0 14px', position: 'relative'}}>{o.label}</div>
									</div>
								))}
							</div>
							<div style={{position: 'relative', width: 880, height: 34, borderRadius: 17, background: 'linear-gradient(rgba(5,2,20,0.65), rgba(255,255,255,0.22))', boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.5), 0 2px 0 rgba(255,255,255,0.4)'}}>
								<div style={{position: 'absolute', left: 5, top: 5, bottom: 5, width: `calc(${left * 100}% - 10px)`, minWidth: 12, borderRadius: 12, background: `linear-gradient(${up(left < 0.3 ? RED : theme.accent, 0.6)} 0%, ${left < 0.3 ? RED : theme.accent} 55%, ${down(left < 0.3 ? RED : theme.accent, 0.2)} 100%)`, boxShadow: `0 0 22px ${left < 0.3 ? RED : theme.accent}`}} />
								<div style={{position: 'absolute', left: `calc(${left * 100}% - 26px)`, top: -9, width: 52, height: 52, borderRadius: 26, background: `radial-gradient(circle, #ffffff 0%, ${theme.accent}cc 34%, ${theme.accent}00 70%)`, transform: `scale(${1 + 0.25 * Math.sin(f * 1.1)})`}} />
							</div>
						</div>
					</>
				);
			}
			// the question big on top, the thing itself on the podium: complete on frame 0
			const size = fit(v.text, l.head, v.text.length > 40 ? 100 : v.text.length > 26 ? 118 : 138, 950, 350);
			const hop = Math.abs(Math.sin(f / 9));
			return (
				<>
					<Rays x={540} y={800} r={1000} color={theme.accent} opacity={0.42} />
					<div style={at(200, 380, {justifyContent: 'center'})}>
						<Pop at={0}><Words text={v.text} size={size} edge={edge} style={{width: 960, transform: `scale(${1 + 0.015 * Math.sin(f / 6)})`}} /></Pop>
					</div>
					<Podium x={540} y={1000} w={520} theme={theme} shadow={1 - hop * 0.6} />
					<div style={at(580, 430, {justifyContent: 'flex-end'})}>
						<Pop at={0}><Obj e={v.emoji} size={380} glow={theme.accent} style={{transformOrigin: '50% 90%', transform: `translateY(${-hop * 34}px) rotate(${Math.sin(f / 9) * 6}deg) scale(${1 + hop * 0.02}, ${1 - (1 - hop) * 0.03})`}} /></Pop>
					</div>
				</>
			);
		}
		case 'emoji': {
			const m = v.motion ?? 'bounce';
			const lift = m === 'bounce' ? Math.abs(Math.sin(f / 8)) : m === 'float' ? 0.55 + 0.45 * Math.sin(f / 14) : m === 'spin' ? 0.35 : 0;
			const t =
				m === 'spin' ? `translateY(-26px) rotate(${f * 4}deg)` : m === 'zoom' ? `scale(${1 + 0.1 * Math.sin(f / 7)})` : m === 'shake' ? `translateX(${Math.sin(f * 1.3) * 12}px) rotate(${Math.sin(f * 1.1) * 2}deg)` : m === 'float' ? `translateY(${-lift * 56}px) rotate(${Math.sin(f / 22) * 4}deg)` : `translateY(${-lift * 56}px) scale(${1 + (0.5 - lift) * 0.03}, ${1 - (1 - lift) * 0.04})`;
			return (
				<>
					<Rays x={540} y={690} r={860} color={theme.accent} opacity={0.26} />
					<Podium x={540} y={930} w={560} theme={theme} shadow={1 - lift * 0.6} />
					<div style={at(330, 612, {justifyContent: 'flex-end'})}>
						<Pop at={0}><Obj e={v.emoji} size={440} glow={up(theme.b, 0.45)} style={{transformOrigin: m === 'spin' ? '50% 50%' : '50% 92%', transform: t}} /></Pop>
					</div>
					<div style={at(1050, 170)}><Pop at={8} from="below"><Words text={v.label} size={(v.label ?? '').length > 22 ? 70 : 84} edge={edge} /></Pop></div>
				</>
			);
		}
		case 'pair':
			return (
				<>
					{[v.a, v.b].map((it, i) => {
						const x = i ? 795 : 285;
						const hop = 0.5 + 0.5 * Math.sin(f / 10 + i * 2);
						const s = spring({frame: f - i * 16 + (i ? 0 : 4), fps, config: {damping: 13, stiffness: 150}});
						return (
							<React.Fragment key={i}>
								<div style={{position: 'absolute', inset: 0, opacity: clamp(s * 2), transform: `translateY(${(1 - s) * 200}px)`}}>
									<Podium x={x} y={870} w={380} theme={{...theme, a: i ? theme.b : theme.a, b: i ? theme.b : theme.a}} shadow={1 - hop * 0.5} h={62} />
									<div style={{position: 'absolute', left: x - 235, width: 470, top: 520, height: 362, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}><Obj e={it.emoji} size={260} glow={theme.accent} style={{transform: `translateY(${-hop * 26}px)`}} /></div>
									<div style={{position: 'absolute', left: x - 235, width: 470, top: 985, display: 'flex', justifyContent: 'center'}}><Words text={it.label} size={(it.label ?? '').length > 16 ? 54 : 62} edge={edge} /></div>
								</div>
							</React.Fragment>
						);
					})}
					{v.vs !== false ? (
						<div style={{position: 'absolute', left: 440, top: 560, width: 200, height: 200, transform: `scale(${spring({frame: f - 12, fps, config: {damping: 8, stiffness: 180}})}) rotate(${-8 + Math.sin(f / 10) * 4}deg)`}}>
							<svg width={200} height={200} viewBox="-100 -100 200 200" style={{position: 'absolute', overflow: 'visible', filter: `drop-shadow(0 8px 0 ${down(theme.accent, 0.45)}) drop-shadow(0 18px 16px rgba(0,0,0,0.45))`}}><path d={`M${Array.from({length: 24}, (_, i) => { const r = i % 2 ? 74 : 102; const a = (i / 24) * Math.PI * 2; return `${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join(' L')} Z`} fill={theme.accent} /><circle r={66} fill={up(theme.accent, 0.45)} /></svg>
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: l.headFont, fontSize: 84, color: INK}}>VS</div>
						</div>
					) : null}
				</>
			);
		case 'steps': {
			const many = v.items.length > 3;
			const now = v.items.reduce((k, _, i) => (f >= stagger(v.items.length, i) ? i : k), 0); // the row that was just said
			return (
				<div style={{...center, flexDirection: 'column', gap: many ? 6 : 10}}>
					{v.items.map((it, i) => (
						<React.Fragment key={i}>
							{i > 0 ? (
								<Pop at={stagger(v.items.length, i) - 4} style={{height: many ? 44 : 58}}>
									<svg width={70} height={many ? 44 : 58} viewBox="0 0 70 58" style={{transform: `translateY(${Math.sin(f / 5) * 5}px)`, filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.35))'}}><path d="M22 2 H48 V26 H66 L35 56 L4 26 H22 Z" fill={theme.accent} /><path d="M26 6 H34 V30 H18" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} /></svg>
								</Pop>
							) : null}
							<Pop at={stagger(v.items.length, i)} from={i % 2 ? 'right' : 'left'}>
								<div style={{display: 'flex', alignItems: 'center', gap: 24, padding: many ? '10px 30px' : '14px 32px', width: 900, ...surface(l, i, 40, glass(i === now ? `${theme.accent}55` : undefined)), ...(i === now ? {boxShadow: `inset 0 2px 0 rgba(255,255,255,0.8), 0 0 0 5px ${theme.accent}, 0 22px 40px rgba(0,0,0,0.45)`} : {})}}>
									<div style={{width: 74, height: 74, borderRadius: 37, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: l.headFont, fontSize: 48, color: INK, ...slab(theme.accent, 6)}}>{i + 1}</div>
									<Obj e={it.emoji} size={many ? 100 : 128} style={i === now ? {transform: `scale(${1 + 0.05 * Math.sin(f / 6)})`} : undefined} />
									<div style={{fontFamily: l.headFont, fontSize: many ? 52 : 60, lineHeight: 1.05, ...lettering(40, '#ffffff', edge)}}>{it.label}</div>
								</div>
							</Pop>
						</React.Fragment>
					))}
				</div>
			);
		}
		case 'number': {
			const end = Math.min(45, duration * 0.6);
			const p = clamp(f / end);
			const eased = 1 - Math.pow(1 - p, 3);
			const shown = v.value >= 100 ? Math.round(v.value * eased).toLocaleString('en-US') : (v.value * eased).toFixed(Number.isInteger(v.value) ? 0 : 1);
			const land = f > end ? Math.exp(-(f - end) / 6) : 0;
			const size = shown.length > 7 ? 200 : shown.length > 4 ? 270 : 330;
			return (
				<>
					<Rays x={540} y={770} r={1000} color={theme.accent} opacity={0.24 + 0.3 * (p >= 1 ? 1 : 0)} speed={0.7} />
					<div style={{...center, flexDirection: 'column'}}>
						{v.emoji ? <Pop at={0}><Obj e={v.emoji} size={230} glow={theme.accent} style={{transform: `rotate(${Math.sin(f / 10) * 6}deg)`}} /></Pop> : null}
						<Words text={shown} size={size} font={anton} color={theme.accent} edge={down(theme.accent, 0.5)} style={{lineHeight: 1.05, marginTop: 6, transform: `scale(${0.92 + 0.08 * p + land * 0.14})`}} />
						<Pop at={16} from="below"><Words text={v.unit} size={76} edge={edge} style={{marginTop: 26}} /></Pop>
					</div>
					<Confetti at={Math.round(end)} x={540} y={760} n={34} power={0.8} />
				</>
			);
		}
		case 'choice': {
			const revealed = f >= v.revealAt;
			const since = f - v.revealAt;
			const left = clamp(1 - (f - v.timerAt) / v.timerLen);
			const secs = Math.max(1, Math.ceil(left * (v.timerLen / fps) - 0.001));
			const n = v.options.length;
			const w = n > 3 ? 220 : n === 2 ? 380 : 300;
			const x = 540 + (v.answer - (n - 1) / 2) * (w + 22);
			return (
				<>
					{revealed ? <Rays x={x} y={760} r={900} color="#d9ffe4" opacity={clamp(since / 8) * 0.75} speed={0.9} /> : null}
					<div style={{position: 'absolute', left: 40, right: 40, top: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
						<Pop at={0}>
							<div style={{fontFamily: body, fontWeight: 900, fontSize: v.question.length > 34 ? 60 : 70, color: INK, padding: '30px 46px', textAlign: 'center', lineHeight: 1.15, maxWidth: 960, ...surface(l, 1, 44, slab('#ffffff', 16))}}>{v.question}</div>
						</Pop>
						<div style={{display: 'flex', gap: 22, justifyContent: 'center', marginTop: 16}}>
							{v.options.map((o, i) => {
								const right = i === v.answer;
								const pulse = revealed && right ? 1.05 + 0.12 * Math.exp(-since / 6) * Math.cos(since / 2.4) : revealed ? 0.93 : 1;
								const tick = left < 1 && !revealed ? 1 + 0.02 * Math.sin(f / 3 + i * 2) : 1;
								return (
									<Pop key={i} at={6 + i * 5} from="below">
										<div style={{position: 'relative', width: w, minHeight: n === 2 ? 300 : 270, padding: '24px 10px', ...surface(l, i, 36, slab(revealed && right ? GREEN : '#ffffff', 16)), scale: String(pulse * tick), filter: revealed && !right ? 'grayscale(0.85) brightness(0.62)' : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
											<Obj e={o.emoji} size={n === 2 ? 170 : n > 3 ? 108 : 132} glow={revealed && right ? '#ffffff' : theme.accent} />
											<div style={{position: 'relative', fontFamily: body, fontWeight: 900, fontSize: n === 2 ? 54 : 42, color: revealed && right ? '#fff' : INK, marginTop: 8, textAlign: 'center', lineHeight: 1.1}}>{o.label}</div>
											{revealed ? (
												<svg width={92} height={92} viewBox="-46 -46 92 92" style={{position: 'absolute', right: -16, top: -26, transform: `scale(${spring({frame: since - (right ? 0 : 3), fps, config: {damping: 9}})})`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.4))'}}><circle r={42} fill="#fff" /><circle r={35} fill={right ? '#16a34a' : RED} /><path d={right ? 'M-16 2 L-4 14 L18 -12' : 'M-13 -13 L13 13 M13 -13 L-13 13'} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
											) : null}
										</div>
									</Pop>
								);
							})}
						</div>
						{f >= v.timerAt && !revealed ? (
							<div style={{marginTop: 26, transform: `scale(${1 + 0.1 * Math.exp(-((f - v.timerAt) % fps) / 4)})`}}><Ring size={196} left={left} label={secs} color={theme.accent} font={l.headFont} /></div>
						) : null}
					</div>
					<Confetti at={v.revealAt} x={x} y={720} n={80} power={1.15} />
				</>
			);
		}
		case 'fact':
			return (
				<>
					<Rays x={540} y={640} r={820} color={theme.accent} opacity={0.34} />
					<div style={{...center, flexDirection: 'column'}}>
						<Pop at={0}><Badge text="BONUS FACT" theme={theme} size={66} /></Pop>
						<Pop at={4}><Obj e={v.emoji} size={310} glow={theme.accent} style={{transform: `rotate(${Math.sin(f / 12) * 6}deg) translateY(${Math.sin(f / 15) * 12}px)`}} /></Pop>
						<Pop at={12} from="below"><div style={{fontFamily: body, fontWeight: 900, fontSize: v.text.length > 60 ? 54 : 64, color: '#fff', textAlign: 'center', lineHeight: 1.18, marginTop: 14, padding: '28px 40px', borderRadius: 40, textShadow: '0 4px 0 rgba(0,0,0,0.35)', ...glass()}}>{v.text}</div></Pop>
					</div>
				</>
			);
		case 'scale': {
			const max = Math.max(...v.items.map((i) => i.size));
			return (
				<div style={{...center, alignItems: 'flex-end', gap: 36, paddingBottom: 90}}>
					{v.items.map((it, i) => (
						<Pop key={i} at={stagger(v.items.length, i)} from="below" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Obj e={it.emoji} size={70 + 330 * (it.size / max)} glow={i === v.items.length - 1 ? theme.accent : null} />
							<div style={{width: '86%', height: 26, marginTop: -8, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(5,2,20,0.6), rgba(5,2,20,0) 70%)'}} />
							<Words text={it.label} size={50} edge={edge} style={{marginTop: 12}} />
						</Pop>
					))}
				</div>
			);
		}
		case 'clues':
			return (
				<div style={{...center, flexDirection: 'column', gap: 24}}>
					<Pop at={0}><Badge text="🔍 CLUES" theme={theme} size={62} /></Pop>
					{v.items.map((it, i) => (
						<Pop key={i} at={i === 0 ? 2 : stagger(v.items.length, i) + 6} from={i % 2 ? 'right' : 'left'}>
							<div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22, padding: '14px 30px', width: 890, ...surface(l, i, 26, slab('#fbf4e3', 12))}}>
								<div style={{width: 66, height: 66, borderRadius: 33, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: l.headFont, fontSize: 42, color: '#fff', ...slab(mix(theme.a, theme.b, 0.5), 5)}}>{i + 1}</div>
								<Obj e={it.emoji} size={92} />
								<div style={{fontFamily: body, fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1.12}}>{it.label}</div>
								<svg width={44} height={54} viewBox="0 0 44 54" style={{position: 'absolute', right: 34, top: -20, filter: 'drop-shadow(3px 7px 4px rgba(0,0,0,0.45))'}}><circle cx={22} cy={20} r={18} fill="#e0342a" /><circle cx={16} cy={13} r={6} fill="#ff9c90" /></svg>
							</div>
						</Pop>
					))}
				</div>
			);
		case 'suspects': {
			const revealed = v.revealAt != null && f >= v.revealAt;
			const since = v.revealAt != null ? f - v.revealAt : 0;
			const n = v.items.length;
			const cols = n <= 4 ? 2 : 3;
			const w = cols === 2 ? 400 : 290;
			const pick = v.pick ?? -1;
			const row = Math.floor(pick / cols);
			const px = 540 + ((pick % cols) - (cols - 1) / 2) * (w + 34);
			const py = 730 + (row - (Math.ceil(n / cols) - 1) / 2) * 440;
			return (
				<>
					{revealed && pick >= 0 ? <Rays x={px} y={py} r={900} color={theme.accent} opacity={clamp(since / 8) * 0.8} speed={0.8} /> : null}
					<div style={{...center, left: 40, right: 40, flexWrap: 'wrap', alignContent: 'center', gap: 34}}>
						{v.items.map((it, i) => {
							const picked = revealed && i === pick;
							return (
								<Pop key={i} at={i * 7}>
									<div style={{width: w, height: 400, padding: 18, boxSizing: 'border-box', borderRadius: 14, rotate: `${(i % 2 ? 1 : -1) * (1.4 + (i % 3) * 0.7)}deg`, ...slab('#fffdf6', 12), ...(picked ? {boxShadow: `0 0 0 12px ${theme.accent}, 0 0 70px ${theme.accent}, 0 30px 50px rgba(0,0,0,0.5)`} : {}), scale: picked ? String(1.07 + 0.03 * Math.sin(f / 5) + 0.12 * Math.exp(-since / 5)) : undefined, filter: revealed && !picked ? 'grayscale(0.9) brightness(0.5)' : undefined, position: 'relative', zIndex: picked ? 2 : 1}}>
										<div style={{height: 268, borderRadius: 8, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `radial-gradient(circle at 50% 30%, ${up(theme.b, 0.55)} 0%, ${mix(theme.a, theme.b, 0.5)} 90%)`, boxShadow: 'inset 0 0 34px rgba(0,0,0,0.42)'}}><Obj e={it.emoji} size={186} style={{transform: `translateY(${10 + Math.sin(f / 13 + i * 2) * 5}px)`}} /></div>
										<div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: l.headFont, fontSize: (it.label ?? '').length > 13 ? 40 : 48, color: INK, textAlign: 'center', lineHeight: 1}}>{it.label}</div>
									</div>
								</Pop>
							);
						})}
					</div>
					{revealed && pick >= 0 ? <Confetti at={v.revealAt ?? 0} x={px} y={py} n={70} /> : null}
				</>
			);
		}
	}
};

const Brand: React.FC<{format: SnackProps['format']; theme: Theme}> = ({format, theme}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top: 88, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '6px 26px 6px 14px', borderRadius: 50, ...glass()}}>
				<RichBrain size={58} blink={blinkAt(f)} />
				<span style={{fontFamily: display, fontSize: 38, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.35)'}}>BRAIN SNACK</span>
			</div>
			<span style={{fontFamily: display, fontSize: 38, color: INK, padding: '8px 22px', borderRadius: 40, ...slab(theme.accent, 7)}}>{TAGS[format]}</span>
		</div>
	);
};

const Captions: React.FC<{chunks: SnackProps['chunks']; accent: string; endAt: number}> = ({chunks, accent, endAt}) => {
	const f = useCurrentFrame();
	const l = useLook();
	const {fps} = useVideoConfig();
	const size = l.caption === 'bebas' || l.caption === 'oswald' ? 108 : l.caption === 'marker' ? 84 : l.caption === 'bangers' ? 94 : 100;
	const c = chunks.find((k) => f >= k.at && f < k.until);
	if (!c) return null;
	const pop = spring({frame: f - c.at, fps, config: {damping: 14, stiffness: 260}});
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: f >= endAt ? 1480 : 1250, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', transform: `scale(${0.86 + 0.14 * pop})`, filter: 'drop-shadow(0 7px 0 rgba(8,4,28,0.85)) drop-shadow(0 12px 14px rgba(0,0,0,0.45))'}}>
			{c.words.map((w, i) => (
				<span key={i} style={{fontFamily: l.captionFont, fontSize: size, lineHeight: 1.12, textTransform: 'uppercase', color: c.hl[i] ? accent : '#ffffff', WebkitTextStroke: '13px #1a1438', paintOrder: 'stroke fill', margin: c.hl[i] ? '0 12px' : undefined, transform: c.hl[i] ? `scale(${1.02 + 0.05 * pop}) rotate(-1.5deg)` : undefined}}>{w}</span>
			))}
		</div>
	);
};

const EndCard: React.FC<{endAt: number; theme: Theme; format: SnackProps['format']; look: LookProps}> = ({endAt, theme, format, look}) => {
	const now = useCurrentFrame();
	const f = now - endAt;
	const {fps} = useVideoConfig();
	if (f < 0) return null;
	const edge = down(mix(theme.a, theme.b, 0.5), 0.35);
	return (
		<AbsoluteFill style={{opacity: clamp(f / 8)}}>
			<Stage theme={theme} shift={1} bg={look.bg} seed={look.seed} />
			<AbsoluteFill style={{background: 'rgba(12,6,40,0.3)'}} />
			<Rays x={540} y={560} r={980} color={theme.accent} opacity={0.4} speed={0.7} />
			<Podium x={540} y={700} w={440} theme={theme} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, height: 312, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transformOrigin: '50% 100%', transform: `scale(${spring({frame: f, fps, config: {damping: 9}})}) translateY(${-Math.abs(Math.sin(f / 7)) * 24}px)`}}><RichBrain size={340} blink={blinkAt(f + 30)} /></div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontFamily: display, fontSize: 112, lineHeight: 1.08, ...lettering(112, '#ffffff', edge), opacity: clamp((f - 4) / 6)}}>NEW SNACK<br />EVERY DAY</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 1150, display: 'flex', justifyContent: 'center', opacity: clamp((f - 10) / 6), transform: `scale(${1 + 0.03 * Math.sin(f / 5)})`}}><div style={{fontFamily: display, fontSize: 58, color: INK, padding: '16px 34px', borderRadius: 40, textAlign: 'center', ...slab(theme.accent, 12)}}>{ASK[format]}</div></div>
			<Confetti at={endAt} x={540} y={640} n={70} />
		</AbsoluteFill>
	);
};

/** The answers, kept on the screen between the opening and the answer beat (since 2026-12-24): viewers left at seconds
 * 7-10, just when the options disappeared and the explaining began. `from` and `until` are frames of the whole video. */
const Answers: React.FC<{options: {emoji: string; label?: string}[]; from: number; until: number; theme: Theme}> = ({options, from, until, theme}) => {
	const now = useCurrentFrame();
	const {fps} = useVideoConfig();
	const l = useLook();
	const f = now - from;
	const out = clamp((now - until - 20) / 8); // the big cards of the answer beat are in by then
	if (f < 0 || out >= 1) return null;
	const n = options.length;
	const w = n === 2 ? 440 : n === 3 ? 306 : 228;
	const lit = Math.floor(f / 24) % n; // a light walks over the answers: which one is it?
	const long = Math.max(...options.map((o) => (o.label ?? '').length));
	const size = n === 2 ? 46 : long > 14 ? 33 : n === 4 && long > 9 ? 32 : 38;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center', gap: 20, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
			{options.map((o, i) => {
				const s = spring({frame: f - i * 2, fps, config: {damping: 13, stiffness: 190}});
				const on = i === lit;
				return (
					<div key={i} style={{position: 'relative', width: w, height: 152, ...surface(l, i, 30, slab('#ffffff', 10)), ...(on ? {boxShadow: `0 0 0 6px ${theme.accent}, 0 0 34px ${theme.accent}, 0 16px 26px rgba(0,0,0,0.4)`} : {}), display: 'flex', flexDirection: n === 2 ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: n === 2 ? 18 : 2, translate: `0 ${(1 - s) * 60}px`, opacity: clamp(s * 1.6), scale: String(on ? 1.03 : 1)}}>
						<div style={{position: 'absolute', left: -10, top: -14, width: 48, height: 48, borderRadius: 24, color: INK, fontFamily: display, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', ...slab(theme.accent, 4)}}>{'ABCD'[i]}</div>
						<Obj e={o.emoji} size={n === 2 ? 92 : 68} />
						<div style={{position: 'relative', fontFamily: body, fontWeight: 900, fontSize: size, color: INK, lineHeight: 1, textAlign: 'center', padding: n === 2 ? 0 : '0 10px'}}>{o.label}</div>
					</div>
				);
			})}
		</div>
	);
};

const BeatView: React.FC<{b: SnackBeat; theme: Theme; small?: boolean}> = ({b, theme, small}) => {
	const f = useCurrentFrame();
	const l = useLook();
	const out = clamp((f - (b.duration - 6)) / 6);
	const push = 1 + 0.035 * (f / Math.max(1, b.duration)); // the camera moves in a little
	const t = l.move === 'slide' ? `translateX(${-out * 160}px)` : l.move === 'zoom' ? `scale(${1 + out * 0.15})` : `translateY(${-out * 40}px)`;
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `${t} scale(${push})`, transformOrigin: '50% 40%'}}>
			<AbsoluteFill style={small ? {transform: 'scale(0.78)', transformOrigin: '50% 250px'} : undefined}>
				<VisualView v={b.visual} duration={b.duration} theme={theme} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const RichSnack: React.FC<SnackProps> = ({beats, chunks, audio, format, theme, endAt, look = DEFAULT_LOOK}) => {
	const f = useCurrentFrame();
	// a script without a first beat on frame 0 still opens on its first picture, never on an empty stage
	const shown = beats.map((b, i) => (i === 0 && b.from > 0 ? {...b, duration: b.duration + b.from, from: 0} : b));
	const hook = shown[0]?.visual;
	const guess = shown.findIndex((b) => b.visual.kind === 'choice');
	const options = hook?.kind === 'hook' && hook.options?.length && guess > 1 ? hook.options : null;
	const current = shown.findIndex((b) => f >= b.from && f < b.from + b.duration);
	return (
		<LookCtx.Provider value={look}>
			<AbsoluteFill>
				<Stage theme={theme} shift={Math.max(0, current)} bg={look.bg} seed={look.seed} />
				{shown.map((b, i) => (
					<Sequence key={i} from={b.from} durationInFrames={b.duration}>
						<BeatView b={b} theme={theme} small={!!options && i > 0 && i < guess} />
					</Sequence>
				))}
				{options ? <Answers options={options} from={shown[1].from - 5} until={shown[guess].from} theme={theme} /> : null}
				<Brand format={format} theme={theme} />
				<EndCard endAt={endAt} theme={theme} format={format} look={look} />
				<Captions chunks={chunks} accent={theme.accent} endAt={endAt} />
				{audio ? <Audio src={staticFile(audio)} /> : null}
			</AbsoluteFill>
		</LookCtx.Provider>
	);
};
