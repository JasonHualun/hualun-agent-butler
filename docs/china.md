# 国内 Agent 接入手册

先问用户平时从哪里开始工作。若用户说「用的是 DeepSeek、通义、GLM 或豆包」，还要确认打开的是哪个应用，或终端输入什么命令。会话跟着实际执行任务的工具登记，模型名称只作属性。例如在 CodeBuddy 中换模型，仍从 CodeBuddy 找这条会话。不要按模型名猜命令、读取密钥或推断额度。

## 第一步　发现入口

按 [单机版](quickstart.md) 选择用户允许的目录和命令。用下列参数替换命令示例里的 `codex claude`，只保留用户点名的工具。

```text
qwen kimi codebuddy traecli qodercn dsh
```

`node src/report.cjs --list` 可离线查看支持的名称。报告只查 PATH，桌面应用、IDE 插件、远程开发容器和别名可能查不到。反过来，同名程序也可能是其他工具。未核对身份前不执行。以下操作供宿主适配时参考，不由报告自动运行。

## 第二步　恢复一条测试会话

沿用 [会话索引与授权约定](adapters.md)。先用隔离项目和虚构任务。核对用户实际版本和配置档案，取得启动许可后由用户在原应用选会话。下表的 ID 必须来自该项目已确认的索引，启动时用参数数组，禁止拼接命令或附带新提示词。只核对目标时不要发送消息。

| 工具与官方依据 | 选会话与续聊 | 单独要测的情况 |
| --- | --- | --- |
| [通义 Qwen Code](https://qwenlm.github.io/qwen-code-docs/en/users/features/headless/) | 交互终端用 `qwen --resume`，已知 ID 用 `qwen --resume <id>` | 有同名会话时按 ID 核对。不要添加 -p 做探测，它会提交任务 |
| [月之暗面 Kimi Code CLI](https://moonshotai.github.io/kimi-cli/en/guides/sessions.html) | 交互模式用 `kimi --session`，核对存在后用 `kimi --session <id>` | ID 缺失可能新建会话。先核实存在，不能凭进程成功启动判定已续聊 |
| [腾讯 CodeBuddy Code](https://www.codebuddy.cn/docs/cli/common-workflows) | 用 `codebuddy --resume` 选择，指定时用 `codebuddy --resume <id>` | 两个 Git 工作树各建测试会话，核对实际工作目录和权限。不把 --continue 当作指定恢复 |
| [字节 TRAE CLI](https://docs.trae.cn/cli_basic-usage) | 用 `traecli resume` 打开当前目录选择器 | 在另一目录测试列表隔离。不要默认加 --all 扩大范围，也不要用 --last 自动认领 |
| [阿里 Qoder CLI CN](https://docs.qoder.cn/cli/sessions) | 用 `qodercn --resume` 选择，指定时用 `qodercn -r <id>` | 分支后记录新 ID，保留原会话。[原通义灵码](https://help.aliyun.com/zh/lingma/introduction-of-lingma) 的 IDE 用户需另查实际入口，不能假定装了 CLI |
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/cli/README.md) | 先确认 dsh 对应的应用与 profile。仅在已安装且支持该参数的 tui 档案中用 `dsh --profile tui --resume <id>` | --resume 属于终端应用。只有桌面或 Web 档案时回原界面，不启动额外服务。不同档案的同名会话不能合并 |

## 第三步　只有图形界面时

- [TRAE IDE](https://docs.trae.cn/ide_chat) 在主对话面板搜索历史对话，选中该项目的测试会话。侧边对话单列为子会话。找不到稳定 ID 时保存本地别名，点击时提示用户回原界面选择。不要用回退来验证续聊，回退可能改动文件。
- [腾讯 WorkBuddy](https://www.codebuddy.cn/docs/workbuddy/Task-Management) 从任务管理查看分组、关联文件夹和任务状态。先选择测试任务，再在原任务中继续。分组可以没有关联目录，此时留在待关联列表。即使能用 CodeBuddy 打开工作空间，也不能据此判定会话已移交。

没有经用户允许的结构化接口时，在私有项目表登记「来源、项目代号、任务代号、状态、观察时间、手动」即可。刷新不代表重新观测。查询、续聊、暂停、改派分别验收，手动可恢复只记为「原工具手动」，不要显示自动控制按钮。

## 第四步　检查接班

在测试项目中让 A 领取 t1，暂停 A 的新任务后派 t2。只有接入 [派活入口](routing.md) 且 B 能保持原权限时才允许改派。比如 A 是 Qwen，B 是 Kimi，不能把 Qwen 的会话 ID 交给 Kimi 恢复。要继续 t1，先取得停点与交接摘要批准。原应用独立发起的工作单列「未接管」。
