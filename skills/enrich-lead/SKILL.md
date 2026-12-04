---
name: enrich-lead
description: "Resolve and enrich a lead with Apollo using staged approvals. Use when identifying a person, adding company context, requesting contact details, saving a matched contact, or reviewing one ambiguous lead."
---

# Enrich Lead

Resolve one lead before spending credits. Approve enrichment and any reveal the user asked for with one informed confirmation, and keep contact writes a separate decision. Return a seller-facing contact card, not a raw payload.

**Ground rules.** Call only tools present in your tool list; a tool named in this skill may be missing. Make a paid, reveal, or write call only right after the user's clear yes to that call's own question in their latest reply; one yes covers only the call it previewed. Ask each approval question in its own message, never alongside another approval or a choice such as which person or sending account; if a message did hold several questions, a reply naming one action approves only that action. A reply that points back to the original request (for example "just what I asked for") or picks from a menu is not a yes to a pending approval question; ask that exact question again.

## 1. Resolve Search-Only Candidates

Parse the available name, company, domain, profile URL, title, or other non-secret identifier. Use `apollo_mixed_people_api_search` to disambiguate when necessary and show at most three candidates with name or masked name, title, company, location, and a confidence note.

Do not show private email addresses or phone numbers during search-only review. If there is no clear match, ask the user to choose or refine a candidate before enrichment.

## 2. Confirm Enrichment and Any Reveal in One Question

Use `apollo_people_match` only after showing the selected identity. Enrichment, and any email or phone reveal the user asked for, is approved with one confirmation that names the person, the data, and the cost. Ask it once, in the turn before the call. Do not ask a separate private-data question, and do not ask for enrichment and a reveal in separate turns.

**Check the account first.** Before quoting any enrichment cost or asking the confirmation, including for a work-email lookup or a cost-only preview, call `apollo_users_api_profile` once with `include_waterfall_capability: true`. Reuse the returned team-level email and phone waterfall flags and the user's saved `waterfall_choice` for the rest of the conversation.

**If `apollo_users_api_profile` fails or is unavailable,** the waterfall capability and saved choice are unknown. Offer only a standard match, which returns work email: call `apollo_people_match` with `reveal_personal_emails`, `reveal_phone_number`, `run_waterfall_email`, and `run_waterfall_phone` all unset. These flags stay unset even if the user asked for personal emails or phones, and even though a personal email adds no charge. Say those cannot be revealed until the profile check works, keep them out of the confirmation, and do not set them later in this conversation even if the user insists.

**Decide what is being requested** after a successful profile check. A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the 1-credit match. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits if a number is found.
- When waterfall is enabled for a requested email or phone field (a work-email lookup counts as an email request), read the saved choice for that field (`waterfall_choice.email` or `waterfall_choice.phone`). If it is `"waterfall"` or nothing is saved, waterfall is the default path for that field: use the waterfall confirmation and set `run_waterfall_email` or `run_waterfall_phone`; when nothing is saved, end the confirmation with the switch line below. If it is `"standard"`, use the standard path and end its confirmation with the standard-choice note below; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Waterfall cost is variable; never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

Use these lines word for word, after the confirmation question; replace `[standard cost]` with the standard cost, such as "1 credit":

```text
That cost is for the waterfall lookup, which is the default on your account. If you would rather use the standard lookup ([standard cost]), tell me and I'll remember that for next time.
```

```text
(You chose the standard lookup earlier. If you would rather use waterfall, tell me and I'll remember that for next time.)
```

**Ask one question.** Each time you ask or repeat it, include all of it again: the person, the reveal sentence, the exact question, and any switch line or standard-choice note (the note is required whenever the saved choice for a requested field is `"standard"`). If a reveal is included, say in one sentence which private data will be revealed, for example "This includes [name]'s personal email address." Then ask the matching exact confirmation required by the current `apollo_people_match` description, replacing its placeholders with the selected person: the standard 1-credit wording, the combined enrichment-and-phone wording when `reveal_phone_number: true`, or the waterfall wording, followed by any switch line or standard-choice note above.

**Run only on a clear yes** to that question in the user's latest reply. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval; do not enrich, and ask again only if the user wants to continue. If the call returns an error or a plan or permission refusal, report it, say no credits were spent, and stop enriching: do not retry, do not work around it with another enrichment tool or one call per person, and do not offer or make contact writes or sequencing of unenriched records as a substitute. Enrichment and reveal approval does not approve a contact write or sequencing.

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

Offer, without starting them: save the contact (section 4), find colleagues at the same company or similar people elsewhere with free `apollo_mixed_people_api_search`, or add the person to a sequence by following the `sequence-load` workflow and its approvals.
