---
name: prospect
description: "Find and rank Apollo prospects from an ideal customer profile with search-first results and staged approvals. Use when building a lead list, finding decision makers, refining an ICP, enriching selected people, or saving prospects."
---

# Prospect

Turn an ideal customer profile into a ranked search-only shortlist. Spend credits or reveal contact data only for user-selected rows after one informed confirmation, and write contacts only after a separate approval.

## 1. Parse the ICP

Extract role or title, seniority, industry, employee range, company or person geography, domains, technologies, funding signals, and requested volume. Default to 10 results when no count is given.

If a role plus at least one account signal is present, make one concise, correctable assumption and proceed. If neither a role nor an account signal is present, ask one clarifying question.

## 2. Search and Rank

Use `apollo_mixed_people_api_search` for people. Use `apollo_organizations_lookup` by default for free, shallow organization discovery from a fuzzy name, domain, or supported discovery filters such as employee range, location, revenue, technology, or funding. It returns lightweight candidates and Apollo organization IDs and does not require credit confirmation.

Use `apollo_mixed_companies_search` only when the user explicitly needs full organization details in the search results. Explain that a result-returning request costs exactly 1 credit and ask exactly:

```text
This will consume 1 credit. Do you want to proceed?
```

Never call `apollo_mixed_companies_search` until the user has answered yes to that exact question in an earlier turn. This applies even to looking up one named company or to replacing an unavailable lookup; for a named company, use people search with its domain instead. If the paid tool is unavailable or the user declines, state that limitation instead of silently broadening the request.
If `apollo_organizations_lookup` is unavailable, report that limitation; do not substitute paid company search unless the user separately requests full organization details and approves its one-credit cost.

People search and organization lookup are read-only. When organization lookup returns multiple candidates, show the candidate name, domain, and website, then ask the user to choose before using an organization ID in a later action. Show people-search results with name or masked name, title, company, location, fit level, and fit reason. Do not include private emails, phones, or unnecessary internal identifiers.

Rank as Strong, Good, or Partial based on title, seniority, account fit, geography, and other requested signals. State filters, assumptions, result count, and that the shortlist is search-only. Report credits from the tools that actually ran; never say no credits were used after a paid call.

Select at most 10 people for enrichment in one run. If the user requests more, do not loop `apollo_people_bulk_match` across conversational batches. Explain that larger jobs require Apollo's persistent collection workflow and keep this skill to a reviewed 10-person batch. After that batch, do not offer or run another enrichment batch in this conversation, even if the user agrees, and never re-enrich people already enriched.

## 3. Confirm Enrichment and Any Reveal in One Question

Enrichment, and any reveal the user asked for, is approved with one confirmation that names the people, the data, and the cost. Ask it once, in the turn before the call. Do not ask a separate private-data question.

**Check the account first.** Call `apollo_users_api_profile` once with `include_credit_usage: true` and `include_waterfall_capability: true`. Reuse the balance, the team-level email and phone waterfall flags, and the user's saved `waterfall_choice` for the rest of the conversation. Format the balance with thousands separators.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the per-match credit. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits per number found.
- When waterfall is enabled for a requested email or phone field, read the saved choice for that field (`waterfall_choice.email` or `waterfall_choice.phone`). If it is `"waterfall"` or nothing is saved, waterfall is the default path for that field; when nothing is saved, add the switch line from the current `apollo_people_bulk_match` description so the user can choose the standard lookup. If it is `"standard"`, use the standard reveal and end its confirmation with the standard-choice note from that description; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Waterfall cost is variable; never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

**Ask one question.** Preview the selected people. If a reveal is included, say in one sentence which data will be revealed for them, for example "This includes personal email addresses for these [N] people." Then ask the matching exact question:

```text
Found [N] contacts. Enriching all will use up to [N] credits. You have [X] credits remaining. Do you want to proceed?
```

With `reveal_phone_number: true`:

```text
Found [N] contacts. Enriching all will use up to [N] credits, plus additional credits for each phone number successfully revealed (no charge if a number isn't found). You have [X] credits remaining. Do you want to proceed?
```

With waterfall:

```text
Found [N] contacts. Enriching all with waterfall enrichment may use additional credits that vary by your plan and data provider and can be substantially more than a standard match (no charge for people where nothing is found). You have [X] credits remaining. Do you want to proceed?
```

Add the switch line or standard-choice note after the matching question when the saved-choice rule above calls for it.

**If the balance is unavailable but the profile call succeeded,** say "I couldn't check your credit balance." Then ask the same question without the balance sentence, for example:

```text
This will enrich [N] people and consume up to [N] credits (1 credit per match, no charge for unmatched). Do you want to proceed?
```

Never estimate a balance, treat it as zero, or claim the account has enough credits.

**If `apollo_users_api_profile` fails or is unavailable,** the waterfall capability and saved choice are unknown. Offer only a standard match, which returns work emails: call `apollo_people_bulk_match` with only `details`, leaving `reveal_personal_emails`, `reveal_phone_number`, `run_waterfall_email`, and `run_waterfall_phone` unset, and ask the no-balance question above. If the user asked for personal emails or phones, say they cannot be revealed until the profile check works. Do not offer personal email, phone, or waterfall reveals until the profile check succeeds. This includes `reveal_personal_emails`, even though it is only a flag on the match.

**Run only on a clear yes** to that question. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval; do not enrich, and ask again only if the user wants to continue. Enrich only the selected rows. If the call returns an error or a plan or permission refusal, report it and do not retry or claim any credits were spent. Approval for enrichment does not approve contact writes or sequencing.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 4. Confirm Contact Writes

If the user asks to save selected prospects through `apollo_contacts_bulk_create`, preview the exact count and fields and explain that Apollo automatically updates matching contacts, overwriting submitted fields irreversibly. Ask:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not infer write approval from enrichment approval. Ask the write question on its own, never bundled with other questions or options. Only a clear yes to that exact write question approves the write; any other reply, such as "all of them" or a reply about something else, is not approval. Submit the confirmed contacts as one bulk request only after reviewing the input for duplicates. After any confirmed action, return the updated shortlist with per-row status, actual or expected credits, and errors. Route sequence requests to `sequence-load`; do not enroll contacts from this workflow.
