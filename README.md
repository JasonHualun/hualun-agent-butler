# Hualun Agent Butler · 花伦 AI 管家

[English](README.en.md) · [给 Agent 的搭建说明](SKILL.md) · [八项功能](docs/modules.md) · [多机设计](docs/machines.md)

**把这个仓库交给你的编程 Agent，让它在你自己的电脑上搭一套多 Agent 管家。**

两台电脑都在做同一个项目。哪台还在跑任务？上次讨论停在哪？如果暂停一个模型，下一件工作交给谁？管家把这些信息放到一起，执行前让你看清会影响哪台电脑、哪个项目。

这套方法来自 Herdr 上的实践。可以做成 DeepSeek Harness 等工作台的插件，也可以做成只在本机打开的网页。使用前不需要安装 Herdr。

## 复制这段给你的 Agent

> 请读 https://github.com/JasonHualun/hualun-agent-butler 的 SKILL.md 和它引用的文档，帮我搭建 AI 管家。先问我想管哪些电脑、项目和 Agent，检查已有工具和权限。能嵌入工作台就做插件，否则做本地网页。先用虚构数据演示，再接入一个我指定的真实项目，只读验收。多台电脑先用脱敏快照汇总。安装、联网传输本机数据、修改配置、启停任务和接班前分别征得我同意。做完逐项展示证据和不支持的能力。

如果 Agent 不能访问 GitHub，下载本仓库的 ZIP，解压后让它从本地读取 SKILL.md。

## 我用的工具怎么接？

- [国内工具接入手册](docs/china.md) 涵盖 Qwen Code、Kimi Code CLI、腾讯 CodeBuddy Code、TRAE CLI、Qoder CLI CN 和 DeepSeek Harness，另有 TRAE IDE 与 WorkBuddy 的手动接入步骤。
- [其他终端工具](docs/adapters.md) 涵盖 Codex、Claude Code 和 Gemini CLI。

用 `node src/report.cjs --list` 查看可探测的命令。检测入口不会启动模型。会话恢复和任务控制需在原工具中另行验证。

## 现在能做什么？

| 直接运行 | 能核对的结果 |
| --- | --- |
| [单机只读版](docs/quickstart.md) | 指定项目的 Git 改动状态、常见规则文件名、指定 Agent 的命令入口 |
| [离线快照](docs/machines.md) | 导入多台设备的 JSON，区分同名项目、拒绝冲突和旧版本覆盖 |
| [派活参考库](docs/routing.md) | 新任务换人、能力不符时拒绝、持久化去重和丢失回执保护。需接入自己的执行器 |

已有 Node.js 22.13+ 可直接生成报告。先读 [运行和清理方法](docs/quickstart.md)。报告只反映采集时刻，图中使用虚构数据。

![单机报告与设备快照](docs/preview.png)

## 一分钟体验

下载后用浏览器打开 [examples/index.html](examples/index.html)。无需安装、联网或提供账号。八项功能各有一页，电脑、项目和任务都是虚构的，刷新即可重置。

![八项功能的演示网页](docs/demo.png)

1. 在「项目」里找到两台电脑上的同名项目「演示站」，点「详情」看它的任务、对话和后台。
2. 在「Agent」里暂停设备 A 的 Alpha。确认前先看清新任务会交给谁，手上的工作仍由它做完。
3. 在「后台」点「批量暂停」。正在运行、原本就暂停和归属不明的任务会跳过，恢复时只恢复刚才暂停的。
4. 模拟设备 B 断线，它的按钮会停用，只显示上次状态。

所有改动都先弹出影响预览，取消就什么都不改。

## 想搭到哪一步？

| 目标 | 从这里开始 | 验收结果 |
| --- | --- | --- |
| 单机网页或插件 | [接入步骤](docs/build.md) | 能从一个真实项目看到来源和更新时间 |
| 管理多台电脑 | [多机方案](docs/machines.md) | 同名不串机，离线不误控，断线可核对 |
| 自选功能 | [模块施工说明](docs/modules.md) | 项目、Agent、上下文、后台、技能与工具、记忆、额度、回收 |
| 验证成果 | [验收清单](docs/acceptance.md) | 区分模拟通过、实机通过和未支持 |

继续搭建可读 [Codex、Claude Code 和 Gemini CLI 接入](docs/adapters.md)、[八个模块逐项实现](docs/implementation.md) 和 [验证记录](docs/verification.md)。真实会话接入、后台启停、权限执行和跨机通信需要按宿主实现。这里没有可直接安装的 Herdr 或 DeepSeek Harness 插件，也没有远程控制服务。

## 使用许可

[PolyForm Noncommercial 1.0.0](LICENSE) · 公开源码，允许非商业使用和修改。再分发请附许可和必要声明。商业使用须另获授权。
