import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { Zentria } from '../nodes/Zentria/Zentria.node';

const properties = new Zentria().description.properties as INodeProperties[];

const businessProfileOperations = properties
	.filter(
		(property) =>
			property.name === 'operation' &&
			(property.displayOptions?.show?.resource as string[] | undefined)?.includes('businessProfile'),
	)
	.flatMap((property) => (property.options as INodePropertyOptions[] | undefined) ?? []);

describe('business profile locations', () => {
	it.each(['getLocation', 'getLocations'])('%s describes the public review count and rating', (value) => {
		const option = businessProfileOperations.find((candidate) => candidate.value === value);

		expect(option?.description).toContain('publicReviewsCount');
		expect(option?.description).toContain('publicRating');
	});
});
