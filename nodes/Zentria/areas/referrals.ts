import type { ParamSpec, ResourceSpec } from './engine';

/**
 * Resources and operations for referrals: a customer refers a business owner in the portal, that person comes in as a
 * deal in the referral pipeline, and once the deal is won long enough the referring customer gets a discount on the
 * next invoice.
 */

const referralId: ParamSpec = { name: 'id', displayName: 'Referral ID', kind: 'number', required: true };

const rewardStatusOptions = [
	{ name: 'Approved', value: 'approved' },
	{ name: 'Due (To Check)', value: 'due' },
	{ name: 'Rejected', value: 'rejected' },
	{ name: 'Waiting (Running)', value: 'waiting' },
];

export const referralResources: ResourceSpec[] = [
	{
		value: 'referral',
		name: 'Referral',
		module: 'crm_leads',
		operations: [
			{
				value: 'approve',
				name: 'Approve Reward',
				action: 'Approve the reward of a referral',
				description: 'Only for a due referral. The reward goes as a discount on the next invoice of the referring customer. Scope referrals:write.',
				method: 'POST',
				path: '/api/public/referrals/{id}/approve',
				params: [
					referralId,
					{ name: 'referredCustomerId', displayName: 'Referred Customer', kind: 'number', description: 'Customer ID to link at the same time' },
				],
			},
			{
				value: 'create',
				name: 'Create',
				action: 'Refer a business owner for a customer',
				description:
					'Like the customer does in the portal. Creates or reuses a deal in the referral pipeline. Needs referrals on for the customer. Phone or email is required. Scope referrals:write.',
				method: 'POST',
				path: '/api/public/customers/{customerId}/referrals',
				params: [
					{ name: 'customerId', displayName: 'Customer', kind: 'number', required: true, locator: 'searchCustomers', description: 'The referring customer' },
					{ name: 'name', kind: 'string', required: true, description: 'Name of the business owner' },
					{ name: 'company', kind: 'string' },
					{ name: 'phone', kind: 'string' },
					{ name: 'email', kind: 'string' },
					{ name: 'note', kind: 'string', description: 'Why Rankingpartner fits them' },
				],
			},
			{
				value: 'get',
				name: 'Get',
				action: 'Get a referral',
				description: 'With the deal, the dates and the reward status. Scope referrals:read.',
				method: 'GET',
				path: '/api/public/referrals/{id}',
				params: [referralId],
			},
			{
				value: 'getMany',
				name: 'Get Many',
				action: 'List referrals',
				description: 'Due first, then newest, at most 300. Scope referrals:read.',
				method: 'GET',
				path: '/api/public/referrals',
				params: [
					{ name: 'customerId', displayName: 'Customer ID', kind: 'number', description: 'Only referrals of this referring customer' },
					{ name: 'rewardStatus', displayName: 'Reward Status', kind: 'options', options: rewardStatusOptions, default: 'due' },
				],
			},
			{
				value: 'getSettings',
				name: 'Get Settings',
				action: 'Get the referral settings',
				description: 'Pipeline, reward, months, lost deal display and portal stage texts. Scope referrals:read.',
				method: 'GET',
				path: '/api/public/referral-settings',
				params: [],
			},
			{
				value: 'linkCustomer',
				name: 'Link Customer',
				action: 'Link the customer that came out of a referral',
				description: 'A customer of the team other than the referring one. Scope referrals:write.',
				method: 'PATCH',
				path: '/api/public/referrals/{id}',
				params: [
					referralId,
					{ name: 'referredCustomerId', displayName: 'Referred Customer', kind: 'number', required: true, locator: 'searchCustomers' },
				],
			},
			{
				value: 'reject',
				name: 'Reject Reward',
				action: 'Give no reward for a referral',
				description: 'The customer sees No reward in the portal. Scope referrals:write.',
				method: 'POST',
				path: '/api/public/referrals/{id}/reject',
				params: [referralId, { name: 'reason', kind: 'string', description: 'Internal reason, never shown to the customer' }],
			},
			{
				value: 'updateSettings',
				name: 'Update Settings',
				action: 'Update the referral settings',
				description: 'Change only the fields you add. Needs the manage team settings right. Scope referrals:write.',
				method: 'PUT',
				path: '/api/public/referral-settings',
				params: [
					{ name: 'salesPipelineId', displayName: 'Pipeline ID', kind: 'number', description: 'Pipeline referrals come in' },
					{ name: 'rewardCents', displayName: 'Reward (Cents)', kind: 'number', description: 'Discount on the next invoice of the referring customer. 0 is no reward' },
					{ name: 'qualifyingMonths', displayName: 'Qualifying Months', kind: 'number', description: 'Months after the deal is won before the check, 0 to 24' },
					{
						name: 'lostDisplay',
						displayName: 'Lost Deal Display',
						kind: 'options',
						options: [
							{ name: 'Hidden', value: 'hidden' },
							{ name: 'Neutral (Did Not Become a Customer)', value: 'neutral' },
						],
						default: 'hidden',
					},
					{ name: 'stageLabels', displayName: 'Stage Labels', kind: 'json', default: '', description: 'JSON object of stage id to the portal text, for example {"12": "Gebeld"}. Empty hides the stage' },
				],
			},
		],
	},
];
