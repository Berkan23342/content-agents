import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {Defs, Walker} from './art';
import {Diary, DiaryProps} from './Diary';
import {Film, FilmProps, FilmThumb} from './Film';
import {Long, LongProps, LongThumb, WideSheet, BeatSheet} from './Long';

// Real props come from build/<id>/props.json via `--props`; this is only a Studio placeholder.
const placeholder: DiaryProps = {
	durationInFrames: 90,
	audio: '',
	day: 1,
	series: 'Harbor View',
	title: 'The Sirens',
	beats: [
		{from: 0, duration: 90, scene: 'building', p: {zombies: 3}, cam: 'push', tone: 'night', rain: false, fog: false, flashlight: false, alarm: false, cutIn: false, cutOut: false, hits: []},
	],
	chunks: [],
	endAt: 999,
};

const filmPlaceholder: FilmProps = {
	durationInFrames: 90,
	audio: '',
	series: 'Harbor View',
	title: 'Trapped on the 9th floor with my dog',
	days: 15,
	intro: {duration: 90},
	parts: [],
	outro: {from: 90, duration: 1},
};

const longPlaceholder: LongProps = {durationInFrames: 90, audio: '', title: '', thumb: ['30 NIGHTS'], beats: placeholder.beats, chunks: [], nights: [], endAt: 90};

/** Channel avatar: a lone walker under a red moon. */
const Avatar: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3a0d12 0%, #07080d 75%)'}}>
		<svg width={800} height={800} viewBox="0 0 800 800">
			<Defs />
			<circle cx={400} cy={330} r={190} fill="#b3201d" />
			<circle cx={400} cy={330} r={260} fill="#b3201d" opacity={0.15} />
			<Walker x={360} y={720} h={560} frame={8} seed={0} eyes />
			<rect x={0} y={700} width={800} height={100} fill="#07080d" />
		</svg>
	</AbsoluteFill>
);

const Root: React.FC = () => (
	<>
		<Composition
			id="Diary"
			component={Diary}
			defaultProps={placeholder}
			calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})}
			durationInFrames={90}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition
			id="Film"
			component={Film}
			defaultProps={filmPlaceholder}
			calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})}
			durationInFrames={90}
			fps={30}
			width={1920}
			height={1080}
		/>
		<Composition id="FilmThumb" component={FilmThumb} defaultProps={filmPlaceholder} durationInFrames={1} fps={30} width={1280} height={720} />
		<Composition
			id="Long"
			component={Long}
			defaultProps={longPlaceholder}
			calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})}
			durationInFrames={90}
			fps={30}
			width={1920}
			height={1080}
		/>
		<Composition id="LongThumb" component={LongThumb} defaultProps={longPlaceholder} durationInFrames={90} fps={30} width={1280} height={720} />
		<Composition id="BeatSheet" component={BeatSheet} defaultProps={{s: []}} durationInFrames={120} fps={30} width={1920} height={1800} />
		<Composition id="WideSheet" component={WideSheet} defaultProps={{}} durationInFrames={90} fps={30} width={1920} height={3720} />
		<Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
	</>
);

registerRoot(Root);
