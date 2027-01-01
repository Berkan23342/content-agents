import React from 'react';
import type {SceneProps} from './kit';
import {Building, Forest, GasStation, Lake, Rooftop, Skybridge, Street, Tower, Truck, WindowView} from './outside';
import {Cabin, Door, Elevator, Hallway, Hospital, Kitchen, Lobby, Office, Peephole, Room, School, Stairwell, Subway, Supermarket} from './inside';
import {Phone, Radio, Supplies} from './closeup';
import {Item} from './things';
import {StorySet} from './set';
import {Cab, Gauge, Levers, Rail, SignalBox, TrainCar} from './train';

/** Every scene in the rich look, by the same names as SCENES in ../scenes.tsx. */
export const RICH: Record<string, React.FC<SceneProps>> = {
	building: Building, window: WindowView, street: Street, rooftop: Rooftop, room: Room, door: Door, peephole: Peephole, hallway: Hallway,
	stairwell: Stairwell, kitchen: Kitchen, phone: Phone, radio: Radio, supplies: Supplies, tower: Tower, office: Office, elevator: Elevator,
	forest: Forest, cabin: Cabin, truck: Truck, lake: Lake, gas_station: GasStation, supermarket: Supermarket, hospital: Hospital,
	school: School, subway: Subway, skybridge: Skybridge, lobby: Lobby, set: StorySet, item: Item,
	rail: Rail, cab: Cab, train_car: TrainCar, signal_box: SignalBox, levers: Levers, gauge: Gauge, // wide film only (scripts/long.py)
};
