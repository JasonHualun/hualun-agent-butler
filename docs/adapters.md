# 把会话接到正确项目

国内 CLI、TRAE IDE 和 WorkBuddy 见 [国内 Agent 接入手册](china.md)。

先列出每种来源的版本、许可目录、会话索引、运行事件、续聊方式、能否约束工具。逐项记为「已实测 / 仅发现 / 不支持」。只在用户授权的机器上执行，用当地帮助核对下列入口。首次启动可能写配置或联网，未经同意只检查可执行文件。不要把厂商原始输出贴进日志或报告。

## 统一一份本机索引

每行存 source、projectId、localSessionId、updatedAt、state、archived、resumeSupported。以来源、用户配置档案代号和会话 ID 联合去重。真实目录、原始 ID 和续聊参数留在本机私有映射，不进入设备快照。接口如果可能返回标题、预览或正文，先查能否关掉。无纯元数据入口时，默认只做手动选择，不悄悄读取原始历史。得到单独授权后才可用本机过滤器提取必要字段。

1. 用用户选定目录的 realpath 和卷、目录标识关联项目。没有可靠目录就放入「待关联」。不要用仓库名、会话标题或路径后缀猜。
2. 在隔离项目创建一条无隐私的测试会话，记下当地 ID。刷新后该项目增加一项，其他同名目录不变。工具退出后缺少运行事件就回到 unknown。
3. 续聊前核对项目身份、配置档案、会话归属与当前执行状态；只对原工具开放原生续聊。换模型读 [交接流程](routing.md)。命令用固定程序和参数数组，工作目录单独传入，不拼 shell 命令。

## Codex

参考 [App Server 协议](https://developers.openai.com/codex/app-server/)。先核对 `codex app-server --help` 和安装版协议。优先用工作台已有连接，避免启动第二个服务。

- 经授权建立本地 stdio 连接，按该版协议完成 initialize 和 initialized。通过 thread/list 按项目 cwd 过滤，逐页传 cursor，分别处理活动和归档来源。确认响应字段后将 id、cwd、updatedAt 和 status 映射到索引。不要转发 preview 或 name。若协议不能限制敏感字段，遵守上面的授权要求。
- 订阅运行事件并在断线后重查。已加载线程不等于正在执行。仅在确认续聊后发 thread/resume，核对返回 ID，再由用户决定是否提交新一轮。读取列表不发送 turn/start。
- 验收两页索引、归档切换、断线、目录改名。只支持 CLI 时核对 `codex resume --help`，由用户选择会话，不自动选最新。

## Claude Code

参考 [CLI 参数](https://code.claude.com/docs/en/cli-reference)。先核对 `claude --help`。有宿主索引时用其项目过滤和 ID。仅有 CLI 时让用户在目标目录用 `claude --resume` 选择测试会话，确认后登记 ID。不要自行遍历用户目录的对话文件。

- 原生续聊用参数数组 `["--resume", verifiedId]`，只接受已登记且格式验证过的 ID。名称可能重复，不能用来自动关联。不要用最近一次会话代替指定会话。
- 验收同名会话和已移走的原目录。没有可靠事件就只展示「可续聊 / 状态未知」。不能以进程存在推断某个会话正在工作。

## Gemini CLI

参考 [Session management](https://geminicli.com/docs/cli/session-management/)。核对 `gemini --help`。用户可在目标目录用 `gemini --list-sessions` 查看当前项目会话；输出可能含提示词，由用户本地查看并只登记所选 ID。

- 在该版支持时用 `["--resume", verifiedId]`。若只有列表序号，刷新列表后可能变化，改为用户在 /resume 中确认。不要缓存序号跨次复用。
- 验收两个项目的首条会话都能正确区分。若输出格式变化或 ID 缺失，停止自动匹配。未经用户授权不启动交互式模型做版本探测。

## 其他工作台

插件先注册一个空视图，选中项目后调用宿主已有的列表接口。若宿主只能打开网页，就让它打开本地报告。记录每种启动方式能否经过同一个派活函数。不能拦截的入口在页面明确标出来。没有插件接口也可交付只读版。
