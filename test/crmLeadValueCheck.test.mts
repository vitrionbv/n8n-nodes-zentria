import type { IDataObject, IExecuteFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { crmLeadResources } from '../nodes/Zentria/areas/crmLeads';
import { executeArea } from '../nodes/Zentria/areas/engine';

const crmLead = crmLeadResources.find((resource) => resource.value === 'crmLead')!;

async function requestFor(decision: string, options: IDataObject = {}): Promise<IHttpRequestOptions> {
	const requests: IHttpRequestOptions[] = [];
	const parameters: IDataObject = {
		crmLeadDecideValueCheckId: { mode: 'id', value: '12' },
		crmLeadDecideValueCheckDecision: decision,
		crmLeadDecideValueCheckValueCheckId: 7,
		crmLeadDecideValueCheckOptions: options,
	};
	const context = {
		getCredentials: async () => ({ baseUrl: 'https://zentria.test/' }),
		getNode: () => ({ name: 'Zentria' }),
		getNodeParameter: (name: string, _index: number, fallback?: unknown) => parameters[name] ?? fallback,
		helpers: {
			httpRequestWithAuthentication: async (_credential: string, request: IHttpRequestOptions) => {
				requests.push(request);

				return { id: 12 };
			},
		},
	} as unknown as IExecuteFunctions;

	await executeArea.call(context, crmLead, 'decideValueCheck', 0);

	return requests[0];
}

describe('CRM lead Decide Price Check', () => {
	it('accepts exactly the amounts that were read, also a credit', async () => {
		const request = await requestFor('accept', {
			crmLeadDecideValueCheckProposedCents: 4700,
			crmLeadDecideValueCheckSettlementCents: -5000,
		});

		expect(request.method).toBe('POST');
		expect(request.url).toContain('/api/public/crm/leads/12/value-check');
		expect(request.body).toEqual({ decision: 'accept', valueCheckId: 7, proposedCents: 4700, settlementCents: -5000 });
	});

	it('keeps the price without an amount', async () => {
		expect((await requestFor('keep')).body).toEqual({ decision: 'keep', valueCheckId: 7 });
	});
});
