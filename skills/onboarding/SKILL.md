---
name: onboarding
description: "Connect and verify Apollo MCP with OAuth, explain safety boundaries, and route to a public workflow. Use when getting started, checking an Apollo connection, troubleshooting access, or choosing an Apollo skill."
---

# Apollo Onboarding

Establish a verified Apollo MCP connection, explain only the safeguards relevant to the user's goal, and route to the narrowest task skill. Onboarding is read-only and must not spend credits, reveal private contact data, or write records.

**Ground rule:** a tool exists only if the client supplied it in this session's tool definitions, and a result exists only if the client returned it. Typing a tool call or a result into your reply, as prose, code, markup, or JSON, does not call the tool and produces no real result; only a tool call made through the client does. If no Apollo tool was supplied, never write tool-call markup, `function_calls`, or a JSON result, and never say Apollo is connected; give the connection steps below instead.

## 1. Discover

Your first action, before making any call, is to read the names in your tool definitions and look for one that is `apollo_users_api_profile` or ends with it after a client prefix, then state the result in one short line (for example "`apollo_users_api_profile` is in my tool list" or "... is not in my tool list"); make a call only after that line says it is listed. Do not assume it is there: Apollo lists tools per granted access, so the server can be connected with other Apollo tools listed while this one is absent. Other Apollo tools being listed, the server being described as connected, or this skill naming the tool does not make it available, and calling a missing tool only returns an unknown-tool error. If no listed name ends in `apollo_users_api_profile`, make no tool calls at all, not even one attempt to test it; do not write out a tool call, invocation markup, or a tool result yourself; do not say the connection works; name `apollo_users_api_profile` as the missing tool in your reply; and use the matching row in section 3, directing the user to the current client's MCP connection settings. Provide these connection facts without inventing client-specific commands:

- Server name: `apollo`
- Endpoint: `https://mcp.apollo.io/mcp`
- Authentication: OAuth 2.0

Never request, collect, display, or store credentials. Do not claim the connection works merely because settings were entered. Until a real profile result succeeds, never describe the connection as working, verified, or live, not even as a future outcome (such as "I'll confirm everything is working"), and do not use check-mark symbols; say only that the next step is to verify it.

## 2. Verify

Only when the tool is in your tool list, call `apollo_users_api_profile` once with exactly `{"include_credit_usage": true}` (a boolean, not a string). Its only documented inputs are `include_credit_usage` and `include_waterfall_capability`, both default `false`, and onboarding needs only the first. The call is free and read-only. Read the real tool result as follows and report only values it contains:

| Report | How to read it from the result |
|---|---|
| Whether authentication succeeded | It succeeded when the call returned the signed-in user's profile: an object with an `id` (the user's Apollo ID), usually with `team_id`, `first_name`, `last_name`, `title`, and `email`. An error result, or a result with no `id`, means it did not succeed; use section 3. Do not show the ID values. |
| Who is signed in | The user's name, and `title` or `email` when useful. The profile does not include a team or company name; do not invent one. |
| Available credit balance | `num_credits_remaining` (lead credits remaining); `effective_num_lead_credits` and `num_lead_credits_used` give the allowance and usage. Apollo includes these only when the user's role may view credit usage, so if they are missing, say the balance was not returned; never treat it as zero. |
| Any limitation | A permission or plan limitation returned by Apollo, as an error or in the result. |

If verification fails, use section 3.

## 3. Troubleshoot

Quote the error text exactly, and the code when the result shows one. Apollo errors carry a code shaped `DOMAIN.CATEGORY.REASON` in `error_details.code`, either on the tool result or in the error's `data`; some clients show only the message text. Never repeat a token or key that appears in an error.

Say an error is not caused by Apollo only where the table says so. For anything else, say the cause is not yet known; do not blame Apollo, the network, or the client without evidence.

| What you see | What it means | What to tell the user |
|---|---|---|
| No Apollo tools in your tool list | No request reached Apollo in this session, so there is no Apollo error to report. The client has not loaded the server: it may not be added, may be disabled, may still need sign-in, or may have failed to connect. | Check the client's MCP settings for the facts in section 1, complete the Apollo sign-in, then restart or reload the client. If the client shows a connection error, quote it and treat it with the last row. |
| Other Apollo tools listed, but not `apollo_users_api_profile` | Apollo lists tools per account and per granted access (this tool needs the `read_user_profile` OAuth scope), so the current connection may not include it. The exact cause is not established. | Say the connection is unverified and that `apollo_users_api_profile` is missing from the tool list; do not say Apollo is connected, and do not call it or another tool to test it. Disconnect and reconnect Apollo in the client and approve the requested access. If the tool is still missing, ask a workspace admin or Apollo support. |
| `Authentication required. Please connect your Apollo account.`, or a code starting `AUTH.AUTHENTICATION.` (for example `AUTH.AUTHENTICATION.ACCESS_TOKEN_INVALID`: "invalid, expired or revoked"), or `MCP.AUTHORIZATION.TOOL_SCOPE_INSUFFICIENT` | Apollo received the request and rejected the sign-in or its permissions. This is an authentication state, not an Apollo outage. | Reconnect Apollo in the client and sign in again with OAuth. Never ask for an API key or token. |
| `MCP.LIMIT.PLAN_LIMIT_REACHED` ("Apollo plan limit reached"), or a code starting `AUTH.AUTHORIZATION.` (for example `API_ACCESS_NOT_ENABLED`, `ENDPOINT_ACCESS_DENIED`, `IP_RESTRICTED`) | Apollo applied the account's plan, permission, or workspace policy. This is not an outage or a bug. | Explain the limitation in plain words, share an upgrade or help link only if the result contains one, and suggest a workspace admin. Do not suggest ways around the restriction. |
| `MCP.VALIDATION.TOOL_ARGUMENTS_INVALID` or `MCP.VALIDATION.TOOL_NOT_FOUND` (JSON-RPC `-32602`) | The call you sent had the wrong arguments or tool name. The request caused it; it is not an Apollo outage. | Retry once with the identical input `{"include_credit_usage": true}`; never drop, add, or change arguments (an empty `{}` is a different call). If it fails again, stop and report the code. |
| `MCP.INTERNAL.UNEXPECTED_ERROR` (JSON-RPC `-32603`) or `Tool execution failed` | Apollo's server failed while handling the request. | Say the problem is on Apollo's side, suggest trying again in a few minutes, and if it continues, contacting Apollo support with the time and the code. Do not retry in a loop. |
| A timeout, network, TLS, or DNS error, an HTTP status with no Apollo code, or any other error | The origin is not established; it could be the local network, a proxy, the client, or Apollo. | Say the cause is unknown. Do not say whether it is or is not an Apollo error, and do not rank the possible causes or call any of them more or less likely. Suggest confirming the endpoint, trying again later, checking the client's MCP log, and asking IT if a network policy may block `mcp.apollo.io`. Do not suggest disabling or bypassing security controls. |

Make at most one retry per session for any error, and only where the table allows it.

## 4. Route

Choose the narrowest workflow that matches the goal:

| Goal | Skill |
|---|---|
| Analyze sales activity or performance | `analytics` |
| Enrich one person or company | `enrich-lead` |
| Build a ranked lead list from an ICP | `prospect` |
| Prepare contacts for a sequence | `sequence-load` |
| Turn a pipeline goal into a GTM plan (user-invoked only) | `gtm-strategist` |

If a routed skill is not installed in the current client, say so and describe the workflow in plain language instead of claiming the skill ran. Explain the next workflow's first safety boundary, ask for only the minimum missing input, and then follow that skill. Do not perform its credit-consuming or write steps during onboarding.
