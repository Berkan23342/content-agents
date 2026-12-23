// Pictures for checking the drawings (not used by the videos). Usage:
//   npx remotion bundle src/gallery.tsx --out-dir /tmp/g ; npx remotion still /tmp/g Cast out/cast.png
//   npx remotion render /tmp/g Tour out/tour --sequence --image-format=jpeg --scale=0.3   (every scene and setting)
//   npx remotion still /tmp/g Texture public/tex/grunge.jpg --image-format=jpeg --jpeg-quality=72   (makes the texture)
import React from 'react';
import {AbsoluteFill, Composition, Freeze, registerRoot, useCurrentFrame} from 'remotion';
import {Defs, Dog, Sitter, TopWalker, Walker} from './art';
import {Beat, BeatView} from './Diary';
import {Gfx, RichDefs} from './rich/kit';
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
registerRoot(() => (
	<>
		<Composition id="Texture" component={Texture} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Cast" component={Cast} durationInFrames={1} fps={30} width={1920} height={1500} />
		<Composition id="Tour" component={Tour} defaultProps={{gfx: 2, shot: 0}} durationInFrames={TOUR.length} fps={30} width={1080} height={1920} />
	</>
));
