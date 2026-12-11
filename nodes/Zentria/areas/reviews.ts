import type { ParamSpec, ResourceSpec } from './engine';

/**
 * Resources and operations for the review system: the customer marks in the portal who they helped, those people get
 * a review request by email and/or SMS, 4 or 5 stars goes on to Google and 1 to 3 stars to a complaint form.
 */

const customerId: ParamSpec = {
	name: 'customerId',
	displayName: 'Customer',
	kind: 'number',
	required: true,
	locator: 'searchCustomers',
};

const answerOptions = [
	{ name: 'Helped (Sends the Review Request)', value: 'helped' },
	{ name: 'Still Busy (Back in a Week)', value: 'still_busy' },
	{ name: 'Not Helped', value: 'not_helped' },
];

const statusOptions = [
	{ name: 'Being Sent', value: 'scheduled' },
	{ name: 'Complaint', value: 'complaint' },
	{ name: 'Low Score Without Message', value: 'low_score' },
	{ name: 'Not Sent', value: 'failed' },
	{ name: 'Opened', value: 'opened' },
	{ name: 'Sent', value: 'sent' },
	{ name: 'Sent On to Google', value: 'google' },
	{ name: 'Unsubscribed', value: 'unsubscribed' },
];

/** Filters of the overview over all customers (ZENTRIA-143). Dates filter on the moment the customer reported the job. */
const overviewFilters: ParamSpec[] = [
	{ name: 'from', displayName: 'Answered After', kind: 'dateTime', description: 'Answered on or after this time' },
	{ name: 'to', displayName: 'Answered Before', kind: 'dateTime', description: 'Answered on or before this time' },
	{ name: 'customerId', displayName: 'Customer ID', kind: 'number', description: 'Only this customer' },
	{ name: 'campaignId', displayName: 'Campaign ID', kind: 'number', description: 'Only this campaign' },
	{ name: 'answer', kind: 'options', options: answerOptions, default: 'helped' },
	{ name: 'status', kind: 'options', options: statusOptions, default: 'google' },
	{
		name: 'outcome',
		kind: 'options',
		options: [
			{ name: 'No Response (Sent, Nothing Done)', value: 'no_response' },
			{ name: 'Not Helped', value: 'not_helped' },
			{ name: 'Not Sent Yet or Failed', value: 'not_sent' },
			{ name: 'Responded (No Google Review Found)', value: 'responded' },
			{ name: 'Review Placed on Google', value: 'review_placed' },
			{ name: 'Still Busy', value: 'still_busy' },
		],
		default: 'review_placed',
	},
];

export const reviewResources: ResourceSpec[] = [
	{
		value: 'review',
		name: 'Review',
		module: 'crm_leads',
		operations: [
			{
				value: 'answer',
				name: 'Answer Request',
				action: 'Answer whether the customer helped a request',
				description:
					'Like the customer does in the portal. Helped queues the review request: it goes out Monday to Thursday at 19:15 (team time zone), with at most one reminder on Saturday at 10:00 when the link was not opened. Scope reviews:write.',
				method: 'POST',
				path: '/api/public/customers/{customerId}/review-requests',
				params: [
					customerId,
					{ name: 'crmLeadId', displayName: 'Lead ID', kind: 'number', required: true, description: 'Lead id from Get Candidates' },
					{ name: 'answer', kind: 'options', required: true, options: answerOptions, default: 'helped' },
				],
			},
			{
				value: 'get',
				name: 'Get Request',
				action: 'Get a review request',
				description: 'Delivery status per channel and what the end customer did. Scope reviews:read.',
				method: 'GET',
				path: '/api/public/review-requests/{id}',
				params: [{ name: 'id', displayName: 'Review Request ID', kind: 'number', required: true }],
			},
			{
				value: 'getAllRequests',
				name: 'Get All Requests',
				action: 'List the review requests of all customers',
				description:
					'Every request of the team, newest first: customer, campaign, end customer, channel, the time of every step, score, feedback, outcome and the Google review it led to (googleMatch certain or probable, googleReviewId). Scope reviews:read.',
				method: 'GET',
				path: '/api/public/review-requests',
				list: true,
				params: overviewFilters,
			},
			{
				value: 'getCampaignTotals',
				name: 'Get Campaign Totals',
				action: 'Get the review request totals per campaign',
				description:
					'Per campaign: answered, sent, opened, rated, sent on to Google and placed on Google, plus the Google reviews on the listing since the first request and in as many days before. Scope reviews:read.',
				method: 'GET',
				path: '/api/public/review-requests/campaign-totals',
				params: overviewFilters,
			},
			{
				value: 'getCandidates',
				name: 'Get Candidates',
				action: 'List the requests waiting for the customer answer',
				description: 'Approved requests of the last two months in the Reviews tab of the customer portal. Scope reviews:read.',
				method: 'GET',
				path: '/api/public/customers/{customerId}/review-candidates',
				params: [customerId],
			},
			{
				value: 'getRequests',
				name: 'Get Requests',
				action: 'List the answered requests of a customer',
				description: 'Newest first, with opened, score, Google, complaint or unsubscribed. Scope reviews:read.',
				method: 'GET',
				path: '/api/public/customers/{customerId}/review-requests',
				params: [
					customerId,
					{ name: 'answer', kind: 'options', options: answerOptions, default: 'helped' },
					{ name: 'status', kind: 'options', options: statusOptions, default: 'google' },
				],
			},
			{
				value: 'getSettings',
				name: 'Get Settings',
				action: 'Get the review settings of a customer',
				description: 'Toggles and per campaign the Google link, sender and what is missing. Scope reviews:read.',
				method: 'GET',
				path: '/api/public/customers/{customerId}/review-settings',
				params: [customerId],
			},
			{
				value: 'updateSettings',
				name: 'Update Settings',
				action: 'Update the review settings of a customer',
				description: 'Change only the fields you add, the others keep their value. Scope reviews:write.',
				method: 'PUT',
				path: '/api/public/customers/{customerId}/review-settings',
				params: [
					customerId,
					{ name: 'reviewsEnabled', displayName: 'Reviews Enabled', kind: 'boolean', description: 'Whether the customer sees the Reviews tab in the portal' },
					{ name: 'emailEnabled', displayName: 'Email Enabled', kind: 'boolean', description: 'Whether the request goes out by email from the campaign mailbox' },
					{ name: 'smsEnabled', displayName: 'SMS Enabled', kind: 'boolean', description: 'Whether the request goes out by SMS through the team Twilio number for reviews' },
					{ name: 'reminderEnabled', displayName: 'Reminder Enabled', kind: 'boolean', description: 'Whether one reminder goes out on the Saturday at 10:00 after the request when the link was not opened' },
					{ name: 'lowScoreGoogleLink', displayName: 'Google Link for Low Scores', kind: 'boolean', description: 'Whether 1 to 3 stars also see a Google link below the complaint form' },
					{
						name: 'campaigns',
						kind: 'json',
						default: '',
						description:
							'JSON list of {"id": 12, "reviewMailboxId": 34, "reviewSmsSender": "Dakwerk"}. Null mailbox means the first mailbox that can send. Sender name at most 11 letters, digits or spaces',
					},
				],
			},
		],
	},
];
