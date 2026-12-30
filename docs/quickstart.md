# 先跑通一台电脑

下载并解压仓库，进入含 README.md 的目录。只需已有的 Node.js 22.13+（本次验证使用 22.23.3），不需要 npm install。没有 Node 时可先打开 [离线演示](../examples/index.html)。测试 Git 部分需要 Git。路由示例依赖 node:sqlite，部分版本会给出实验性提示。

## 从一个可信的项目开始

先确认用户允许检查项目和哪些命令。以下以当前仓库、Codex 和 Claude 为例。只在用户信任的目录和 PATH 下运行，Git 状态查询可能调用仓库自己配置的过滤器。不要对陌生项目自动执行。选择仓库外的私有输出位置，别提交生成的文件。

macOS / Linux，在同一个终端执行：

```sh
out="$(mktemp -d)" && node src/report.cjs . codex claude > "$out/report.html" && printf '%s\n' "$out/report.html"
```

Windows PowerShell：

```powershell
$out = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $out | Out-Null
node src/report.cjs . codex claude | Set-Content -Encoding utf8 (Join-Path $out report.html)
if ($LASTEXITCODE -eq 0) { Join-Path $out report.html }
```

把点号改成加引号的项目根目录即可看其他项目。运行 `node src/report.cjs --list` 查看可选名称。例如只查通义和 Kimi，把 `codex claude` 换成 `qwen kimi`，省略全部就不查。详见 [国内工具接入](china.md)。用浏览器打开打印的文件。网页无服务端，不联网，不会执行这些 Agent。核对三项：

1. 在同一项目运行 `git status --porcelain=v1 --ignore-submodules=all`，只比对是否有输出。报告仅认根目录 .git，查询失败显示未知。新文件所在目录若被忽略不会计入改动。
2. 对照终端的命令查找结果。这里只检查 PATH 里的文件，不代表账号可用，也不检测 shell 别名。
3. 对照根目录 AGENTS.md、CLAUDE.md、GEMINI.md 的普通文件名。不会递归找规则，不判断规则已加载。

点击「导入 JSON」，选 [示例快照](../examples/snapshot.json)。再次导入应跳过，刷新清除。快照与上方项目独立；不要把示例设备当作实机。报告保存采集时刻的状态，刷新不会重新采集。重跑命令才会更新。关掉页面即停止，移除生成的报告和空输出目录即可。未改工作台、调度器或系统配置。

![虚构数据的单机看板](preview.png)

## 从报告变成常用管家

把报告当作第一项验收。之后按 [宿主接入](adapters.md) 查真实来源，按 [模块施工](implementation.md) 补用户所需功能。先做一个能从原工具核对的会话或任务，再做 [派活接班](routing.md)。已有工作台复用其存储和权限。没有可调用接口的来源停在只读或手动导入，禁止伪造在线状态。

在仓库根目录运行 `node --test tests/*.cjs`。不支持通配符的终端可用 `node --test tests/core.cjs tests/demo.cjs`。测试只创建隔离样本，不调用真实模型。
