# Hualun Agent Butler

[简体中文](README.md) · [Agent instructions](SKILL.md) · [License](LICENSE)

Give your coding agent a guide to building a personal dashboard for multiple AI agents across one or more computers. Inspired by a Herdr implementation. No Herdr installation is required.

## Paste into your coding agent

> Read https://github.com/JasonHualun/hualun-agent-butler starting with SKILL.md and its linked Chinese guides. Work in my language. Confirm the machines, projects and agents in scope. Check the installed workbench's extension capabilities. Build a plugin if supported or a local web dashboard otherwise. Start with simulated data, then verify one real project in read-only mode. For multiple computers, begin with manually transferred, redacted snapshots. Ask before installing anything, transferring data, changing settings, controlling jobs or handing off sessions. Report what actually worked and how to undo changes.

## Try the offline demo

Download the repository and open [examples/index.html](examples/index.html) in a browser. The Chinese demo uses fictional data. Pause the first task on A and check B stays unchanged. Simulate a disconnect to disable controls. Switch agents and assign a test task to see that existing work stays with its owner. Refresh to reset. Optional tests run with `node --test tests/demo.cjs`.

## Build your own

- [Integration](docs/build.md) covers workbench plugins and local web apps.
- [Eight modules](docs/modules.md) cover projects, agents, sessions, background jobs, skills and tools, memory, usage and recovery.
- [Multiple machines](docs/machines.md) covers offline snapshots, device identity, permissions, stale data and retries.
- [Acceptance checks](docs/acceptance.md) separate simulated behavior from verified integrations.

The repository contains instructions and a simulation. Real adapters, remote control and workbench plugins require local implementation.

Published under [PolyForm Noncommercial 1.0.0](LICENSE). Include the license and required notices when redistributing. Commercial use requires separate permission.
