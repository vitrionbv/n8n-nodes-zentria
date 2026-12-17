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

describe('matching search console and GA4 to campaigns', () => {
	it('offers the dry run and the link next to the generic integration operations', () => {
		const values = operationsOf('campaignIntegration').map((option) => option.value);

		expect(values).toEqual(expect.arrayContaining(['create', 'matchGoogle', 'linkGoogleMatches']));
	});

	it('lets a generic integration be a Google Ads slot', () => {
		const providers = properties.filter(
			(property) =>
				property.type === 'options' &&
				((property.options as INodePropertyOptions[] | undefined) ?? []).some((option) => option.value === 'google_analytics'),
		);

		expect(providers.length).toBeGreaterThan(0);
		for (const provider of providers) {
			expect((provider.options as INodePropertyOptions[]).map((option) => option.value)).toContain('google_ads');
		}
	});

	it('lists the google sites and properties', () => {
		expect(operationsOf('googleResource').map((option) => option.value)).toEqual(expect.arrayContaining(['get', 'getAll']));
	});
});
