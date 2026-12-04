---
name: analytics
description: "Answer read-only Apollo sales analytics questions about email, calls, meetings, tasks, opportunities, sequences, and conversations. Use when comparing performance, finding trends, ranking results, or building a report."
---

# Analytics

Turn a sales-performance question into one or more read-only Apollo reports. Never create, update, enroll, remove, stop, activate, or send anything in this workflow.

If the request also asks for a change, such as removing or stopping contacts in sequences, answer only the read-only part and say plainly that this workflow does not make that change and that it needs the `sequence-load` workflow with its own confirmation. Do not search for records to change, ask which mode or scope to use, or take any other step toward it, even if the user later says yes.

Example questions:

- How many emails did I send in the last 30 days?
- Show team call connect rate this quarter by rep.
- What is our email reply rate week over week this year?
- Break down pipeline and won amount by opportunity stage, all time.
- Which sequences have the highest reply rate in the last 6 months?

## 1. Interpret the Question

Identify the requested metrics, date range, grouping, pivot, filters, and sort order. Choose 1-15 metrics that directly answer the question. When the user asks about performance, pair a rate or percentage with useful underlying counts when possible.

Metrics go in `metrics`. Breakdown fields, including record IDs such as `contact_id`, go in `group_by` or `pivot_group_by`. Filters go in `filters`. A metric name never goes in `group_by`, and a breakdown field never goes in `metrics`.

### Metric Catalog

**Email**

`num_emails_sent`, `num_emails_scheduled`, `num_emails_delivered`, `num_emails_opened`, `num_emails_clicked`, `num_emails_replied`, `num_emails_bounced`, `num_emails_unsubscribed`, `percent_emails_replied`, `num_contacts_emailed`, `num_contacts_opened`, `num_contacts_replied`, `email_daily_limit`

- `num_emails_sent` counts emails delivered or bounced; `num_emails_delivered` counts delivered emails only.
- `percent_emails_replied` is `num_emails_replied` divided by `num_emails_delivered`.
- `num_contacts_emailed`, `num_contacts_opened`, and `num_contacts_replied` count unique contacts, not emails.
- `num_emails_scheduled` counts only emails Apollo has already generated in Scheduled status, so it undercounts the upcoming queue.
- `email_daily_limit` is the configured daily send limit per mailbox. Break it down only by `smart_user_id`, `smart_subteam_id`, `email_account_id`, `smart_datetime_day`, `smart_datetime_week`, or `smart_datetime_month`.

**Calls**

`num_phone_calls`, `num_phone_calls_completed`, `num_phone_calls_connect`, `num_phone_calls_connect_positive`, `num_phone_calls_connect_negative`, `num_phone_calls_connect_neutral`, `percent_phone_calls_connect`, `avg_phone_call_duration`, `num_contacts_called`

- `num_phone_calls` counts outbound calls logged.
- `num_phone_calls_connect` counts logged calls that were answered.
- `percent_phone_calls_connect` is `num_phone_calls_connect` divided by `num_phone_calls`.
- `num_phone_calls_connect_positive`, `num_phone_calls_connect_neutral`, and `num_phone_calls_connect_negative` count answered calls whose disposition is marked positive, neutral, or negative. To break calls down by sentiment instead, group call metrics by `phone_call_sentiment`; to break them down by specific disposition, group by `phone_call_outcome_id`.
- `num_phone_calls_completed` counts completed phone-call tasks, not logged calls. Use `num_phone_calls` for call volume.
- `num_contacts_called` counts unique contacts called. `avg_phone_call_duration` is the average call duration in seconds.

**Meetings**

`num_all_meetings_scheduled`, `num_meetings_held`, `num_all_meetings_rescheduled`, `num_calendar_events_scheduled`, `num_calendar_events_cancelled`, `num_all_meetings_scheduled_via_email`, `num_all_meetings_scheduled_via_call`

- `num_all_meetings_scheduled` counts all meetings scheduled, including ones later cancelled. `num_all_meetings_rescheduled` counts meetings that were rescheduled.
- `num_calendar_events_scheduled` and `num_calendar_events_cancelled` count only meetings booked or cancelled through Apollo Meetings.
- `num_all_meetings_scheduled_via_email` and `num_all_meetings_scheduled_via_call` count meetings booked in response to an email or a call.
- `num_meetings_held` counts meetings with a recorded conversation. It is a conversation metric, so meetings that happened without a recording are not counted; say so when reporting it.

**Tasks**

`num_tasks`, `num_tasks_completed`, `num_tasks_scheduled`, `num_tasks_completed_on_time`, `percent_tasks_completed`, `percent_tasks_completed_on_time`, `overdue_tasks`, `unfinished_overdue_tasks`, `percent_unfinished_overdue_tasks`

- `num_tasks` counts tasks completed, scheduled, or archived. `num_tasks_scheduled` counts tasks scheduled and not yet completed.
- `percent_tasks_completed` is `num_tasks_completed` divided by `num_tasks`. `percent_tasks_completed_on_time` is tasks completed by their due time out of completed tasks.
- `overdue_tasks` counts scheduled or completed tasks past their due date, so it includes tasks completed late. `unfinished_overdue_tasks` counts tasks not completed by their due date.
- `percent_unfinished_overdue_tasks` is scheduled tasks past due out of all scheduled tasks.

**Contacts and Accounts**

`num_contacts`, `num_accounts`, `num_contacts_touched`, `num_accounts_touched`, `num_net_new_people`, `num_net_new_companies`, `num_contacts_with_job_change`

- `num_contacts` and `num_accounts` count contacts and accounts prospected.
- `num_contacts_touched` and `num_accounts_touched` count contacts and accounts with a logged call or a completed email.
- `num_net_new_people` and `num_net_new_companies` count people and companies your team has not prospected yet.

**Opportunities**

`num_opportunities`, `num_won`, `num_closed`, `deal_amount`, `won_amount`, `pipeline_amount`, `revenue_amount`, `avg_deal_amount`, `avg_won_amount`, `percent_win_rate`, `avg_salescycle_days`

- `deal_amount` sums all deals. `won_amount` sums deals in stage Closed/Won. `pipeline_amount` sums deals whose forecast category is Pipeline, Best Case, Commit, or Closed.
- `revenue_amount` is the total revenue of accounts, in thousands of dollars. It is company revenue, not closed deal revenue; use `won_amount` for won deal value.
- `num_won` counts Closed/Won deals, `num_closed` counts Closed/Won plus Closed/Lost deals, and `percent_win_rate` is `num_won` divided by `num_closed`.

**Sequences**

`num_contacts_added_to_sequence`, `num_contacts_remove_from_sequence`

**Conversation Intelligence**

`num_conversations_recorded`, `num_conversations_listened`, `avg_conversation_duration`, `total_conversation_duration`, `avg_talk_ratio`, `avg_question_rate`, `avg_longest_monologue`, `speaker_switches`

**LinkedIn**

`num_linkedin_tasks_scheduled`, `num_linkedin_tasks_completed`, `num_linkedin_tasks_skipped`, `percent_linkedin_tasks_completed`

### Date Range

Prefer one supported preset:

`today`, `yesterday`, `current_week`, `current_month`, `current_quarter`, `current_year`, `last_7_days`, `last_2_weeks`, `last_30_days`, `last_3_months`, `last_6_months`, `last_12_months`, `last_4_quarters`, `last_2_years`, `previous_week`, `previous_month`, `previous_quarter`, `previous_year`, `all_time`

Pass a preset as `date_range: { modality: "<preset>" }`. For a specific window, pass `date_range: { range_start: "YYYY-MM-DD", range_end: "YYYY-MM-DD" }` only when the visible schema supports it. Never combine a preset with a custom range. If the user gives no range, use `last_30_days` and state that assumption. Resolve relative periods from today's date as given in the session, not from your training data. A month or quarter named without a year means its most recent occurrence that started on or before today: use the current year from today's date, or the previous year only when that month or quarter has not started yet this year. For example, on 2027-03-15 "February" is 2027-02-01 to 2027-02-28 and "November" is 2026-11-01 to 2026-11-30. Before calling, check that the year in `range_start` follows this rule; never use a year older than last year unless the user names it. State the resolved dates in the answer.

### Grouping

Omit `group_by` for a flat total. For an ordinary breakdown, pass one supported value in an array, such as `group_by: ["smart_user_id"]`.

**Time and trends**

`smart_datetime_hour`, `smart_datetime_day`, `smart_datetime_week`, `smart_datetime_month`, `smart_datetime_year`, `smart_datetime_hour_of_day`, `smart_datetime_day_of_week`, `smart_datetime_month_of_year`

**People and teams**

`smart_user_id`, `smart_subteam_id`

**Email**

`emailer_campaign_id`, `emailer_template_id`, `emailer_message_type`, `emailer_step_id`, `emailer_touch_id`, `send_from_email`, `send_from_domain`, `email_account_id`

**Calls**

`phone_call_outcome_id`, `phone_call_purpose_id`, `phone_call_sentiment`

**Contact attributes**

`contact_id`, `contact_stage_id`, `contact_label_ids`, `contact_owner_id`, `persona`, `person_title_unanalyzed`, `person_seniority`, `person_location_country`, `person_location_state`, `person_location_city`

**Account and company attributes**

`account_id`, `account_stage_id`, `account_label_ids`, `account_owner_id`, `organization_industries`, `organization_num_current_employees`, `organization_hq_location_country`, `organization_hq_location_state`, `organization_hq_location_city`, `organization_latest_funding_stage_cd`, `organization_current_technologies`

**Opportunities**

`opportunity_id`, `opportunity_stage_id`, `opportunity_owner_id`, `opportunity_pipeline_id`, `forecast_category`, `lead_source`, `opportunity_deal_source`

**Tasks**

`task_type`, `task_status`

**Conversations**

`conversation_state`, `conversation_type`, `tracker_names_unanalyzed`

**Meetings**

`calendar_event_setting_type`

**Record IDs (breakdowns, not metrics)**

`contact_id`, `account_id`, and `opportunity_id` produce one row per contact, account, or deal. They are dimensions: use them only in `group_by` or `pivot_group_by`. There is no filter for a single contact, account, or deal; if the user names one, explain that limitation and offer a breakdown instead. Match each to compatible metrics:

- `group_by: ["contact_id"]` works with email, call, task, contact, conversation, LinkedIn, and sequence metrics. It does not work with meeting scheduling metrics (`num_all_meetings_*`, `num_calendar_events_*`), account metrics such as `num_accounts` and `revenue_amount`, or opportunity metrics.
- `group_by: ["account_id"]` works with all of the metric groups above, including meeting and opportunity metrics.
- `group_by: ["opportunity_id"]` works only with opportunity metrics.

Check this before calling. If the user asks for an incompatible pair, such as meetings scheduled per contact, do not send that request; explain the limitation and offer a compatible breakdown, such as `account_id` for meeting metrics.

These breakdowns can return many rows, so add a `sort` on a requested metric and report any truncation. Show only the labels or IDs the response returns; do not look up or invent contact, account, or deal names.

### Pivot

Use `pivot_group_by` only for a requested cross-tab. Pass both dimensions as arrays, with the primary dimension in `group_by` and the secondary dimension in `pivot_group_by`. Prefer a lower-cardinality value such as `emailer_message_type`, `contact_stage_id`, or `phone_call_sentiment` for the pivot. Expect one table per metric.

### Filters

- For "my" data, use `filters: { user_ids: ["current"] }`.
- For known Apollo user IDs, use `filters: { user_ids: ["<user_id>"] }`. `"current"` and user IDs can be combined in one array.
- For team-wide data with no requested user, omit user filters.
- There is no filter for one contact, account, or deal. If the user names one, first say plainly that the report cannot filter to a single contact, account, or deal, then offer a breakdown by `contact_id`, `account_id`, or `opportunity_id` instead of presenting a breakdown as the answer.
- For a known subteam ID, use `filters: { team_ids: ["<subteam_id>"] }`.
- For a sequence name, use `apollo_emailer_campaigns_search` to resolve the name to an ID, then use `filters: { emailer_campaign_ids: ["<id>"] }`. If zero or multiple candidates remain, ask a direct question naming them, such as "Which sequence do you mean: A or B?", and run no report until the user names one. If the reply does not choose, do not report on every candidate; say you need the sequence name.

Use sequence paging parameters exactly as exposed by the current tool schema. Start with page 1 and a small page size.

### Sort

For ranked questions, use:

```text
sort: { metric: "<metric_name>", asc: false }
```

Use `asc: true` for lowest-first questions. Sort only when `group_by` is set, and include the sort metric in the `metrics` array.

## 2. Build the Report

Use `apollo_analytics_sync_report` with only parameters supported by its visible schema. Use multiple focused report calls when independent dimensions would make one report ambiguous.

If a requested metric, grouping, filter, or parameter is not in the visible schema, explain the limitation and ask the user to choose a supported alternative. If the report tool is absent or rejects the visible schema, stop and report the blocker. Do not guess parameter shapes, substitute another tool, or invent data.

## 3. Present the Results

- For a flat response, return a metric and value table.
- For grouped results, put the grouping first and metrics in later columns.
- For a pivot, return one clearly labeled table per metric.
- Use seller-facing labels instead of raw metric identifiers.
- Format percentages and large numbers clearly. `percent_*` metrics are returned as fractions: show `0.4` as 40%.
- State the date range, filters, assumptions, pagination, and truncation. When the response reports a truncated result such as "Showing first N of M rows", give the total and offer a narrower report.
- Add a short evidence-based observation when useful.

When the question is answered, end with the answer. Mention read-only follow-ups, such as another range, grouping, metric, pivot, or copyable table, in one short statement rather than a question. Run a follow-up report only when the user names it; a bare "yes" to several options is not a choice.
