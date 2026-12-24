import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { Zentria } from '../nodes/Zentria/Zentria.node';
import { businessProfileAdminResources } from '../nodes/Zentria/areas/businessProfileAdmin';

const properties = new Zentria().description.properties as INodeProperties[];

const businessProfileOperations = properties
	.filter(
		(property) =>
			property.name === 'operation' &&
			(property.displayOptions?.show?.resource as string[] | undefined)?.includes('businessProfile'),
	)
	.flatMap((property) => (property.options as INodePropertyOptions[] | undefined) ?? []);

const specs = businessProfileAdminResources.flatMap((resource) => resource.operations);

describe('bulk actions on reviews', () => {
	it.each([
		['bulkDismissReviews', 'Bulk Dismiss Reviews', '/reviews/bulk-dismiss'],
		['bulkRestoreReviews', 'Bulk Restore Reviews', '/reviews/bulk-restore'],
		['bulkRejectReplies', 'Bulk Reject Review Replies', '/review-replies/bulk-reject'],
		['bulkReopenReplies', 'Bulk Reopen Review Replies', '/review-replies/bulk-reopen'],
	])('%s posts the ids to the bulk endpoint', (value, name, path) => {
		const option = businessProfileOperations.find((candidate) => candidate.value === value);
		const spec = specs.find((candidate) => candidate.value === value);

		expect(option?.name).toBe(name);
		expect(option?.description).toContain('Scope: business-profiles:write.');
		expect(spec?.method).toBe('POST');
		expect(spec?.path).toBe(`/api/public/business-profiles${path}`);
		expect(spec?.params?.map((param) => [param.name, param.required])).toEqual([['ids', true]]);
	});

	it('queues drafts for chosen reviews without changing the required fields', () => {
		const spec = specs.find((candidate) => candidate.value === 'generateReplyDrafts');

		expect(spec?.params?.filter((param) => param.required).map((param) => param.name)).toEqual(['confirmCount']);
		expect(spec?.params?.map((param) => param.name)).toContain('ids');
	});

	it('filters reviews on a date they have to be older than', () => {
		const filters = properties.find((property) => property.name === 'bpReviewFilters');
		const names = ((filters?.options as INodeProperties[] | undefined) ?? []).map((option) => option.name);

		expect(names).toContain('before');
	});
});
