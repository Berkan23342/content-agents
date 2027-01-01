import React from 'react';
import {BOX, C, City, Flames, Grunge, H, Lamp, Lights, Mat, Mist, Motes, RichMoon, SceneProps, Shaft, Sky, Svg, W, clamp, down, flicker, floorAt, floorQuad, hash, lerp, level, list, mix, num, pz, str, up, wallAt, wallQuad} from './kit';
import {RichWalker} from './people';
import {Pine} from './outside';
import {DYES, Look, Person} from './cast';

// A place made for one story ("places" in the script): the writer picks a layout, the walls and floor, and what stands
// in it. scripts/diarycheck.py SET_* lists what may be used; keep the two in step.
type Place = {layout?: string; wall?: string; color?: string; floor?: string; sides?: string; end?: string; props?: string[]; front?: string[]; sign?: string; view?: string};
type Who = {look: Look; pose?: string; mood?: string; item?: string};

const SPINES = ['#a8443a', '#3f6a8c', '#4a7a54', '#c89a3c', '#6d4a7c', '#8a5a38', '#c8b890', '#335a5c'];
const FLOORS: Record<string, string> = {wood: '#8a6446', tile: '#a7adb5', carpet: '#7a4650', concrete: '#8b8c90', metal: '#77839a', stone: '#8f897c', grass: '#5c7a4c', road: '#62666f', sand: '#c2a878', snow: '#d3dce8', dock: '#8f7350'};
const T = (x: number, y: number, t: string, size: number, fill: string, font = 'Archivo Black, sans-serif') => <text x={x} y={y} textAnchor="middle" fontFamily={font} fontSize={size} fill={fill}>{t}</text>;

// ---------------------------------------------------------------- furniture: (0, 0) is the middle of its foot
type Draw = {w: number; d: (q: {f: number; s: number; sign: string}) => React.ReactNode};
const box = (x: number, y: number, w: number, h: number, c: string) => <rect x={x} y={y} width={w} height={h} fill={c} />;
export const PROPS: Record<string, Draw> = {
	bookcase: {w: 330, d: ({s}) => <g>{box(-165, -690, 330, 690, '#6e4a2e')}{[0, 1, 2, 3, 4].map((r) => <g key={r}><rect x={-145} y={-668 + r * 132} width={290} height={118} fill="#33221a" />{Array.from({length: 10}, (_, i) => { const h = 70 + hash(s + r * 11 + i) * 38; return hash(s + r * 17 + i * 3) < 0.1 ? null : <rect key={i} x={-142 + i * 28.5} y={-550 + r * 132 - h} width={26} height={h} fill={SPINES[Math.floor(hash(s + r * 5 + i * 7) * 8)]} />; })}<rect x={-145} y={-552 + r * 132} width={290} height={12} fill="#8a6040" /></g>)}</g>},
	desk: {w: 420, d: () => <g>{box(-200, -226, 400, 226, '#80552f')}{box(-214, -250, 428, 30, '#a8764a')}{box(-180, -196, 110, 170, '#6a4426')}{box(70, -196, 110, 170, '#6a4426')}{[-172, 78].map((x) => <g key={x}>{box(x, -188, 94, 70, '#96673c')}{box(x, -108, 94, 74, '#96673c')}<circle cx={x + 47} cy={-152} r={6} fill="#e9c66c" /><circle cx={x + 47} cy={-70} r={6} fill="#e9c66c" /></g>)}<path d="M-120 -250 V-300 Q-120 -344 -78 -344" stroke="#c89a3c" strokeWidth={9} fill="none" /><path d="M-116 -330 L-34 -330 L-54 -372 H-98 Z" fill="#3f8a60" />{box(40, -268, 96, 18, '#a8443a')}{box(52, -284, 84, 16, '#3f6a8c')}</g>},
	counter: {w: 560, d: ({sign}) => <g>{box(-280, -262, 560, 262, '#7d5634')}{box(-296, -286, 592, 32, '#b48456')}{[0, 1, 2, 3].map((i) => <g key={i}>{box(-262 + i * 134, -232, 120, 206, '#6a4528')}{box(-250 + i * 134, -220, 96, 182, '#8a6040')}</g>)}{box(120, -330, 110, 44, '#c8a060')}<path d="M-190 -286 C-190 -322 -130 -322 -130 -286 Z" fill="#e0b850" />{sign ? <g>{box(-120, -180, 240, 74, '#efe4c4')}{T(0, -130, sign, Math.min(44, 300 / sign.length * 1.15), '#3a2418')}</g> : null}</g>},
	table: {w: 380, d: () => <g>{box(-160, -190, 24, 190, '#5f3e22')}{box(136, -190, 24, 190, '#5f3e22')}{box(-190, -214, 380, 30, '#a8764a')}<path d="M-60 -214 h52 l-6 -58 h-40 Z" fill="#d8d8d2" />{box(40, -232, 90, 18, '#a8443a')}</g>},
	chair: {w: 150, d: () => <g>{box(-62, -330, 20, 330, '#6a4426')}{box(42, -330, 20, 330, '#6a4426')}{box(-62, -322, 124, 34, '#8a5c38')}{box(-62, -262, 124, 26, '#8a5c38')}{box(-72, -170, 144, 28, '#a8764a')}</g>},
	couch: {w: 520, d: () => <g><path d="M-230 -290 Q-230 -320 -196 -320 H196 Q230 -320 230 -290 V-90 H-230 Z" fill="#4a8290" /><path d="M-260 -190 Q-260 -224 -218 -224 Q-180 -224 -180 -190 V-20 H-260 Z M260 -190 Q260 -224 218 -224 Q180 -224 180 -190 V-20 H260 Z" fill="#3f7482" />{box(-184, -150, 180, 78, '#5c9aa6')}{box(4, -150, 180, 78, '#5c9aa6')}{box(-184, -74, 368, 56, '#447a88')}</g>},
	bed: {w: 560, d: () => <g>{box(-280, -310, 30, 310, '#6a4426')}{box(250, -220, 30, 220, '#6a4426')}{box(-256, -150, 512, 90, '#e6e0d2')}<path d="M-120 -160 H256 V-50 H-90 Q-130 -90 -120 -160 Z" fill="#5c7a9c" />{box(-246, -196, 130, 52, '#f6f2e8')}{box(-256, -62, 512, 30, '#80552f')}</g>},
	bunk: {w: 460, d: () => <g>{[-230, 206].map((x) => <g key={x}>{box(x, -640, 24, 640, '#6d7688')}</g>)}{[-460, -150].map((y) => <g key={y}>{box(-206, y, 412, 34, '#59617a')}{box(-200, y - 52, 400, 54, '#dcd8cc')}{box(-90, y - 56, 296, 60, '#6a7f58')}{box(-194, y - 84, 96, 40, '#f4f0e4')}</g>)}<path d="M150 -500 V0 M196 -500 V0 M150 -400 H196 M150 -300 H196 M150 -200 H196 M150 -100 H196" stroke="#9aa4b6" strokeWidth={9} /></g>},
	shelves: {w: 360, d: ({s}) => <g>{[-176, 156].map((x) => <g key={x}>{box(x, -620, 20, 620, '#6d7688')}</g>)}{[0, 1, 2, 3].map((r) => <g key={r}>{Array.from({length: 5}, (_, i) => hash(s + r * 7 + i) < 0.22 ? null : <rect key={i} x={-150 + i * 61} y={-490 + r * 150 - 50 - hash(s + i + r) * 46} width={52} height={50 + hash(s + i + r) * 46} rx={5} fill={SPINES[Math.floor(hash(s + i * 3 + r * 9) * 8)]} />)}<rect x={-170} y={-490 + r * 150} width={340} height={16} fill="#9aa4b6" /></g>)}</g>},
	crates: {w: 360, d: () => <g>{[[-170, -170, 170], [6, -160, 160], [-90, -322, 152]].map(([x, y, z]) => <g key={x}>{box(x, y, z, z, '#a87a4a')}<path d={`M${x + 10} ${y + 10} h${z - 20} v${z - 20} h${20 - z} Z M${x + 10} ${y + 10} L${x + z - 10} ${y + z - 10}`} stroke="#6a4626" strokeWidth={13} fill="none" /></g>)}</g>},
	barrels: {w: 300, d: () => <g>{[[-80, '#3f6a8c'], [76, '#a8443a']].map(([x, c]) => <g key={String(x)}><rect x={Number(x) - 68} y={-218} width={136} height={218} rx={12} fill={String(c)} /><path d={`M${Number(x) - 68} -150 h136 M${Number(x) - 68} -72 h136`} stroke={down(String(c), 0.4)} strokeWidth={10} /><ellipse cx={Number(x)} cy={-216} rx={68} ry={17} fill={up(String(c), 0.2)} /></g>)}</g>},
	cabinet: {w: 210, d: () => <g>{box(-100, -430, 200, 430, '#7d8a86')}{[0, 1, 2].map((i) => <g key={i}>{box(-86, -416 + i * 138, 172, 124, '#93a09b')}{box(-28, -366 + i * 138, 56, 14, '#4a5451')}{box(-34, -396 + i * 138, 68, 22, '#efe8d0')}</g>)}</g>},
	lockers: {w: 340, d: () => <g>{[0, 1, 2].map((i) => <g key={i}>{box(-170 + i * 114, -640, 110, 640, '#4a7a9c')}<path d={`M${-146 + i * 114} -580 h62 M${-146 + i * 114} -560 h62 M${-146 + i * 114} -540 h62`} stroke="#26465e" strokeWidth={6} /><circle cx={-80 + i * 114} cy={-330} r={8} fill="#dfe4ea" /></g>)}</g>},
	door: {w: 330, d: ({sign}) => <g>{box(-165, -740, 330, 740, '#4c3322')}{box(-140, -716, 280, 716, '#96633c')}{box(-106, -676, 212, 250, '#7c4e2c')}{box(-106, -386, 212, 330, '#7c4e2c')}<circle cx={106} cy={-370} r={17} fill="#e9c66c" />{sign ? <g>{box(-100, -600, 200, 62, '#efe4c4')}{T(0, -556, sign, Math.min(40, 260 / sign.length * 1.1), '#3a2418')}</g> : null}</g>},
	chained_door: {w: 420, d: ({f}) => <g>{box(-210, -740, 420, 740, '#3d4454')}{box(-188, -718, 184, 718, '#6d7a90')}{box(4, -718, 184, 718, '#6d7a90')}<rect data-flat x={-160} y={-670} width={128} height={220} fill="#a9c6f4" opacity={0.55} /><rect data-flat x={32} y={-670} width={128} height={220} fill="#a9c6f4" opacity={0.55} />{box(-40, -400, 20, 120, '#cfd6e0')}{box(20, -400, 20, 120, '#cfd6e0')}<path d={`M-30 -360 Q0 ${-320 + Math.sin(f / 9) * 3} 30 -360 M-30 -320 Q0 -290 30 -320`} stroke="#aeb7c6" strokeWidth={15} strokeDasharray="17 7" fill="none" /><rect x={-26} y={-310} width={52} height={50} rx={7} fill="#c89a3c" /></g>},
	shutter: {w: 480, d: () => <g>{box(-240, -660, 480, 660, '#59617a')}{Array.from({length: 13}, (_, i) => <rect key={i} x={-222} y={-640 + i * 49} width={444} height={43} fill="#8d99ab" />)}</g>},
	window: {w: 340, d: ({f}) => <g transform="translate(0 -330)">{box(-170, -440, 340, 440, '#dfd8c6')}<rect x={-148} y={-418} width={296} height={396} fill="url(#richSky)" /><circle data-flat cx={70} cy={-330} r={30} fill="#f4efdc" /><path data-flat d="M-148 -110 h50 v-60 h60 v40 h50 v-90 h56 v80 h80 v118 h-296 Z" fill="#24304f" />{[[-80, -140], [30, -180], [100, -90]].map(([x, y], i) => <rect key={x} data-flat x={x} y={y} width={9} height={12} fill="#ffc978" opacity={flicker(f, i, 0.95)} />)}<path d="M0 -418 V-22 M-148 -220 H148" stroke="#dfd8c6" strokeWidth={15} /></g>},
	boarded_window: {w: 340, d: () => <g transform="translate(0 -330)">{box(-170, -440, 340, 440, '#cfc8b6')}<rect x={-148} y={-418} width={296} height={396} fill="#16203c" />{[[-350, -6], [-240, 4], [-120, -3]].map(([y, r]) => <g key={y} transform={`rotate(${r} 0 ${y})`}>{box(-196, y - 34, 392, 68, '#a87a4e')}<circle cx={-172} cy={y} r={7} fill="#dfe4ec" /><circle cx={172} cy={y} r={7} fill="#dfe4ec" /></g>)}</g>},
	board: {w: 400, d: ({sign}) => <g transform="translate(0 -370)">{box(-200, -270, 400, 270, '#8a6040')}{box(-184, -254, 368, 238, '#c39a68')}{[[-150, -220, 90, 110, '#f4ecd2'], [-40, -236, 110, 76, '#f0d870'], [90, -210, 76, 100, '#e8eef4'], [-20, -130, 130, 84, '#f4ecd2'], [-150, -90, 90, 56, '#d8e8c8']].map(([x, y, w, h, c]) => <g key={String(x) + String(y)}><rect x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(c)} /><circle cx={Number(x) + Number(w) / 2} cy={Number(y) + 9} r={6} fill="#c03a30" /></g>)}{sign ? T(0, -284, sign, 40, '#f0e8d0') : null}</g>},
	clock: {w: 180, d: ({f}) => <g transform="translate(0 -700)"><circle r={84} fill="#4c3a2a" /><circle r={70} fill="#f4eedc" />{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -62 V-50" stroke="#33261e" strokeWidth={5} transform={`rotate(${i * 30})`} />)}<path d="M0 0 L-22 -28" stroke="#1c1a16" strokeWidth={8} strokeLinecap="round" /><path d="M0 4 V-50" stroke="#1c1a16" strokeWidth={5} transform={`rotate(${f / 20})`} /></g>},
	monitors: {w: 440, d: ({f}) => <g>{box(-220, -240, 440, 240, '#4a5266')}{box(-232, -264, 464, 28, '#6d7688')}{[0, 1, 2, 3].map((i) => { const x = -206 + (i % 2) * 212; const y = -600 + Math.floor(i / 2) * 164; return <g key={i}>{box(x, y, 200, 152, '#262b38')}<rect data-flat x={x + 12} y={y + 12} width={176} height={122} fill={i === 2 ? '#3a5a50' : '#5f8fa8'} opacity={0.75 + 0.25 * flicker(f, i + 4, 0.9)} /><path data-flat d={`M${x + 12} ${y + 110} l60 -44 h56 l60 44 Z`} fill="#1c2c34" opacity={0.5} /><path data-flat d={`M${x + 12} ${y + 14 + ((f * 2 + i * 31) % 118)} h176`} stroke="#dff4ff" strokeWidth={3} opacity={0.5} /></g>; })}{[0, 1, 2, 3, 4].map((i) => <circle key={i} data-flat cx={-170 + i * 50} cy={-206} r={9} fill={Math.floor(f / 11 + i) % 3 ? '#4ad07a' : '#ff5040'} />)}</g>},
	generator: {w: 360, d: ({f}) => <g transform={`translate(${Math.sin(f * 1.6) * 1.4} 0)`}>{box(-180, -240, 360, 210, '#c8862c')}{box(-160, -30, 60, 30, '#333845')}{box(100, -30, 60, 30, '#333845')}<path d="M-150 -200 h130 M-150 -174 h130 M-150 -148 h130 M-150 -122 h130 M-150 -96 h130" stroke="#5f3c10" strokeWidth={10} /><circle cx={90} cy={-140} r={52} fill="#f0ead8" /><path d={`M90 -140 l${30 * Math.cos(f / 7)} -32`} stroke="#c03a30" strokeWidth={7} />{box(-60, -286, 90, 46, '#59617a')}</g>},
	machine: {w: 420, d: ({f}) => <g>{box(-210, -520, 420, 520, '#64748c')}{box(-180, -490, 200, 170, '#8ea0b8')}<circle cx={-80} cy={-405} r={62} fill="#33405a" /><g transform={`translate(-80 -405) rotate(${f * 3})`}><path d="M-52 0 H52 M0 -52 V52 M-37 -37 L37 37 M37 -37 L-37 37" stroke="#cfd8e6" strokeWidth={12} /></g><path d="M110 -520 V-640 H40 V-720" stroke="#8ea0b8" strokeWidth={38} fill="none" />{[0, 1, 2].map((i) => <circle key={i} data-flat cx={70 + i * 46} cy={-440} r={14} fill={['#4ad07a', '#f0c040', '#ff5040'][(i + Math.floor(f / 15)) % 3]} />)}{box(-170, -270, 340, 210, '#4f5d74')}<path d="M-140 -220 H140 M-140 -180 H140 M-140 -140 H140 M-140 -100 H140" stroke="#33405a" strokeWidth={12} /></g>},
	pipes: {w: 360, d: ({f}) => <g><path d="M-130 -900 V-300 H60 V0 M0 -900 V-460 H150 V0 M-50 -900 V0" stroke="#8a5a40" strokeWidth={40} fill="none" strokeLinejoin="round" /><path d="M-140 -900 V-300 M-10 -900 V-460 M-60 -900 V0" stroke="#c8906c" strokeWidth={8} fill="none" /><circle cx={-50} cy={-380} r={46} fill="none" stroke="#c03a30" strokeWidth={15} /><path d="M-96 -380 H-4 M-50 -426 V-334" stroke="#c03a30" strokeWidth={11} /><ellipse cx={60} cy={-340 - (f % 60)} rx={60} ry={36} fill="url(#gMist)" opacity={0.7 - (f % 60) / 90} /></g>},
	sink: {w: 320, d: ({f}) => <g>{box(-160, -250, 320, 250, '#a8b4bc')}{box(-172, -276, 344, 34, '#dfe6ea')}{box(-140, -224, 130, 200, '#c2ccd2')}{box(10, -224, 130, 200, '#c2ccd2')}<path d="M0 -276 V-360 Q0 -390 34 -390 Q64 -390 64 -350" stroke="#e8eef2" strokeWidth={17} fill="none" /><circle data-flat cx={64} cy={-340 + (f % 30) * 2} r={5} fill="#9ad0f4" /></g>},
	stove: {w: 300, d: ({f}) => <g>{box(-150, -290, 300, 290, '#4a4f5c')}{box(-120, -230, 240, 180, '#2a2e38')}<rect data-flat x={-100} y={-210} width={200} height={130} fill="#ff8a34" opacity={0.6 + 0.2 * Math.sin(f / 5)} />{box(-40, -900, 80, 610, '#5a6070')}<path d="M-120 -300 h90 v-60 h-90 Z" fill="#a8443a" /></g>},
	fireplace: {w: 420, d: ({f}) => <g>{box(-210, -440, 420, 440, '#8f7a68')}{Array.from({length: 24}, (_, i) => <rect key={i} x={-204 + (i % 6) * 69} y={-430 + Math.floor(i / 6) * 108} width={62} height={100} fill={mix('#9a8472', '#6c5a4c', hash(i))} />)}{box(-236, -478, 472, 44, '#80552f')}<rect x={-128} y={-300} width={256} height={300} fill="#17100e" /><Flames f={f} x={0} y={-10} s={0.95} sparks={5} /></g>},
	piano: {w: 420, d: () => <g>{box(-210, -430, 420, 430, '#33251f')}{box(-190, -400, 380, 150, '#4a352a')}{box(-226, -240, 452, 40, '#f6f2e8')}{Array.from({length: 14}, (_, i) => <rect key={i} x={-214 + i * 32} y={-240} width={17} height={24} fill="#14100e" />)}{box(-50, -390, 100, 110, '#f4ecd2')}</g>},
	bench: {w: 420, d: () => <g>{box(-180, -130, 26, 130, '#3d4454')}{box(154, -130, 26, 130, '#3d4454')}{[0, 1, 2].map((i) => <g key={i}>{box(-210, -300 + i * 50, 420, 36, '#96633c')}</g>)}{box(-210, -146, 420, 34, '#a8764a')}</g>},
	seats: {w: 520, d: () => <g>{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M${-250 + i * 128} -300 q0 -24 24 -24 h66 q24 0 24 24 v150 h-114 Z`} fill="#a8443a" />{box(-254 + i * 128, -156, 122, 52, '#8a342c')}{box(-206 + i * 128, -104, 26, 104, '#3d4454')}</g>)}</g>},
	ladder: {w: 160, d: () => <g><path d="M-54 0 V-1100 M54 0 V-1100" stroke="#aab4c4" strokeWidth={17} /><path d={Array.from({length: 13}, (_, i) => `M-54 ${-50 - i * 84} H54`).join(' ')} stroke="#8d99ab" strokeWidth={14} /></g>},
	hatch: {w: 300, d: ({sign}) => <g transform="translate(0 -90)">{box(-150, -300, 300, 300, '#59617a')}{box(-122, -272, 244, 244, '#161a24')}<path d="M-122 -272 H122 L150 -380 H-94 Z" fill="#8d99ab" />{box(-30, -352, 80, 16, '#dfe4ec')}{sign ? <g>{box(-140, -452, 280, 62, '#efe4c4')}{T(0, -408, sign, Math.min(40, 360 / sign.length * 1.1), '#a8281c')}</g> : null}</g>},
	stairs: {w: 460, d: () => <g>{Array.from({length: 8}, (_, i) => <g key={i}>{box(-230 + i * 50, -80 - i * 80, 460 - i * 50, 80, mix('#9a8a76', '#5d5348', i / 9))}{box(-236 + i * 50, -86 - i * 80, 466 - i * 50, 14, '#c2b096')}</g>)}<path d="M-210 -260 L190 -900" stroke="#6a4426" strokeWidth={22} /><path d="M-210 0 V-260 M-10 -320 V-580 M190 -640 V-900" stroke="#6a4426" strokeWidth={15} /></g>},
	pillar: {w: 170, d: () => <g>{box(-62, -1300, 124, 1300, '#b6ab98')}<path d="M-30 -1300 V0 M0 -1300 V0 M30 -1300 V0" stroke="#857b6a" strokeWidth={7} opacity={0.6} />{box(-84, -70, 168, 70, '#c8bda8')}</g>},
	statue: {w: 240, d: () => <g fill="#aeb4b6">{box(-110, -210, 220, 210, '#8b9094')}<path d="M-66 -210 C-84 -380 -60 -470 -44 -500 C-20 -520 20 -520 44 -500 C60 -470 84 -380 66 -210 Z" /><circle cx={0} cy={-566} r={48} /><path d="M40 -490 L110 -400 L70 -360 L30 -420 Z" /></g>},
	plant: {w: 180, d: ({f}) => <g>{[-60, -34, -8, 20, 46, 70].map((a, i) => <path key={a} d={`M0 -120 Q${a * 1.2} -260 ${a * 2 + Math.sin(f / 30 + i) * 4} ${-330 + Math.abs(a) * 1.6} Q${a * 1.5} -230 10 -120 Z`} fill={i % 2 ? '#4a8a58' : '#3a7048'} />)}<path d="M-62 -130 H62 L46 0 H-46 Z" fill="#b8643c" /></g>},
	trolley: {w: 300, d: () => <g><path d="M-140 -290 V-40 H140 V-240 H-140 M-140 -140 H140" stroke="#9aa4b6" strokeWidth={14} fill="none" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-120 + i * 40} y={-226 - hash(i) * 20} width={34} height={86 + hash(i) * 20} fill={SPINES[i]} />)}{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-116 + i * 46} y={-124} width={40} height={82} fill={SPINES[(i + 3) % 8]} />)}<circle cx={-110} cy={-18} r={18} fill="#262b38" /><circle cx={110} cy={-18} r={18} fill="#262b38" /></g>},
	curtain: {w: 360, d: ({f}) => <g>{box(-190, -900, 380, 20, '#d8b45c')}{Array.from({length: 6}, (_, i) => <path key={i} d={`M${-180 + i * 60} -884 q${8 + Math.sin(f / 24 + i) * 8} 440 0 880 h64 q${8 + Math.sin(f / 24 + i) * 8} -440 0 -880 Z`} fill={i % 2 ? '#8a3440' : '#a8444f'} />)}</g>},
	fence: {w: 560, d: () => <g><path d={Array.from({length: 15}, (_, i) => `M${-280 + i * 40} -400 L${-240 + i * 40} -320 L${-280 + i * 40} -240 L${-240 + i * 40} -160 L${-280 + i * 40} -80 L${-240 + i * 40} 0 M${-240 + i * 40} -400 L${-280 + i * 40} -320 L${-240 + i * 40} -240 L${-280 + i * 40} -160 L${-240 + i * 40} -80 L${-280 + i * 40} 0`).join(' ')} stroke="#aab4c4" strokeWidth={4} fill="none" opacity={0.8} /><path d="M-280 -410 H300 M-280 0 V-440 M0 0 V-440 M290 0 V-440" stroke="#8d99ab" strokeWidth={15} /></g>},
	sandbags: {w: 460, d: () => <g>{[[0, 4], [1, 3], [2, 2]].map(([r, n]) => Array.from({length: n}, (_, i) => <rect key={`${r}${i}`} x={-225 + r * 56 + i * 113} y={-72 - r * 66} width={110} height={70} rx={30} fill={mix('#c2a878', '#8f7850', hash(r * 5 + i))} />))}</g>},
	tent: {w: 520, d: () => <g><path d="M-260 0 L0 -440 L260 0 Z" fill="#5c8060" /><path d="M0 -440 L70 0 H-70 Z" fill="#26362c" /><path d="M0 -440 L-70 0 L-120 0 Z M0 -440 L70 0 L120 0 Z" fill="#7aa07c" /></g>},
	car: {w: 620, d: () => <g><path d="M-300 -60 Q-306 -170 -240 -184 L-160 -196 L-90 -300 Q-80 -314 -60 -314 H110 Q134 -314 146 -296 L210 -196 Q300 -186 304 -120 V-60 Z" fill="#b0503f" /><path data-flat d="M-120 -200 L-64 -286 H16 V-200 Z M36 -286 H108 L166 -200 H36 Z" fill="#a9c6e4" />{[-180, 180].map((x) => <g key={x}><circle cx={x} cy={-58} r={62} fill="#23262e" /><circle cx={x} cy={-58} r={30} fill="#9aa4b6" /></g>)}{box(270, -160, 34, 28, '#ffe8a8')}{box(-304, -160, 26, 30, '#e04030')}</g>},
	van: {w: 680, d: ({sign}) => <g><path d="M-330 -60 V-400 Q-330 -430 -300 -430 H130 Q160 -430 176 -410 L270 -260 L320 -230 Q336 -220 336 -190 V-60 Z" fill="#d8d8d2" /><path data-flat d="M112 -390 H154 L226 -264 H112 Z" fill="#8fb4d8" /><path d="M-330 -210 H336" stroke="#3f67a8" strokeWidth={26} />{sign ? T(-110, -270, sign, Math.min(70, 560 / sign.length), '#3f67a8') : null}{[-200, 200].map((x) => <g key={x}><circle cx={x} cy={-60} r={68} fill="#23262e" /><circle cx={x} cy={-60} r={32} fill="#9aa4b6" /></g>)}</g>},
	boat: {w: 620, d: ({f}) => <g transform={`translate(0 ${Math.sin(f / 22) * 9}) rotate(${Math.sin(f / 30) * 1.4})`}><path d="M-310 -150 H310 L230 -10 H-230 Z" fill="#a8443a" /><path d="M-310 -150 H310 L300 -124 H-298 Z" fill="#f0ead8" />{box(-90, -310, 190, 160, '#e0dccc')}<rect data-flat x={-66} y={-286} width={60} height={60} fill="#8fb4d8" /><rect data-flat x={20} y={-286} width={60} height={60} fill="#8fb4d8" />{box(-106, -334, 222, 26, '#3f67a8')}</g>},
	tree: {w: 300, d: ({s}) => <g><path d="M-26 0 C-14 -200 -30 -340 -10 -480 H24 C20 -330 20 -190 40 0 Z" fill="#5f4630" />{[[-90, -520, 110], [70, -540, 120], [-10, -640, 130], [-70, -420, 84], [96, -430, 84]].map(([x, y, r], i) => <circle key={i} cx={x + hash(s + i) * 14} cy={y} r={r} fill={i % 2 ? '#4a7050' : '#3a5c44'} />)}</g>},
	streetlamp: {w: 200, d: ({f}) => <g><path d="M0 0 V-840 Q0 -900 70 -900 H110" stroke="#59617a" strokeWidth={19} fill="none" />{box(70, -906, 110, 28, '#3d4454')}<path data-flat d="M76 -878 H174 L330 0 H-60 Z" fill="url(#beamWarm)" opacity={0.5 * flicker(f, 5, 0.94)} /></g>},
	signpost: {w: 320, d: ({sign}) => <g>{box(-12, -560, 24, 560, '#6a5038')}{box(-160, -570, 320, 130, '#3f7458')}<rect x={-148} y={-558} width={296} height={106} fill="none" stroke="#f0ead8" strokeWidth={6} />{T(0, -488, sign || 'EXIT', Math.min(58, 400 / Math.max(4, (sign || 'EXIT').length)), '#f6f2e4')}</g>},
	graves: {w: 460, d: () => <g>{[[-150, 190], [10, 240], [160, 170]].map(([x, h], i) => <g key={x}><path d={`M${x - 58} 0 V${-h + 50} Q${x - 58} ${-h} ${x} ${-h} Q${x + 58} ${-h} ${x + 58} ${-h + 50} V0 Z`} fill={['#8b9094', '#9da2a4', '#7c8286'][i]} /><path d={`M${x} ${-h + 34} v70 M${x - 24} ${-h + 58} h48`} stroke="#5a6064" strokeWidth={9} /></g>)}</g>},
};

// ---------------------------------------------------------------- the three layouts
const wallpaper = (kind: string, c: string, h: number) => {
	if (kind === 'brick' || kind === 'stone') {
		const [w, k] = kind === 'brick' ? [120, 54] : [210, 120];
		return Array.from({length: Math.ceil(h / k)}, (_, r) => Array.from({length: Math.ceil(W / w) + 1}, (_, i) => <rect key={`${r}-${i}`} x={i * w - (r % 2) * (w / 2) + 3} y={r * k + 3} width={w - 6} height={k - 6} fill={mix(c, '#2a2420', hash(r * 31 + i) * 0.24)} />));
	}
	if (kind === 'wood') return Array.from({length: 10}, (_, i) => <g key={i}><rect x={i * 110 + 2} width={106} height={h} fill={mix(c, '#2a1a10', hash(i) * 0.2)} /><path d={`M${i * 110 + 40} 0 q${14 * hash(i)} ${h / 2} 0 ${h}`} stroke={down(c, 0.35)} strokeWidth={4} fill="none" opacity={0.5} /></g>);
	if (kind === 'tile') return Array.from({length: Math.ceil(h / 110)}, (_, r) => Array.from({length: 10}, (_, i) => <rect key={`${r}-${i}`} x={i * 110 + 3} y={r * 110 + 3} width={104} height={104} fill={mix(c, '#ffffff', hash(r * 7 + i) * 0.16)} />));
	if (kind === 'metal') return Array.from({length: 4}, (_, i) => <g key={i}><rect x={i * 272 + 4} width={264} height={h} fill={mix(c, '#39404e', hash(i) * 0.2)} />{Array.from({length: 9}, (_, k) => <g key={k}><circle cx={i * 272 + 22} cy={70 + k * 150} r={8} fill={down(c, 0.4)} /><circle cx={i * 272 + 250} cy={70 + k * 150} r={8} fill={down(c, 0.4)} /></g>)}</g>);
	if (kind === 'paper') return Array.from({length: 13}, (_, i) => Array.from({length: Math.ceil(h / 120)}, (_, k) => <path key={`${i}-${k}`} d={`M${i * 90 + (k % 2) * 45} ${k * 120 + 30} q14 -22 0 -44 q-14 22 0 44 Z`} fill={up(c, 0.16)} opacity={0.6} />));
	return null;
};
const ground = (kind: string, y: number) => {
	const c = FLOORS[kind] ?? FLOORS.wood;
	const dark = down(c, 0.4);
	const rows = Array.from({length: 7}, (_, i) => y + (i / 6) ** 1.5 * (H - y));
	return (
		<g>
			<rect y={y} width={W} height={H - y} fill={c} />
			{kind === 'wood' || kind === 'dock' ? <>{rows.map((r, i) => <path key={i} d={`M0 ${r} H${W}`} stroke={dark} strokeWidth={3 + i} />)}{Array.from({length: 16}, (_, i) => { const r = i % 6; return <path key={i} d={`M${hash(i) * W} ${rows[r]} V${rows[r + 1]}`} stroke={dark} strokeWidth={4} />; })}</> : null}
			{kind === 'tile' || kind === 'stone' || kind === 'metal' ? <>{rows.map((r, i) => <path key={i} d={`M0 ${r} H${W}`} stroke={dark} strokeWidth={3 + i * 0.6} opacity={0.7} />)}<path d={Array.from({length: 15}, (_, i) => `M${540 + (i - 7) * 100} ${y} L${540 + (i - 7) * 260} ${H}`).join(' ')} stroke={dark} strokeWidth={4} opacity={0.7} /></> : null}
			{kind === 'carpet' ? <><path d={`M140 ${y + 60} H940 L1060 ${H - 60} H20 Z`} fill={up(c, 0.14)} /><path d={`M180 ${y + 84} H900 L1000 ${H - 100} H80 Z`} stroke="#d8b890" strokeWidth={10} fill="none" /></> : null}
			{kind === 'road' ? <path d={`M540 ${y} L470 ${H} H610 Z`} fill="#d8c060" opacity={0.55} /> : null}
			{kind === 'concrete' || kind === 'road' ? <path d={`M120 ${y + 90} l90 70 l-30 80 l110 90 M820 ${y + 150} l-70 90 l60 110`} stroke={dark} strokeWidth={6} fill="none" opacity={0.6} /> : null}
			{kind === 'grass' || kind === 'sand' || kind === 'snow' ? Array.from({length: 46}, (_, i) => { const gy = y + hash(i + 2) * (H - y); const k = (gy - y) / (H - y) + 0.3; return kind === 'grass' ? <path key={i} d={`M${hash(i) * W} ${gy} l${-8 * k} ${-38 * k} l${14 * k} ${26 * k} l${10 * k} ${-34 * k} l${6 * k} ${46 * k} Z`} fill={i % 2 ? up(c, 0.14) : dark} /> : <ellipse key={i} cx={hash(i) * W} cy={gy} rx={80 * k} ry={8 * k} fill={i % 2 ? up(c, 0.25) : down(c, 0.12)} />; }) : null}
		</g>
	);
};

const sideWall = (kind: string, c: string, s: number) => {
	const TT = Array.from({length: 11}, (_, i) => pz(i * 0.62));
	return [true, false].map((l) => (
		<g key={String(l)}>
			<polygon points={wallQuad(BOX, 0, 1, 0, 1, l)} fill={l ? c : down(c, 0.12)} />
			{TT.slice(0, -1).map((t, k) => {
				const t1 = lerp(t, TT[k + 1], 0.95);
				const q = (a: number, b: number, v0: number, v1: number) => wallQuad(BOX, lerp(t, t1, a), lerp(t, t1, b), v0, v1, l);
				const r = k * 13 + (l ? 0 : 97) + s;
				if (kind === 'books') return <g key={k}><polygon points={q(0, 1, 0.1, 0.97)} fill="#70492c" />{[0, 1, 2, 3, 4].map((n) => { const v0 = 0.13 + n * 0.165; return <g key={n}><polygon data-flat points={q(0.05, 0.95, v0, v0 + 0.15)} fill="#2e1e16" />{Array.from({length: k < 6 ? 9 : 5}, (_, i) => { const N = k < 6 ? 9 : 5; return hash(r + n * 5 + i * 3) < 0.1 ? null : <polygon key={i} data-flat points={q(0.06 + (i / N) * 0.88, 0.06 + ((i + 0.88) / N) * 0.88, v0 + 0.012 + hash(r + i + n * 9) * 0.045, v0 + 0.148)} fill={mix(SPINES[Math.floor(hash(r + n * 3 + i * 7) * 8)], '#1a1420', l ? 0.06 : 0.2)} />; })}</g>; })}<polygon points={q(0, 0.05, 0.1, 0.97)} fill="#94643e" /></g>;
				if (kind === 'goods') return <g key={k}>{[0, 1, 2, 3].map((n) => { const v0 = 0.16 + n * 0.2; return <g key={n}>{[0, 1, 2, 3].map((i) => hash(r + n * 5 + i) < 0.25 ? null : <polygon key={i} points={q(0.05 + i * 0.235, 0.25 + i * 0.235, v0 + 0.03 + hash(r + i + n) * 0.06, v0 + 0.18)} fill={SPINES[Math.floor(hash(r + n + i * 7) * 8)]} />)}<polygon points={q(0, 1, v0 + 0.18, v0 + 0.195)} fill="#aab4c4" /></g>; })}<polygon points={q(0, 0.04, 0.12, 0.97)} fill="#6d7688" /></g>;
				if (kind === 'doors') { if (k % 2) return null; const [hx, hy] = wallAt(BOX, lerp(t, t1, 0.85), 0.62, l); return <g key={k}><polygon points={q(0.04, 1, 0.26, 0.97)} fill={down(c, 0.5)} /><polygon points={q(0.1, 0.94, 0.28, 0.97)} fill="#96633c" /><polygon points={q(0.24, 0.8, 0.34, 0.56)} fill="#7c4e2c" /><polygon points={q(0.24, 0.8, 0.64, 0.9)} fill="#7c4e2c" /><circle cx={hx} cy={hy} r={lerp(14, 2, t)} fill="#e9c66c" /></g>; }
				if (kind === 'lockers') return <g key={k}>{[0, 1].map((i) => <g key={i}><polygon points={q(i * 0.5 + 0.02, i * 0.5 + 0.49, 0.22, 0.95)} fill={i ? '#4a7a9c' : '#447192'} />{[0.27, 0.29, 0.31].map((v) => <polygon key={v} data-flat points={q(i * 0.5 + 0.12, i * 0.5 + 0.38, v, v + 0.008)} fill="#26465e" />)}</g>)}</g>;
				if (kind === 'pipes') return <g key={k}>{[[0.12, 0.17, '#8a5a40'], [0.2, 0.235, '#6d7688'], [0.72, 0.79, '#a8443a']].map(([a, b, col]) => <polygon key={String(a)} points={q(0, 1.06, Number(a), Number(b))} fill={String(col)} />)}<polygon points={q(0, 0.07, 0.1, 0.25)} fill="#3d4454" /><polygon points={q(0, 0.07, 0.7, 0.81)} fill="#3d4454" /></g>;
				if (kind === 'crates') return <g key={k}>{[0, 1, 2].map((n) => hash(r + n) < 0.2 + n * 0.16 ? null : <g key={n}><polygon points={q(0.02, 0.96, 0.74 - n * 0.22, 0.96 - n * 0.22)} fill={mix('#a87a4a', '#6a4626', hash(r + n * 3) * 0.5)} /><polygon points={q(0.1, 0.88, 0.77 - n * 0.22, 0.79 - n * 0.22)} fill="#6a4626" /><polygon points={q(0.1, 0.88, 0.91 - n * 0.22, 0.93 - n * 0.22)} fill="#6a4626" /></g>)}</g>;
				if (kind === 'windows') return <g key={k}><polygon points={q(0.1, 0.9, 0.2, 0.68)} fill="#e0d8c4" /><polygon data-flat points={q(0.16, 0.84, 0.23, 0.65)} fill="#2b4070" /><polygon data-flat points={q(0.16, 0.84, 0.5, 0.65)} fill="#1a2746" /><polygon points={q(0.48, 0.52, 0.23, 0.65)} fill="#e0d8c4" /></g>;
				if (kind === 'curtains') return <g key={k}>{[0, 1, 2].map((i) => <polygon key={i} points={q(i / 3, (i + 1.04) / 3, 0.14, 0.93)} fill={i % 2 ? '#8fb0a8' : '#a8c6be'} />)}</g>;
				if (kind === 'cells') return <g key={k}><polygon data-flat points={q(0.05, 0.95, 0.24, 0.95)} fill="#151a26" />{Array.from({length: 7}, (_, i) => <polygon key={i} points={q(0.08 + i * 0.135, 0.12 + i * 0.135, 0.24, 0.95)} fill="#9aa4b6" />)}</g>;
				return <g key={k}><polygon points={q(0.06, 0.94, 0.3, 0.9)} fill={up(c, 0.1)} /></g>;
			})}
			<polygon data-flat points={wallQuad(BOX, 0, 1, 0.97, 1, l)} fill={down(c, 0.55)} />
		</g>
	));
};

const Aisle: React.FC<{pl: Place; c: string; f: number; s: number; lamps: number[]}> = ({pl, c, f, s, lamps}) => {
	const fl = FLOORS[pl.floor ?? 'tile'] ?? FLOORS.tile;
	const TT = Array.from({length: 11}, (_, i) => pz(i));
	const end = pl.end ?? 'wall';
	return (
		<Mat>
			<polygon points={floorQuad(BOX, 0, 1, 0, 1, true)} fill={down(c, 0.22)} />
			<polygon points={floorQuad(BOX, 0, 1, 0, 1)} fill={fl} />
			{pl.floor === 'carpet' ? <polygon points={floorQuad(BOX, 0, 1, 0.24, 0.76)} fill={up(fl, 0.14)} /> : TT.slice(0, -1).map((t, k) => Array.from({length: 6}, (_, i) => (i + k) % 2 ? <polygon key={`${k}${i}`} data-flat points={floorQuad(BOX, t, TT[k + 1], i / 6, (i + 1) / 6)} fill={down(fl, 0.16)} /> : null))}
			{sideWall(pl.sides ?? 'plain', c, s)}
			{lamps.map((v, i) => { const t = pz(i * 1.5 + 0.4); return <g key={i}><polygon data-flat points={floorQuad(BOX, t, pz(i * 1.5 + 1), 0.38, 0.62, true)} fill={mix('#4a4c55', '#fff4d4', v)} /><polygon data-flat points={floorQuad(BOX, t, pz(i * 1.5 + 1), 0.36, 0.64)} fill="#fff4d4" opacity={0.16 * v} /></g>; })}
			<rect x={BOX.x0} y={BOX.y0} width={220} height={240} fill={end === 'dark' ? '#10131c' : down(c, 0.15)} />
			{end === 'door' || end === 'exit' ? <g><rect x={480} y={806} width={120} height={194} fill="#5f3e22" /><rect x={489} y={815} width={102} height={185} fill="#96633c" /><circle cx={578} cy={912} r={5} fill="#e9c66c" /></g> : null}
			{end === 'window' ? <g><rect x={466} y={790} width={148} height={150} fill="#e0d8c4" /><rect data-flat x={474} y={798} width={132} height={134} fill="#4a66a4" /><circle data-flat cx={570} cy={828} r={13} fill="#f4efdc" /><path d="M540 798 V932 M474 864 H606" stroke="#e0d8c4" strokeWidth={6} /></g> : null}
			{end === 'exit' ? <g><rect data-flat x={492} y={768} width={96} height={32} rx={4} fill="#22a860" />{T(540, 793, 'EXIT', 25, '#eafff2')}</g> : null}
			{pl.sign ? <g transform={`rotate(${Math.sin(f / 34) * 1.4} 540 250)`}><path d="M400 130 V360 M680 130 V360" stroke="#3d4454" strokeWidth={7} /><rect x={330} y={356} width={420} height={130} rx={10} fill="#2f5a48" /><rect x={344} y={370} width={392} height={102} rx={6} fill="none" stroke="#efe4c4" strokeWidth={5} />{T(540, 442, pl.sign, Math.min(66, 560 / Math.max(4, pl.sign.length)), '#f6efd8')}</g> : null}
		</Mat>
	);
};

/** Puts up to n pieces side by side between x0 and x1, scaled down together when they do not fit. */
const row = (names: string[], y: number, k: number, pl: Place, f: number, s: number, x0 = 20, x1 = 1060) => {
	const known = names.filter((n) => PROPS[n]);
	const total = known.reduce((a, n) => a + PROPS[n].w * k, 0);
	const q = Math.min(1, (x1 - x0) / total);
	const gap = (x1 - x0 - total * q) / Math.max(1, known.length);
	let x = x0 + gap / 2;
	return known.map((n, i) => {
		const w = PROPS[n].w * k * q;
		const at = x + w / 2;
		x += w + gap;
		const body = (PROPS[n].d as (z: object) => React.ReactNode)({f, s: s + i * 41, sign: names.indexOf(n) === i ? pl.sign ?? '' : ''});
		return <g key={i} transform={`translate(${at} ${y}) scale(${k * q})`}><ellipse cx={0} cy={2} rx={PROPS[n].w * 0.56} ry={18} fill="url(#gDark)" /><Mat>{body}</Mat></g>;
	});
};

export const StorySet: React.FC<SceneProps> = ({p, f, s = 0, place = 0}) => {
	const pl = (p.set ?? {}) as Place;
	const layout = pl.layout ?? 'room';
	const c = DYES[pl.color ?? 'cream'] ?? DYES.cream;
	const seed = place * 7 + (pl.sign ?? '').length * 3; // the same shelves in every part
	const light = str(p.light, 'flicker');
	const people = (Array.isArray(p.people) ? p.people : []) as Who[];
	const n = num(p.zombies, 0);
	const candle = light === 'candle' ? 0.86 + 0.14 * Math.sin(f / 2.7) * Math.sin(f / 4.1) : 0;
	const lamps = [0, 1, 2, 3].map((i) => light === 'candle' ? 0 : level(light, f, 61 + i * 7));
	const on = lamps[0];
	const props = list(pl.props);
	const front = list(pl.front);
	const wallC = mix(c, '#8a90a8', 0.18);
	const floorY = layout === 'outside' ? 1250 : 1330;
	const fire = [...props, ...front].some((x) => x === 'fireplace' || x === 'stove');
	const streetlamp = [...props, ...front].includes('streetlamp');
	// people stand in front; a crowd behind them, or alone, comes closer with every one
	const chased = people.some((w) => w.pose === 'run');
	const slots = people.length === 1 ? [n ? 390 : 540] : people.length === 2 ? [340, 760] : [230, 545, 860];
	const crowd = Array.from({length: n}, (_, i) => {
		const d = n === 1 ? 0.5 : i / (n - 1);
		if (layout === 'aisle') {
			const t = lerp(0.72, people.length ? 0.4 : 0.14, d) + hash(i + s) * 0.03;
			const [x, y] = floorAt(BOX, t, people.length ? 0.5 + (i % 2 ? 0.26 : -0.02) + hash(i * 3 + s) * 0.12 : 0.2 + hash(i * 3 + s + 1) * 0.6);
			return {x, y, h: lerp(960, 130, t) * 0.92, t};
		}
		const y = lerp(floorY + 40, people.length ? 1480 : 1720, d);
		return {x: people.length === 1 ? 560 + hash(i * 5 + s) * 440 : 110 + ((i * 0.618 + hash(s)) % 1) * 860, y, h: lerp(420, people.length ? 640 : 860, d), t: 1 - d};
	});
	// the captions start at y 1170: whoever is small or low stands further back, so the face stays above them
	const sizeOf = (w: Who) => (people.length > 2 ? 1.08 : 1.24) * (w.look.age === 'child' ? 1.16 : 1);
	const footOf = (w: Who, size: number) => Math.min(1740, 1010 + size * (w.look.age === 'child' ? 0.7 : 1) * (704 - (w.pose === 'hide' ? 205 : w.pose === 'sit' ? 165 : 0)));
	const candleX = people.length === 1 ? 850 : 540;
	const pools: Lamp[] = [];
	if (light === 'candle') pools.push({x: candleX, y: 1100, r: 900, c: '#ffbe72', k: candle, bloom: 0.1});
	else if (layout === 'aisle') lamps.forEach((v, i) => { const [x, y] = floorAt(BOX, pz(i * 1.5 + 0.7), 0.5, true); if (v > 0.05) pools.push({x, y: y + 200 / (i + 1), r: 950 / (i * 0.8 + 1), c: '#fff0cc', k: 0.95 * v, bloom: 0.1}); });
	else if (layout === 'room' && on > 0.05) pools.push({x: 540, y: 320, r: 1250, ry: 1350, c: '#ffe2b0', k: on, bloom: 0.06});
	if (layout === 'outside') pools.push({x: 820, y: 250, r: 1000, c: '#a9c0f2', k: 0.8, bloom: 0.05}, {x: 540, y: 1400, r: 900, c: on > 0.5 ? '#ffe0b0' : '#9fb4ea', k: 0.75, bloom: 0});
	if (fire) pools.push({x: 540, y: 1200, r: 900, c: '#ff9a4c', k: 0.75 + 0.1 * Math.sin(f / 3), bloom: 0.08});
	if (streetlamp) pools.push({x: 560, y: 900, r: 760, c: '#ffd890', k: 0.7, bloom: 0.06});
	pools.push({x: 540, y: 980, r: 640, ry: 700, c: '#b4c4f0', k: people.length ? 0.62 : 0.4, bloom: 0}); // faces can always be read
	return (
		<>
			<Svg>
				{layout === 'aisle' ? <Aisle pl={pl} c={wallC} f={f} s={seed} lamps={lamps} /> : null}
				{layout === 'room' ? (
					<>
						<rect width={W} height={floorY} fill={wallC} />
						{wallpaper(pl.wall ?? 'plain', wallC, floorY)}
						<rect y={0} width={W} height={46} fill={down(wallC, 0.35)} />
						<rect y={floorY - 34} width={W} height={34} fill={down(wallC, 0.5)} />
						{ground(pl.floor ?? 'wood', floorY)}
						<path d="M540 0 V150" stroke="#3a3f4c" strokeWidth={8} /><path d="M440 210 Q450 146 540 146 Q630 146 640 210 Z" fill="#4c5870" /><ellipse data-flat cx={540} cy={212} rx={74} ry={15} fill={mix('#4a4c55', '#fff0c8', on)} />
						{pl.sign && !props.some((x) => ['counter', 'door', 'board', 'hatch', 'van'].includes(x)) ? <g><rect x={300} y={370} width={480} height={110} rx={8} fill={down(wallC, 0.62)} />{T(540, 446, pl.sign, Math.min(68, 620 / Math.max(5, pl.sign.length)), '#f2e6c4')}</g> : null}
					</>
				) : null}
				{layout === 'outside' ? (
					<>
						<Sky f={f} s={seed} h={1300} />
						<RichMoon x={800} y={300} r={66} f={f} />
						{pl.view === 'trees' || pl.view === 'hills' ? <path d={`M0 ${floorY} V980 Q200 ${860 + hash(seed) * 80} 430 960 T820 900 T1080 980 V${floorY} Z`} fill="#34466e" /> : pl.view === 'sea' ? <g><rect y={930} width={W} height={340} fill="#35568a" />{Array.from({length: 24}, (_, i) => <path key={i} d={`M${((hash(i) * 1200 + f * 0.7) % 1200) - 60} ${950 + hash(i + 7) * 290} q40 -10 80 0`} stroke="#b8cdf4" strokeWidth={4} fill="none" opacity={0.5} />)}</g> : pl.view === 'building' ? <g><rect x={70} y={300} width={940} height={960} fill={wallC} />{wallpaper('none', wallC, 900)}{Array.from({length: 12}, (_, i) => <g key={i}><rect x={130 + (i % 4) * 214} y={470 + Math.floor(i / 4) * 210} width={130} height={150} fill={down(wallC, 0.5)} /><rect data-flat x={142 + (i % 4) * 214} y={482 + Math.floor(i / 4) * 210} width={106} height={126} fill={hash(i + seed) < 0.25 ? '#ffc978' : '#2a3a64'} /></g>)}<rect x={40} y={276} width={1000} height={40} fill={up(wallC, 0.2)} />{pl.sign ? <g><rect x={240} y={340} width={600} height={106} fill={down(wallC, 0.65)} />{T(540, 418, pl.sign, Math.min(74, 780 / Math.max(5, pl.sign.length)), '#ffe6a8')}</g> : null}</g> : <City base={floorY} seed={seed} color="#26365c" maxH={640} f={f} />}
						{pl.view === 'trees' ? Array.from({length: 11}, (_, i) => <Pine key={i} x={i * 108 + hash(i) * 50} y={floorY + 20} h={420 + hash(i + 3) * 300} color={i % 2 ? '#2c4a48' : '#243c42'} s={i} />) : null}
						{ground(pl.floor ?? 'road', floorY)}
						<Mist f={f} y={floorY - 60} h={120} k={0.5} seed={2} />
					</>
				) : null}
				{layout === 'aisle' ? null : row(props, floorY + 24, layout === 'outside' ? 0.92 : 1, pl, f, seed)}
				{crowd.sort((a, b) => b.t - a.t).map((z, i) => <RichWalker key={i} x={z.x} y={z.y} h={z.h} frame={f} seed={i * 3 + s} flip={chased ? true : z.x > 540} crawl={false} eyes color={z.t > 0.5 && layout !== 'room' ? '#46587c' : C.ink} />)}
				{people.map((w, i) => <Person key={i} x={slots[i] ?? 540} y={footOf(w, sizeOf(w))} s={sizeOf(w)} f={f} l={w.look} pose={w.pose} mood={w.mood} item={w.item} flip={i > 0} seed={i * 5 + 2} />)}
				{layout === 'aisle' ? row([...props, ...front].slice(0, 2), 1880, 0.78, pl, f, seed, people.length ? 560 : 20, 1060) : row(front, 1880, 1.06, pl, f, seed)}
				{light === 'candle' ? <g transform={`translate(${candleX} 1560)`}><path d="M-17 0 h34 v-62 h-34 Z" fill="#f6efdc" /><ellipse cx={0} cy={2} rx={36} ry={8} fill="#c8a24e" /><path data-flat d={`M0 ${-108 - candle * 16} q16 24 0 44 q-16 -20 0 -44 Z`} fill="#ffcf6b" /><circle cx={0} cy={-80} r={90} fill="url(#gWarm)" /></g> : null}
				{layout === 'room' && on > 0.4 ? <Shaft x={540} y={214} w={140} x2={540} y2={1560} w2={980} warm k={0.22 * on} /> : null}
				<Motes f={f} n={34} k={0.45} />
			</Svg>
			<Grunge k={0.5} />
			<Lights ambient={layout === 'outside' ? '#3a4a78' : light === 'off' ? '#323e66' : '#3c4468'} lamps={pools} vignette={0.3} />
		</>
	);
};
export {clamp};
