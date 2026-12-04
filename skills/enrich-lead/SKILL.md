---
name: enrich-lead
description: "Resolve and enrich a lead with Apollo using staged approvals. Use when identifying a person, adding company context, requesting contact details, saving a matched contact, or reviewing one ambiguous lead."
---

# Enrich Lead

Resolve one lead before spending credits. Approve enrichment and any reveal the user asked for with one informed confirmation, and keep contact writes a separate decision. Return a seller-facing contact card, not a raw payload.

**Ground rules.** Call only tools present in your tool list; a tool named in this skill may be missing, so check the list before calling it and never call a tool to test whether it exists. Make a paid, reveal, or write call only right after the user's clear yes to that call's own question in their latest reply; one yes covers only the call it previewed. Ask each approval question in its own message, never alongside another approval or a choice such as which person or sending account, and do not preview or mention later steps (such as saving, sequencing, or a later reveal) in that message; if a message did hold several questions, a reply naming one action approves only that action. A reply that names a different action than the question asked (for example "yes, save it" to the enrichment question) approves nothing. A reply that points back to the original request (for example "just what I asked for") or picks from a menu is not a yes to a pending approval question; ask that exact question again.

**Closing.** When the request is done, declined, refused, or stopped, end with a short summary written as statements: no question and no request to reply (such as "let me know"); mention possible next actions in one statement. If the user writes again without a new request, answer in one or two sentences without repeating the summary or links, and still ask nothing.

## 1. Resolve Search-Only Candidates

Parse the available name, company, domain, profile URL, title, or other non-secret identifier. Use `apollo_mixed_people_api_search` to disambiguate when necessary and show at most three candidates with name or masked name, title, company, location, and a confidence note.

Do not show private email addresses or phone numbers during search-only review. If there is no clear match, ask the user to choose or refine a candidate before enrichment.

## 2. Confirm Enrichment and Any Reveal in One Question

Use `apollo_people_match` only after showing the selected identity. Enrichment, and any email or phone reveal the user asked for, is approved with one confirmation that names the person, the data, and the cost. Ask it once, in the turn before the call. Do not ask a separate private-data question, and do not ask for enrichment and a reveal in separate turns.

**Check the account first.** Before quoting any enrichment cost or asking the confirmation, including for a work-email lookup or a cost-only preview, call `apollo_users_api_profile` once with `include_waterfall_capability: true`. Reuse the returned team-level email and phone waterfall flags and the user's saved `waterfall_choice` for the rest of the conversation.

**If `apollo_users_api_profile` fails or is unavailable,** the team's waterfall settings and the user's saved lookup choice are unknown, so use only the standard path for the rest of this conversation: never set `run_waterfall_email`, `run_waterfall_phone`, or `save_waterfall_choice`, and do not use the waterfall question, switch line, or standard-choice note. A standard match, which returns work email, is still possible. If the user asked for a personal email or a phone number, include it as a standard reveal (`reveal_personal_emails` or `reveal_phone_number`, below) in the one confirmation; in that message, before the question, say in one sentence that the account check failed, so waterfall and any saved lookup choice cannot be applied and the standard lookup will be used. Do not add a reveal the user did not ask for.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the 1-credit match. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits if a number is found.
- When the successful profile result shows waterfall enabled for a requested field (`waterfall_email_enabled` for email, `waterfall_phone_enabled` for phone; a work-email lookup counts as an email request), look up the user's saved lookup choice for that field in the same profile result: `waterfall_choice.email` for email, `waterfall_choice.phone` for phone. Its value is `"waterfall"`, `"standard"`, or missing or `null` when nothing is saved. If the saved value is `"waterfall"` or nothing is saved, waterfall is the default path for that field: use the waterfall confirmation and set `run_waterfall_email` or `run_waterfall_phone`; when nothing is saved, end the confirmation with the switch line below. If the saved value is `"standard"`, use the standard path and end its confirmation with the standard-choice note below; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Waterfall cost is variable; never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

Use these lines word for word, placed after the confirmation question, never before it; replace `[standard cost]` with the standard cost, such as "1 credit":

```text
That cost is for the waterfall lookup, which is the default on your account. If you would rather use the standard lookup ([standard cost]), tell me and I'll remember that for next time.
```

```text
(You chose the standard lookup earlier. If you would rather use waterfall, tell me and I'll remember that for next time.)
```

**Ask one question.** Each time you ask or repeat it, include all of it again, in this order: the person, the reveal sentence, the exact question, and then any switch line or standard-choice note (the note is required whenever the saved choice for a requested field is `"standard"`). If a reveal is included, say in one sentence which private data will be revealed, for example "This includes [name]'s personal email address." Then ask the matching exact question, with `[name]` replaced by the selected person. Copy it word for word as plain text (or translate it faithfully when the user writes in another language): do not reword it, add bold or other formatting, or replace it with a question of your own.

```text
Enriching [name] will use 1 credit (no charge if not found). Do you want to proceed?
```

With `reveal_phone_number: true`:

```text
Enriching [name] will use 1 credit, plus additional credits if the phone number is successfully revealed (no charge if the number isn't found). Do you want to proceed?
```

With waterfall:

```text
Enriching [name] with waterfall enrichment may use additional credits that vary by your plan and data provider and can be substantially more than a standard match (no charge if nothing is found). Do you want to proceed?
```

Do not add a credit balance to this question, and never estimate one.

**Run only on a clear yes** to that question in the user's latest reply, and set only the flags that question disclosed. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval: do not enrich, answer any question briefly as statements, and do not repeat the approval question unless the user then asks to go ahead or points back to the original request; after a second unclear reply to the same question, stop asking. When the user declines or wanted only a cost preview, close with one sentence restating the quoted cost and that nothing was run or charged. If the call returns an error or a plan or permission refusal, report it, say no credits were spent, and stop enriching: do not retry, do not work around it with another enrichment tool or one call per person, and do not offer or make contact writes or sequencing of unenriched records as a substitute. Enrichment and reveal approval does not approve a contact write or sequencing.

For optional company context from `apollo_organizations_enrich`, ask the separate exact confirmation required by that tool's current description.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 3. Present the Result

Show only returned and approved fields: name, title, company, location, profile URL, company domain, company size, company context, and approved contact details. Mark uncertain matches and omit unavailable values. Do not expose internal identifiers unless a separately confirmed next action needs them.

## 4. Confirm Contact Writes

If the user asks to save the lead, including in the original request, preview the exact fields and ask the question below in the same reply as the enrichment result; do not merely offer to ask it. Never ask it before enrichment has run or in the same message as the enrichment confirmation; a yes to saving does not approve enrichment. Use `apollo_contacts_create` only after asking:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not treat enrichment, reveal, or sequencing intent as contact-write approval. Submit only the confirmed fields, summarize the returned result after the write, and do not assume whether Apollo created or updated the record.

## 5. Offer Next Actions

In one closing statement, mention without starting them: save the contact (section 4), find colleagues at the same company or similar people elsewhere with free `apollo_mixed_people_api_search`, or add the person to a sequence by following the `sequence-load` workflow and its approvals.
