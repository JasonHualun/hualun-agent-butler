# Hualun Agent Butler

[简体中文](README.md) · [Agent instructions](SKILL.md) · [License](LICENSE)

Give your coding agent a guide to building a personal dashboard for multiple AI agents across one or more computers. Inspired by a Herdr implementation. No Herdr installation is required.

## Paste into your coding agent

> Read https://github.com/JasonHualun/hualun-agent-butler starting with SKILL.md and its linked Chinese guides. Work in my language. Confirm the machines, projects and agents in scope. Check the installed workbench's extension capabilities. Build a plugin if supported or a local web dashboard otherwise. Start with simulated data, then verify one real project in read-only mode. For multiple computers, begin with manually transferred, redacted snapshots. Ask before installing anything, transferring data, changing settings, controlling jobs or handing off sessions. Report what actually worked and how to undo changes.

## Choose an integration

The [China integration guide](docs/china.md) covers Qwen Code, Kimi Code CLI, Tencent CodeBuddy Code, TRAE CLI, Qoder CLI CN and DeepSeek Harness, plus manual workflows for TRAE IDE and WorkBuddy. Run `node src/report.cjs --list` to list supported CLI names. PATH discovery does not verify session access or control.

## What runs today

- [Read-only local report](docs/quickstart.md) for a trusted Git project, root rule filenames and selected CLI entries on PATH. Requires Node.js 22.13+. No package install or server. Regenerate to refresh.
- [Offline snapshot viewer](docs/machines.md) with per-device version and reference checks. Import [fictional data](examples/snapshot.json) in the generated report.
- [Routing library](docs/routing.md) with capability checks, durable SQLite claims and duplicate suppression. Supply your own trusted runner and enforce permissions there.

![Local report with fictional data](docs/preview.png)

## Try the offline demo

Download the repository and open [examples/index.html](examples/index.html) in a browser. The Chinese demo has one page for each of the eight modules and uses fictional data. Every change shows its impact before you confirm. Pause Alpha on device A to see who picks up new work while Alpha finishes its current task. Bulk pause jobs and check that running, already paused and unowned jobs are skipped. Simulate a disconnect to disable controls. Refresh to reset. Optional tests run with `node --test tests/demo.cjs`.

![Demo dashboard with eight modules](docs/demo.png)

## Build your own

- [Integration](docs/build.md) covers workbench plugins and local web apps.
- [Eight modules](docs/modules.md) cover projects, agents, sessions, background jobs, skills and tools, memory, usage and recovery.
- [Multiple machines](docs/machines.md) covers offline snapshots, device identity, permissions, stale data and retries.
- [Acceptance checks](docs/acceptance.md) separate simulated behavior from verified integrations.

See [Codex, Claude Code and Gemini CLI integration](docs/adapters.md), [implementation steps](docs/implementation.md) and [test coverage](docs/verification.md). Run `node --test tests/core.cjs tests/demo.cjs`. Live session adapters, workbench plugins, remote control and real model launches require local implementation.

Published under [PolyForm Noncommercial 1.0.0](LICENSE). Include the license and required notices when redistributing. Commercial use requires separate permission.
