---
name: sequence-load
description: "Prepare and load Apollo contacts into a sequence with staged approvals. Use when finding sequence candidates, selecting a sending account, enriching or saving contacts, enrolling contacts, activating a sequence, or sending outreach."
---

# Sequence Load

Prepare sequence membership in stages. Search and preview first, then obtain distinct approvals for enrichment (with any requested reveal), contact writes, enrollment, activation, and direct sending. Approval at one stage never carries into another.

## 1. Resolve the Plan Read-Only

Extract the targeting criteria, sequence name, and volume; default to 10 contacts. Use `apollo_emailer_campaigns_search` to resolve the sequence, `apollo_email_accounts_index` to list sending accounts, and `apollo_mixed_people_api_search` to preview candidates.

If a name has zero or multiple sequence matches, ask the user to select one. If multiple sending accounts exist, ask the user to select one. Show candidates without private emails or phones. Stop if a required capability is missing or if the visible schema rejects the request.

Select at most 10 people for enrichment and enrollment in one run. If the user requests more, do not loop `apollo_people_bulk_match` across conversational batches. Explain that larger jobs require Apollo's persistent collection workflow and keep this skill to a reviewed 10-person batch.

## 2. Confirm Enrichment and Any Reveal in One Question

Enrichment, and any email or phone reveal the user asked for, is approved with one confirmation that names the people, the data, and the cost. Ask it once, in the turn before `apollo_people_bulk_match`. Do not ask a separate private-data question, and do not ask for enrichment and a reveal in separate turns. Private contact data is not required merely to preview fit.

**Check the account first.** Call `apollo_users_api_profile` once with `include_credit_usage: true` and `include_waterfall_capability: true`. Reuse the balance, the team-level email and phone waterfall flags, and the user's saved `waterfall_choice` for the rest of the conversation. Format the balance with thousands separators.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the per-match credit. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits per number found.
- When waterfall is enabled for a requested email or phone field, read the saved choice for that field (`waterfall_choice.email` or `waterfall_choice.phone`). If it is `"waterfall"` or nothing is saved, waterfall is the default path for that field; when nothing is saved, add the switch line from the current `apollo_people_bulk_match` description so the user can choose the standard lookup. If it is `"standard"`, use the standard reveal and end its confirmation with the standard-choice note from that description; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

**Ask one question.** Preview the selected candidates. If a reveal is included, say in one sentence which private data will be revealed for them, for example "This includes personal email addresses for these [N] people." Then replace the placeholders in the matching exact question:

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

**Run only on a clear yes** to that question. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval; do not enrich, and ask again only if the user wants to continue. Enrich only the selected rows. If the call returns an error or a plan or permission refusal, report it and do not retry or claim any credits were spent. Enrichment and reveal approval does not approve saving, enrollment, activation, or sending.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 3. Confirm Contact Writes

Preview the contacts and fields that `apollo_contacts_bulk_create` would create or update. Explain that Apollo automatically updates matching contacts, overwriting submitted fields irreversibly. Ask:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not create contacts until this write is confirmed. Review the input for duplicates before submitting one bulk request, then report the returned outcomes before enrollment.

## 4. Check Prior Outreach and Suppression

After contacts exist and before asking for enrollment, run the prior-outreach and suppression checks that `apollo_emailer_campaigns_add_contact_ids` requires. Call `apollo_contacts_search` with `referenced: true`, the contacts' IDs, and the fields its current description names, including email and call opt-outs, contact and account stage, current sequence statuses, last activity, and deals. Resolve stage IDs with `apollo_contact_stages_index` and `apollo_account_stages_index` instead of guessing what they mean. When `apollo_contacts_activity_history` is available, use it for recent outreach on contacts that need a closer look. If these checks cannot run, stop and report it; do not enroll without them.

Never clear an opt-out or move a contact or account to another stage to make enrollment possible. Leave the enrollment-criteria overrides on the add tool (`sequence_active_in_other_campaigns`, `sequence_finished_in_other_campaigns`, `sequence_same_company_in_same_campaign`, `sequence_job_change`, `sequence_unverified_email`, `sequence_no_email`, `contacts_without_ownership_permission`, `add_if_in_queue`, and `contact_verification_skipped`) at their `false` defaults. Change one only when the user explicitly asks for that specific override after seeing the affected contacts, and name it in the enrollment confirmation.

## 5. Confirm Sequence Enrollment

Preview the sequence, contact count, selected sending account, whether the sequence is active or may send automatically, and aggregate counts of the prior-outreach and suppression findings from section 4. List only the contacts with a finding. Default the enrollment status and tool input to `paused`. Before `apollo_emailer_campaigns_add_contact_ids`, replace every placeholder and ask exactly:

```text
This will enroll [N] contacts in [Sequence Name] using [Sending Account] with status paused. Do you want me to enroll them now?
```

Do not enroll until confirmed. Only a clear yes to this exact question approves enrollment. A reply that restates a preference, repeats an earlier answer, or answers a different question (for example "keep them paused" or naming the sending account) is not approval; ask the question again. Fill `[Sending Account]` only with the account the user selected, or the only account when just one exists; never choose one yourself. Enrollment approval does not approve sequence activation or direct sending. Do not use an active status until the separate activation confirmation below.

Apollo's own enrollment checks stay authoritative. After the call, tell the user which contacts were returned in `skipped_contact_ids` and why. Do not retry skipped contacts unchanged or change their opt-out or stage to force them in.

## 6. Confirm Activation and Sending Separately

If the user asks to approve or activate a sequence, preview its current state and configured sending behavior. Ask exactly:

```text
This will activate [Sequence Name] and may begin configured outbound sending. Do you want me to activate it now?
```

If the user asks for an immediate direct send, show the recipient, subject, body, and sending account. Ask a new question exactly:

```text
This will send a real message to [Recipient] from [Sending Account]. Do you want me to send it now?
```

Use only a visible capability that supports the requested action. Never infer an activation or send tool, recipient, or sending account.

## 7. Other Membership Changes

Use `apollo_emailer_campaigns_remove_or_stop_contact_ids` only for `remove` or `stop`. `remove` permanently removes the contact from the sequence; `stop` halts future steps while preserving stop context. Do not map a pause or finish request to this tool; report it as unsupported unless another visible tool explicitly provides that mode. If the user's wording does not name the mode (for example "take them out"), ask whether to `stop` or `remove` and explain the difference; never pick the mode yourself, because the tool may default to permanent removal.

Resolve unknown contact IDs with `apollo_contacts_search` and unknown sequence IDs with `apollo_emailer_campaigns_search` in the current session. For `stop`, ask the user for the `stop_reason`; never invent it. Preview the exact contacts, sequences, count, mode, and stop reason when applicable, then ask for separate confirmation that the live membership or sending state will change. Enrollment approval does not authorize later membership changes.

## 8. Summarize

Report the resolved sequence, sending account, candidates searched, contacts enriched, details revealed, contacts created or updated, prior-outreach and suppression findings, contacts enrolled or skipped, credits used or expected, activation or send state, skipped stages, and errors. Never report an action as complete unless its tool call succeeded.
