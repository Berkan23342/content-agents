// Pictures for checking the drawings (not used by the videos). Usage:
//   npx remotion bundle src/gallery.tsx --out-dir /tmp/g ; npx remotion still /tmp/g Cast out/cast.png
//   npx remotion render /tmp/g Tour out/tour --sequence --image-format=jpeg --scale=0.3   (every scene and setting)
//   npx remotion still /tmp/g Texture public/tex/grunge.jpg --image-format=jpeg --jpeg-quality=72   (makes the texture)
import React from 'react';
import {AbsoluteFill, Composition, Freeze, registerRoot, useCurrentFrame} from 'remotion';
import {Defs, Dog, Sitter, TopWalker, Walker} from './art';
import {Beat, BeatView} from './Diary';
import {Gfx, Mat, RichDefs} from './rich/kit';
import {Look, Person} from './rich/cast';
import {PROPS} from './rich/set';
import {Thing} from './rich/things';
import {RichDog, RichSitter, RichTopWalker, RichWalker} from './rich/people';

/** The surface texture: stains, dirt and scratches in grey around 50%, for an overlay blend. */
const Texture: React.FC = () => (
	<svg width={1080} height={1920} style={{background: '#808080'}}>
		<defs>
			<filter id="stains" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.005" numOctaves={6} seed={7} /><feColorMatrix type="matrix" values="0.6 0.6 0 0 -0.08  0.6 0.6 0 0 -0.08  0.6 0.6 0 0 -0.08  0 0 0 0 1" /></filter>
			<filter id="speck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves={3} seed={19} /><feColorMatrix type="matrix" values="1.6 0 0 0 -0.3  1.6 0 0 0 -0.3  1.6 0 0 0 -0.3  0 0 0 0 1" /></filter>
			<filter id="drips" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.0016" numOctaves={3} seed={3} /><feColorMatrix type="matrix" values="1.5 0 0 0 -0.25  1.5 0 0 0 -0.25  1.5 0 0 0 -0.25  0 0 0 0 1" /></filter>
		</defs>
		<rect width={1080} height={1920} filter="url(#stains)" />
		<rect width={1080} height={1920} filter="url(#speck)" opacity={0.2} />
		<rect width={1080} height={1920} filter="url(#drips)" opacity={0.12} />
	</svg>
);

const Cast: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(#47526c, #232a3a)'}}>
		<svg width={1920} height={1500}>
			<Defs />
			<RichDefs />
			{[0, 1, 2, 3, 4, 5].map((i) => <Walker key={i} x={150 + i * 310} y={400} h={360} frame={20 + i * 9} seed={i + 40} flip={i % 2 === 1} eyes color={i > 3 ? '#232a3d' : undefined} />)}
			{[0, 1, 2, 3, 4, 5].map((i) => <RichWalker key={i} x={150 + i * 310} y={880} h={420} frame={20 + i * 9} seed={i + 40} flip={i % 2 === 1} eyes color={i > 3 ? '#232a3d' : undefined} />)}
			{['okafor', 'leo', 'dev', 'ava'].map((w, i) => <g key={w}><Sitter x={110 + i * 120} y={1330} s={0.5} frame={9} who={w} /><RichSitter x={640 + i * 240} y={1320} s={0.95} frame={9} who={w} /></g>)}
			<Dog x={1660} y={1080} s={0.7} frame={12} pose="lie" />
			<RichDog x={1690} y={1240} s={0.95} frame={12} pose="lie" />
			<RichDog x={1580} y={1470} s={0.95} frame={12} pose="alert" />
			<RichDog x={1800} y={1470} s={0.95} frame={12} pose="sit" />
			{[0, 1, 2].map((i) => <g key={i}><TopWalker x={80 + i * 130} y={1420} s={1.7} frame={9} seed={i} /><RichTopWalker x={560 + i * 170} y={1420} s={1.7} frame={9} seed={i} /></g>)}
		</svg>
	</AbsoluteFill>
);

/** Every scene with the settings the writers use. shot 0 is the wide view. */
export const TOUR: [string, Record<string, unknown>, Partial<Beat>?][] = [
	['rooftop', {fire: true, flare: true}], ['rooftop', {fire: false, heli: true}, {rain: true}],
	['stairwell', {zombies: true}], ['stairwell', {zombies: false}, {flashlight: true}],
	['lake', {zombies: 4, canoe: true}, {fog: true}], ['lake', {zombies: 0}],
	['street', {zombies: 6, fire: true}], ['street', {zombies: 3}, {rain: true, fog: true}],
	['hallway', {light: 'on', zombie: true}], ['hallway', {light: 'off'}, {flashlight: true}],
	['supplies', {items: ['can:3', 'water:2', 'medkit', 'flashlight', 'rope', 'radio', 'map', 'keys', 'walkie']}], ['supplies', {items: ['dogfood', 'candle', 'battery:4', 'bat', 'backpack']}],
	['lobby', {light: 'on', zombies: 4, broken: true}], ['lobby', {light: 'off', zombies: 0}],
	['room', {light: 'lamp', dog: 'lie', guest: 'okafor'}], ['room', {light: 'candle', dog: 'alert', boarded: true}],
	['phone', {screen: 'alert', lines: ['Stay indoors.', 'Lock all doors.'], battery: 12}], ['phone', {screen: 'message', lines: ['Mum', 'Are you there?', 'Do not open the door'], battery: 60}],
	['subway', {light: 'on', zombies: 3, moving: true}], ['subway', {light: 'off', zombies: 2}],
	['office', {light: 'off', zombie: true, guest: 'dev'}], ['office', {light: 'on'}],
	['radio', {mode: 'voice'}], ['radio', {mode: 'static'}],
	['kitchen', {power: true, cans: 5}], ['kitchen', {power: false, cans: 2}],
	['forest', {zombies: 6, cabin: true}], ['forest', {zombies: 0, fire: true}, {fog: true}],
	['skybridge', {light: 'off', cracks: true, zombies: 2}], ['skybridge', {light: 'on'}],
	['gas_station', {light: 'on', car: true, zombies: 3}], ['gas_station', {light: 'off', zombies: 5}],
	['supermarket', {light: 'on', zombies: 2}], ['supermarket', {light: 'flicker', empty: true}],
	['elevator', {doors: 'gap', floor: 9, power: false}], ['elevator', {doors: 'open', floor: 41}],
	['door', {banging: true}], ['door', {shadow: true}],
	['window', {zombies: 12, fire: true}], ['window', {zombies: 5, survivor: true}],
	['school', {light: 'on', zombies: 2}], ['school', {light: 'off'}],
	['hospital', {light: 'on', zombies: 3}], ['hospital', {light: 'flicker'}],
	['tower', {fire: true, zombies: 6, heli: true}], ['tower', {}],
	['truck', {zombies: 4, wipers: true}, {rain: true}], ['truck', {lights: false}],
	['cabin', {light: 'fire', guest: 'ava', zombie: true}], ['cabin', {light: 'lantern'}],
	['building', {zombies: 8, fire: true}], ['building', {zombies: 0, lit: false}],
	['peephole', {who: 'zombie'}], ['peephole', {who: 'okafor'}],
];
const beat = ([scene, p, more]: (typeof TOUR)[number], shot: number): Beat => ({from: 0, duration: 120, scene, p, cam: 'still', tone: 'night', rain: false, fog: false, flashlight: false, alarm: false, cutIn: false, cutOut: false, hits: [], seed: 137, place: 211, shot, ...more});
const Tour: React.FC<{gfx: number; shot: number}> = ({gfx, shot}) => {
	const f = useCurrentFrame();
	return (
		<Gfx.Provider value={gfx}>
			<Freeze frame={40 + f}><BeatView b={beat(TOUR[f % TOUR.length], shot)} /></Freeze>
		</Gfx.Provider>
	);
};
/** Story sets (src/rich/set.tsx): every piece, every look and sample places. Used when something is added there. */
const L: Record<string, Look> = {
	a: {skin: 'light', hair: 'brown', style: 'bun', outfit: 'cardigan', color: 'green', glasses: true}, b: {skin: 'tan', hair: 'black', style: 'short', outfit: 'hoodie', color: 'orange', age: 'child'},
	c: {skin: 'dark', hair: 'grey', style: 'short', outfit: 'uniform', color: 'blue', age: 'old', beard: true}, d: {skin: 'brown', hair: 'black', style: 'curly', outfit: 'scrubs', color: 'teal'},
	e: {skin: 'light', hair: 'red', style: 'long', outfit: 'coat', color: 'brown'}, g: {skin: 'tan', hair: 'black', style: 'scarf', outfit: 'dress', color: 'purple'},
	h: {skin: 'light', hair: 'blonde', style: 'ponytail', outfit: 'vest', color: 'grey'}, i: {skin: 'brown', style: 'bald', outfit: 'apron', color: 'red', beard: true},
	j: {skin: 'tan', hair: 'brown', style: 'cap', outfit: 'overalls', color: 'blue'}, k: {skin: 'light', hair: 'black', style: 'beanie', outfit: 'shirt', color: 'yellow'}, l: {skin: 'dark', hair: 'black', style: 'hood', outfit: 'hoodie', color: 'red', age: 'child'},
};
const POSES = ['stand', 'hide', 'sit', 'run', 'back', 'whisper', 'cover', 'point', 'reach', 'stand', 'hide'];
const MOODS = ['scared', 'calm', 'sad', 'happy', 'angry'];
const People: React.FC = () => (
	<AbsoluteFill style={{background: '#8a93ab'}}><svg width={2200} height={1700}><RichDefs />
		{Object.values(L).map((l, i) => <Person key={i} x={190 + (i % 6) * 360} y={790 + Math.floor(i / 6) * 820} s={0.95} f={9} l={l} pose={POSES[i]} mood={MOODS[i % 5]} item={i === 9 ? 'lantern' : undefined} seed={i} />)}
	</svg></AbsoluteFill>
);
const Pieces: React.FC = () => (
	<AbsoluteFill style={{background: '#8a93ab'}}><svg width={3000} height={2700}><RichDefs />
		{Object.entries(PROPS).map(([n, q], i) => <g key={n} transform={`translate(${170 + (i % 9) * 330} ${480 + Math.floor(i / 9) * 540}) scale(0.5)`}><Mat>{q.d({f: 9, s: 4, sign: 'RETURNS'})}</Mat><text y={60} textAnchor="middle" fontSize={40}>{n}</text></g>)}
	</svg></AbsoluteFill>
);
const things = ['book', 'key', 'note', 'padlock', 'photo', 'tape', 'bell', 'badge', 'clock', 'phone', 'lantern', 'crowbar', 'matches', 'cup', 'bag', 'box', 'toy', 'mask'];
const Things: React.FC = () => (
	<AbsoluteFill style={{background: '#8a93ab'}}><svg width={2200} height={1150}><RichDefs />
		{things.map((n, i) => <g key={n} transform={`translate(${190 + (i % 6) * 360} ${200 + Math.floor(i / 6) * 370})`}><Thing name={n} f={9} lines={['WREN', 'Stay quiet', 'Use the chute']} /></g>)}
	</svg></AbsoluteFill>
);
const at = (look: string, pose = 'stand', mood = 'scared', item?: string) => ({look: L[look], pose, mood, item});
const STACKS = {layout: 'aisle', sides: 'books', color: 'cream', floor: 'carpet', end: 'dark', sign: 'AISLE 12'};
const DESK = {layout: 'room', wall: 'wood', color: 'green', floor: 'wood', props: ['bookcase', 'hatch', 'bookcase'], front: ['desk'], sign: 'RETURNS'};
export const SETS: [string, Record<string, unknown>, Partial<Beat>?][] = [
	['set', {set: STACKS, zombies: 4, light: 'flicker'}], ['set', {set: STACKS, people: [at('a', 'whisper')], zombies: 3, light: 'flicker'}], ['set', {set: STACKS, people: [at('a', 'run'), at('b', 'run')], zombies: 4, light: 'on'}],
	['set', {set: DESK, people: [at('a', 'point'), at('b', 'stand')], light: 'on'}], ['set', {set: DESK, people: [at('b', 'hide')], light: 'candle'}], ['set', {set: {layout: 'room', wall: 'brick', color: 'grey', floor: 'concrete', props: ['generator', 'pipes', 'shelves']}, zombies: 3, light: 'off'}, {flashlight: true}],
	['set', {set: {layout: 'outside', view: 'building', color: 'brown', floor: 'road', sign: 'CITY LIBRARY', props: ['streetlamp'], front: ['bench']}, zombies: 6}], ['set', {set: {layout: 'outside', view: 'sea', floor: 'dock', props: ['boat', 'signpost'], sign: 'PIER 9'}, people: [at('h', 'back'), at('c')], light: 'on'}, {fog: true}],
	['set', {set: {layout: 'outside', view: 'trees', floor: 'grass', props: ['tent', 'graves']}, zombies: 2, people: [at('e', 'stand', 'scared', 'lantern')]}], ['set', {set: {layout: 'aisle', sides: 'doors', color: 'red', floor: 'carpet', end: 'exit'}, zombies: 1, light: 'on'}],
	['set', {set: {layout: 'aisle', sides: 'pipes', color: 'teal', floor: 'metal', end: 'door'}, people: [at('j')], zombies: 2, light: 'flicker'}], ['set', {set: {layout: 'room', wall: 'tile', color: 'teal', floor: 'tile', props: ['bed', 'window', 'cabinet']}, people: [at('d'), at('i', 'sit'), at('g')], light: 'on'}],
	['item', {item: 'key', lines: ['CHUTE'], on: 'wood'}], ['item', {item: 'note', lines: ['Whisper only.', 'They hear', 'everything.'], on: 'cloth'}], ['item', {item: 'phone', lines: ['MOM'], on: 'stone'}], ['item', {item: 'padlock', on: 'metal'}],
];
const SetTour: React.FC<{shot: number}> = ({shot}) => {
	const f = useCurrentFrame();
	return <Gfx.Provider value={2}><Freeze frame={40 + f}><BeatView b={beat(SETS[f % SETS.length], shot)} /></Freeze></Gfx.Provider>;
};
registerRoot(() => (
	<>
		<Composition id="Texture" component={Texture} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Cast" component={Cast} durationInFrames={1} fps={30} width={1920} height={1500} />
		<Composition id="Tour" component={Tour} defaultProps={{gfx: 2, shot: 0}} durationInFrames={TOUR.length} fps={30} width={1080} height={1920} />
		<Composition id="SetTour" component={SetTour} defaultProps={{shot: 0}} durationInFrames={SETS.length} fps={30} width={1080} height={1920} />
		<Composition id="People" component={People} durationInFrames={1} fps={30} width={2200} height={1700} />
		<Composition id="Pieces" component={Pieces} durationInFrames={1} fps={30} width={3000} height={2700} />
		<Composition id="Things" component={Things} durationInFrames={1} fps={30} width={2200} height={1150} />
	</>
));
