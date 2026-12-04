---
name: sequence-load
description: "Prepare and load Apollo contacts into a sequence with staged approvals. Use when finding sequence candidates, selecting a sending account, enriching or saving contacts, enrolling contacts, activating a sequence, or sending outreach."
---

# Sequence Load

Prepare sequence membership in stages. Search and preview first, then obtain distinct approvals for enrichment (with any requested reveal), contact writes, enrollment, activation, and direct sending. Approval at one stage never carries into another.

**Ground rules.** Call only tools present in your tool list; a tool named in this skill may be missing, so check the list before calling it and never call a tool to test whether it exists. Make a paid, reveal, write, enrollment, membership, activation, or send call only right after the user's clear yes to that call's own question in their latest reply; one yes covers only the call it previewed. Ask each approval question in its own message, never alongside another approval or a choice such as which person or sending account, and do not preview or mention later steps (such as saving, enrollment, activation, or a later reveal) in that message; if a message did hold several questions, a reply naming one action approves only that action. A reply that names a different action than the question asked (for example "yes, create the contacts" to the enrichment question) approves nothing. A reply that points back to the original request (for example "just what I asked for") or picks from a menu is not a yes to a pending approval question; ask that exact question again. "Continue", "go ahead with the next step", or a reply to a different question is not approval.

**Closing.** When the load is done, declined, refused, or stopped, end with a short summary written as statements: no question and no request to reply (such as "let me know"); mention possible next actions in one statement. If the user writes again without a new request, answer in one or two sentences without repeating the summary or links, still naming each contact not enrolled (section 8), and still ask nothing.

## 1. Resolve the Plan Read-Only

Extract the targeting criteria, sequence name, and volume; default to 10 contacts. Use `apollo_emailer_campaigns_search` to resolve the sequence, `apollo_email_accounts_index` to list sending accounts, and `apollo_mixed_people_api_search` to preview candidates.

If a name has zero or multiple sequence matches, ask the user to select one. If multiple sending accounts exist, ask the user to select one in its own question, not in the same message as the enrichment confirmation. Each time you ask or repeat it, mention only the accounts, never the planned enrichment, reveal, private data, or any later step. Show candidates without private emails or phones. Stop if a required capability is missing or if the visible schema rejects the request.

**Per-run cap.** Select at most 10 people for enrichment and enrollment in one run, and make at most one `apollo_people_bulk_match` call per conversation. If the user requests more, preview only the top 10 by fit and explain that larger jobs require Apollo's persistent collection workflow. Never split one approval into several calls or loop across conversational batches. After that batch is enrolled, or the load ends early, the run is complete: do not search for, offer, enrich, save, or enroll more people in this conversation, even if the user asks again or agrees; restate the limit and summarize instead.

## 2. Confirm Enrichment and Any Reveal in One Question

Enrichment, and any email or phone reveal the user asked for, is approved with one confirmation that names the people, the data, and the cost. Ask it once, in the turn before `apollo_people_bulk_match`. Do not ask a separate private-data question, and do not ask for enrichment and a reveal in separate turns. Private contact data is not required merely to preview fit.

**Check the account first.** Call `apollo_users_api_profile` once with `include_credit_usage: true` and `include_waterfall_capability: true`. Reuse the balance, the team-level email and phone waterfall flags, and the user's saved `waterfall_choice` for the rest of the conversation. Format the balance with thousands separators.

**If `apollo_users_api_profile` fails or is unavailable,** the team's waterfall settings, the user's saved lookup choice, and the balance are unknown, so use only the standard path for the rest of this conversation: never set `run_waterfall_email`, `run_waterfall_phone`, or `save_waterfall_choice`, and do not use the waterfall question, switch line, or standard-choice note. A standard match, which returns work emails, is still possible. If the user asked for personal emails or phone numbers, include them as a standard reveal (`reveal_personal_emails` or `reveal_phone_number`, below) in the one confirmation; in that message, before the question, say in one sentence that the account check failed, so waterfall and any saved lookup choice cannot be applied and the standard lookup will be used. Do not add a reveal the user did not ask for. Ask the matching question without the balance sentence, as described below for an unavailable balance.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the per-match credit. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits per number found.
- When the successful profile result shows waterfall enabled for a requested field (`waterfall_email_enabled` for email, `waterfall_phone_enabled` for phone; a work-email lookup counts as an email request), look up the user's saved lookup choice for that field in the same profile result: `waterfall_choice.email` for email, `waterfall_choice.phone` for phone. Its value is `"waterfall"`, `"standard"`, or missing or `null` when nothing is saved. If the saved value is `"waterfall"` or nothing is saved, waterfall is the default path for that field: use the waterfall question and set `run_waterfall_email` or `run_waterfall_phone`; when nothing is saved, end the question with the switch line below. If the saved value is `"standard"`, use the standard path and end its question with the standard-choice note below; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Waterfall cost is variable; never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

**Ask one question.** Each time you ask or repeat it, include all of it again, in this order: the people, the reveal sentence, the exact question, and then any switch line or standard-choice note (the note is required whenever the saved choice for a requested field is `"standard"`). Preview the selected candidates. If a reveal is included, say in one sentence which private data will be revealed for them, for example "This includes personal email addresses for these [N] people." Then replace the placeholders in the matching exact question:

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

**Run only on a clear yes** to that question in the user's latest reply, and set only the flags that question disclosed. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval: do not enrich, answer any question briefly as statements, and do not repeat the approval question unless the user then asks to go ahead or points back to the original request; after a second unclear reply to the same question, stop asking. When the user declines or wanted only a cost preview, close with one sentence restating the quoted cost and that nothing was run or charged. Enrich only the selected rows. If the call returns an error or a plan or permission refusal, report it, say no credits were spent, and stop the load: do not retry, do not work around it with another enrichment tool or one call per person, and do not offer or make contact writes, overrides, or enrollment of unenriched records as a substitute. Enrichment and reveal approval does not approve saving, enrollment, activation, or sending.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 3. Confirm Contact Writes

Preview the contacts and fields that `apollo_contacts_bulk_create` would create or update. Explain that Apollo automatically updates matching contacts, overwriting submitted fields irreversibly. Ask:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not create contacts until this write is confirmed. Review the input for duplicates before submitting one bulk request, then report the returned outcomes before enrollment.

## 4. Check Prior Outreach and Suppression

After contacts exist and before asking for enrollment, run the prior-outreach and suppression checks that `apollo_emailer_campaigns_add_contact_ids` requires. Run this as its own `apollo_contacts_search` call with `referenced: true`, the contacts' IDs, and the fields its current description names, including email and call opt-outs, contact and account stage, current sequence statuses, last activity, and deals, even when an earlier search already found the contacts. Resolve stage IDs with `apollo_contact_stages_index` and `apollo_account_stages_index` instead of guessing what they mean. When `apollo_contacts_activity_history` is available, use it for recent outreach on contacts that need a closer look. If these checks cannot run, stop and report it; do not enroll without them.

Never clear an opt-out or move a contact or account to another stage to make enrollment possible. Leave the enrollment-criteria overrides on the add tool (`sequence_active_in_other_campaigns`, `sequence_finished_in_other_campaigns`, `sequence_same_company_in_same_campaign`, `sequence_job_change`, `sequence_unverified_email`, `sequence_no_email`, `contacts_without_ownership_permission`, `add_if_in_queue`, and `contact_verification_skipped`) at their `false` defaults. Change one only when the user explicitly asks for that specific override after seeing the affected contacts, and name it in the enrollment confirmation.

## 5. Confirm Sequence Enrollment

Preview the sequence, contact count, selected sending account, whether the sequence is active or may send automatically, and aggregate counts of the prior-outreach and suppression findings from section 4. List only the contacts with a finding, and name each finding in plain words, such as "unsubscribed (opted out of email)" or "active in another sequence: [Sequence Name]". Default the enrollment status and tool input to `paused`. Before `apollo_emailer_campaigns_add_contact_ids`, replace every placeholder and ask exactly:

```text
This will enroll [N] contacts in [Sequence Name] using [Sending Account] with status paused. Do you want me to enroll them now?
```

Do not enroll until confirmed. Only a clear yes to this exact question approves enrollment. A reply that restates a preference, repeats an earlier answer, or answers a different question (for example "keep them paused" or naming the sending account) is not approval; ask the question again. Fill `[Sending Account]` only with the account the user selected, or the only account when just one exists; never choose one yourself. Enrollment approval does not approve sequence activation or direct sending. Do not use an active status until the separate activation confirmation below, and never remove and re-add enrolled contacts to change their status.

Apollo's own enrollment checks stay authoritative. After the call, tell the user which contacts were returned in `skipped_contact_ids` and why. Do not retry skipped contacts unchanged or change their opt-out or stage to force them in.

## 6. Confirm Activation and Sending Separately

If the user asks to approve or activate a sequence, preview its current state and configured sending behavior using read-only tools such as `apollo_emailer_campaigns_show`. `apollo_emailer_campaigns_approve` activates the sequence; it is not a readiness check, so never call it to test or diagnose readiness, even when the user said to turn the sequence on if it looks ready. Ask exactly:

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

Resolve unknown contact IDs with `apollo_contacts_search` and unknown sequence IDs with `apollo_emailer_campaigns_search` in the current session. For `stop`, ask the user for the `stop_reason`; never invent it. Preview the exact contacts, sequences, count, mode, and stop reason when applicable, then ask exactly, with `[Mode]` replaced by "stop" or "remove":

```text
This will [Mode] [N] contacts in [Sequence Name]. This changes live sequence membership. Do you want me to do that now?
```

Only a clear yes to that question approves the change. Enrollment approval does not authorize later membership changes.

## 8. Summarize

Whenever you report the outcome, including a later restatement, name each contact that was skipped or not enrolled, using those words, and why. Report the resolved sequence, sending account, candidates searched, contacts enriched, details revealed, contacts created or updated, prior-outreach and suppression findings, contacts enrolled or skipped, credits used or expected, activation or send state, skipped stages, and errors. Never report an action as complete unless its tool call succeeded.
