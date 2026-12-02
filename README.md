# Apollo.io MCP Server

> The official Apollo.io Model Context Protocol server for prospecting, lead enrichment, sales intelligence, and outreach workflows.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.apolloio%2Fapollo--mcp-6E56CF.svg)](https://registry.modelcontextprotocol.io/)
[![Version](https://img.shields.io/badge/version-0.1.1-informational.svg)](server.json)

**Provider:** Official, first-party server built and maintained by [Apollo.io](https://www.apollo.io/).

Bring Apollo.io prospecting, enrichment, and outreach directly into your favorite MCP-compatible AI application — GitHub Copilot, Visual Studio Code, Cursor, Claude Code, Claude Desktop, Claude Cowork, Gemini CLI, Antigravity CLI, and Codex CLI.

- **Apollo.io:** <https://www.apollo.io/>
- **Model Context Protocol:** <https://modelcontextprotocol.io/>
- **License:** [MIT](LICENSE)

---

## Table of Contents

- [Overview](#overview)
- [Key Capabilities](#key-capabilities)
- [Prerequisites](#prerequisites)
- [Install in Visual Studio Code and GitHub Copilot](#install-in-visual-studio-code-and-github-copilot)
- [Install in Cursor](#install-in-cursor)
- [Install in Claude Code](#install-in-claude-code)
- [Install in Claude Desktop or Claude Cowork](#install-in-claude-desktop-or-claude-cowork)
- [Install in Gemini CLI](#install-in-gemini-cli)
- [Install in Antigravity CLI](#install-in-antigravity-cli)
- [Install in Codex CLI](#install-in-codex-cli)
- [Generic MCP Client Configuration](#generic-mcp-client-configuration)
- [Authentication and Authorization](#authentication-and-authorization)
- [Usage Examples](#usage-examples)
- [Available Tools and Capabilities](#available-tools-and-capabilities)
- [Model Recommendations](#model-recommendations)
- [Safety and Responsible Usage](#safety-and-responsible-usage)
- [Privacy and Data Handling](#privacy-and-data-handling)
- [Troubleshooting](#troubleshooting)
- [Official MCP Registry](#official-mcp-registry)
- [Development and Contribution](#development-and-contribution)
- [Versioning and Releases](#versioning-and-releases)
- [Security](#security)
- [Support](#support)
- [Credits](#credits)
- [License](#license)

---

## Overview

The Apollo.io MCP server exposes Apollo.io's go-to-market data and workflows through the [Model Context Protocol](https://modelcontextprotocol.io/), so MCP-compatible AI applications can prospect for people and companies, enrich contacts, query sales analytics, and load leads into outreach sequences using natural language.

- **Hosted and maintained by Apollo.io.** The server runs remotely — there is nothing to build, host, or run locally.
- **Transport:** Streamable HTTP.
- **Endpoint:**

  ```text
  https://mcp.apollo.io/mcp
  ```

- **Authentication:** Handled through Apollo.io OAuth. You sign in with your Apollo.io account and authorize access from your MCP client; the server then acts with your Apollo.io permissions. See [Authentication and Authorization](#authentication-and-authorization).

This repository also ships an optional Apollo plugin for Claude Code and Cowork that bundles ready-made workflow skills (`/apollo:*` commands) on top of the same MCP server.

---

## Key Capabilities

The following capabilities are confirmed by the server tools and skills in this repository:

- **People prospecting** — search Apollo's people database by title, seniority, location, and company attributes.
- **Company prospecting** — search organizations by industry, size, location, and keywords.
- **Contact and account enrichment** — match and enrich people and organizations, individually or in bulk.
- **Outreach sequence workflows** — find sequences, and add or remove/stop contacts in a sequence.
- **Sales analytics** — query email, call, meeting, task, opportunity, sequence, and conversation-intelligence metrics and return formatted breakdowns.
- **Contact management** — create Apollo contacts as part of enrichment and sequence-loading workflows.

> The remote server may expose additional tools beyond those exercised by the bundled skills. The list above reflects what is confirmed in this repository. See [Available Tools and Capabilities](#available-tools-and-capabilities).

---

## Prerequisites

- **An Apollo.io account.** Sign in at <https://www.apollo.io/>.
- **Apollo.io permissions and credits.** Actions run with your account's permissions, and some actions consume Apollo credits (for example, enrichment). See [Safety and Responsible Usage](#safety-and-responsible-usage). For plan, credit, and permission details, see the [Apollo documentation](https://docs.apollo.io).

- **An MCP-compatible client** that supports the Streamable HTTP transport, such as:
  - GitHub Copilot in Visual Studio Code
  - Cursor
  - Claude Code
  - Claude Desktop / Claude Cowork
  - Gemini CLI
  - Antigravity CLI
  - Codex CLI
  - Other MCP clients (see [Generic MCP Client Configuration](#generic-mcp-client-configuration))
- **No local runtime required.** The server is remote and hosted by Apollo.io — you do **not** need Node.js, Docker, or a local installation to use it. (The optional Claude Code / Cowork plugin installs workflow skills locally through your client's plugin system, but the MCP server itself remains remote.)

---

## Install in Visual Studio Code and GitHub Copilot

The Apollo.io MCP server is published in the official Model Context Protocol Registry, but it is **not yet discoverable in the curated GitHub MCP Registry or the VS Code MCP gallery**. Until then, add it manually with the configuration below.

### Option A — workspace configuration file

Create a `.vscode/mcp.json` file in your workspace:

```json
{
  "servers": {
    "apollo": {
      "type": "http",
      "url": "https://mcp.apollo.io/mcp"
    }
  }
}
```

### Option B — command palette

1. Open the Command Palette (`Cmd/Ctrl + Shift + P`).
2. Run **MCP: Add Server**.
3. Choose the HTTP (Streamable HTTP) server type when prompted.
4. Enter the URL `https://mcp.apollo.io/mcp` and name the server `apollo`.

### Expected authentication and first run

1. Add the MCP server using either option above.
2. Start or enable the `apollo` server.
3. Complete Apollo.io authentication in the browser window that opens.
4. Approve the requested access for your Apollo.io workspace.
5. Open Copilot Chat in **Agent** mode.
6. Confirm that the Apollo tools are listed and available to the agent.

> For the current terminology and behavior, see the VS Code documentation on MCP servers: <https://code.visualstudio.com/docs/copilot/chat/mcp-servers>.

---

## Install in Cursor

Cursor runs agents in two places, and each one has its own Apollo setup and sign-in:

- **Local agents** run on your machine. Options A and B set up Apollo for local agents only.
- **Cloud agents** run on Cursor's servers. This includes cloud agents you start from the Cursor app. They do not read `~/.cursor/mcp.json`, so they don't see a server added with Option A or B. To use Apollo in cloud agents, install the marketplace plugin (Option C).

### Option A — configuration file

Add the remote Streamable HTTP endpoint to your Cursor MCP configuration (for example, `~/.cursor/mcp.json`, or the project-level `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "apollo": {
      "type": "http",
      "url": "https://mcp.apollo.io/mcp"
    }
  }
}
```

Then:

1. Open Cursor settings and confirm the `apollo` server is listed under MCP.
2. Authenticate with your Apollo.io account when prompted.
3. Approve the requested access, then use Apollo tools from the agent.

### Option B — one-click install link

Open this link in a browser on a machine with Cursor installed. It opens Cursor and adds the `apollo` server to your Cursor MCP configuration:

**[Install Apollo MCP in Cursor](https://cursor.com/en/install-mcp?name=apollo&config=eyJ1cmwiOiJodHRwczovL21jcC5hcG9sbG8uaW8vbWNwIn0=)**

The link carries only the server URL (`https://mcp.apollo.io/mcp`, base64-encoded). Authenticate with Apollo.io when prompted.

### Option C — Cursor marketplace plugin

Apollo is listed in the Cursor marketplace: <https://cursor.com/marketplace/apollo-io>. The plugin manifest (`.cursor-plugin/plugin.json`) points at the same remote endpoint (`.mcp.json`) and ships the workflow skills from `skills/`: `prospect`, `enrich-lead`, `sequence-load`, `analytics` and `gtm-strategist`. In Cursor, the first four appear in the **Agent Decides** section, so the agent can use them on its own, and you can also run them with `/prospect`, `/enrich-lead`, and so on. `gtm-strategist` runs only when you type `/gtm-strategist`.

---

## Install in Claude Code

You can connect the server in either of two ways.

### Option A — add the remote MCP server directly

```bash
claude mcp add --transport http apollo https://mcp.apollo.io/mcp
```

Then run `/mcp` inside Claude Code, select **apollo**, and authenticate.

### Option B — install the Apollo plugin (adds `/apollo:*` workflow skills)

1. Add this plugin's marketplace:

   ```text
   /plugin marketplace add apolloio/apollo-mcp-plugin
   ```

2. Install the plugin:

   ```text
   /plugin install apollo@apollo-plugin-marketplace
   ```

3. Restart Claude Code so the MCP server starts correctly.

The plugin automatically configures the Apollo MCP server — no manual config files. After installing, authenticate with `/mcp` and run `/apollo:*` commands (see [Available Tools and Capabilities](#available-tools-and-capabilities)).

---

## Install in Claude Desktop or Claude Cowork

Claude Desktop and Claude Cowork are separate from Claude Code (the CLI). Use the steps below for the desktop-based clients.

### Cowork (one-click)

Click to install in a single step:

**[Install in Cowork](https://claude.ai/desktop/customize/plugins/new?marketplace=apolloio/apollo-mcp-plugin&plugin=apollo)**

Then restart Cowork so the MCP server starts correctly.

### Claude Desktop

Add the Apollo connector from your Claude settings, then authenticate:

1. Open **Settings** and connect the Apollo.io connector (Apollo appears as a remote MCP server).
2. Complete Apollo.io authentication in your browser.
3. Approve the requested access.
4. Confirm Apollo tools are available in a new chat.

> Exact menu labels and navigation vary by Claude Desktop version. See Anthropic's documentation for the current steps to add a remote MCP connector.

---

## Install in Gemini CLI

Install this repository as a Gemini CLI extension:

```bash
gemini extensions install https://github.com/apolloio/apollo-mcp-plugin
```

Then:

1. Start Gemini CLI and run `/mcp auth apollo`.
2. Complete Apollo.io authentication in the browser window that opens, and approve the requested access.
3. Run `/mcp` to confirm the `apollo` server is connected and its tools are listed.

The extension is defined by `gemini-extension.json` and connects to the remote endpoint `https://mcp.apollo.io/mcp`, so no local package needs to run.

---

## Install in Antigravity CLI

Install this repository as an Antigravity plugin:

```bash
agy plugin install https://github.com/apolloio/apollo-mcp-plugin
```

Then:

1. Start Antigravity CLI and run `/plugin`.
2. Expand **apollo** under **Installed** and choose **Sign in**.
3. Complete Apollo.io authentication in the browser window that opens, and approve the requested access.

The plugin is defined by `.antigravity-plugin/plugin.json` and `mcp_config.json`, which point at the same remote endpoint.

---

## Install in Codex CLI

Codex CLI connects to remote MCP servers over Streamable HTTP and signs in with OAuth. Add the Apollo server to `~/.codex/config.toml` (or to `.codex/config.toml` inside a trusted project):

```toml
[mcp_servers.apollo]
url = "https://mcp.apollo.io/mcp"
```

Then sign in with your Apollo.io account:

```bash
codex mcp login apollo
```

A browser window opens for Apollo.io authentication. Approve the requested access, return to Codex, and the Apollo tools are available in the next turn. To confirm the server is registered, run `codex mcp list`.

This repository does not ship a Codex plugin yet, so Codex does not load the `/apollo:*` workflow skills. The same workflows run in Codex as natural-language prompts; see [Usage Examples](#usage-examples).

---

## Generic MCP Client Configuration

For any other MCP-compatible client that supports Streamable HTTP:

```json
{
  "name": "apollo",
  "type": "streamable-http",
  "url": "https://mcp.apollo.io/mcp"
}
```

> Exact property names vary between clients. Some clients use `type: "http"` (as in the VS Code and Cursor examples above) and some use `type: "streamable-http"`. Consult your client's MCP documentation for the precise schema.

---

## Authentication and Authorization

The Apollo MCP server uses **Apollo.io OAuth**. Only confirmed behavior is documented here.

- **Sign-in flow.** When you connect the server, your client opens an Apollo.io sign-in and authorization window. After you approve access, your client can call Apollo tools on your behalf.
- **Workspace and permissions.** The server acts with the authenticated user's Apollo.io permissions. You can only access data and perform actions your Apollo.io account is allowed to.
- **Reconnecting.** In Claude Code you can re-run `/mcp`, select **apollo**, and re-authenticate. In other clients, re-trigger authentication from the client's MCP or connector settings.
- **Revoking access.** Remove or disconnect the `apollo` server from your MCP client to stop it from acting on your behalf. To manage authorizations at the account level, use your Apollo.io account settings.

> OAuth authorization-server metadata is discoverable at `https://mcp.apollo.io/.well-known/oauth-authorization-server`. Beyond that, this README does not assert a specific OAuth specification or profile.

---

## Usage Examples

Natural-language prompts you can try once the server is connected:

```text
Find software engineering leaders at B2B SaaS companies in Germany with 200–1,000 employees.
```

```text
Enrich these business contacts and return their current title, company, and verified business email when available.
```

```text
Show email and call performance by rep for this quarter, sorted by calls made.
```

```text
Add the selected contacts to my Apollo sequence "Q1 Enterprise Outbound" — show a preview before enrolling.
```

If you installed the Claude Code / Cowork plugin, the same workflows are available as slash commands:

- `/apollo:prospect VP of Engineering at Series B+ SaaS companies in the US, 200-1000 employees`
- `/apollo:enrich-lead https://www.linkedin.com/in/example`
- `/apollo:sequence-load add 20 VP Sales at SaaS companies to my "Q1 Outbound" sequence`
- `/apollo:analytics Show me team call connect rate this quarter by rep`

> **Review before you act.** For consequential actions — enrichment (credit-consuming) and adding contacts to a sequence (potentially outbound) — review the exact targets and parameters before confirming the operation.

---

## Available Tools and Capabilities

The remote server provides the underlying Apollo tools; the tools listed below are those **confirmed in this repository** through the bundled workflow skills. The full, authoritative tool set is provided by the remote server and may evolve independently of this document.

### Public skill source and portability

The canonical public source for each workflow is `skills/<id>/SKILL.md`. `catalog/skills.json` records the five-skill inventory and the Apollo tools each workflow requires.

| Skill | Purpose | Safety boundary |
|---|---|---|
| `onboarding` | Verify Apollo MCP and choose a workflow | Read-only verification |
| `analytics` | Answer sales performance questions | Read-only reporting |
| `enrich-lead` | Resolve and enrich one lead | Separate credit, private-data, and contact-write approvals |
| `prospect` | Turn an ICP into a ranked shortlist | Search first; separate enrichment, reveal, and write approvals |
| `sequence-load` | Prepare and enroll selected contacts | Separate credit, reveal, write, enrollment, activation, and send approvals |

The skills are optional: Apollo MCP remains usable without them. Skill delivery differs by client, and a working MCP connection does not prove that the client installed or discovered these files. Verify the five skill names in the client's skill or plugin interface before relying on them. The portable `SKILL.md` files use standard `name` and `description` frontmatter plus unqualified Apollo tool names; client-specific setup commands belong in this README.

### Workflow skills (Claude Code / Cowork plugin)

High-value skills that chain multiple Apollo tools into complete workflows:

| Skill | What it does |
|---|---|
| `/apollo:onboarding` | Verify the Apollo MCP connection and choose a safe workflow. |
| `/apollo:enrich-lead` | Drop a name, LinkedIn URL, or email and get a full contact card with company context and next actions. |
| `/apollo:prospect` | Describe your ICP in plain English and get a ranked table of enriched decision-makers. |
| `/apollo:sequence-load` | Find leads, enrich them, dedupe, and bulk-add them to an Apollo sequence with a preview before enrollment. |
| `/apollo:analytics` | Ask any sales performance question and get formatted tables from real Apollo analytics data. |

### Underlying Apollo tools referenced by the skills

| Tool | Description | Data effect | Credit / external effect |
|---|---|---|---|
| `apollo_mixed_people_api_search` | Search Apollo's people database by title, seniority, location, and company filters. | Reads | No |
| `apollo_mixed_companies_search` | Return full organization details for a structured company search. | Reads | **Yes - 1 credit when results are returned.** |
| `apollo_organizations_lookup` | Find lightweight organization candidates and IDs by name, domain, or supported discovery filters. Release gated; see below. | Reads | No |
| `apollo_users_api_profile` | Verify the authenticated Apollo user and workspace context. | Reads | No |
| `apollo_people_match` | Match and enrich a single person from available identifiers. | Reads / enriches | **1 credit per match; reveals may add variable credits.** |
| `apollo_people_bulk_match` | Match and enrich multiple people in one call. | Reads / enriches | **Up to 1 credit per match; reveals may add variable credits.** |
| `apollo_webhook_result_show` | Poll an accepted asynchronous phone or waterfall enrichment request. | Reads | No |
| `apollo_organizations_enrich` | Enrich a single organization. | Reads / enriches | **1 credit when found.** |
| `apollo_organizations_bulk_enrich` | Enrich multiple organizations in one call. | Reads / enriches | **Up to 1 credit per matched company.** |
| `apollo_contacts_create` | Create a contact in the Apollo workspace. | Changes Apollo data | No |
| `apollo_contacts_bulk_create` | Create selected contacts in the Apollo workspace. | Changes Apollo data | No |
| `apollo_contacts_search` | Resolve existing Apollo contact IDs for a reviewed membership change. | Reads | No |
| `apollo_emailer_campaigns_search` | Find outreach sequences by name. | Reads | No |
| `apollo_emailer_campaigns_add_contact_ids` | Add contacts to an outreach sequence. | Changes Apollo data | **Yes — may start outbound depending on sequence settings.** |
| `apollo_emailer_campaigns_remove_or_stop_contact_ids` | Remove or stop contacts in an outreach sequence. | Changes Apollo data | Affects active outreach |
| `apollo_email_accounts_index` | List connected email/sending accounts. | Reads | No |
| `apollo_analytics_sync_report` | Retrieve sales analytics metrics and breakdowns. | Reads | No |

> Some actions (such as enrichment) consume Apollo credits. For per-tool credit costs and the authoritative, up-to-date tool reference, see the [Apollo documentation](https://docs.apollo.io).

### Public skill release gate

The canonical free lookup name is `apollo_organizations_lookup`. It is the default for shallow organization discovery by name, domain, or supported filters and returns lightweight candidate records plus Apollo organization IDs. Use `apollo_mixed_companies_search` only when the user explicitly needs full organization details in the search response; it costs exactly 1 credit when a request returns results and requires confirmation immediately before the call.

Do not publish catalog version `0.2.0` until `apollo_organizations_lookup` is available to the intended public production audience and a read-only shallow-discovery smoke test succeeds in a representative workspace. Availability to a rollout-enabled workspace alone does not satisfy this gate. Until then, the prospect skill must report that free organization lookup is unavailable. It must not silently substitute the paid company-search tool or claim a result that was not verified.

---

## Model Recommendations

For clients where you can choose a model (for example, Claude Code via `/model`):

- **[Fable 5](https://www.anthropic.com/claude/fable) (most capable)** — strongest choice for long, ambiguous, or high-stakes prospecting and multi-step orchestration. Availability depends on the user's Claude plan and client. Tradeoff: higher latency and usage cost.
- **Sonnet (faster)** — good for quick lookups, lightweight enrichment, and rapid iteration. Tradeoff: may need more guidance on complex multi-step workflows.

---

## Safety and Responsible Usage

- **Review prospecting results** before using or exporting them.
- **Follow applicable privacy, marketing, anti-spam, and data-protection laws** in your jurisdiction and your recipients'.
- **Confirm recipients** before adding anyone to an outreach sequence. Depending on your sequence and sending configuration, enrollment may start outbound automatically. Always verify the sequence name, sending account, and enrollment volume before confirming.
- **Be aware of Apollo credit consumption.** Some actions (such as enrichment) consume Apollo credits, and bulk actions scale with volume. This repository's skills are designed to warn and request confirmation before credit-consuming actions. For credit costs, see the [Apollo documentation](https://docs.apollo.io).
- **Avoid bulk or destructive actions** without reviewing their exact scope first.
- **Respect Apollo account permissions and your organization's policies.**

> This section is guidance, not legal advice.

---

## Privacy and Data Handling

- Requests are sent to the Apollo-hosted MCP endpoint (`https://mcp.apollo.io/mcp`).
- The server interacts with Apollo data under your authenticated account and permissions.
- Avoid sending unnecessary sensitive information in prompts.

For Apollo.io's official privacy and security resources:

- **Privacy Policy:** <https://www.apollo.io/privacy-policy>
- **Privacy Center:** <https://www.apollo.io/company/privacy-center>
- **Security:** <https://www.apollo.io/product/security>
- **Trust Center:** <https://trust.apollo.io/>

---

## Troubleshooting

| Symptom | What to check |
|---|---|
| Authentication window does not open | Ensure pop-ups are allowed; re-trigger authentication from your client's MCP/connector settings. |
| Authentication session expired | Re-authenticate (in Claude Code, run `/mcp` → **apollo** → authenticate). |
| Server is not starting | Restart the client after adding/installing; confirm the endpoint URL is exactly `https://mcp.apollo.io/mcp`. |
| Tools do not appear | Confirm the server is enabled and authenticated, and (for Copilot) that chat is in **Agent** mode. |
| A public skill does not appear | Confirm the client installed and discovered the skill files. MCP connectivity alone does not prove skill delivery. |
| A skill reports a required tool is unavailable | Stop that workflow and compare the client's current Apollo `tools/list` response with the tool required by the skill. Do not substitute a paid or state-changing tool. |
| "Permission denied" on an action | Your Apollo.io account may lack the required permission for that action. |
| Credits unavailable | Enrichment and some actions require Apollo credits; confirm your workspace has credits available. |
| Client does not support Streamable HTTP | Use a client that supports the Streamable HTTP transport, or the generic config in [Generic MCP Client Configuration](#generic-mcp-client-configuration). |
| Invalid JSON in config | Validate your `mcp.json` / client config with a JSON linter — a trailing comma or missing brace will prevent the server from loading. |
| Corporate proxy or firewall blocks the endpoint | Ensure `https://mcp.apollo.io` is reachable through your network/proxy allowlist. |

---

## Official MCP Registry

This server is published and **active** in the official [Model Context Protocol Registry](https://registry.modelcontextprotocol.io/).

| Field | Value |
|---|---|
| Registry name | `io.github.apolloio/apollo-mcp` |
| Version | `0.1.1` |
| Transport | Streamable HTTP |
| Endpoint | `https://mcp.apollo.io/mcp` |

> Publication in the official Model Context Protocol Registry is separate from the **curated GitHub MCP Registry** and the VS Code MCP gallery. Being active in the official registry does not automatically make the server discoverable in those curated catalogs.

---

## Development and Contribution

This repository contains the Apollo MCP client configuration, the Claude/Cursor plugin manifests, workflow skills, and the registry metadata. The MCP server itself is hosted by Apollo.io.

Repository layout:

| Path | Purpose |
|---|---|
| `.mcp.json` | Remote MCP server definition (`apollo` → `https://mcp.apollo.io/mcp`). |
| `server.json` | Official MCP Registry metadata (name, version, transport, endpoint). |
| `.claude-plugin/` | Claude Code / Cowork plugin and marketplace manifests. |
| `.cursor-plugin/` | Cursor plugin manifest, declares `./skills` so Cursor loads the workflow skills. |
| `gemini-extension.json` | Gemini CLI extension manifest. |
| `.antigravity-plugin/`, `mcp_config.json` | Antigravity plugin manifest and its remote MCP server definition. |
| `glama.json` | Glama MCP directory metadata. |
| `catalog/skills.json` | Public skill inventory and required Apollo tool contracts. |
| `scripts/validate-skills.mjs` | Dependency-free public skill and release-hygiene validator. |
| `skills/` | Public workflow skills: `onboarding`, `analytics`, `enrich-lead`, `prospect`, `sequence-load`. |
| `.github/workflows/publish-mcp.yml` | CI that publishes `server.json` to the MCP Registry. |

### Validating `server.json`

`server.json` follows the MCP server schema referenced at the top of the file. Publication is automated by the CI workflow (see below), which downloads the official `mcp-publisher` and runs `mcp-publisher publish`.

There is no standalone `validate` command. To check `server.json` locally before pushing, run a dry-run publish with the official CLI:

```bash
mcp-publisher publish --dry-run
```

Contributions are welcome via pull requests. Please keep version metadata consistent across `server.json`, `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `gemini-extension.json`, and `.antigravity-plugin/plugin.json`.

### Validating public skills

Run the dependency-free repository check:

```bash
node scripts/validate-skills.mjs
```

It validates the five-skill inventory, frontmatter, UTF-8 encoding, public-content hygiene, declared tool references, and manifest alignment. The public release does not include an installer, private skills, internal evaluation artifacts, packages, or lockfiles.

---

## Versioning and Releases

- The server version is declared in **`server.json`** (`version: 0.1.1`) and mirrored in the plugin manifests (`.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `gemini-extension.json`, `.antigravity-plugin/plugin.json`).
- On every push to `main` that changes `server.json`, the [`publish-mcp.yml`](.github/workflows/publish-mcp.yml) workflow publishes the new version to the **official Model Context Protocol Registry** (authenticating via GitHub OIDC).
- Keep the version in `server.json` and the plugin manifests aligned before publishing, so the repository and the registry stay in sync.
- Releases are driven by `server.json` changes on `main` — the repository does not cut GitHub Releases or version tags per version.

---

## Security

Please do **not** report security vulnerabilities through public GitHub issues.

Report suspected vulnerabilities privately through the **[Apollo Trust Center](https://trust.apollo.io/)**. See [`SECURITY.md`](SECURITY.md) for the full disclosure process and scope.

---

## Support

| Need | Where to go |
|---|---|
| Apollo product support (data, credits, account, billing) | [Apollo Knowledge Base](https://knowledge.apollo.io/hc/en-us) or [contact Apollo Support](https://www.apollo.io/contact-us) |
| Apollo product documentation | [docs.apollo.io](https://docs.apollo.io) |
| MCP integration bugs (this repository) | Open a GitHub issue on [apolloio/apollo-mcp-plugin](https://github.com/apolloio/apollo-mcp-plugin/issues) |
| Feature requests | Open a GitHub issue on [apolloio/apollo-mcp-plugin](https://github.com/apolloio/apollo-mcp-plugin/issues) |
| Security vulnerabilities | Do not open a public issue — see [Security](#security) |

---

## Credits

- **MCP Server** by [Apollo.io](https://docs.apollo.io/)
- **Plugin specification** by [Anthropic](https://docs.anthropic.com/)

---

## License

MIT — see [LICENSE](LICENSE) for details. Copyright (c) 2025 Apollo.io.
