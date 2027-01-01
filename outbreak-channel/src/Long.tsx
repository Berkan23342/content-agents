import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';
import {C, Defs, H, W, clamp} from './art';
import {Beat, OUTDOORS, TONES} from './Diary';
import {RICH} from './rich';
import {Gfx, Mirrored, RichFog, RichRain, TorchAt} from './rich/kit';

// The long horizontal story (scripts/long.py): 16:9, 8-10 minutes, one whole story. The scenes are the same drawings
// as in the Shorts (1080x1920, vector), but the camera is a real wide frame: it looks at a 1080x607 window of the
// drawing (WIDE below says where) and tilts and pans inside it, so the picture fills the whole screen.

const anton = loadAnton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const elite = loadElite('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

export const LW = 1920;
export const LH = 1080;
const BASE = LW / W;

/** Where the wide camera looks in each scene: [x, y, zoom]. The first is the establishing shot. */
export const WIDE: Record<string, [number, number, number][]> = {
	building: [[540, 860, 1], [540, 1640, 1], [540, 760, 1.5]],
	window: [[540, 980, 1], [540, 700, 1.15], [540, 1230, 1.15]],
	street: [[540, 1300, 1], [540, 960, 1], [540, 1480, 1.3]],
	rooftop: [[540, 1100, 1], [540, 800, 1], [600, 1350, 1.2]],
	room: [[540, 1150, 1], [540, 700, 1], [560, 1350, 1.25], [350, 1030, 1.55]],
	door: [[540, 900, 1], [540, 1550, 1], [600, 900, 1.4]],
	peephole: [[540, 960, 1], [540, 960, 1.25]],
	hallway: [[540, 930, 1], [540, 880, 1.45], [540, 1130, 1.1]],
	stairwell: [[540, 960, 1], [540, 1000, 1.4]],
	kitchen: [[540, 1050, 1], [540, 800, 1], [600, 1150, 1.3]],
	phone: [[540, 770, 1]],
	radio: [[540, 980, 1], [540, 950, 1.3]],
	supplies: [[540, 610, 1.05]],
	tower: [[540, 700, 1], [540, 1640, 1], [540, 1100, 1]],
	office: [[540, 1000, 1], [540, 1300, 1], [600, 900, 1.3], [330, 1395, 1.45]],
	elevator: [[540, 900, 1], [540, 450, 1], [540, 1050, 1.3]],
	forest: [[540, 1350, 1], [540, 900, 1], [540, 1500, 1.2]],
	cabin: [[540, 1100, 1], [540, 750, 1], [560, 1300, 1.2]],
	truck: [[540, 850, 1], [540, 1250, 1], [540, 900, 1.3]],
	lake: [[540, 1200, 1], [540, 850, 1], [540, 1450, 1.2]],
	gas_station: [[540, 1150, 1], [540, 900, 1], [540, 1400, 1.2]],
	supermarket: [[540, 960, 1], [540, 1000, 1.5], [540, 1250, 1.1]],
	hospital: [[540, 960, 1], [540, 950, 1.5], [600, 1350, 1.1]],
	school: [[540, 960, 1], [540, 950, 1.5], [540, 1250, 1.1]],
	subway: [[540, 960, 1], [540, 950, 1.5], [540, 1250, 1.1]],
	skybridge: [[540, 960, 1], [540, 850, 1.4], [540, 1250, 1]],
	lobby: [[540, 850, 1], [540, 900, 1.35], [540, 1250, 1]],
	rail: [[540, 960, 1], [700, 980, 1.3]],
	cab: [[540, 960, 1], [540, 920, 1.3]],
	train_car: [[540, 960, 1], [540, 930, 1.2]],
	signal_box: [[540, 960, 1], [600, 880, 1.5]],
	levers: [[540, 960, 1], [590, 980, 1.35]],
	gauge: [[540, 960, 1]],
};

const keep = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const WideBeat: React.FC<{b: Beat}> = ({b}) => {
	const f = useCurrentFrame();
	const t = f / Math.max(1, b.duration);
	const Scene = RICH[b.scene];
	const views = WIDE[b.scene];
	const [vx, vy, vz] = views[(b.shot ?? 0) % views.length];
	let move = 1.05;
	let px = 0;
	let py = 0;
	if (b.cam === 'push') move = 1.02 + 0.09 * t;
	if (b.cam === 'pull') move = 1.11 - 0.09 * t;
	if (b.cam === 'left' || b.cam === 'right') {
		move = 1.12;
		px = (b.cam === 'left' ? -1 : 1) * (t - 0.5) * 110;
	}
	if (b.cam === 'up' || b.cam === 'down') py = (b.cam === 'up' ? -1 : 1) * (t - 0.5) * 260;
	const s = BASE * vz * move;
	const hw = LW / 2 / s;
	const hh = LH / 2 / s;
	const cx = keep((b.flip ? W - vx : vx) + px, hw, W - hw);
	const cy = keep(vy + py, hh, H - hh);
	let sx = 0;
	let sy = 0;
	for (const h of b.hits) {
		const d = f - h;
		if (d >= 0 && d < 16) {
			const k = Math.exp(-d / 5) * 14;
			sx += Math.sin(d * 2.1) * k;
			sy += Math.cos(d * 2.7) * k;
		}
	}
	const fade = Math.max(b.cutIn ? 1 - clamp(f / 6) : 0, b.cutOut ? clamp((f - (b.duration - 5)) / 5) : 0);
	const lx = LW / 2 + Math.sin(f / 23) * 420 + Math.sin(f / 9) * 30;
	const ly = LH / 2 + Math.cos(f / 31) * 170;
	const localX = cx + (lx - LW / 2) / s;
	const torch = b.flashlight ? {x: b.flip ? W - localX : localX, y: cy + (ly - LH / 2) / s, s: s / 1.3} : null;
	const tone = TONES[b.tone];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000', filter: 'brightness(1.26) contrast(1.1) saturate(1.16)'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${LW / 2 - cx * s + sx}px, ${LH / 2 - cy * s + sy}px) scale(${s})`}}>
				<svg width={0} height={0} style={{position: 'absolute'}}>
					<Defs />
				</svg>
				<AbsoluteFill style={{transform: b.flip ? 'scaleX(-1)' : undefined}}>
					<TorchAt.Provider value={torch}>
						<Mirrored.Provider value={!!b.flip}>{Scene ? <Scene p={{...b.p, rain: b.rain}} f={f} s={b.seed ?? 0} place={b.place ?? 0} /> : null}</Mirrored.Provider>
					</TorchAt.Provider>
				</AbsoluteFill>
				{b.fog ? <RichFog f={f} /> : null}
				{b.rain && OUTDOORS.has(b.scene) ? <RichRain f={f} /> : null}
			</div>
			{tone ? <AbsoluteFill style={tone} /> : null}
			{typeof b.p.sign === 'string' ? (
				<div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
					<span style={{display: 'inline-block', padding: '14px 46px 20px', border: '8px solid #ff5a4a', borderRadius: 26, background: 'rgba(12,4,10,0.72)', fontFamily: anton, fontSize: 120, letterSpacing: 10, color: '#ffe2d8', textShadow: '0 0 18px #ff4a3a, 0 0 60px #ff3020', boxShadow: '0 0 50px rgba(255,60,40,0.7), inset 0 0 40px rgba(255,60,40,0.45)', opacity: f < 26 && Math.floor(f / 4) % 2 ? 0.25 : 1}}>{b.p.sign}</span>
				</div>
			) : null}
			{torch ? <AbsoluteFill style={{background: `radial-gradient(circle at ${lx}px ${ly}px, rgba(255,240,205,0.12) 0px, rgba(2,3,8,0.05) 380px, rgba(2,3,8,0.4) 640px, rgba(2,3,8,0.6) 1100px)`}} /> : null}
			{b.alarm ? <AbsoluteFill style={{background: C.red, mixBlendMode: 'multiply', opacity: 0.25 + 0.2 * Math.sin(f / 4)}} /> : null}
			{fade > 0 ? <AbsoluteFill style={{background: '#000', opacity: fade}} /> : null}
		</AbsoluteFill>
	);
};

/** Every scene and every wide shot on one sheet, to check the framing. */
export const WideSheet: React.FC<{names?: string[]; p?: Record<string, unknown>; flip?: boolean}> = ({names, p, flip}) => {
	const cells = (names ?? Object.keys(WIDE)).flatMap((n) => WIDE[n].map((_, i) => [n, i] as const));
	return (
		<AbsoluteFill style={{background: '#333'}}>
			<Gfx.Provider value={2}>
				{cells.map(([n, i], k) => (
					<div key={k} style={{position: 'absolute', left: (k % 5) * 384, top: Math.floor(k / 5) * 232, width: 380, height: 214, overflow: 'hidden'}}>
						<div style={{width: LW, height: LH, position: 'absolute', transform: `scale(${380 / LW})`, transformOrigin: '0 0'}}>
							<WideBeat b={{from: 0, duration: 90, scene: n, p: p ?? {zombies: 4, zombie: true, light: 'on', guest: 'dev'}, cam: 'still', tone: 'night', rain: false, fog: false, flashlight: false, alarm: false, cutIn: false, cutOut: false, hits: [], seed: 5, place: 3, shot: i, flip}} />
						</div>
						<div style={{position: 'absolute', left: 4, top: 2, color: '#fff', fontSize: 18, fontFamily: 'sans-serif', textShadow: '0 0 4px #000'}}>{`${n} ${i}`}</div>
					</div>
				))}
			</Gfx.Provider>
		</AbsoluteFill>
	);
};

/** The beats of one story on a sheet (props: s), to look at every picture before the long render. */
export const BeatSheet: React.FC<{s?: {scene: string; p: Record<string, unknown>; shot: number; t: string}[]}> = ({s = []}) => (
	<AbsoluteFill style={{background: '#333'}}>
		<Gfx.Provider value={2}>
			{s.map((x, k) => (
				<div key={k} style={{position: 'absolute', left: (k % 4) * 480, top: Math.floor(k / 4) * 300, width: 476, height: 268, overflow: 'hidden'}}>
					<div style={{width: LW, height: LH, position: 'absolute', transform: `scale(${476 / LW})`, transformOrigin: '0 0'}}>
						<WideBeat b={{from: 0, duration: 120, scene: x.scene, p: x.p, cam: 'still', tone: 'night', rain: false, fog: false, flashlight: false, alarm: false, cutIn: false, cutOut: false, hits: [], seed: k, place: 3, shot: x.shot}} />
					</div>
				</div>
			))}
			{s.map((x, k) => <div key={k} style={{position: 'absolute', left: (k % 4) * 480 + 4, top: Math.floor(k / 4) * 300 + 270, color: '#fff', fontSize: 16, fontFamily: 'sans-serif'}}>{x.t}</div>)}
		</Gfx.Provider>
	</AbsoluteFill>
);

// ---------------------------------------------------------------- the whole film
type Chunk = {words: string[]; hl: boolean[]; at: number; until: number; talk?: boolean};
type Night = {at: number; n: number; name: string};
export type LongProps = {durationInFrames: number; audio: string; title: string; thumb: string[]; grade?: string | null; beats: Beat[]; chunks: Chunk[]; nights: Night[]; endAt: number; question?: string; thumbBeat?: Partial<Beat>};

const PAPER = '#efe6d2';

const Subtitles: React.FC<{chunks: Chunk[]}> = ({chunks}) => {
	const f = useCurrentFrame();
	const c = chunks.find((k) => f >= k.at && f < k.until);
	if (!c) return null;
	return (
		<div style={{position: 'absolute', left: 160, right: 160, bottom: 74, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 20px', opacity: c.at === 0 ? 1 : clamp((f - c.at + 2) / 4)}}>
			{c.words.map((w, i) => (
				<span key={i} style={{fontFamily: anton, fontSize: 74, lineHeight: 1.16, letterSpacing: 1, color: c.hl[i] ? '#ff5146' : c.talk ? '#ffe39a' : '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.85)'}}>{w}</span>
			))}
		</div>
	);
};

/** "NIGHT 12" over the first picture of a night, then small in the corner. */
const NightCard: React.FC<{nights: Night[]; endAt: number}> = ({nights, endAt}) => {
	const f = useCurrentFrame();
	const now = [...nights].reverse().find((n) => f >= n.at);
	if (!now || f >= endAt) return null;
	const t = f - now.at;
	const big = clamp(t / 6) * clamp((72 - t) / 12);
	const small = clamp((t - 74) / 14);
	return (
		<>
			{big > 0 ? (
				<AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,${0.72 * big}) 0%, rgba(0,0,0,0) 62%)`, justifyContent: 'center', paddingLeft: 130, boxSizing: 'border-box'}}>
					<div style={{fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fff', opacity: big, transform: `translateX(${(1 - clamp(t / 10)) * -50}px)`}}>{`NIGHT ${now.n}`}</div>
					<div style={{fontFamily: elite, fontSize: 62, color: PAPER, marginTop: 18, opacity: big * clamp((t - 8) / 10)}}>{now.name}</div>
				</AbsoluteFill>
			) : null}
			{small > 0 ? <div style={{position: 'absolute', left: 48, top: 40, padding: '4px 20px 8px', borderRadius: 12, background: 'rgba(6,5,14,0.6)', fontFamily: anton, fontSize: 40, letterSpacing: 3, color: PAPER, opacity: 0.9 * small, textShadow: '0 3px 12px #000'}}>{`NIGHT ${now.n}`}</div> : null}
		</>
	);
};

const End: React.FC<{endAt: number; question?: string}> = ({endAt, question = 'WHICH ROOM WOULD YOU GO BACK TO?'}) => {
	const f = useCurrentFrame() - endAt;
	if (f < 0) return null;
	const show = (at: number) => clamp((f - at) / 14);
	return (
		<AbsoluteFill style={{background: '#000', opacity: clamp(f / 8), justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
			<div style={{fontFamily: elite, fontSize: 130, color: PAPER}}>{'THE END'.slice(0, Math.max(0, Math.floor((f - 14) / 4)))}</div>
			<div style={{fontFamily: anton, fontSize: 70, color: C.red, marginTop: 60, opacity: show(60)}}>{question}</div>
			<div style={{fontFamily: elite, fontSize: 46, color: PAPER, marginTop: 26, opacity: 0.85 * show(90)}}>Tell me in the comments, and subscribe for the next story</div>
		</AbsoluteFill>
	);
};

export const Long: React.FC<LongProps> = ({beats, chunks, nights, endAt, grade, audio, question}) => (
	<Gfx.Provider value={2}>
		<AbsoluteFill style={{background: '#000'}}>
			{beats.map((b, i) => (
				<Sequence key={i} from={b.from} durationInFrames={b.duration}>
					<WideBeat b={b} />
				</Sequence>
			))}
			{grade ? <AbsoluteFill style={{background: grade, mixBlendMode: 'soft-light', opacity: 0.3}} /> : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%), linear-gradient(rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 100%)'}} />
			<NightCard nights={nights} endAt={endAt} />
			<Subtitles chunks={chunks} />
			<End endAt={endAt} question={question} />
			{audio ? <Audio src={staticFile(audio)} /> : null}
		</AbsoluteFill>
	</Gfx.Provider>
);

/** The thumbnail (1280x720): the corridor, the dead man, and three short lines. */
export const LongThumb: React.FC<LongProps> = ({thumb, thumbBeat}) => (
	<Gfx.Provider value={2}>
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: LW, height: LH, transform: 'scale(0.6667) translateX(330px)', transformOrigin: '0 0'}}>
				<WideBeat b={{from: 0, duration: 90, scene: 'hallway', p: {light: 'on', zombie: true}, cam: 'still', tone: 'night', rain: false, fog: false, flashlight: false, alarm: false, cutIn: false, cutOut: false, hits: [], seed: 5, place: 3, shot: 1, ...thumbBeat}} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, #050308 0%, #050308 18%, rgba(5,3,8,0.82) 38%, rgba(5,3,8,0) 62%)'}} />
			<div style={{position: 'absolute', left: 50, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
				{thumb.map((t, i) => <div key={t} style={{fontFamily: anton, fontSize: 138, lineHeight: 1.1, color: i === thumb.length - 1 ? '#ff4136' : '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill'}}>{t}</div>)}
			</div>
		</AbsoluteFill>
	</Gfx.Provider>
);
