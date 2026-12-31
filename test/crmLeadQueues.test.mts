import { describe, expect, it } from 'vitest';

import { crmLeadResources } from '../nodes/Zentria/areas/crmLeads';

describe('CRM lead werkbak queues', () => {
	it('offers every queue the public API filters on', () => {
		const queues = [...JSON.stringify(crmLeadResources).matchAll(/"value":"(extra_check|value_check|ai_rejected|reclamations)"/g)].map(
			(match) => match[1],
		);

		expect(new Set(queues)).toEqual(new Set(['extra_check', 'value_check', 'ai_rejected', 'reclamations']));
	});
});
