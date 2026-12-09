import type { ResourceSpec } from './engine';

/** "Hoe beslist Zentria": AI steps with their fixed instructions, AI decisions per lead and the AI simulator. */
export const aiDecisionResources: ResourceSpec[] = [
	{
		value: 'aiStep',
		name: 'AI Step',
		module: 'crm_leads',
		operations: [
			{
				value: 'getAll',
				name: 'Get Many',
				action: 'List the AI steps',
				description:
					'Every place where Zentria asks an AI something, with the fixed instruction, answer form, tools, model, version and the fixed rules that decide on the answer. Needs the AI decisions permission. Scope ai:read',
				method: 'GET',
				path: '/api/public/ai/steps',
				list: true,
				params: [
					{
						name: 'area',
						kind: 'options',
						options: [
							{ name: 'Business Profiles', value: 'business_profiles' },
							{ name: 'Campaigns', value: 'campaigns' },
							{ name: 'Leads', value: 'crm_leads' },
							{ name: 'Mail Templates', value: 'mail_templates' },
							{ name: 'Mailbox', value: 'mailbox' },
							{ name: 'Sales', value: 'sales' },
							{ name: 'Speed to Lead', value: 'speed_to_lead' },
						],
						description: 'Only steps of this area',
					},
					{ name: 'key', displayName: 'Step Key', kind: 'string', description: 'Only the step with this key, for example crm.category' },
				],
			},
		],
	},
	{
		// Extends the CRM Lead resource of crmLeads.ts.
		value: 'crmLead',
		name: 'CRM Lead',
		module: 'crm_leads',
		operations: [
			{
				value: 'getAiDecisions',
				name: 'Get AI Decisions',
				action: 'Get why a CRM lead got its outcome',
				description:
					'GET /crm/leads/{leadId}/ai-decisions: every AI answer and fixed rule for the lead and its submissions, oldest first. Recorded from 9 December 2026. Scope ai:read',
				method: 'GET',
				path: '/api/public/crm/leads/{leadId}/ai-decisions',
				list: true,
				params: [{ name: 'leadId', displayName: 'CRM Lead', kind: 'string', locator: 'searchCrmLeads' }],
			},
		],
	},
	{
		value: 'aiSimulation',
		name: 'AI Simulation',
		module: 'crm_leads',
		operations: [
			{
				value: 'getScenarios',
				name: 'Get Scenarios',
				action: 'List the AI simulator scenarios',
				description: 'The scenarios with their input fields, campaigns and categories. Scope ai:read.',
				method: 'GET',
				path: '/api/public/ai/simulation-scenarios',
				list: true,
			},
			{
				value: 'simulate',
				name: 'Simulate',
				action: 'Show the prompts for a made-up case',
				description:
					'POST /ai/simulations: the prompts Zentria would send for a made-up call, mail, form or message. Nothing is saved and no AI is called. Scope ai:read',
				method: 'POST',
				path: '/api/public/ai/simulations',
				params: [
					{
						name: 'scenario',
						kind: 'options',
						required: true,
						default: 'lead_call',
						options: [
							{ name: 'Phone Call', value: 'lead_call' },
							{ name: 'Mail', value: 'lead_mail' },
							{ name: 'Website Form', value: 'lead_form' },
							{ name: 'One Step With Own Message', value: 'single_step' },
						],
						description: 'What to simulate',
					},
					{
						name: 'input',
						kind: 'json',
						required: true,
						default: '{"campaign_id": 1, "transcript": ""}',
						description:
							'The fields of the scenario (see Get Scenarios), for example {"campaign_id": 1, "transcript": "...", "assumed_category": "dakwerk"}. For One Step: {"step": "crm.category", "message": "..."}',
					},
				],
			},
		],
	},
];
