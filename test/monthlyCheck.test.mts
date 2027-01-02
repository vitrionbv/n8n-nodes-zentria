import type { IDataObject, IExecuteFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { executeArea } from '../nodes/Zentria/areas/engine';
import { monthlyCheckResources } from '../nodes/Zentria/areas/monthlyCheck';

async function requestFor(resourceValue: string, operation: string, parameters: IDataObject): Promise<IHttpRequestOptions> {
	const resource = monthlyCheckResources.find((candidate) => candidate.value === resourceValue)!;
	const requests: IHttpRequestOptions[] = [];
	const context = {
		getCredentials: async () => ({ baseUrl: 'https://zentria.test/' }),
		getNode: () => ({ name: 'Zentria' }),
		getNodeParameter: (name: string, _index: number, fallback?: unknown) => parameters[name] ?? fallback,
		helpers: {
			httpRequestWithAuthentication: async (_credential: string, request: IHttpRequestOptions) => {
				requests.push(request);

				return { id: 7 };
			},
		},
	} as unknown as IExecuteFunctions;

	await executeArea.call(context, resource, operation, 0);

	return requests[0];
}

describe('monthly check', () => {
	it('reads the summary of a month', async () => {
		const request = await requestFor('businessProfileMonthlyCheck', 'getSummary', {
			businessProfileMonthlyCheckGetSummaryOptions: { businessProfileMonthlyCheckGetSummaryPeriod: '2026-12' },
		});

		expect(request.method).toBe('GET');
		expect(request.url).toContain('/api/public/business-profiles/monthly-checks/summary');
		expect(request.qs).toEqual({ period: '2026-12' });
	});

	it('sets a status by hand with a reason', async () => {
		const request = await requestFor('businessProfileMonthlyCheck', 'override', {
			businessProfileMonthlyCheckOverrideId: 7,
			businessProfileMonthlyCheckOverrideStatus: 'green',
			businessProfileMonthlyCheckOverrideReason: 'Klant is bewust gestopt met posten.',
		});

		expect(request.method).toBe('PUT');
		expect(request.url).toContain('/api/public/business-profiles/monthly-checks/7/override');
		expect(request.body).toEqual({ status: 'green', reason: 'Klant is bewust gestopt met posten.' });
	});

	it('proposes a handbook change with the changes as an object', async () => {
		const request = await requestFor('businessProfileCheckHandbook', 'propose', {
			businessProfileCheckHandbookProposeReason: 'Posts vuren te vaak.',
			businessProfileCheckHandbookProposeChanges: '{"posts_red_days": 21, "photos_enabled": false}',
		});

		expect(request.method).toBe('POST');
		expect(request.url).toContain('/api/public/business-profiles/check-handbook/proposals');
		expect(request.body).toEqual({ reason: 'Posts vuren te vaak.', changes: { posts_red_days: 21, photos_enabled: false } });
	});

	it('creates and withdraws a check exception', async () => {
		const created = await requestFor('businessProfileCheckException', 'create', {
			businessProfileCheckExceptionCreateLocationId: 12,
			businessProfileCheckExceptionCreateCheck: 'bad_reviews',
			businessProfileCheckExceptionCreateReason: 'Klant wil dit niet.',
			businessProfileCheckExceptionCreateOptions: { businessProfileCheckExceptionCreateEndsOn: '2027-06-30' },
		});
		const withdrawn = await requestFor('businessProfileCheckException', 'withdraw', { businessProfileCheckExceptionWithdrawId: 3 });

		expect(created.method).toBe('POST');
		expect(created.body).toEqual({ locationId: 12, check: 'bad_reviews', reason: 'Klant wil dit niet.', endsOn: '2027-06-30' });
		expect(withdrawn.method).toBe('DELETE');
		expect(withdrawn.url).toContain('/api/public/business-profiles/check-exceptions/3');
	});
});
