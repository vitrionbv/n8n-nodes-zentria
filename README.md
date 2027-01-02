# @vitrion/n8n-nodes-zentria

Community node for [Zentria](https://app.zentria.nl). It starts workflows from **signed team webhooks** and writes back through the **public team API**.

n8n Cloud only runs **verified** community nodes. Until this package is verified, install it on **self-hosted n8n**.

## Release (npm)

Publish **from this repo** (`vitrionbv/n8n-nodes-zentria`), not from ZentriaApp.

1. Bump `package.json` `version`, commit to `main`.
2. Tag `X.Y.Z` (example: `0.1.7`) and push that tag.
3. GitHub Action `Publish` (`.github/workflows/publish.yml`) runs `npm run release` with OIDC provenance.

Do not add a publish workflow to ZentriaApp. Do not tag `n8n-nodes-v*` on the parent app. Do not `npm publish` from a laptop.

## Install (self-hosted)

```bash
npm install @vitrion/n8n-nodes-zentria
```

Or in n8n: Settings → Community nodes → Install `@vitrion/n8n-nodes-zentria`.

Requires a Zentria team **API key** (Teams → API keys) with the scopes you need (`webhooks:write` for the Trigger, plus `sales:*` / `crm:*` / … for actions).

## Credentials

| Field | Meaning |
| --- | --- |
| Base URL | Zentria origin, e.g. `https://app.zentria.nl` |
| API Key | Team Personal Access Token |

The credential test calls `GET /api/public/me`. That response includes the bound team and `modules` (`sales_cms`, `crm_leads`, `speed_to_lead`, `todos`, `business_profiles`). Sales locators stay empty when Sales is off.

## Zentria Trigger

On activate, the node registers an HTTPS webhook on the PAT team (`POST /api/public/webhooks`, `source: n8n`). On deactivate it deletes that endpoint. Duplicate activate with the same URL + events reuses the existing endpoint.

The picker includes sales, CRM (including `crm.campaign.month_closed`), customer, sales notes and activities, **5 quote events** (`sales.quote.sent`, `sales.quote.viewed`, `sales.quote.signed`, `sales.quote.expired`, `sales.quote.new_requested`), todo, **9 Business Profile events** (`business_profile.review.*`, `business_profile.review_reply.*`, `business_profile.location_change.*`, `business_profile.post.*`, `business_profile.account.needs_reauth`), customer events (`customer.created`, `customer.updated`, `customer.archived`, `customer.restored`), campaign events (`campaign.archived`, `campaign.restored`), **14 invoice events** (`invoice.created` through `invoice.cancelled`, `invoice.adjusted`, plus `invoice.reminder.*`), **7 CommuniQate WhatsApp events** (`communiqate.message.received`, `communiqate.message.sent`, `communiqate.message.status_updated`, `communiqate.template.*`) for teams that connected CommuniQate, and **2 mail events** (`mail.sent`, `mail.failed`, with `data.message` holding the mail without bodies and your `metadata`).

Incoming deliveries are checked with **Standard Webhooks** (`webhook-id`, `webhook-timestamp`, `webhook-signature`) using the secret returned at create time. No npm signing library — HMAC is inline.

n8n Cloud and local test URLs differ. Activate the workflow in the environment that should receive events.

## Zentria Action

Resource + operation against `/api/public`. Foreign keys use searchable locators (`q`) so you pick “Discovery call”, not a numeric id.

Minimum operations: deals (get/list/create/update/**move stage**), people/orgs, forms/submissions, pipeline, activities (create/complete), CRM leads (get, list with filters on review status, date, customer, campaign, source, lead value category and invoiced, approve, reject; each lead carries its lead value in euro cents with category label, billing period and invoice), CRM lead value categories (read only: the tariff per category and the default for other), CRM calls (read only Voys and 10telecom calls: list with filters on date, customer, campaign, lead, outcome, provider, direction, answered and phone, or get one call with transcript, summary and linked lead; scope `crm:read`), customers (including archive, restore and a status filter), members, todos, Speed to Lead flows (including creating flows for several Elementor connections or a whole campaign in one step), webhooks, and Business Profile (list locations, reviews, review replies, changes and posts; approve or reject a reply; dismiss a review without replying (for reviews Google refuses replies to) or restore it, and filter reviews on dismissed; accept (Google is right), dismiss or reject a change; filter locations on category, each location includes its standard profile; create or delete a post; read-only results of a location: performance and search keywords). Business Profile needs the `business-profiles:read` scope, and `business-profiles:write` for the approve, reject, accept, dismiss, restore, create and delete operations.

The operations in `nodes/Zentria/areas/` are described as data and turned into n8n parameters by `areas/engine.ts`, so a new API endpoint is a few lines there. They cover what the app does, limited by the rights of the member behind the key and the scopes of the key: CRM leads (filters, correct the name and company, set lead value, decide a price check and read the price history, approve or reject with a reason, delete), submissions, callbacks, lead value categories and settings, the CRM dashboard and customer report, campaigns and their Elementor, mailbox (with SMTP settings to send review requests) and Voys connections, **Review** (review settings of a customer, the requests waiting in the portal Reviews tab, answering helped, still busy or not helped, where helped sends the review request, the answered requests with score, Google click or complaint, Get All Requests over all customers with the time of every step, the outcome and the linked Google review (certain or probable), and Get Campaign Totals with the Google review growth since the first request; scopes `reviews:read` and `reviews:write`), **Referral** (business owners that customers refer in the portal: list, get, create for a customer, link the customer that came out of it, approve the reward, which goes as a discount on the next invoice of the referring customer, or reject it, and the referral settings; scopes `referrals:read` and `referrals:write`), all campaign phone numbers with their provider (Voys or 10telecom), 10telecom connections, invoices and their actions, invoice corrections (a discount or extra charge on a draft, a credit for a lead on a sent invoice, and withdrawing or settling a waiting credit), customers (delete, labels, merging on KvK, portal users, Mollie mandate), Sales administration (deletes, pipelines, stages, forms, settings), **Quote** (draft quotes on a deal with a one-time upload link for the PDF, Update fills in what the customer sees: recipient, reference, intro, highlights, end date and reminders; Get shows the signing status, the personal signUrl and the trail; the seller signs and sends in Zentria; scopes `sales:read`, `sales:write`, `sales:delete`), **Sales Call** (calls on the sales line, read only: Get Many with the summary and filters on deal, person or not linked, and Get with the transcript; scope `sales:read`), Business Profiles administration (accounts, locations, reply profiles, schedules, photos), team settings, invitations and exports, and **CommuniQate** (WhatsApp through the team's CommuniQate workspace: channels, templates incl. creating and submitting them to Meta, contacts and fields, conversations, messages, sending text, templates and media, file upload; scopes `communiqate:read`, `communiqate:write`, `communiqate-admin:write`, only when the team connected CommuniQate in Zentria), and **Mail** (send a real email from the team's own address through its SMTP account, or through Zentria (`zentria@updates.vitrion.nl`) when the team has no account; pick an account or the default account, To, CC and BCC as comma separated addresses with at most 50 recipients in total, Reply-To, From Name, Subject, HTML and/or Text, metadata that comes back in the `mail.*` webhooks, and an optional Idempotency Key so a retry never sends twice; Attachments takes binary fields of the input item (comma separated, at most 10 files and 10 MB together); list and get mail accounts, list sent mails with filters on status, account and source, get one mail with status and error; scopes `mail:read` and `mail:write`), **Status** (Campaign > Get Status and Customer > Get Status: leads and goals this month, the latest leads, Search Console and GA4 against the previous period, Business Profile results, grid scores with trend, reviews and open invoices in one call, each section available or with the reason it is not; Campaign > Get Google Data), **grid rank tracking** (Business Profile Location > Get Grid, Set Grid (the keywords to track and the grid of a listing; a new grid is 7x7, 5 km, Google Search and weekly; scheduled runs always use the cheaper queue and `estimateScheduledUsd` is their price) and Start Grid Run, which uses paid DataForSEO searches within the team budget, in Google Search on mobile (default top 15, twice the price of Maps; top 10 costs the same as Maps) or Google Maps, Cheap (default, queue, a few minutes, about a third of the price) or Fast (live, about 20 seconds); every run says its source and the two sources are never mixed in a trend; Business Profile Grid Run > Get and Get Many), **monthly check** (Business Profile Monthly Check > Get Many, Get, Get Summary and Override Status: per listing and month red, orange or green with every check and the one Pipedrive task, and what the last 3 months learned per check; Business Profile Check Handbook > Get and Propose Change, which changes nothing until someone approves it in Zentria and answers a preview; Business Profile Check Exception > Create, Get Many and Withdraw), Business Profile Location > Get Service Pushes, Sales Report > Get Origin Report (deals per ad campaign, ad set or ad and the funnel steps they reached) and Deal > Get Many filters on pipeline and stage. Operations that delete data or move money do exactly what the app does: give such workflows a key with the fewest scopes that works.

Every Get Many has **Return All** and **Limit** (default 50). Return All fetches 100 per request until the list ends and stops with an error past 10,000 items, so a workflow never silently misses items. Customer > Get Many has Return All on by default, so it returns every customer of the chosen status.

## Loop risk

Zentria **always** emits webhooks for PAT/API writes. A workflow that updates a deal on `sales.deal.updated` can loop. Filter on payload fields or avoid writing the same record you just received.

## HTTP fallback

If you cannot install this node (n8n Cloud before verification, or a trial without community nodes):

1. In Zentria, Teams → Webhooks → add the URL of an n8n **Webhook** node.
2. In n8n, call Zentria with **HTTP Request** + the same PAT (`Authorization: Bearer …`).
3. Verify signatures yourself with Standard Webhooks (`id.timestamp.body`, `v1,<base64>`).

## Local QA

1. Mint a PAT on a team with Sales + Webhooks.
2. `npm test`, then `npm run build` in this folder, point a local n8n at `dist/`.
3. Add the credential, activate a Trigger on `sales.form.submitted`.
4. Submit a Zentria form. The Trigger should fire with `data.deal` and `data.submission`.
5. Add a Zentria Action → Deal → Move Stage. Confirm the board updates and a new `sales.deal.stage_changed` event arrives.
6. Deactivate the workflow. The Zentria webhook endpoint should disappear.

## License

MIT
