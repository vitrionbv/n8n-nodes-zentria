import type { ParamSpec, ResourceSpec } from './engine';

/**
 * The monthly check of Business Profile listings: per listing and month red, orange or green from a fixed list of
 * checks, one Pipedrive task, a handbook of thresholds the team manages and exceptions per listing.
 */

const BASE = '/api/public';

const checks = [
	{ name: 'Bad Reviews', value: 'bad_reviews' },
	{ name: 'Calls', value: 'calls' },
	{ name: 'Cleanup', value: 'cleanup' },
	{ name: 'Findability', value: 'findability' },
	{ name: 'Photos', value: 'photos' },
	{ name: 'Posts', value: 'posts' },
	{ name: 'Profile Integrity', value: 'profile_integrity' },
	{ name: 'Reviews Answered', value: 'reviews_answered' },
	{ name: 'Reviews Collected', value: 'reviews_collected' },
	{ name: 'Search Terms', value: 'search_terms' },
	{ name: 'Weak Keywords', value: 'weak_keywords' },
	{ name: 'Website Clicks', value: 'website_clicks' },
];

const statuses = [
	{ name: 'Green', value: 'green' },
	{ name: 'Orange', value: 'orange' },
	{ name: 'Red', value: 'red' },
];

const period: ParamSpec = { name: 'period', kind: 'string', description: 'The month that was measured, Y-m, for example 2026-12' };
const reason: ParamSpec = { name: 'reason', kind: 'string', required: true, description: 'Why, shown in Zentria' };

export const monthlyCheckResources: ResourceSpec[] = [
	{
		value: 'businessProfileMonthlyCheck',
		name: 'Business Profile Monthly Check',
		module: 'business_profiles',
		operations: [
			{
				value: 'get',
				name: 'Get',
				action: 'Get a monthly check',
				description: 'One monthly check with every result, the missing days of the Google figures, the signals of calls and website clicks and the Pipedrive task. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/monthly-checks/{id}`,
				params: [{ name: 'id', displayName: 'Monthly Check ID', kind: 'number', required: true }],
			},
			{
				value: 'getAll',
				name: 'Get Many',
				action: 'List monthly checks',
				description:
					'Monthly checks of the team, newest month first, red before orange before green. status is the worst of our own checks (findability, weak keywords, posts, reviews answered, bad reviews, cleanup, search terms, profile integrity) or the status set by hand. Each result is green, orange, red, unavailable, excepted or off, with a summary line. task is the one Pipedrive task of the month (simulated while tasks are off). Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/monthly-checks`,
				list: true,
				params: [
					period,
					{ name: 'status', kind: 'options', options: statuses, default: 'red' },
					{ name: 'check', kind: 'options', options: checks, default: 'posts', description: 'Only listings where this check is red or orange' },
					{ name: 'locationId', displayName: 'Location ID', kind: 'number' },
					{ name: 'customerId', displayName: 'Customer ID', kind: 'number' },
					{ name: 'campaignId', displayName: 'Campaign ID', kind: 'number' },
				],
			},
			{
				value: 'getSummary',
				name: 'Get Summary',
				action: 'Get the totals of the monthly check',
				description:
					'Listings per status, per check the count per status and the tasks per status for one month (default the latest). learning looks back over the last 3 final months per check: firingPct (share red or orange), unavailable, exceptions, tasks and tasks done. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/monthly-checks/summary`,
				params: [period],
			},
			{
				value: 'override',
				name: 'Override Status',
				action: 'Set the status of a monthly check by hand',
				description: 'Set the status of a listing for the month by hand with a reason, or remove it. Green before the task of the month is made means no task; a task already in Pipedrive does not change. Scope business-profiles-admin:write.',
				method: 'PUT',
				path: `${BASE}/business-profiles/monthly-checks/{id}/override`,
				params: [
					{ name: 'id', displayName: 'Monthly Check ID', kind: 'number', required: true },
					{
						name: 'status',
						kind: 'options',
						required: true,
						options: [...statuses, { name: 'Remove Override', value: '' }],
						default: 'green',
					},
					reason,
				],
			},
		],
	},
	{
		value: 'businessProfileCheckHandbook',
		name: 'Business Profile Check Handbook',
		module: 'business_profiles',
		operations: [
			{
				value: 'get',
				name: 'Get',
				action: 'Get the handbook of the monthly check',
				description: 'Settings (a switch per check (posts_enabled, photos_enabled and so on) and the thresholds), the written handbook, whether Pipedrive tasks are on, the bounds per number, open proposals and the last 20 revisions. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/check-handbook`,
			},
			{
				value: 'propose',
				name: 'Propose Change',
				action: 'Propose a change of the handbook',
				description:
					'Propose new thresholds or switch checks on or off. Nothing changes until someone approves it in Zentria. The output has the proposal and a preview: listings per status in the latest month now and with the change. Tasks On cannot be proposed. Scope business-profiles-admin:write.',
				method: 'POST',
				path: `${BASE}/business-profiles/check-handbook/proposals`,
				params: [
					reason,
					{
						name: 'changes',
						kind: 'json',
						alwaysShow: true,
						default: '{}',
						description: 'Settings to change, for example {"posts_red_days": 21, "photos_enabled": false}. Keys and bounds: Handbook > Get.',
					},
					{ name: 'notes', displayName: 'Written Handbook', kind: 'string', description: 'New text of the written handbook' },
				],
			},
		],
	},
	{
		value: 'businessProfileCheckException',
		name: 'Business Profile Check Exception',
		module: 'business_profiles',
		operations: [
			{
				value: 'create',
				name: 'Create',
				action: 'Switch a check off for a listing',
				description: 'The check counts as excepted for this listing from the next run, until End Date or without end. Scope business-profiles-admin:write.',
				method: 'POST',
				path: `${BASE}/business-profiles/check-exceptions`,
				params: [
					{ name: 'locationId', displayName: 'Location ID', kind: 'number', required: true },
					{ name: 'check', kind: 'options', options: checks, required: true, default: 'bad_reviews' },
					reason,
					{ name: 'endsOn', displayName: 'End Date', kind: 'string', description: 'Last day it counts, YYYY-MM-DD' },
				],
			},
			{
				value: 'getAll',
				name: 'Get Many',
				action: 'List check exceptions',
				description: 'Exceptions of the monthly check with the reason, end date and who made them. Withdrawn ones stay with withdrawnAt. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/check-exceptions`,
				list: true,
				params: [
					{ name: 'locationId', displayName: 'Location ID', kind: 'number' },
					{ name: 'active', displayName: 'Only Active', kind: 'boolean', default: true, description: 'Whether to return only exceptions that count today' },
				],
			},
			{
				value: 'withdraw',
				name: 'Withdraw',
				action: 'Withdraw a check exception',
				description: 'The check counts again from the next run. The exception stays in the history. Scope business-profiles-admin:write.',
				method: 'DELETE',
				path: `${BASE}/business-profiles/check-exceptions/{id}`,
				params: [{ name: 'id', displayName: 'Exception ID', kind: 'number', required: true }],
			},
		],
	},
];
