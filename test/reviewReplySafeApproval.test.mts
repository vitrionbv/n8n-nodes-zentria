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

describe('safe approval of review replies', () => {
	it('offers Approve Safe Review Replies that never sends 1 to 3 stars', () => {
		const option = businessProfileOperations.find((candidate) => candidate.value === 'approveSafeReplies');

		expect(option?.name).toBe('Approve Safe Review Replies');
		expect(option?.description).toContain('1 to 3 star drafts are never sent');
	});

	it('filters reviews on the For customer queue', () => {
		const filters = properties.find((property) => property.name === 'bpReviewFilters');
		const names = ((filters?.options as INodeProperties[] | undefined) ?? []).map((option) => option.name);

		expect(names).toContain('forCustomer');
	});
});
