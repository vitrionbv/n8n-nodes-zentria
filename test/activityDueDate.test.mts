import type { INodeProperties } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { Zentria } from '../nodes/Zentria/Zentria.node';

const properties = new Zentria().description.properties as INodeProperties[];

const optionNames = (resource: string, operation: string): string[] =>
	properties
		.filter(
			(property) =>
				(property.displayOptions?.show?.resource as string[] | undefined)?.includes(resource) &&
				(property.displayOptions?.show?.operation as string[] | undefined)?.includes(operation),
		)
		.flatMap((property) => [
			property.name,
			...((property.options as Array<{ name?: string }> | undefined) ?? []).map((option) => option.name ?? ''),
		]);

describe('activity due date without a time', () => {
	it.each([
		['deal', 'addActivity'],
		['activity', 'createDetailed'],
		['activity', 'update'],
	])('offers Due Date (No Time) on %s %s', (resource, operation) => {
		expect(optionNames(resource, operation).some((name) => name.endsWith('DueDate'))).toBe(true);
	});
});
