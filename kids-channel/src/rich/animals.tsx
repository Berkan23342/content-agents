import React from 'react';
import type {Pose} from '../critter';
import {Ball, Eye, Mouth, Tone, armAngles, blend, range} from './kit';

type A = React.FC<{pose: Pose; color: string}>;

// ---------------------------------------------------------------- the parts every animal shares
type BodyProps = {
	k: string; // the animal's name: its gradients are `${k}-m` main, `-d` dark, `-b` belly, `-p` paws
	pose: Pose;
	feet?: 'paw' | 'hoof' | 'web' | 'long';
	arms?: 'paw' | 'hoof' | 'wing';
	belly?: boolean;
	tail?: React.ReactNode;
	marks?: React.ReactNode; // spots or a shell plate, clipped to the body
	wide?: number;
};

/** Body, arms and feet, softly shaded. The head is drawn on top by each animal. viewBox 200x300. */
const Body: React.FC<BodyProps> = ({k, pose, feet = 'paw', arms = 'paw', belly = true, tail, marks, wide = 1}) => {
	const w = pose.walk ?? 0;
	const lift = (s: number) => (pose.walk === undefined ? 0 : Math.max(0, s * Math.sin(w)) * 16);
	const [aL, aR] = armAngles(pose);
	const line = `url(#${k}-d)`;
	const torso = 'M100 160 C134 160 150 200 151 230 C151 264 128 280 100 280 C72 280 49 264 49 230 C50 200 66 160 100 160Z';
	const leg = (x: number, s: 1 | -1) => (
		<g transform={`translate(0 ${-lift(-s)})`}>
			{feet === 'web' ? null : <ellipse cx={x} cy={262} rx={19} ry={22} fill={`url(#${k}-m)`} />}
			{feet === 'hoof' ? (
				<>
					<path d={`M${x - 20} 293 Q${x - 20} 270 ${x} 270 Q${x + 20} 270 ${x + 20} 293 Q${x} 299 ${x - 20} 293Z`} fill={`url(#${k}-p)`} />
					<path d={`M${x} 280 V295`} stroke="#000" strokeWidth={2.5} opacity={0.3} />
				</>
			) : feet === 'web' ? (
				<>
					<path d={`M${x} 262 V282`} stroke={`url(#${k}-p)`} strokeWidth={11} strokeLinecap="round" />
					<path d={`M${x - 24} 294 Q${x - 18} 276 ${x} 276 Q${x + 18} 276 ${x + 24} 294 Q${x + 14} 290 ${x + 10} 297 Q${x} 290 ${x - 10} 297 Q${x - 14} 290 ${x - 24} 294Z`} fill={`url(#${k}-p)`} />
				</>
			) : (
				<>
					<ellipse cx={x + s * 4} cy={284} rx={feet === 'long' ? 29 : 24} ry={14} fill={`url(#${k}-p)`} />
					{[-8, 0, 8].map((d) => <path key={d} d={`M${x + s * 4 + d} 288 v7`} stroke="#3a1a30" strokeWidth={2.6} strokeLinecap="round" opacity={0.28} />)}
				</>
			)}
		</g>
	);
	const arm = (x: number, a: number, s: 1 | -1) =>
		arms === 'wing' ? (
			<g transform={`translate(${100 + s * 46} 192) rotate(${a})`}>
				<g transform={`scale(${s} 1)`}>
					<path d="M0 -6 C26 10 28 44 12 72 C8 66 6 64 2 72 C-2 62 -6 60 -10 64 C-18 36 -16 8 0 -6Z" fill={line} />
					<path d="M0 -8 C20 6 22 34 10 56 C6 50 2 50 -2 56 C-12 36 -14 8 0 -8Z" fill={`url(#${k}-m)`} />
				</g>
			</g>
		) : (
			<g transform={`rotate(${a} ${x} 194)`}>
				<path d={`M${x - 14} 194 C${x - 17} 216 ${x - 13} 234 ${x - 12} 246 L${x + 12} 246 C${x + 13} 234 ${x + 17} 216 ${x + 14} 194 A14 14 0 0 0 ${x - 14} 194Z`} fill={`url(#${k}-m)`} />
				<circle cx={x} cy={251} r={15} fill={`url(#${k}-p)`} />
				{arms === 'paw' ? [-5, 4].map((d) => <path key={d} d={`M${x + d} 256 v7`} stroke="#3a1a30" strokeWidth={2.4} strokeLinecap="round" opacity={0.26} />) : null}
			</g>
		);
	return (
		<g>
			{tail}
			{leg(76, -1)}
			{leg(124, 1)}
			<g transform={wide === 1 ? undefined : `translate(${100 - 100 * wide} 0) scale(${wide} 1)`}>
				<path d={torso} fill={`url(#${k}-m)`} />
				<clipPath id={`${k}-clip`}><path d={torso} /></clipPath>
				{marks ? <g clipPath={`url(#${k}-clip)`}>{marks}</g> : null}
				{belly ? <path d="M100 180 C124 180 134 208 134 232 C134 258 118 270 100 270 C82 270 66 258 66 232 C66 208 76 180 100 180Z" fill={`url(#${k}-b)`} /> : null}
				<g clipPath={`url(#${k}-clip)`}><ellipse cx={100} cy={170} rx={62} ry={17} fill="#3a1540" opacity={0.22} /></g>
			</g>
			{arm(54, aL, -1)}
			{arm(146, aR, 1)}
		</g>
	);
};

const Defs: React.FC<{k: string; m: string; d: string; b: string; p: string; soft?: number}> = ({k, m, d, b, p, soft = 1}) => (
	<defs>
		<Tone id={`${k}-m`} c={m} k={soft} />
		<Tone id={`${k}-d`} c={d} />
		<Tone id={`${k}-b`} c={b} k={0.55} />
		<Tone id={`${k}-p`} c={p} />
	</defs>
);

/** The head leans a little from side to side all the time, so nobody stands like a cardboard figure. */
const Head: React.FC<{pose: Pose; seed: number; children: React.ReactNode}> = ({pose, seed, children}) => (
	<g transform={`rotate(${Math.sin(((pose.frame ?? 0) + seed * 40) / 28) * 2.6} 100 168)`}>{children}</g>
);
const Blush: React.FC<{y: number; dx: number; r?: number; c?: string}> = ({y, dx, r = 1, c = '#ff6f8f'}) => (
	<>
		{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * dx} cy={y} rx={12 * r} ry={7.5 * r} fill={c} opacity={0.42} />)}
	</>
);
const Pair: React.FC<{y: number; dx: number; r: number; pose: Pose; seed: number; iris: string; lid: string}> = ({y, dx, r, pose, seed, iris, lid}) => (
	<>
		{[-1, 1].map((s) => <Eye key={s} x={100 + s * dx} y={y} r={r} blink={pose.blink} frame={(pose.frame ?? 0) + seed * 33} iris={iris} lid={lid} />)}
	</>
);
const Nose: React.FC<{y: number; w?: number; c?: string}> = ({y, w = 13, c = '#3b2733'}) => (
	<>
		<path d={`M${100 - w} ${y - 4} Q100 ${y - 11} ${100 + w} ${y - 4} Q${100 + w - 2} ${y + 7} 100 ${y + 9} Q${100 - w + 2} ${y + 7} ${100 - w} ${y - 4}Z`} fill={c} />
		<ellipse cx={104} cy={y - 4} rx={w * 0.36} ry={2.4} fill="#fff" opacity={0.65} />
	</>
);
/** A muzzle: two cheeks and a chin, with the mouth under the nose. */
const Muzzle: React.FC<{k: string; y: number; dx?: number; r?: number; ry?: number}> = ({k, y, dx = 15, r = 24, ry = 19}) => (
	<>
		<ellipse cx={100} cy={y + 11} rx={r * 0.95} ry={ry} fill={`url(#${k}-b)`} />
		{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * dx} cy={y} rx={r} ry={ry} fill={`url(#${k}-b)`} />)}
	</>
);
const twitch = (f: number, seed: number) => (((f + seed * 37) % 110) < 9 ? Math.sin((((f + seed * 37) % 110) / 9) * Math.PI * 2) * 7 : 0);
const LINE = '#4a2a35';

// ---------------------------------------------------------------- the animals
const Cat: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const tail = Math.sin(f / 17) * 9;
	const ear = (s: 1 | -1) => (
		<g transform={`rotate(${s * twitch(f, s + 2)} ${100 + s * 50} 60)`}>
			<path d={`M${100 + s * 22} 52 Q${100 + s * 44} 14 ${100 + s * 62} 6 Q${100 + s * 76} 28 ${100 + s * 76} 82Z`} fill="url(#cat-m)" />
			<path d={`M${100 + s * 38} 50 Q${100 + s * 50} 28 ${100 + s * 60} 22 Q${100 + s * 66} 40 ${100 + s * 66} 66Z`} fill="#ff9fb2" />
		</g>
	);
	return (
		<>
			<Defs k="cat" m="#f59a3c" d="#d06f1f" b="#fff0da" p="#ffe6c6" />
			<Body k="cat" pose={pose} tail={<g transform={`rotate(${tail} 140 262)`}><path d="M136 262 C186 268 194 226 178 196" fill="none" stroke="url(#cat-d)" strokeWidth={20} strokeLinecap="round" /><path d="M180 206 Q182 200 178 195" fill="none" stroke="#fff0da" strokeWidth={18} strokeLinecap="round" /></g>}
				marks={<>{[196, 218, 240].map((y) => <path key={y} d={`M46 ${y} Q60 ${y - 5} 70 ${y + 4} Q58 ${y + 6} 46 ${y + 10}Z M154 ${y} Q140 ${y - 5} 130 ${y + 4} Q142 ${y + 6} 154 ${y + 10}Z`} fill="#c9631a" opacity={0.75} />)}</>} />
			<Head pose={pose} seed={1}>
				{ear(-1)}{ear(1)}
				<path d="M100 42 C146 42 178 72 180 112 L190 122 L177 126 L182 138 L168 138 C154 160 128 172 100 172 C72 172 46 160 32 138 L18 138 L23 126 L10 122 L20 112 C22 72 54 42 100 42Z" fill="url(#cat-m)" />
				<path d="M100 44 Q95 60 100 78 Q105 60 100 44 M80 47 Q78 60 86 72 Q88 58 80 47 M120 47 Q122 60 114 72 Q112 58 120 47" fill="#c9631a" opacity={0.85} />
				{[-1, 1].map((s) => <path key={s} d={`M${100 + s * 80} 100 q${-s * 14} -2 ${-s * 20} 5 q${s * 12} 0 ${s * 20} 4Z M${100 + s * 76} 122 q${-s * 12} -2 ${-s * 17} 4 q${s * 10} 1 ${s * 16} 4Z`} fill="#c9631a" opacity={0.7} />)}
				<Pair y={104} dx={34} r={20} pose={pose} seed={1} iris="#4f9e3f" lid="#b85a18" />
				<Muzzle k="cat" y={137} r={21} ry={16} />
				<Blush y={134} dx={56} />
				<Nose y={128} w={9} c="#f0647f" />
				<Mouth x={100} y={146} talk={pose.talk ?? 0} line={LINE} />
				{[-1, 1].map((s) => <path key={s} d={`M${100 + s * 40} 134 q${s * 24} -8 ${s * 46} -5 M${100 + s * 40} 141 q${s * 24} 0 ${s * 44} 8`} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.9} />)}
			</Head>
		</>
	);
};

const Dog: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const swing = Math.sin(f / 15) * 4 + (pose.walk === undefined ? 0 : Math.sin((pose.walk ?? 0) * 2) * 10);
	return (
		<>
			<Defs k="dog" m="#dba268" d="#8a5230" b="#fff0dc" p="#f7dfc0" />
			<Body k="dog" pose={pose} tail={<g transform={`rotate(${Math.sin(f / 4) * 14} 142 250)`}><path d="M140 254 Q176 246 180 208" fill="none" stroke="url(#dog-m)" strokeWidth={19} strokeLinecap="round" /><path d="M180 214 L180 207" stroke="#fff0dc" strokeWidth={17} strokeLinecap="round" /></g>} />
			<path d="M62 178 Q100 200 138 178 L139 190 Q100 212 61 190Z" fill="#e8433f" />
			<circle cx={100} cy={206} r={11} fill="#ffc93c" /><circle cx={103} cy={203} r={4} fill="#fff3c0" />
			<Head pose={pose} seed={2}>
				<path d="M100 38 C142 38 170 68 170 108 C170 150 138 172 100 172 C62 172 30 150 30 108 C30 68 58 38 100 38Z" fill="url(#dog-m)" />
				<path d="M100 40 Q86 70 88 106 L112 106 Q114 70 100 40Z" fill="#fff0dc" opacity={0.9} />
				<ellipse cx={136} cy={98} rx={29} ry={31} fill="#9c6237" opacity={0.75} />
				{[-1, 1].map((s) => (
					<g key={s} transform={`rotate(${s * (-10 - swing)} ${100 + s * 54} 58)`}>
						<path d={`M${100 + s * 36} 48 C${100 + s * 72} 34 ${100 + s * 94} 66 ${100 + s * 92} 112 C${100 + s * 90} 142 ${100 + s * 66} 146 ${100 + s * 62} 116 C${100 + s * 60} 90 ${100 + s * 54} 74 ${100 + s * 36} 48Z`} fill="url(#dog-d)" />
					</g>
				))}
				<Pair y={100} dx={32} r={19} pose={pose} seed={2} iris="#7a4a22" lid="#7a4a2a" />
				<Muzzle k="dog" y={138} r={26} ry={20} dx={17} />
				<Blush y={134} dx={50} />
				<Nose y={124} w={16} c="#2f2430" />
				{(pose.talk ?? 0) > 0.08 ? null : <path d="M92 153 Q100 178 110 153Z" fill="#ff7d98" />}
				<Mouth x={100} y={148} talk={pose.talk ?? 0} line={LINE} />
				{[[78, 138], [84, 146], [122, 138], [116, 146]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.9} fill="#a77a55" />)}
			</Head>
		</>
	);
};

const Cow: A = ({pose}) => {
	const f = pose.frame ?? 0;
	return (
		<>
			<Defs k="cow" m="#fffaf6" d="#4a3a48" b="#ffc4cd" p="#5d4a5c" soft={0.7} />
			<Body k="cow" pose={pose} feet="hoof" arms="hoof" belly={false}
				tail={<g transform={`rotate(${Math.sin(f / 14) * 12} 142 236)`}><path d="M142 236 Q176 240 176 268" fill="none" stroke="#efe2e2" strokeWidth={8} strokeLinecap="round" /><path d="M176 262 Q190 276 178 292 Q164 278 176 262Z" fill="url(#cow-d)" /></g>}
				marks={<><path d="M44 196 Q74 176 84 202 Q84 226 58 230 Q40 226 44 196Z M150 226 Q122 222 118 246 Q124 272 152 266Z M112 160 Q134 158 144 178 Q130 194 114 182Z" fill="url(#cow-d)" /><ellipse cx={100} cy={262} rx={30} ry={18} fill="url(#cow-b)" /></>} />
			<path d="M62 178 Q100 198 138 178 L139 189 Q100 210 61 189Z" fill="#3b7dd8" />
			<g transform={`rotate(${Math.sin(f / 9) * 6} 100 196)`}><path d="M88 214 Q88 197 100 197 Q112 197 112 214 L116 218 H84Z" fill="#ffc93c" /><circle cx={100} cy={220} r={4} fill="#a56a10" /><ellipse cx={105} cy={205} rx={3} ry={5} fill="#fff5c9" /></g>
			<Head pose={pose} seed={3}>
				{[-1, 1].map((s) => (
					<g key={s}>
						<path d={`M${100 + s * 30} 44 C${100 + s * 44} 36 ${100 + s * 52} 22 ${100 + s * 46} 6 C${100 + s * 68} 18 ${100 + s * 68} 46 ${100 + s * 50} 58Z`} fill="#f0dcae" />
						<path d={`M${100 + s * 47} 9 C${100 + s * 60} 20 ${100 + s * 62} 32 ${100 + s * 56} 42`} fill="none" stroke="#c9a86c" strokeWidth={4} opacity={0.6} />
						<g transform={`rotate(${s * (12 + Math.sin(f / 16) * 5 + twitch(f, s + 5))} ${100 + s * 60} 76)`}>
							<ellipse cx={100 + s * 80} cy={76} rx={27} ry={15} fill={s > 0 ? 'url(#cow-d)' : 'url(#cow-m)'} />
							<ellipse cx={100 + s * 80} cy={78} rx={17} ry={8} fill="#ffb3c0" />
						</g>
					</g>
				))}
				<path d="M100 34 C140 34 164 64 164 100 C164 146 134 174 100 174 C66 174 36 146 36 100 C36 64 60 34 100 34Z" fill="url(#cow-m)" />
				<path d="M108 35 C146 38 166 70 163 106 C148 126 114 118 112 92 C110 72 100 56 108 35Z" fill="url(#cow-d)" />
				<path d="M82 34 Q92 14 102 30 Q112 16 120 36 Q114 52 102 46 Q90 54 82 34Z" fill="url(#cow-d)" />
				<Pair y={92} dx={30} r={18} pose={pose} seed={3} iris="#6a4630" lid="#7d6470" />
				<path d="M100 114 C136 114 150 130 148 146 C146 166 124 178 100 178 C76 178 54 166 52 146 C50 130 64 114 100 114Z" fill="url(#cow-b)" />
				{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * 20} cy={134} rx={6.5} ry={8} fill="#c25a72" transform={`rotate(${s * 14} ${100 + s * 20} 134)`} />)}
				<Mouth x={100} y={154} talk={pose.talk ?? 0} line="#9c3f56" />
				<ellipse cx={122} cy={125} rx={12} ry={4} fill="#fff" opacity={0.4} transform="rotate(14 122 125)" />
			</Head>
		</>
	);
};

const beakTalk = (pose: Pose) => (pose.talk ?? 0) * 15;
const Duck: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const open = beakTalk(pose);
	return (
		<>
			<Defs k="duck" m="#ffcf33" d="#eda312" b="#fff0ae" p="#ff8a1f" soft={0.85} />
			<Body k="duck" pose={pose} feet="web" arms="wing" tail={<path d={`M136 250 Q170 252 182 ${226 + Math.sin(f / 9) * 5} Q186 246 176 256 Q190 256 192 250 Q186 278 140 272Z`} fill="url(#duck-d)" />} />
			<path d="M64 178 Q100 200 136 178 Q140 188 132 192 Q100 210 68 192 Q60 188 64 178Z" fill="#3f8ef0" />
			<path d="M124 188 L140 214 L122 210 L114 218 L112 194Z" fill="#2f74cc" />
			<Head pose={pose} seed={4}>
				<path d={`M92 40 Q${84 + Math.sin(f / 13) * 3} 12 104 6 Q98 18 106 24 Q114 12 124 14 Q112 24 112 42Z`} fill="url(#duck-m)" />
				<path d="M100 32 C142 32 172 62 172 102 C172 146 140 170 100 170 C60 170 28 146 28 102 C28 62 58 32 100 32Z" fill="url(#duck-m)" />
				<Pair y={88} dx={33} r={20} pose={pose} seed={4} iris="#3a6fb5" lid="#d98e10" />
				<Blush y={116} dx={58} />
				{open > 1 ? <path d={`M66 130 Q100 ${142 + open * 2.2} 134 130 Q128 ${146 + open * 1.6} 100 ${150 + open * 1.8} Q72 ${146 + open * 1.6} 66 130Z`} fill="#7a2a20" /> : null}
				<path d={`M70 ${133 + open * 0.8} Q100 ${146 + open} 130 ${133 + open * 0.8} Q126 ${150 + open * 1.2} 100 ${153 + open * 1.2} Q74 ${150 + open * 1.2} 70 ${133 + open * 0.8}Z`} fill="#e06a10" />
				<path d="M100 106 C116 106 118 118 136 122 C150 126 146 140 128 140 C114 140 108 137 100 137 C92 137 86 140 72 140 C54 140 50 126 64 122 C82 118 84 106 100 106Z" fill="url(#duck-p)" />
				{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * 9} cy={119} rx={2.6} ry={3.6} fill="#a8450c" />)}
				<ellipse cx={112} cy={125} rx={13} ry={3.4} fill="#fff" opacity={0.45} transform="rotate(10 112 125)" />
			</Head>
		</>
	);
};

const Chick: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const open = beakTalk(pose);
	return (
		<>
			<Defs k="chick" m="#ffe45c" d="#ffc933" b="#fffbd6" p="#ff9430" soft={0.7} />
			<Body k="chick" pose={pose} feet="web" arms="wing" wide={1.06} tail={<path d="M140 236 Q170 224 178 236 Q168 238 172 248 Q160 246 142 262Z" fill="url(#chick-d)" />} />
			<Head pose={pose} seed={5}>
				{[[-18, 88], [0, 100], [18, 112]].map(([r, x], i) => <path key={i} d={`M${x - 7} 44 Q${x - 10 + r * 0.5} 14 ${x + r * 0.7 + Math.sin(f / 11 + i) * 3} 4 Q${x + 12 + r * 0.4} 20 ${x + 7} 44Z`} fill="url(#chick-d)" />)}
				<path d="M100 32 C146 32 178 66 178 106 C178 148 142 174 100 174 C58 174 22 148 22 106 C22 66 54 32 100 32Z" fill="url(#chick-m)" />
				{[-1, 1].map((s) => <path key={s} d={`M${100 + s * 76} 90 l${s * 13} -4 l${-s * 6} 12 l${s * 14} 4 l${-s * 12} 8 l${s * 9} 9 l${-s * 16} 0Z`} fill="#ffdc4a" />)}
				<Pair y={98} dx={36} r={21} pose={pose} seed={5} iris="#5a3a24" lid="#e0a81c" />
				<Blush y={128} dx={56} r={1.1} />
				{open > 1 ? <path d={`M84 124 L116 124 L100 ${134 + open * 1.9}Z`} fill="#c9560f" /> : null}
				<path d={`M82 121 Q100 104 118 121 Q112 132 100 ${open > 1 ? 130 : 140} Q88 132 82 121Z`} fill="url(#chick-p)" />
				<ellipse cx={106} cy={117} rx={6} ry={2.6} fill="#fff" opacity={0.6} />
			</Head>
		</>
	);
};

const Lion: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const mane = (n: number, r: number, len: number, wd: number, fill: string, off: number) =>
		range(n).map((i) => {
			const a = ((i + off) / n) * 360;
			return <path key={i} d={`M0 ${-r + 26} C${wd} ${-r + 8} ${wd * 0.9} ${-r - len * 0.6} ${Math.sin(f / 20 + i) * 3} ${-r - len} C${-wd * 0.9} ${-r - len * 0.6} ${-wd} ${-r + 8} 0 ${-r + 26}Z`} fill={fill} transform={`translate(100 104) rotate(${a})`} />;
		});
	return (
		<>
			<Defs k="lion" m="#f8bf4a" d="#c4611c" b="#fff0cc" p="#ffd983" />
			<defs><Tone id="lion-m2" c="#e07f28" /></defs>
			<Body k="lion" pose={pose} tail={<g transform={`rotate(${Math.sin(f / 16) * 10} 142 256)`}><path d="M140 258 Q186 262 180 214" fill="none" stroke="url(#lion-m)" strokeWidth={11} strokeLinecap="round" /><path d="M180 222 Q162 200 182 184 Q200 202 180 222Z" fill="url(#lion-d)" /></g>} />
			<Head pose={pose} seed={6}>
				{mane(15, 66, 30, 26, 'url(#lion-d)', 0)}
				{mane(13, 56, 26, 24, 'url(#lion-m2)', 0.5)}
				{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * twitch(f, s + 8)} ${100 + s * 46} 60)`}><circle cx={100 + s * 48} cy={56} r={18} fill="url(#lion-m)" /><circle cx={100 + s * 48} cy={58} r={10} fill="#ffb09a" /></g>)}
				<path d="M100 46 C138 46 162 72 162 108 C162 146 134 168 100 168 C66 168 38 146 38 108 C38 72 62 46 100 46Z" fill="url(#lion-m)" />
				<path d="M86 44 Q92 60 100 48 Q106 62 114 44 Q108 30 100 36 Q92 30 86 44Z" fill="url(#lion-m2)" />
				<Pair y={98} dx={29} r={18} pose={pose} seed={6} iris="#9a6a14" lid="#a8561a" />
				<Muzzle k="lion" y={136} r={22} ry={17} />
				<Blush y={128} dx={49} />
				<Nose y={124} w={13} c="#7a3b2a" />
				<Mouth x={100} y={146} talk={pose.talk ?? 0} line={LINE} />
			</Head>
		</>
	);
};

const Bunny: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const flop = Math.sin(f / 21) * 4 + (pose.walk === undefined ? 0 : Math.sin((pose.walk ?? 0) * 2) * 8);
	return (
		<>
			<Defs k="bunny" m="#f7f1fb" d="#cdbfe0" b="#ffffff" p="#ffffff" soft={0.62} />
			<Body k="bunny" pose={pose} feet="long" tail={<circle cx={150} cy={250} r={20} fill="url(#bunny-b)" />} />
			<path d="M72 184 L100 194 L128 184 L130 206 L100 197 L70 206Z" fill="#ff7fae" /><circle cx={100} cy={195} r={8} fill="#ff5c96" />
			<Head pose={pose} seed={7}>
				{[-1, 1].map((s) => (
					<g key={s} transform={`rotate(${s * (9 + flop) + twitch(f, s + 11)} ${100 + s * 28} 64)`}>
						<path d={`M${100 + s * 28 - 20} 66 C${100 + s * 28 - 32} 10 ${100 + s * 28 - 18} -34 ${100 + s * 28} -36 C${100 + s * 28 + 18} -34 ${100 + s * 28 + 32} 10 ${100 + s * 28 + 20} 66Z`} fill="url(#bunny-m)" />
						<path d={`M${100 + s * 28 - 9} 56 C${100 + s * 28 - 16} 12 ${100 + s * 28 - 9} -18 ${100 + s * 28} -20 C${100 + s * 28 + 9} -18 ${100 + s * 28 + 16} 12 ${100 + s * 28 + 9} 56Z`} fill="#ffb1c6" />
					</g>
				))}
				<path d="M100 50 C142 50 172 78 174 116 C176 152 142 172 100 172 C58 172 24 152 26 116 C28 78 58 50 100 50Z" fill="url(#bunny-m)" />
				<path d="M88 54 Q90 38 100 44 Q108 34 114 54 Q102 62 88 54Z" fill="url(#bunny-b)" />
				<Pair y={106} dx={34} r={20} pose={pose} seed={7} iris="#7a5ac0" lid="#b7a6cf" />
				<Muzzle k="bunny" y={141} r={19} ry={15} />
				<Blush y={136} dx={54} r={1.1} />
				<Nose y={131} w={9} c="#ff7d9c" />
				{(pose.talk ?? 0) > 0.08 ? null : <path d="M92 153 h7.4 v11 q-3.7 3 -7.4 0Z M100.6 153 h7.4 v11 q-3.7 3 -7.4 0Z" fill="#fff" stroke="#d5c8e2" strokeWidth={1.6} />}
				<Mouth x={100} y={149} talk={pose.talk ?? 0} line="#6d5480" />
			</Head>
		</>
	);
};

const Turtle: A = ({pose}) => (
	<>
		<Defs k="turtle" m="#8ed35f" d="#3f8f3a" b="#fbf0c0" p="#7cc452" />
		<defs><Tone id="turtle-shell" c="#3f9a4c" /><Tone id="turtle-plate" c="#5cb85a" /><Tone id="turtle-rim" c="#c99a4a" /></defs>
		<ellipse cx={100} cy={214} rx={82} ry={74} fill="url(#turtle-rim)" />
		<ellipse cx={100} cy={210} rx={74} ry={68} fill="url(#turtle-shell)" />
		{[[34, 206], [44, 168], [166, 206], [156, 168], [46, 244], [154, 244]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 16} l14 8 v16 l-14 8 l-14 -8 v-16Z`} fill="url(#turtle-plate)" stroke="#2f7a3c" strokeWidth={2.5} strokeLinejoin="round" />)}
		<Body k="turtle" pose={pose} marks={null} />
		{[204, 224, 244].map((y, i) => <path key={y} d={`M${70 + (i === 2 ? 2 : 0)} ${y} Q100 ${y + 7} ${130 - (i === 2 ? 2 : 0)} ${y}`} fill="none" stroke="#dcc27c" strokeWidth={3.4} strokeLinecap="round" />)}
		<path d="M100 190 V262" stroke="#dcc27c" strokeWidth={3.4} strokeLinecap="round" />
		<Head pose={pose} seed={8}>
			<path d="M100 36 C140 36 164 66 164 104 C164 146 134 172 100 172 C66 172 36 146 36 104 C36 66 60 36 100 36Z" fill="url(#turtle-m)" />
			{[[76, 52, 8], [96, 46, 6], [122, 54, 9], [140, 72, 5]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.75} fill="#5fae42" opacity={0.7} />)}
			<Pair y={100} dx={29} r={20} pose={pose} seed={8} iris="#8a5a20" lid="#5a9e3c" />
			<Blush y={132} dx={44} r={1.1} c="#ffc49a" />
			{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * 6} cy={125} rx={2.3} ry={3} fill="#4a7f30" />)}
			<Mouth x={100} y={143} talk={pose.talk ?? 0} line="#3d6e2a" />
		</Head>
	</>
);

const Bear: A = ({pose}) => {
	const f = pose.frame ?? 0;
	return (
		<>
			<Defs k="bear" m="#a4683a" d="#6f4022" b="#f0c898" p="#8a5430" />
			<Body k="bear" pose={pose} wide={1.08} tail={<circle cx={152} cy={254} r={15} fill="url(#bear-d)" />} />
			<Head pose={pose} seed={9}>
				{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * twitch(f, s + 14)} ${100 + s * 50} 60)`}><circle cx={100 + s * 56} cy={50} r={28} fill="url(#bear-m)" /><circle cx={100 + s * 55} cy={52} r={16} fill="#e9a988" /></g>)}
				<path d="M100 36 C146 36 178 68 178 110 C178 152 142 174 100 174 C58 174 22 152 22 110 C22 68 54 36 100 36Z" fill="url(#bear-m)" />
				<path d="M88 40 Q94 24 101 36 Q110 24 114 41 Q100 50 88 40Z" fill="url(#bear-m)" />
				<Pair y={100} dx={35} r={19} pose={pose} seed={9} iris="#4f2f1c" lid="#6b3d20" />
				<ellipse cx={100} cy={142} rx={38} ry={28} fill="url(#bear-b)" />
				<Blush y={134} dx={58} />
				<Nose y={128} w={16} c="#33222b" />
				<path d="M100 136 V146" stroke="#4a2a25" strokeWidth={4} strokeLinecap="round" />
				<Mouth x={100} y={148} talk={pose.talk ?? 0} line="#4a2a25" />
			</Head>
		</>
	);
};

const Pig: A = ({pose, color}) => {
	const f = pose.frame ?? 0;
	const main = blend(color, '#ffc0c8', 0.55); // a natural pink, still in the colour the story gives
	return (
		<>
			<Defs k="pig" m={main} d={blend(color, '#d9506f', 0.6)} b="#ffdcdf" p={blend(main, '#a8405c', 0.5)} soft={0.85} />
			<Body k="pig" pose={pose} feet="hoof" arms="hoof" wide={1.08} tail={<path d={`M146 240 q18 -4 18 -16 q-2 -12 -13 -7 q-7 8 5 13 q18 5 24 ${-10 + Math.sin(f / 8) * 4}`} fill="none" stroke="url(#pig-d)" strokeWidth={7} strokeLinecap="round" />} />
			<Head pose={pose} seed={10}>
				<path d="M100 38 C146 38 176 68 176 108 C176 150 142 172 100 172 C58 172 24 150 24 108 C24 68 54 38 100 38Z" fill="url(#pig-m)" />
				{[-1, 1].map((s) => (
					<g key={s} transform={`rotate(${s * (Math.sin(f / 18) * 3 + twitch(f, s + 17))} ${100 + s * 50} 56)`}>
						<path d={`M${100 + s * 26} 48 C${100 + s * 40} 20 ${100 + s * 66} 10 ${100 + s * 80} 14 C${100 + s * 86} 40 ${100 + s * 80} 66 ${100 + s * 62} 76 C${100 + s * 56} 60 ${100 + s * 44} 50 ${100 + s * 26} 48Z`} fill="url(#pig-m)" />
						<path d={`M${100 + s * 50} 42 C${100 + s * 60} 26 ${100 + s * 70} 24 ${100 + s * 76} 24 C${100 + s * 80} 42 ${100 + s * 74} 56 ${100 + s * 65} 66 C${100 + s * 62} 54 ${100 + s * 58} 48 ${100 + s * 50} 42Z`} fill="url(#pig-d)" opacity={0.7} />
					</g>
				))}
				<Pair y={96} dx={35} r={19} pose={pose} seed={10} iris="#6a3f2a" lid={blend(color, '#a03a58', 0.5)} />
				<Blush y={128} dx={57} r={1.15} />
				<ellipse cx={100} cy={128} rx={29} ry={21} fill="url(#pig-d)" />
				<ellipse cx={100} cy={125} rx={27} ry={18} fill="url(#pig-m)" />
				{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * 10} cy={126} rx={5} ry={7.5} fill="#a83a58" />)}
				<ellipse cx={112} cy={114} rx={9} ry={3} fill="#fff" opacity={0.5} />
				<Mouth x={100} y={153} talk={pose.talk ?? 0} line="#99364f" />
			</Head>
		</>
	);
};

const Frog: A = ({pose, color}) => {
	const f = pose.frame ?? 0;
	const main = blend(color, '#9ade4a', 0.35);
	const talk = pose.talk ?? 0;
	const throat = 1 + Math.sin(f / 9) * 0.03;
	return (
		<>
			<Defs k="frog" m={main} d={blend(color, '#1f7a3a', 0.6)} b="#f3f8b8" p={blend(color, '#c5ec4a', 0.5)} soft={0.9} />
			<Body k="frog" pose={pose} feet="web" wide={1.04} />
			<Head pose={pose} seed={11}>
				{[-1, 1].map((s) => <circle key={s} cx={100 + s * 42} cy={60} r={31} fill="url(#frog-m)" />)}
				<path d="M100 56 C152 50 186 84 186 116 C186 152 146 172 100 172 C54 172 14 152 14 116 C14 84 48 50 100 56Z" fill="url(#frog-m)" />
				<g transform={`translate(0 ${148 - 148 * throat}) scale(1 ${throat})`}><path d="M36 134 Q100 162 164 134 Q150 171 100 171 Q50 171 36 134Z" fill="url(#frog-b)" opacity={0.95} /></g>
				{[[60, 100, 7], [146, 98, 8], [132, 84, 5], [76, 90, 4]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill={blend(color, '#1f7a3a', 0.4)} opacity={0.5} />)}
				<Pair y={58} dx={42} r={22} pose={pose} seed={11} iris="#d99a14" lid={blend(color, '#1f7a3a', 0.5)} />
				<Blush y={122} dx={66} r={1.2} c="#ffd0a8" />
				{[-1, 1].map((s) => <ellipse key={s} cx={100 + s * 7} cy={106} rx={2.6} ry={3.6} fill={blend(color, '#0f4a20', 0.6)} />)}
				{talk > 0.08 ? (
					<>
						<path d={`M50 128 Q100 ${142} 150 128 Q138 ${138 + talk * 34} 100 ${142 + talk * 34} Q62 ${138 + talk * 34} 50 128Z`} fill="#7a2338" />
						{talk > 0.3 ? <ellipse cx={100} cy={136 + talk * 24} rx={22} ry={4 + talk * 7} fill="#ff8098" /> : null}
					</>
				) : (
					<path d="M46 126 Q100 156 154 126" fill="none" stroke={blend(color, '#0f4a20', 0.65)} strokeWidth={5} strokeLinecap="round" />
				)}
			</Head>
		</>
	);
};

const Sheep: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const w = pose.walk ?? 0;
	const lift = (s: number) => (pose.walk === undefined ? 0 : Math.max(0, s * Math.sin(w)) * 16);
	const [aL, aR] = armAngles(pose);
	const tilt = Math.sin(f / 27) * 2.6;
	const ear = Math.sin(f / 13) * 5 + (pose.walk === undefined ? 0 : Math.sin(w * 2) * 9);
	const puff = (n: number, cx: number, cy: number, rx: number, ry: number, r: number, k: string) =>
		range(n).map((i) => {
			const a = (i / n) * Math.PI * 2;
			return <circle key={`${k}${i}`} cx={cx + Math.cos(a) * rx} cy={cy + Math.sin(a) * ry} r={r + (i % 3) * 2} fill="url(#wool)" />;
		});
	const leg = (x: number, l: number) => (
		<g transform={`translate(0 ${-l})`}>
			<rect x={x - 11} y={248} width={22} height={36} rx={10} fill="url(#hide)" />
			<path d={`M${x - 17} 291 Q${x - 17} 272 ${x} 272 Q${x + 17} 272 ${x + 17} 291 Z`} fill="url(#hoof)" />
			<ellipse cx={x + 5} cy={277} rx={6} ry={2.5} fill="#fff" opacity={0.35} />
		</g>
	);
	const arm = (x: number, a: number) => (
		<g transform={`rotate(${a} ${x} 200)`}>
			<rect x={x - 9} y={214} width={18} height={44} rx={9} fill="url(#hide)" />
			<ellipse cx={x} cy={257} rx={12} ry={10} fill="url(#hoof)" />
			{[[0, 200, 15], [-3, 216, 14], [4, 226, 12]].map(([dx, y, r], i) => <circle key={i} cx={x + dx} cy={y} r={r} fill="url(#wool)" />)}
		</g>
	);
	return (
		<>
			<defs>
				<Ball id="wool" light="#ffffff" base="#fdf8f3" dark="#cfc6dd" />
				<Ball id="hide" light="#a392a5" base="#77677f" dark="#4d4158" />
				<Ball id="face" light="#b19fb0" base="#857389" dark="#594b64" />
				<Ball id="hoof" light="#6b5d74" base="#43384d" dark="#271f30" />
			</defs>
			{leg(76, lift(1))}
			{leg(124, lift(-1))}
			{puff(13, 100, 214, 38, 42, 21, 'b')}
			<ellipse cx={100} cy={220} rx={47} ry={50} fill="url(#wool)" />
			{[[80, 206], [112, 200], [124, 226], [94, 232], [74, 236], [108, 252]].map(([x, y], i) => (
				<path key={i} d={`M${x - 9} ${y} q9 11 18 0`} fill="none" stroke="#d3c9de" strokeWidth={3.5} strokeLinecap="round" />
			))}
			{arm(52, aL)}
			{arm(148, aR)}
			<ellipse cx={100} cy={172} rx={34} ry={14} fill="#8d7ba3" opacity={0.45} />
			<g transform={`rotate(${tilt} 100 170)`}>
				{puff(13, 100, 92, 58, 56, 24, 'h')}
				<g transform={`rotate(${-22 + ear} 58 104)`}>
					<ellipse cx={34} cy={104} rx={27} ry={13} fill="url(#hide)" />
					<ellipse cx={33} cy={106} rx={17} ry={7} fill="#f3a7b5" opacity={0.85} />
				</g>
				<g transform={`rotate(${22 - ear} 142 104)`}>
					<ellipse cx={166} cy={104} rx={27} ry={13} fill="url(#hide)" />
					<ellipse cx={167} cy={106} rx={17} ry={7} fill="#f3a7b5" opacity={0.85} />
				</g>
				<path d="M100 58 C140 58 150 90 146 116 C142 150 122 168 100 168 C78 168 58 150 54 116 C50 90 60 58 100 58Z" fill="url(#face)" />
				<ellipse cx={100} cy={140} rx={31} ry={23} fill="#b9a5b5" opacity={0.55} />
				<ellipse cx={66} cy={130} rx={10} ry={7} fill="#ff8fa6" opacity={0.5} />
				<ellipse cx={134} cy={130} rx={10} ry={7} fill="#ff8fa6" opacity={0.5} />
				<Eye x={79} y={106} r={15} blink={pose.blink} frame={f} iris="#6a4a2f" lid="#4d4158" />
				<Eye x={121} y={106} r={15} blink={pose.blink} frame={f} iris="#6a4a2f" lid="#4d4158" />
				<path d="M91 127 Q100 122 109 127 Q107 135 100 137 Q93 135 91 127Z" fill="#40344a" />
				<ellipse cx={103} cy={127} rx={3.5} ry={1.8} fill="#fff" opacity={0.6} />
				<Mouth x={100} y={146} talk={pose.talk ?? 0} line="#40344a" />
				{[[66, 66, 20], [88, 54, 23], [113, 54, 22], [135, 67, 19], [100, 40, 20]].map(([x, y, r], i) => (
					<circle key={i} cx={x} cy={y + Math.sin(f / 15 + i) * 0.8} r={r} fill="url(#wool)" />
				))}
			</g>
		</>
	);
};

const Owl: A = ({pose}) => {
	const f = pose.frame ?? 0;
	const [aL, aR] = armAngles(pose);
	const tilt = Math.sin(f / 31) * 4;
	const wing = (side: 1 | -1, a: number) => (
		<g transform={`translate(${100 + side * 50} 186) rotate(${a})`}>
			<g transform={`scale(${side} 1)`}>
				{[[0, 92, -10], [12, 82, -22], [22, 68, -36]].map(([x, h, r], i) => (
					<path key={i} d={`M0 0 C${22 + x} 18 ${18 + x * 0.7} ${h * 0.75} ${4 + x * 0.6} ${h} C-14 ${h * 0.7} -16 20 0 0Z`} fill={i === 0 ? 'url(#wingA)' : 'url(#wingB)'} transform={`rotate(${r * 0.5})`} opacity={1} />
				))}
				<ellipse cx={6} cy={16} rx={20} ry={24} fill="url(#wingA)" />
				{[0, 1, 2].map((i) => <path key={i} d={`M${-6 + i * 2} ${26 + i * 13} q8 7 15 0`} fill="none" stroke="#6f4426" strokeWidth={3} strokeLinecap="round" opacity={0.7} />)}
			</g>
		</g>
	);
	return (
		<>
			<defs>
				<Ball id="owlBody" light="#d29a64" base="#a96f3f" dark="#6b4022" />
				<Ball id="wingA" light="#b97d4b" base="#8d5830" dark="#57331b" />
				<Ball id="wingB" light="#a56b3c" base="#754726" dark="#472914" />
				<Ball id="owlBelly" light="#fff6e2" base="#f5dcb4" dark="#d3a874" />
				<Ball id="owlFace" light="#fff9ec" base="#fae7c8" dark="#e0bb88" />
				<Ball id="beak" light="#ffd27a" base="#ff9f2e" dark="#d96c10" />
			</defs>
			{[78, 122].map((x) => (
				<g key={x}>{[-11, 0, 11].map((d) => <ellipse key={d} cx={x + d} cy={282} rx={7} ry={11} fill="url(#beak)" />)}</g>
			))}
			<path d="M78 268 L100 300 L122 268Z" fill="#6b4022" />
			<path d="M100 140 C152 140 162 200 154 236 C148 268 126 280 100 280 C74 280 52 268 46 236 C38 200 48 140 100 140Z" fill="url(#owlBody)" />
			<path d="M100 168 C134 168 140 206 134 236 C128 262 116 270 100 270 C84 270 72 262 66 236 C60 206 66 168 100 168Z" fill="url(#owlBelly)" />
			{range(4).map((r) => range(4 - (r % 2)).map((c) => (
				<path key={`${r}-${c}`} d={`M${70 + (r % 2) * 9 + c * 17} ${196 + r * 17} q7.5 11 15 0`} fill="none" stroke="#cf9f68" strokeWidth={3.2} strokeLinecap="round" />
			)))}
			{wing(-1, aL)}
			{wing(1, aR)}
			<g transform={`rotate(${tilt} 100 150)`}>
				<path d="M44 66 Q30 34 34 12 Q58 22 80 44Z" fill="url(#wingA)" />
				<path d="M156 66 Q170 34 166 12 Q142 22 120 44Z" fill="url(#wingA)" />
				<path d="M46 52 Q42 34 42 24 Q56 32 66 44Z" fill="#e9b98a" />
				<path d="M154 52 Q158 34 158 24 Q144 32 134 44Z" fill="#e9b98a" />
				<path d="M100 28 C150 28 174 62 170 100 C166 144 136 164 100 164 C64 164 34 144 30 100 C26 62 50 28 100 28Z" fill="url(#owlBody)" />
				<path d="M100 66 C112 42 162 48 160 94 C158 132 126 150 100 152 C74 150 42 132 40 94 C38 48 88 42 100 66Z" fill="url(#owlFace)" />
				{[0, 1, 2].map((i) => <path key={i} d={`M${84 + i * 11} ${40 + (i % 2) * 7} q5 8 10 0`} fill="none" stroke="#6b4022" strokeWidth={3} strokeLinecap="round" opacity={0.6} />)}
				<Eye x={70} y={92} r={24} blink={pose.blink} frame={f + 33} iris="#e08a12" lid="#8d5830" />
				<Eye x={130} y={92} r={24} blink={pose.blink} frame={f + 33} iris="#e08a12" lid="#8d5830" />
				<ellipse cx={52} cy={122} rx={10} ry={6} fill="#ff9d8a" opacity={0.55} />
				<ellipse cx={148} cy={122} rx={10} ry={6} fill="#ff9d8a" opacity={0.55} />
				{(pose.talk ?? 0) > 0.08 ? <path d={`M90 118 Q100 ${126 + (pose.talk ?? 0) * 26} 110 118Z`} fill="#8a3518" /> : null}
				<path d="M88 106 Q100 98 112 106 Q110 120 100 128 Q90 120 88 106Z" fill="url(#beak)" />
				<ellipse cx={104} cy={107} rx={4} ry={2.4} fill="#fff" opacity={0.6} />
			</g>
		</>
	);
};

const RICH: Record<string, A> = {
	sheep: Sheep, owl: Owl, cat: Cat, dog: Dog, cow: Cow, duck: Duck, chick: Chick, lion: Lion, bunny: Bunny,
	turtle: Turtle, bear: Bear, pig: Pig, frog: Frog,
};
export const hasRich = (name: string) => name in RICH;
export const RichCritter: React.FC<{name: string; color: string; height: number; pose: Pose}> = ({name, color, height, pose}) => {
	const Art = RICH[name];
	return (
		<svg width={height * (2 / 3)} height={height} viewBox="0 0 200 300" style={{overflow: 'visible'}}>
			<Art pose={pose} color={color} />
		</svg>
	);
};
