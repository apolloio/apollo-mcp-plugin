---
name: enrich-lead
description: "Resolve and enrich a lead with Apollo using staged approvals. Use when identifying a person, adding company context, requesting contact details, saving a matched contact, or reviewing one ambiguous lead."
---

# Enrich Lead

Resolve one lead before spending credits. Approve enrichment and any reveal the user asked for with one informed confirmation, and keep contact writes a separate decision. Return a seller-facing contact card, not a raw payload.

## 1. Resolve Search-Only Candidates

Parse the available name, company, domain, profile URL, title, or other non-secret identifier. Use `apollo_mixed_people_api_search` to disambiguate when necessary and show at most three candidates with name or masked name, title, company, location, and a confidence note.

Do not show private email addresses or phone numbers during search-only review. If there is no clear match, ask the user to choose or refine a candidate before enrichment.

## 2. Confirm Enrichment and Any Reveal in One Question

Use `apollo_people_match` only after showing the selected identity. Enrichment, and any email or phone reveal the user asked for, is approved with one confirmation that names the person, the data, and the cost. Ask it once, in the turn before the call. Do not ask a separate private-data question, and do not ask for enrichment and a reveal in separate turns.

**Check the account first.** Before offering any email or phone reveal, call `apollo_users_api_profile` once with `include_waterfall_capability: true`. Reuse the returned team-level email and phone waterfall flags and the user's saved `waterfall_choice` for the rest of the conversation.

**Decide what is being requested.** A standard match returns work email when available and nothing else. Add a reveal only when the user asked for it:

- Personal emails: `reveal_personal_emails: true`. This adds no separate charge beyond the 1-credit match. Apollo does not return personal emails for people in GDPR regions.
- Phone numbers: `reveal_phone_number: true`. This costs extra credits if a number is found.
- When waterfall is enabled for a requested email or phone field, read the saved choice for that field (`waterfall_choice.email` or `waterfall_choice.phone`). If it is `"waterfall"` or nothing is saved, waterfall is the default path for that field; when nothing is saved, add the switch line from the current `apollo_people_match` description so the user can choose the standard lookup. If it is `"standard"`, use the standard reveal and end its confirmation with the standard-choice note from that description; run waterfall only if the user asks for it in reply and approves the waterfall confirmation. Never quote a fixed waterfall cost.
- Set `save_waterfall_choice` only in the cases the current tool description allows, such as the user picking a path in reply to the switch line or changing it for future conversations. Leave it unset for one-off requests, and never say a choice will be remembered unless that call sets it.
- When waterfall is not enabled for a requested field, use the standard reveal path. If the user explicitly asked for waterfall, use the tool's disabled-capability message and run a standard reveal only if the user accepts.
- Before any phone reveal or waterfall request, verify that `apollo_webhook_result_show` is available. If it is unavailable, do not start the request or spend credits; ask the user to reconnect Apollo.

**Ask one question.** If a reveal is included, say in one sentence which private data will be revealed, for example "This includes [name]'s personal email address." Then ask the matching exact confirmation required by the current `apollo_people_match` description, replacing its placeholders with the selected person: the standard 1-credit wording, the combined enrichment-and-phone wording when `reveal_phone_number: true`, or the waterfall wording (with any switch line or standard-choice note above).

If `apollo_users_api_profile` fails or is unavailable, the waterfall capability and saved choice are unknown. Offer only a standard match, leaving `reveal_personal_emails`, `reveal_phone_number`, `run_waterfall_email`, and `run_waterfall_phone` unset, and say personal emails or phones cannot be revealed until the profile check works. Do not offer personal email, phone, or waterfall reveals until the profile check succeeds. This includes `reveal_personal_emails`, even though it is only a flag on the match.

**Run only on a clear yes** to that question. "No", silence, or an unclear answer such as "maybe" or "what else?" is not approval; do not enrich, and ask again only if the user wants to continue. If the call returns an error or a plan or permission refusal, report it and do not retry or claim any credits were spent. Enrichment and reveal approval does not approve a contact write or sequencing.

For optional company context from `apollo_organizations_enrich`, ask the separate exact confirmation required by that tool's current description.

For any accepted asynchronous phone or waterfall request, poll `apollo_webhook_result_show` with the exact top-level request ID and the timing rules in the current tool description. Do not claim a phone number or waterfall result until polling succeeds.

## 3. Present the Result

Show only returned and approved fields: name, title, company, location, profile URL, company domain, company size, company context, and approved contact details. Mark uncertain matches and omit unavailable values. Do not expose internal identifiers unless a separately confirmed next action needs them.

## 4. Confirm Contact Writes

If the user asks to save the lead, preview the exact fields. Use `apollo_contacts_create` only after asking:

```text
This will create or update [N] Apollo contact records. Matching contacts may have the submitted fields overwritten, and that cannot be undone. Do you want me to make that contact write now?
```

Do not treat enrichment, reveal, or sequencing intent as contact-write approval. Submit only the confirmed fields, summarize the returned result after the write, and do not assume whether Apollo created or updated the record.

## 5. Offer Next Actions

Offer, without starting them: save the contact (section 4), find colleagues at the same company or similar people elsewhere with free `apollo_mixed_people_api_search`, or add the person to a sequence by following the `sequence-load` workflow and its approvals.
