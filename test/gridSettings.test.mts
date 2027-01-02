import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { Zentria } from '../nodes/Zentria/Zentria.node';

const properties = new Zentria().description.properties as INodeProperties[];

const operationsOf = (resource: string): INodePropertyOptions[] =>
	properties
		.filter(
			(property) =>
				property.name === 'operation' &&
				(property.displayOptions?.show?.resource as string[] | undefined)?.includes(resource),
		)
		.flatMap((property) => (property.options as INodePropertyOptions[] | undefined) ?? []);

describe('grid settings of a location', () => {
	it('offers Set Grid next to Get Grid and Start Grid Run', () => {
		const values = operationsOf('businessProfileLocation').map((option) => option.value);

		expect(values).toEqual(expect.arrayContaining(['getGrid', 'setGrid', 'startGridRun']));
	});

	it('shows the keywords field and keeps the other settings optional', () => {
		const shown = properties.filter((property) =>
			(property.displayOptions?.show?.operation as string[] | undefined)?.includes('setGrid'),
		);
		const names = shown.map((property) => property.displayName);

		expect(names).toContain('Keywords');
		expect(names).not.toContain('Grid Size');
	});

	it('starts a grid run on the cheap queue unless Fast is picked', () => {
		const flatten = (list: INodeProperties[]): INodeProperties[] =>
			list.flatMap((property) => [property, ...flatten(((property.options ?? []) as INodeProperties[]).filter((option) => 'type' in option))]);
		const shown = flatten(
			properties.filter((property) =>
				(property.displayOptions?.show?.operation as string[] | undefined)?.includes('startGridRun'),
			),
		);
		const mode = shown.find((property) => property.displayName === 'Speed');

		expect(mode?.default).toBe('standard');
	});
});
