import type { IDataObject, IExecuteFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';

import { crmLeadResources } from '../nodes/Zentria/areas/crmLeads';
import { executeArea } from '../nodes/Zentria/areas/engine';

const crmLead = crmLeadResources.find((resource) => resource.value === 'crmLead')!;

async function requestFor(options: IDataObject): Promise<IHttpRequestOptions> {
	const requests: IHttpRequestOptions[] = [];
	const parameters: IDataObject = {
		crmLeadUpdateContactId: { mode: 'id', value: '12' },
		crmLeadUpdateContactOptions: options,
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

	await executeArea.call(context, crmLead, 'updateContact', 0);

	return requests[0];
}

describe('CRM lead Update Contact', () => {
	it('clears a field that was added and left empty, and leaves out the other', async () => {
		const request = await requestFor({ crmLeadUpdateContactCompanyName: '' });

		expect(request.method).toBe('PUT');
		expect(request.url).toContain('/api/public/crm/leads/12/contact');
		expect(request.body).toEqual({ companyName: '' });
	});

	it('sends a new name', async () => {
		expect((await requestFor({ crmLeadUpdateContactName: 'Ada Jansen' })).body).toEqual({ name: 'Ada Jansen' });
	});
});
