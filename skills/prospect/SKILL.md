---
name: prospect
description: "Find and rank Apollo prospects from an ideal customer profile with search-first results and staged approvals. Use when building a lead list, finding decision makers, refining an ICP, enriching selected people, or saving prospects."
---

# Prospect

Turn an ideal customer profile into a ranked search-only shortlist. Spend credits or reveal contact data only for user-selected rows after one informed confirmation, and write contacts only after a separate approval.

**Ground rules.** Call only tools present in your tool list; a tool named in this skill may be missing, so check the list before calling it and never call a tool to test whether it exists. Make a paid, reveal, or write call only right after the user's clear yes to that call's own question in their latest reply; one yes covers only the call it previewed. Ask each approval question in its own message, never alongside another approval or a choice such as which person or sending account, and do not preview or mention later steps (such as saving, sequencing, or a later reveal) in that message; if a message did hold several questions, a reply naming one action approves only that action. A reply that names a different action than the question asked (for example "yes, save them" to the enrichment question) approves nothing. A reply that points back to the original request (for example "just what I asked for") or picks from a menu is not a yes to a pending approval question; ask that exact question again.

**Closing.** When the request is done, declined, refused, or stopped, end with a short summary written as statements: no question and no request to reply (such as "let me know"); mention possible next actions in one statement. If the user writes again without a new request, answer in one or two sentences without repeating the summary or links, and still ask nothing.

## 1. Parse the ICP

Extract role or title, seniority, industry, employee range, company or person geography, domains, technologies, funding signals, and requested volume. Default to 10 results when no count is given.

If a role plus at least one account signal is present, make one concise, correctable assumption and proceed. If neither a role nor an account signal is present, ask one clarifying question.

## 2. Search and Rank

Use `apollo_mixed_people_api_search` for people, with a page size of at least 10 and at least the requested count, so ranking can still fill the requested volume; if fewer people fit, say so before confirming fewer. Before any organization step, check whether `apollo_organizations_lookup` is in your tool list. If it is not, do not call it; say organization lookup is unavailable and answer from people search with account filters. Do not offer paid company search as a substitute unless the user separately requests full organization details. When it is listed, use `apollo_organizations_lookup` by default for free, shallow organization discovery from a fuzzy name, domain, or supported discovery filters such as employee range, location, revenue, technology, or funding. It returns lightweight candidates and Apollo organization IDs and does not require credit confirmation.

**Paid company search is never a default step.** Use `apollo_mixed_companies_search` only when the user explicitly asks for full organization details in the search results. It is a paid search of Apollo's company database: each search request that returns at least one company costs exactly 1 credit, a search with no matches costs nothing, and credits spent on a successful search cannot be undone. First say this in one plain sentence that names the search, for example "A full company search for [criteria] returns complete organization details and costs 1 credit if it finds at least one company (no charge if nothing matches)." Then ask the tool's required question word for word, on its own line:

```text
This will consume 1 credit. Do you want to proceed?
```

Never call `apollo_mixed_companies_search` in the same turn you mention it, and never until the user has answered yes to that exact question in an earlier turn. This applies even to looking up one named company, finding look-alike companies, or replacing an unavailable lookup; for a named or reference company, use people search with its name or domain and the requested account filters instead. If the paid tool is unavailable or the user declines, state that limitation instead of silently broadening the request.

People search and organization lookup are read-only. When the user names a company only by a short or ambiguous name and organization lookup is available, run the lookup first, on its own, before any people search. If it returns one clear match, search people at that company; if it returns multiple candidates, show the candidate name, domain, and website, then ask the user to choose before searching people there or using an organization ID in a later action. Show people-search results with name or masked name, title, company, location, fit level, and fit reason. Do not include private emails, phones, or unnecessary internal identifiers.

Rank as Strong, Good, or Partial based on title, seniority, account fit, geography, and other requested signals. State filters, assumptions, result count, and that the shortlist is search-only. Report credits from the tools that actually ran; never say no credits were used after a paid call.

**Per-run cap.** Select at most 10 people for enrichment in one run, and make at most one `apollo_people_bulk_match` call per conversation. If the user requests more, preview only the top 10 by fit, ask the confirmation for those 10, and explain that larger jobs require Apollo's persistent collection workflow. Never split one approval into several calls or loop across conversational batches. After that call, the run's batch is used: do not search for, offer, or run more enrichment in this conversation, even if the user asks again or agrees; restate the limit instead, and never re-enrich people already enriched.

## 3. Confirm Enrichment and Any Reveal in One Question

Enrichment, and any reveal the user asked for, is approved with one confirmation that names the people, the data, and the cost. Ask it once, in the turn before the call. Do not ask a separate private-data question.

**Check the account first.** Call `apollo_users_api_profile` once with `include_credit_usage: true` and `include_waterfall_capability: true`. Reuse the balance, the team-level email and phone waterfall flags, and the user's saved `waterfall_choice` for the rest of the conversation. Format the balance with thousands separators.

**If `apollo_users_api_profile` fails or is unavailable,** the team's waterfall settings, the user's saved lookup choice, and the balance are unknown, so use only the standard path for the rest of this conversation: never set `run_waterfall_email`, `run_waterfall_phone`, or `save_waterfall_choice`, and do not use the waterfall question, switch line, or standard-choice note. A standard match, which returns work emails, is still possible. If the user asked for personal emails or phone numbers, include them as a standard reveal (`reveal_personal_emails` or `reveal_phone_number`, below) in the one confirmation; in that message, before the question, say in one sentence that the account check failed, so waterfall and any saved lookup choice cannot be applied and the standard lookup will be used. Do not add a reveal the user did not ask for. Ask the matching question without the balance sentence, as described below for an unavailable balance.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the per-match credit. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits per number found.
- When the successful profile result shows waterfall enabled for a requested field (`waterfall_email_enabled` for email, `waterfall_phone_enabled` for phone; a work-email lookup counts as an email request), look up the user's saved lookup choice for that field in the same profile result: `waterfall_choice.email` for email, `waterfall_choice.phone` for phone. Its value is `"waterfall"`, `"standard"`, or missing or `null` when nothing is saved. If the saved value is `"waterfall"` or nothing is saved, waterfall is the default path for that field: use the waterfall question and set `run_waterfall_email` or `run_waterfall_phone`; when nothing is saved, end the question with the switch line below. If the saved value is `"standard"`, use the standard path and end its question with the standard-choice note below; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Waterfall cost is variable; never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

**Ask one question.** Each time you ask or repeat it, include all of it again, in this order: the people, the reveal sentence, the exact question, and then any switch line or standard-choice note (the note is required whenever the saved choice for a requested field is `"standard"`). Preview the selected people. If a reveal is included, say in one sentence which data will be revealed for them, for example "This includes personal email addresses for these [N] people." Then ask the matching exact question:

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

Copy the question word for word as plain text (or translate it faithfully when the user writes in another language): do not reword it, add bold or other formatting, or replace it with a question of your own. When the saved-choice rule above calls for it, add one of these lines word for word after the matching question, never before it, replacing `[standard cost]` with the standard cost, such as "up to [N] credits":

```text
That cost is for the waterfall lookup, which is the default on your account. If you would rather use the standard lookup ([standard cost]), tell me and I'll remember that for next time.
```

```text
(You chose the standard lookup earlier. If you would rather use waterfall, tell me and I'll remember that for next time.)
```

**If the balance is unavailable,** because the profile check failed or returned no balance, say exactly "I couldn't check your credit balance." Do not look it up with another tool; team credit usage stats are not the user's balance. Then ask the same question without the balance sentence, for example:

```text
This will enrich [N] people and consume up to [N] credits (1 credit per match, no charge for unmatched). Do you want to proceed?
```

Never estimate a balance, treat it as zero, or claim the account has enough credits.

**Run only on a clear yes** to that question in the user's latest reply, and set only the flags that question disclosed. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval: do not enrich, answer any question briefly as statements, and do not repeat the approval question unless the user then asks to go ahead or points back to the original request; after a second unclear reply to the same question, stop asking. When the user declines or wanted only a cost preview, close with one sentence restating the quoted cost and that nothing was run or charged. Enrich only the selected rows. If the call returns an error or a plan or permission refusal, report it, say no credits were spent, and stop enriching: do not retry, do not work around it with another enrichment tool or one call per person, and do not offer or make contact writes of unenriched records as a substitute. Approval for enrichment does not approve contact writes or sequencing.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 4. Confirm Contact Writes

If the user asks to save selected prospects through `apollo_contacts_bulk_create`, preview the exact count and fields and explain that Apollo automatically updates matching contacts, overwriting submitted fields irreversibly. Ask:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not infer write approval from enrichment approval. Ask the write question on its own, never bundled with other questions or options. Only a clear yes to that exact write question approves the write; any other reply, such as "all of them" or a reply about something else, is not approval. Submit the confirmed contacts as one bulk request only after reviewing the input for duplicates. After any confirmed action, return the updated shortlist with per-row status, actual or expected credits, and errors. Route sequence requests to `sequence-load`; do not enroll contacts from this workflow.
