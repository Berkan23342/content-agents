import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Question, QuizProps, QuizScene} from '../Quiz';
import {body, display} from '../Quiz';
import {Confetti, GREEN, INK, Podium, RED, Rays, RichBrain, Ring, Theme, blinkAt, clamp, down, glass, lettering, mix, slab, up} from './kit';
import {Stage} from './stage';

// The trivia quiz in the rich look: the same timing and layout as ../Quiz.tsx, as a game show.
type Of<T extends QuizScene['type']> = Extract<QuizScene, {type: T}>;
const edgeOf = (t: Theme) => down(mix(t.a, t.b, 0.5), 0.35);

const Hook: React.FC<{scene: Of<'hook'>; theme: Theme}> = ({scene, theme}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const out = clamp((f - (scene.duration - 8)) / 8);
	const hop = Math.abs(Math.sin(f / 8));
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<Rays x={540} y={560} r={1050} color={theme.accent} opacity={0.42} speed={0.6} />
			<Podium x={540} y={690} w={480} theme={theme} shadow={1 - hop * 0.6} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, height: 402, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transformOrigin: '50% 100%', transform: `translateY(${-hop * 34}px) rotate(${Math.sin(f / 11) * 5}deg) scale(${1 + hop * 0.02}, ${0.97 + hop * 0.03})`}}><RichBrain size={400} blink={blinkAt(f + 40)} /></div>
			{scene.title.map((line, i) => {
				const s = 0.9 + 0.1 * spring({frame: f - i * 4, fps, config: {damping: 9, stiffness: 160}});
				const size = line.length > 10 ? 146 : 176;
				return <div key={i} style={{position: 'absolute', top: 830 + i * 172, width: '100%', textAlign: 'center', fontFamily: display, fontSize: size, lineHeight: 1.02, ...lettering(size, i % 2 ? theme.accent : '#ffffff', i % 2 ? down(theme.accent, 0.5) : edgeOf(theme)), transform: `scale(${s})`}}>{line}</div>;
			})}
			<div style={{position: 'absolute', top: 860 + scene.title.length * 172 + 20, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${1 + 0.04 * Math.sin(f / 4)}) rotate(-3deg)`}}><span style={{fontFamily: display, fontSize: 70, color: INK, padding: '14px 40px', borderRadius: 40, ...slab(theme.accent, 12)}}>{scene.sub}</span></div>
		</AbsoluteFill>
	);
};

const textSize = (s: string) => (s.length < 34 ? 88 : s.length < 60 ? 78 : s.length < 90 ? 68 : 58);

/** The first question opens the video: card and answers are already in place in the very first frame (no title card). */
const headStart = (q: Question) => (q.from === 0 ? 40 : 0);

const Card: React.FC<{q: Question; theme: Theme; total: number}> = ({q, theme, total}) => {
	const f = useCurrentFrame() + headStart(q);
	const {fps} = useVideoConfig();
	const s = 0.8 + 0.2 * spring({frame: f, fps, config: {damping: 11, stiffness: 150}});
	return (
		<div style={{position: 'absolute', left: 80, top: 262, width: 920, height: 620, transform: `scale(${s})`, transformOrigin: '50% 60%'}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 56, ...slab('#ffffff', 22)}} />
			<div style={{position: 'absolute', inset: 14, borderRadius: 44, border: `5px solid ${mix(theme.a, '#ffffff', 0.72)}`}} />
			<div style={{position: 'absolute', top: -30, width: '100%', display: 'flex', justifyContent: 'center'}}><span style={{fontFamily: display, fontSize: 44, letterSpacing: 1, color: '#ffffff', padding: '10px 34px', borderRadius: 34, textShadow: '0 3px 0 rgba(0,0,0,0.35)', ...slab(theme.a, 9)}}>{q.from === 0 ? `CAN YOU GET ${total}/${total}?` : `QUESTION ${q.n}/${total}`}</span></div>
			{q.kind === 'flag' && q.flag ? (
				<div style={{position: 'absolute', left: 160, top: 78, width: 600, height: 450, borderRadius: 14, overflow: 'hidden', boxShadow: '0 16px 30px rgba(20,12,50,0.4), 0 0 0 5px #fff'}}>
					<Img src={staticFile(q.flag)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					{/* folds of cloth running over the flag */}
					<div style={{position: 'absolute', inset: -80, backgroundImage: 'linear-gradient(98deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 16%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.26) 58%, rgba(0,0,0,0) 80%, rgba(255,255,255,0) 100%)', backgroundSize: '270px 100%', backgroundPositionX: f * 3.4}} />
				</div>
			) : (
				<div style={{position: 'absolute', left: 60, right: 60, top: 60, bottom: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
					{q.kind === 'math' ? <span style={{fontFamily: display, fontSize: q.text.length > 16 ? 100 : q.text.length > 10 ? 124 : 150, color: INK, lineHeight: 1.1}}>{q.text}</span> : <span style={{fontFamily: body, fontWeight: 900, fontSize: textSize(q.text), color: INK, lineHeight: 1.18}}>{q.text}</span>}
				</div>
			)}
		</div>
	);
};

const Mark: React.FC<{ok: boolean; since: number}> = ({ok, since}) => {
	const {fps} = useVideoConfig();
	return <svg width={84} height={84} viewBox="-46 -46 92 92" style={{transform: `scale(${spring({frame: since, fps, config: {damping: 9}})})`, filter: 'drop-shadow(0 5px 5px rgba(0,0,0,0.35))'}}><circle r={42} fill="#fff" /><circle r={35} fill={ok ? '#16a34a' : RED} /><path d={ok ? 'M-16 2 L-4 14 L18 -12' : 'M-13 -13 L13 13 M13 -13 L-13 13'} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};

const Options: React.FC<{q: Question; theme: Theme}> = ({q, theme}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const revealed = f >= q.revealAt;
	const since = f - q.revealAt;
	const pulse = revealed ? 1.03 + 0.09 * Math.exp(-since / 6) * Math.cos(since / 2) : 1;
	const dim = 'grayscale(0.85) brightness(0.6)';
	if (q.kind === 'tf')
		return (
			<>
				{q.options.map((o, i) => {
					const s = spring({frame: f + headStart(q) - 6 - i * 4, fps, config: {damping: 11, stiffness: 150}});
					const right = i === q.answer;
					return (
						<div key={i} style={{position: 'absolute', left: i === 0 ? 130 : 560, top: 1030, width: 390, height: 210, borderRadius: 48, ...slab(i === 0 ? GREEN : RED, 18), filter: revealed && !right ? dim : undefined, transform: `scale(${s * (revealed && right ? pulse : revealed ? 0.94 : 1)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<span style={{fontFamily: display, fontSize: 100, ...lettering(76, '#ffffff', i === 0 ? '#0f6b34' : '#8f1d1d')}}>{o}</span>
							{revealed ? <div style={{position: 'absolute', right: -18, top: -30}}><Mark ok={right} since={since} /></div> : null}
						</div>
					);
				})}
				{q.note && revealed ? <div style={{position: 'absolute', left: 100, width: 880, top: 1300, display: 'flex', justifyContent: 'center', transform: `scale(${spring({frame: since - 6, fps, config: {damping: 11}})})`}}><span style={{fontFamily: body, fontWeight: 800, fontSize: 52, color: INK, padding: '20px 36px', borderRadius: 34, textAlign: 'center', lineHeight: 1.2, ...slab('#ffffff', 10)}}>{q.note}</span></div> : null}
			</>
		);
	return (
		<>
			{q.options.map((o, i) => {
				const s = spring({frame: f + headStart(q) - 6 - i * 3, fps, config: {damping: 12, stiffness: 150}});
				const right = i === q.answer;
				const won = revealed && right;
				return (
					<div key={i} style={{position: 'absolute', left: 130, top: 1004 + i * 138, width: 820, height: 114, borderRadius: 57, ...slab(won ? GREEN : '#ffffff', 12), filter: revealed && !right ? dim : undefined, opacity: s, transform: `translateX(${interpolate(s, [0, 1], [700, 0])}px) scale(${won ? pulse : revealed ? 0.95 : 1})`, display: 'flex', alignItems: 'center'}}>
						<div style={{width: 86, height: 86, marginLeft: 14, borderRadius: 43, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...slab(won ? '#ffffff' : theme.a, 5)}}><span style={{fontFamily: display, fontSize: 52, color: won ? '#16a34a' : '#ffffff'}}>{'ABCD'[i]}</span></div>
						<span style={{fontFamily: body, fontWeight: 900, fontSize: o.length > 22 ? 40 : o.length > 16 ? 46 : 54, color: won ? '#ffffff' : INK, marginLeft: 26, whiteSpace: 'nowrap'}}>{o}</span>
						{revealed ? <div style={{position: 'absolute', right: 16, top: 14}}><Mark ok={right} since={since} /></div> : null}
					</div>
				);
			})}
		</>
	);
};

const Ask: React.FC<{q: Question; theme: Theme; total: number}> = ({q, theme, total}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const out = clamp((f - (q.duration - 8)) / 8);
	const revealed = f >= q.revealAt;
	const left = clamp(1 - (f - q.timerAt) / q.timerLen);
	const secs = Math.max(1, Math.ceil(left * (q.timerLen / fps) - 0.001));
	const [x, y] = q.kind === 'tf' ? [q.answer ? 755 : 325, 1130] : [540, 1004 + q.answer * 138 + 57];
	const beat = f >= q.timerAt && !revealed ? 1 + 0.12 * Math.exp(-((f - q.timerAt) % fps) / 4) : 1;
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `translateX(${-out * 120}px)`}}>
			{revealed ? <Rays x={x} y={y} r={900} color="#d9ffe4" opacity={clamp((f - q.revealAt) / 8) * 0.6} speed={0.9} /> : null}
			<Card q={q} theme={theme} total={total} />
			<Options q={q} theme={theme} />
			<div style={{position: 'absolute', left: 540 - 90, top: 880 - 90, transform: `scale(${beat})`}}><Ring size={180} left={left} done={revealed} color={theme.accent} font={display} label={revealed ? <svg width={110} height={110} viewBox="-55 -55 110 110" style={{transform: `scale(${spring({frame: f - q.revealAt, fps, config: {damping: 9}})})`}}><path d="M-30 2 L-8 24 L32 -20" stroke={GREEN} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : f < q.timerAt ? '?' : secs} /></div>
			<Confetti at={q.revealAt} x={x} y={y - 40} n={70} />
		</AbsoluteFill>
	);
};

const End: React.FC<{theme: Theme; total: number}> = ({theme, total}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = (at: number) => spring({frame: f - at, fps, config: {damping: 9}});
	const arrow = clamp((f - 24) / 8);
	return (
		<AbsoluteFill>
			<Rays x={540} y={480} r={1050} color={theme.accent} opacity={0.4} speed={0.6} />
			<Podium x={540} y={530} w={380} theme={theme} h={56} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 292, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transformOrigin: '50% 100%', transform: `scale(${0.8 + 0.2 * pop(0)}) translateY(${-Math.abs(Math.sin(f / 7)) * 20}px)`}}><RichBrain size={290} blink={blinkAt(f + 20)} /></div>
			{['HOW MANY', 'DID YOU GET?'].map((l, i) => <div key={l} style={{position: 'absolute', top: 680 + i * 160, width: '100%', textAlign: 'center', fontFamily: display, fontSize: i ? 140 : 160, lineHeight: 1, ...lettering(150, i ? theme.accent : '#ffffff', i ? down(theme.accent, 0.5) : edgeOf(theme)), transform: `scale(${pop(3 + i * 4)})`}}>{l}</div>)}
			<div style={{position: 'absolute', top: 1050, width: '100%', display: 'flex', justifyContent: 'center', gap: 14}}>
				{Array.from({length: total + 1}, (_, k) => <div key={k} style={{width: 112, height: 112, borderRadius: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(10 + k * 3)}) translateY(${Math.sin(f / 7 - k * 0.7) * 7}px)`, ...slab(k === total ? theme.accent : '#ffffff', 10)}}><span style={{fontFamily: display, fontSize: 64, color: k === total ? INK : theme.a}}>{k}</span></div>)}
			</div>
			<div style={{position: 'absolute', top: 1250, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pop(16) * (1 + 0.03 * Math.sin(f / 5))}) rotate(-2deg)`}}><span style={{fontFamily: display, fontSize: 66, color: INK, padding: '16px 38px', borderRadius: 40, ...slab(theme.accent, 12)}}>COMMENT YOUR SCORE!</span></div>
			<svg style={{position: 'absolute', left: 760, top: 1370, opacity: arrow, transform: `translate(${Math.sin(f / 4) * 8}px, ${Math.sin(f / 4) * 8}px)`, filter: 'drop-shadow(0 7px 0 rgba(0,0,0,0.35))'}} width={190} height={190} viewBox="0 0 190 190"><path d="M20 20 Q120 30 150 140 M112 128 L152 150 L168 104" stroke="#ffffff" strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
			<Confetti at={2} x={540} y={520} n={80} power={1.1} />
		</AbsoluteFill>
	);
};

export const RichQuiz: React.FC<QuizProps> = ({scenes, audio, theme, total}) => {
	const f = useCurrentFrame();
	const questions = scenes.filter((s): s is Question => s.type === 'question');
	const done = questions.filter((q) => f >= q.from + q.revealAt).length;
	const current = questions.filter((q) => f >= q.from).length - 1;
	const inQuiz = current >= 0 && scenes.some((s) => s.type === 'question' && f >= s.from && f < s.from + s.duration);
	return (
		<AbsoluteFill style={{fontFamily: body}}>
			<Stage theme={theme} shift={Math.max(0, current)} bg="stripes" seed={7} />
			{scenes.map((s, i) => (
				<Sequence key={i} from={s.from} durationInFrames={s.duration}>
					{s.type === 'hook' && <Hook scene={s} theme={theme} />}
					{s.type === 'question' && <Ask q={s} theme={theme} total={total} />}
					{s.type === 'end' && <End theme={theme} total={total} />}
				</Sequence>
			))}
			<div style={{position: 'absolute', top: 76, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '6px 30px 6px 16px', borderRadius: 50, ...glass()}}><RichBrain size={62} blink={blinkAt(f)} /><span style={{fontFamily: display, fontSize: 42, letterSpacing: 1, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.35)'}}>BRAIN SNACK QUIZ</span></div>
			</div>
			{inQuiz ? (
				<div style={{position: 'absolute', top: 178, width: '100%', display: 'flex', justifyContent: 'center', gap: 12}}>
					{Array.from({length: total}, (_, i) => {
						const c = i < done ? GREEN : i === current ? theme.accent : null;
						return <div key={i} style={{width: 132, height: 22, borderRadius: 11, background: c ? `linear-gradient(${up(c, 0.6)}, ${c} 60%, ${down(c, 0.2)})` : 'linear-gradient(rgba(5,2,20,0.55), rgba(255,255,255,0.25))', boxShadow: c ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${c}` : 'inset 0 3px 5px rgba(0,0,0,0.45)'}} />;
					})}
				</div>
			) : null}
			{audio ? <Audio src={staticFile(audio)} /> : null}
		</AbsoluteFill>
	);
};
