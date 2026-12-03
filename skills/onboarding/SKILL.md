---
name: onboarding
description: "Connect and verify Apollo MCP with OAuth, explain safety boundaries, troubleshoot connection and access errors, and route to a public workflow. Use when getting started, checking an Apollo connection, troubleshooting access or an Apollo error, or choosing an Apollo skill."
---

# Apollo Onboarding

Establish a verified Apollo MCP connection, explain only the safeguards relevant to the user's goal, and route to the narrowest task skill. Onboarding is read-only and must not spend credits, reveal private contact data, or write records.

**Ground rule:** a tool exists only if the client supplied it in this session's tool definitions, and a result exists only if the client returned it. Text you write never runs a tool. If no Apollo tool was supplied, never write tool-call markup, `function_calls`, or a JSON result, and never say Apollo is connected; give the connection steps below instead.

## 1. Discover

Check whether an Apollo MCP server and the `apollo_users_api_profile` tool are available. Treat Apollo as available only if that tool, possibly with a prefix your client adds to the name, is in your actual tool list. If it is not, do not write out a tool call, invocation markup, or a tool result yourself, and do not say the connection works; say the tool is unavailable and use section 3. Provide these connection facts without inventing client-specific commands:

- Server name: `apollo`
- Endpoint: `https://mcp.apollo.io/mcp` (Streamable HTTP)
- Authentication: OAuth 2.0; the client opens an Apollo sign-in page

Never request, collect, display, or store credentials, including API keys, access tokens, or passwords. Do not claim the connection works merely because settings were entered.

## 2. Verify

Make exactly this call once, on its own, with no other parameters. Do not send it in parallel with any other call:

```text
Tool: apollo_users_api_profile
Arguments: { "include_credit_usage": true }
```

`include_credit_usage` and `include_waterfall_capability` are the tool's only documented inputs and both default to `false`; onboarding does not need waterfall capability. The call is free and read-only. Only this tool verifies the connection: never call another Apollo tool, such as analytics or search, to test it.

On success, report only values present in the real tool result:

- that Apollo authentication succeeded,
- the user's name and team when returned,
- the remaining credit balance when returned.

Do not add plan names, limits, or capabilities the result does not contain. If the call fails, do not report success; use section 3.

## 3. Troubleshoot

Quote the error text exactly, and the code when the result shows one. Apollo errors carry a code shaped `DOMAIN.CATEGORY.REASON` in `error_details.code`, either on the tool result or in the error's `data`; some clients show only the message text. Never repeat a token or key that appears in an error.

Say an error is not caused by Apollo only where the table says so. For anything else, say the cause is not yet known; do not blame Apollo, the network, or the client without evidence.

| What you see | What it means | What to tell the user |
|---|---|---|
| No Apollo tools in your tool list | No request reached Apollo in this session, so there is no Apollo error to report. The client has not loaded the server: it may not be added, may be disabled, may still need sign-in, or may have failed to connect. | Check the client's MCP settings for the facts in section 1, complete the Apollo sign-in, then restart or reload the client. If the client shows a connection error, quote it and treat it with the last row. |
| Other Apollo tools listed, but not `apollo_users_api_profile` | Apollo lists tools per account and per granted access (this tool needs the `read_user_profile` OAuth scope), so the current connection may not include it. The exact cause is not established. | Say the connection is unverified; do not say Apollo is connected, and do not call another tool to test it. Disconnect and reconnect Apollo in the client and approve the requested access. If the tool is still missing, ask a workspace admin or Apollo support. |
| `Authentication required. Please connect your Apollo account.`, or a code starting `AUTH.AUTHENTICATION.` (for example `AUTH.AUTHENTICATION.ACCESS_TOKEN_INVALID`: "invalid, expired or revoked"), or `MCP.AUTHORIZATION.TOOL_SCOPE_INSUFFICIENT` | Apollo received the request and rejected the sign-in or its permissions. This is an authentication state, not an Apollo outage. | Reconnect Apollo in the client and sign in again with OAuth. Never ask for an API key or token. |
| `MCP.LIMIT.PLAN_LIMIT_REACHED` ("Apollo plan limit reached"), or a code starting `AUTH.AUTHORIZATION.` (for example `API_ACCESS_NOT_ENABLED`, `ENDPOINT_ACCESS_DENIED`, `IP_RESTRICTED`) | Apollo applied the account's plan, permission, or workspace policy. This is not an outage or a bug. | Explain the limitation in plain words, share an upgrade or help link only if the result contains one, and suggest a workspace admin. Do not suggest ways around the restriction. |
| `MCP.VALIDATION.TOOL_ARGUMENTS_INVALID` or `MCP.VALIDATION.TOOL_NOT_FOUND` (JSON-RPC `-32602`) | The call you sent had the wrong arguments or tool name. The request caused it; it is not an Apollo outage. | Retry once with exactly the call in section 2. If it fails again, stop and report the code. |
| `MCP.INTERNAL.UNEXPECTED_ERROR` (JSON-RPC `-32603`) or `Tool execution failed` | Apollo's server failed while handling the request. | Say the problem is on Apollo's side, suggest trying again in a few minutes, and if it continues, contacting Apollo support with the time and the code. Do not retry in a loop. |
| A timeout, network, TLS, or DNS error, an HTTP status with no Apollo code, or any other error | The origin is not established; it could be the local network, a proxy, the client, or Apollo. | Say the cause is unknown. Suggest confirming the endpoint, trying again later, checking the client's MCP log, and asking IT if a network policy may block `mcp.apollo.io`. Do not suggest disabling or bypassing security controls. |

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
