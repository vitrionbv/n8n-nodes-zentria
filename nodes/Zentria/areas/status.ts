import type { ParamSpec, ResourceSpec } from './engine';

/**
 * Status of a customer or campaign in one call, Google data per campaign, grid rank tracking of Business Profile
 * listings and the origin report of sales deals.
 */

const BASE = '/api/public';

const periods = [
	{ name: 'Custom', value: 'custom' },
	{ name: 'Last 28 Days', value: 'last_28' },
	{ name: 'Last 7 Days', value: 'last_7' },
	{ name: 'Last 90 Days', value: 'last_90' },
	{ name: 'Last Month', value: 'last_month' },
	{ name: 'This Month', value: 'this_month' },
];

const periodParams: ParamSpec[] = [
	{
		name: 'period',
		kind: 'options',
		options: periods,
		default: 'last_28',
		description: 'Period of the Google and review numbers, compared with the period before. Leads always cover the current month.',
	},
	{ name: 'from', kind: 'string', description: 'Start date YYYY-MM-DD, for period Custom' },
	{ name: 'to', kind: 'string', description: 'End date YYYY-MM-DD, for period Custom' },
];

const sectionHelp =
	'Each section is {available, data} or {available: false, reason} (missing_scope, no_permission, module_off). Leads need dashboard:read, Google, grid and reviews business-profiles:read, invoices invoices:read.';

const campaignId: ParamSpec = { name: 'id', displayName: 'Campaign ID', kind: 'number', required: true, description: 'Campaign id from Campaign > Get Many' };
const locationId: ParamSpec = { name: 'locationId', displayName: 'Location ID', kind: 'number', required: true, description: 'Business Profile location id' };

export const statusResources: ResourceSpec[] = [
	{
		value: 'campaign',
		name: 'Campaign',
		operations: [
			{
				value: 'getStatus',
				name: 'Get Status',
				action: 'Get the status of a campaign',
				description: `Leads and goals this month, latest leads, Search Console and GA4, Business Profile results, grid scores, reviews and open invoices in one call. ${sectionHelp} Scope campaigns:read.`,
				method: 'GET',
				path: `${BASE}/campaigns/{id}/status`,
				params: [campaignId, ...periodParams],
			},
			{
				value: 'getGoogleData',
				name: 'Get Google Data',
				action: 'Get the Google numbers of a campaign',
				description: 'Search Console, GA4 and Business Profile results of a campaign against the period before. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/campaigns/{id}/google-data`,
				params: [campaignId, ...periodParams],
			},
			{
				value: 'getSearchConsole',
				name: 'Get Search Console',
				action: 'Get the search console history of a campaign',
				description:
					'Clicks, impressions, CTR and position per page, keyword, keyword per page or day, with what Google leaves out as notListed. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/campaigns/{id}/search-console`,
				params: [
					campaignId,
					{
						name: 'by',
						displayName: 'Group By',
						kind: 'options',
						options: [
							{ name: 'Day', value: 'day' },
							{ name: 'Keyword', value: 'query' },
							{ name: 'Keyword per Page', value: 'page_query' },
							{ name: 'Page', value: 'page' },
						],
						default: 'page',
						description: 'What one row is',
					},
					{ name: 'page', displayName: 'Page Address', kind: 'string', description: 'Only this page: a path like /contact/ or a full address' },
					{ name: 'query', displayName: 'Keyword Contains', kind: 'string', description: 'Only keywords that contain this text' },
					...periodParams,
					{
						name: 'sort',
						kind: 'options',
						options: [
							{ name: 'Clicks', value: 'clicks' },
							{ name: 'Impressions', value: 'impressions' },
							{ name: 'Position', value: 'position' },
						],
						default: 'clicks',
						description: 'Order of the rows. Days are always in order.',
					},
					{ name: 'limit', kind: 'number', description: 'Rows per answer, 1 to 1000 (100 when empty)' },
					{ name: 'offset', kind: 'number', description: 'Rows to skip' },
				],
			},
			{
				value: 'getSeoResults',
				name: 'Get SEO Results',
				action: 'Get the SEO results per page of a campaign',
				description:
					'Clicks and position from Google next to the leads that came from the same page, with leads through ads apart. Scope business-profiles:read; lead values and the category also need crm:read.',
				method: 'GET',
				path: `${BASE}/campaigns/{id}/seo-results`,
				params: [
					campaignId,
					{ name: 'page', displayName: 'Page Address', kind: 'string', description: 'Only this page: a path like /contact/ or a full address' },
					{ name: 'search', displayName: 'Address Contains', kind: 'string', description: 'Only pages with this text in the address' },
					{ name: 'withoutLeads', displayName: 'Clicks Without Leads', kind: 'boolean', default: false, description: 'Whether to return only pages with clicks and no leads' },
					{ name: 'onlyCampaign', displayName: 'Only This Campaign', kind: 'boolean', default: false, description: 'Whether to count only leads of this campaign instead of all campaigns on the site' },
					{ name: 'category', displayName: 'Lead Value Category', kind: 'string', description: 'Only leads with this category key, or unclassified or other' },
					...periodParams,
					{
						name: 'sort',
						kind: 'options',
						options: [
							{ name: 'Approved Leads', value: 'approved' },
							{ name: 'Clicks', value: 'clicks' },
							{ name: 'Impressions', value: 'impressions' },
							{ name: 'Lead Value', value: 'value' },
							{ name: 'Leads', value: 'leads' },
							{ name: 'Page', value: 'page' },
							{ name: 'Position', value: 'position' },
						],
						default: 'clicks',
						description: 'Order of the rows',
					},
					{
						name: 'dir',
						displayName: 'Direction',
						kind: 'options',
						options: [
							{ name: 'Ascending', value: 'asc' },
							{ name: 'Descending', value: 'desc' },
						],
						default: 'desc',
						description: 'Direction of the order',
					},
					{ name: 'limit', kind: 'number', description: 'Rows per answer, 1 to 1000 (100 when empty)' },
					{ name: 'offset', kind: 'number', description: 'Rows to skip' },
				],
			},
		],
	},
	{
		value: 'customer',
		name: 'Customer',
		operations: [
			{
				value: 'getStatus',
				name: 'Get Status',
				action: 'Get the status of a customer',
				description: `Leads over all campaigns this month, Google numbers per campaign, Business Profile results, grid scores, reviews and open invoices in one call. ${sectionHelp} Scope customers:read.`,
				method: 'GET',
				path: `${BASE}/customers/{id}/status`,
				params: [{ name: 'id', displayName: 'Customer', kind: 'number', required: true, locator: 'searchCustomers' }, ...periodParams],
			},
		],
	},
	{
		value: 'businessProfileLocation',
		name: 'Business Profile Location',
		module: 'business_profiles',
		operations: [
			{
				value: 'getGrid',
				name: 'Get Grid',
				action: 'Get the grid rank tracking of a location',
				description: 'Grid settings (scheduled runs always use the cheaper queue, estimateScheduledUsd is their price), budget, the cost of every choice and the latest grid score per keyword and source (Google Search or Google Maps) with the score before it and the trend. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/locations/{locationId}/grid`,
				params: [locationId],
			},
			{
				value: 'startGridRun',
				name: 'Start Grid Run',
				action: 'Start a grid measurement',
				description:
					'Measure the grid now, one run per keyword, in Google Search on mobile (default, top 15, of which the top 3 is the local block) or Google Maps (top 100). Every point is a paid DataForSEO search within the team budget: Cheap (default, DataForSEO queue, a few minutes, about $0.0006 per point) or Fast (live, about 20 seconds, about $0.002 per point). A run started by hand does not move the next scheduled run, unless that slot is already due or the grid never measured. Search top 15 costs twice that, because DataForSEO bills Search per 10 places rounded up; Search top 10 costs the same as Maps. Refused when a run is still open or the budget would be exceeded. Scope business-profiles-admin:write.',
				method: 'POST',
				path: `${BASE}/business-profiles/locations/{locationId}/grid/run`,
				params: [
					locationId,
					{
						name: 'mode',
						displayName: 'Speed',
						kind: 'options',
						options: [
							{ name: 'Cheap (Queue, a Few Minutes)', value: 'standard' },
							{ name: 'Fast (Live, About 20 Seconds)', value: 'live' },
						],
						default: 'standard',
						description: 'Fast costs about $0.002 per point, Cheap about $0.0006 per point',
					},
					{
						name: 'source',
						displayName: 'Source',
						kind: 'options',
						options: [
							{ name: 'Google Search (Mobile)', value: 'search' },
							{ name: 'Google Maps', value: 'maps' },
						],
						default: 'search',
						description: 'Google Search is where most people search. Scores of the two sources do not compare.',
					},
					{
						name: 'depth',
						displayName: 'Search Depth',
						kind: 'options',
						options: [
							{ name: 'Top 15', value: 15 },
							{ name: 'Top 10 (Half the Price)', value: 10 },
							{ name: 'Top 20 (Same Price as 15)', value: 20 },
						],
						default: 15,
						description: 'Only for Google Search. Google Maps always looks 100 deep.',
					},
				],
			},
			{
				value: 'setGrid',
				name: 'Set Grid',
				action: 'Set the grid and keywords of a location',
				description:
					'Set the keywords to track (1 to 5) and the grid of a location, the same as saving the Grid tab in Zentria. Only filled fields change; Keywords replaces the whole list. A location without a grid starts from 7x7, 5 km, Google Search and monthly (on the 1st at 06:00), centred on the listing. Saving measures nothing, but a new or newly scheduled grid gets its first paid DataForSEO run within about 15 minutes. Scheduled runs always use the cheaper queue (Cheap, grid.scheduledMode standard), so there is nothing to choose; estimateScheduledUsd in the output is the price of one scheduled run, estimateUsd (Fast) and estimateStandardUsd are for Start Grid Run. Scope business-profiles-admin:write.',
				method: 'PUT',
				path: `${BASE}/business-profiles/locations/{locationId}/grid`,
				params: [
					locationId,
					{
						name: 'keywords',
						displayName: 'Keywords',
						kind: 'emailList',
						alwaysShow: true,
						default: '',
						description: 'Comma separated, 1 to 5, for example "airco installeren, airco kopen". Required when the location has no grid yet.',
					},
					{
						name: 'size',
						displayName: 'Grid Size',
						kind: 'options',
						options: [
							{ name: '3x3', value: 3 },
							{ name: '5x5', value: 5 },
							{ name: '7x7', value: 7 },
							{ name: '9x9', value: 9 },
						],
						default: 7,
					},
					{ name: 'radiusKm', displayName: 'Radius (Km)', kind: 'number', default: 5, description: 'Distance of the outer points from the centre, 0.5 to 25' },
					{ name: 'zoom', displayName: 'Zoom', kind: 'number', default: 13, description: '10 to 17. Keep it the same over time.' },
					{ name: 'centerLat', displayName: 'Centre Latitude', kind: 'number', default: 0, description: 'Default the listing itself' },
					{ name: 'centerLng', displayName: 'Centre Longitude', kind: 'number', default: 0, description: 'Default the listing itself' },
					{
						name: 'source',
						displayName: 'Source',
						kind: 'options',
						options: [
							{ name: 'Google Search (Mobile)', value: 'search' },
							{ name: 'Google Maps', value: 'maps' },
						],
						default: 'search',
					},
					{
						name: 'frequency',
						displayName: 'Frequency',
						kind: 'options',
						options: [
							{ name: 'Monthly (on the 1st)', value: 'monthly' },
							{ name: 'Every Two Weeks', value: 'biweekly' },
							{ name: 'Weekly', value: 'weekly' },
							{ name: 'Manual Only', value: 'manual' },
						],
						default: 'monthly',
					},
					{ name: 'enabled', displayName: 'Measure on Schedule', kind: 'boolean', default: true },
				],
			},
			{
				value: 'getServicePushes',
				name: 'Get Service Pushes',
				action: 'Get the services sent to Google',
				description: 'Services of the location sent to Google from Zentria, with the review status at Google. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/locations/{locationId}/service-pushes`,
				params: [locationId],
			},
		],
	},
	{
		value: 'businessProfileGridRun',
		name: 'Business Profile Grid Run',
		module: 'business_profiles',
		operations: [
			{
				value: 'get',
				name: 'Get',
				action: 'Get a grid run',
				description: 'One grid measurement with the position per point, the previous position and the top 3. Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/grid-runs/{id}`,
				params: [{ name: 'id', displayName: 'Grid Run ID', kind: 'number', required: true }],
			},
			{
				value: 'getAll',
				name: 'Get Many',
				action: 'List grid runs',
				description: 'Grid measurements of the team, newest first, each with its source (search or maps) and the previous run to compare with (empty after a change of the grid settings). Scope business-profiles:read.',
				method: 'GET',
				path: `${BASE}/business-profiles/grid-runs`,
				list: true,
				params: [
					{ name: 'locationId', displayName: 'Location ID', kind: 'number' },
					{ name: 'campaignId', displayName: 'Campaign ID', kind: 'number' },
					{ name: 'customerId', displayName: 'Customer ID', kind: 'number' },
					{ name: 'keyword', kind: 'string', description: 'Exact keyword, case insensitive' },
					{
						name: 'source',
						kind: 'options',
						default: 'search',
						options: [
							{ name: 'Google Search', value: 'search' },
							{ name: 'Google Maps', value: 'maps' },
						],
					},
					{
						name: 'status',
						kind: 'options',
						default: 'done',
						options: [
							{ name: 'Done', value: 'done' },
							{ name: 'Failed', value: 'failed' },
							{ name: 'Partial', value: 'partial' },
							{ name: 'Queued', value: 'queued' },
							{ name: 'Running', value: 'running' },
						],
					},
				],
			},
		],
	},
	{
		value: 'salesReport',
		name: 'Sales Report',
		module: 'sales_cms',
		operations: [
			{
				value: 'getAttribution',
				name: 'Get Origin Report',
				action: 'Get the origin report of sales deals',
				description: 'Leads and funnel steps (booked, no show, offer, won, lost) per ad campaign, ad set or ad. Scope sales:read.',
				method: 'GET',
				path: `${BASE}/sales/attribution-report`,
				params: [
					{ name: 'from', kind: 'string', description: 'First day the deal was created, YYYY-MM-DD. Default 89 days ago.' },
					{ name: 'to', kind: 'string', description: 'Last day, YYYY-MM-DD' },
					{
						name: 'level',
						kind: 'options',
						default: 'campaign',
						options: [
							{ name: 'Ad', value: 'ad' },
							{ name: 'Ad Set', value: 'adset' },
							{ name: 'Campaign', value: 'campaign' },
						],
					},
					{ name: 'pipelineId', displayName: 'Pipeline ID', kind: 'number' },
					{ name: 'formId', displayName: 'Form ID', kind: 'number' },
					{ name: 'platform', kind: 'string', description: 'Only this platform, for example meta or google' },
				],
			},
		],
	},
];
