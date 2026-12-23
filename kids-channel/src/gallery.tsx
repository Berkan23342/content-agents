// Pictures for checking the drawings (not used by the videos). Usage:
//   npx remotion bundle src/gallery.tsx --out-dir /tmp/g ; npx remotion still /tmp/g Family out/family.png
//   npx remotion render /tmp/g Tour out/tour --sequence --image-format=jpeg --scale=0.25   (every place in every season)
import React from 'react';
import {AbsoluteFill, Composition, Freeze, registerRoot, useCurrentFrame} from 'remotion';
import {ALL_ICONS, Icon} from './library';
import {Episode, EpisodeThumbnail} from './Episode';
import {Critter, Pose} from './critter';
import {Look, RAINBOW, Season} from './common';
import {Bg, Scenery} from './Fun';
import {Gfx} from './rich/kit';
import {RichDefs, RichFront, RichPlace} from './rich/places';

const NAMES = ['duck', 'frog', 'cat', 'bunny', 'pig', 'cow', 'chick', 'dog', 'bear', 'turtle', 'lion', 'sheep', 'owl'];
const COLOR: Record<string, string> = {pig: '#FF6FB5', frog: '#3CC75A'};
const POSES: Pose[] = [{blink: 1, arms: 'down', frame: 20}, {blink: 1, arms: 'wave', frame: 40, talk: 0.8}, {blink: 0.1, arms: 'up', frame: 61, walk: 1.5}];
/** All characters side by side, to check the drawings. */
const Cast: React.FC<{gfx: 1 | 2; from: number}> = ({gfx, from}) => (
	<Gfx.Provider value={gfx}>
		<AbsoluteFill style={{background: 'linear-gradient(#a9dcf7, #8fd07a)'}}>
			{NAMES.slice(from, from + 5).map((n, i) => POSES.slice(0, 2).map((p, r) => (
				<div key={n + r} style={{position: 'absolute', left: 60 + i * 370, top: 80 + r * 510}}><Critter name={n} color={COLOR[n] ?? '#888888'} height={430} pose={r === 1 && i % 2 ? POSES[2] : p} /></div>
			)))}
		</AbsoluteFill>
	</Gfx.Provider>
);
/** One place in one season, with two characters for scale. */
const Place: React.FC<{bg: Bg; season: Season; seed: number}> = ({bg, season, seed}) => (
	<Gfx.Provider value={2}>
		<Look.Provider value={{season, seed}}>
			<RichDefs />
			<RichPlace bg={bg} />
			{['bunny', 'frog'].map((n, i) => <div key={n} style={{position: 'absolute', left: 600 + i * 360, top: 480}}><Critter name={n} color={COLOR[n] ?? '#888888'} height={420} pose={POSES[0]} /></div>)}
			<RichFront bg={bg} />
		</Look.Provider>
	</Gfx.Provider>
);
const PROPS = ['apple', 'heart', 'carrot', 'pumpkin', 'sun', 'star', 'leaf', 'fish', 'drop', 'grapes', 'flower', 'icecream', 'ball', 'gift', 'cake', 'banana', 'strawberry', 'orange', 'cookie', 'egg', 'jellyfish', 'kite', 'moon', 'nest', 'crown', 'rainbow', 'tree', 'umbrella', 'van', 'watermelon', 'xylophone', 'yoyo'];
const Props: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(#a9dcf7, #8fd07a)'}}>
		<RichDefs />
		{PROPS.map((n, i) => n in ALL_ICONS ? <div key={n} style={{position: 'absolute', left: 20 + (i % 8) * 236, top: 20 + Math.floor(i / 8) * 262, filter: 'url(#plump)'}}><Icon name={n} color={RAINBOW[i % 7]} size={220} blink={1} /></div> : null)}
	</AbsoluteFill>
);
const PLACES: Bg[] = ['day', 'park', 'farm', 'forest', 'pond', 'garden', 'playground', 'dusk', 'night', 'rain', 'beach', 'underwater', 'bedroom'];
const SEASON: Season[] = ['spring', 'summer', 'autumn', 'winter'];
/** One frame for each place and season. */
const Tour: React.FC = () => {
	const f = useCurrentFrame();
	return <Freeze frame={90 + f * 7}><Place bg={PLACES[Math.floor(f / 4)]} season={SEASON[f % 4]} seed={(f * 5) % 9} /></Freeze>;
};
/** All 13 friends together. */
const Family: React.FC<{gfx: 1 | 2}> = ({gfx}) => (
	<Gfx.Provider value={gfx}>
		<Look.Provider value={{season: 'summer', seed: 3}}>
			<RichDefs />
			<Scenery bg="day" tint={null} />
			{NAMES.map((n, i) => { const back = i < 7; const k = back ? i : i - 7; return <div key={n} style={{position: 'absolute', left: (back ? 40 : 165) + k * 262, top: back ? 215 : 600}}><Critter name={n} color={COLOR[n] ?? '#888888'} height={back ? 370 : 410} pose={{...POSES[i % 3 === 2 ? 1 : 0], frame: 20 + i * 13, talk: i % 4 === 1 ? 0.7 : 0}} /></div>; })}
		</Look.Provider>
	</Gfx.Provider>
);
const size = {fps: 30, width: 1920, height: 1080};
registerRoot(() => <><Composition id="Family" component={Family} durationInFrames={1} {...size} defaultProps={{gfx: 2 as 1 | 2}} />
	<Composition id="Tour" component={Tour} durationInFrames={52} {...size} />
	<Composition id="Props" component={Props} durationInFrames={1} {...size} />
	<Composition id="Episode" component={Episode as never} durationInFrames={100} {...size} defaultProps={{} as never} calculateMetadata={({props}: any) => ({durationInFrames: props.durationInFrames})} />
	<Composition id="Thumb" component={EpisodeThumbnail as never} durationInFrames={1} {...size} defaultProps={{} as never} /><Composition id="Place" component={Place} defaultProps={{bg: 'park' as Bg, season: 'winter' as Season, seed: 3}} durationInFrames={300} fps={30} width={1920} height={1080} /><Composition id="Cast" component={Cast} defaultProps={{gfx: 2 as 1 | 2, from: 0}} durationInFrames={1} fps={30} width={1920} height={1080} /></>);
