# dsh-model-provider-badge

**DeepSeek Harness（DSH）** 的 Web 客户端插件：在输入框中原版模型选择器旁边显示**当前模型提供商名称**，方便你在使用非官方模型时一眼看出它来自哪个提供商（例如 `opencode-go`）。

这是一个纯浏览器端的 UI 插件（`dsh.client` 行）。它把一个小型只读徽标注入到附加式槽位 `conversation.input.right`（输入框右下角、模型选择器旁、发送按钮左侧），并读取与原生选择器相同的“会话级模型目录”，因此在切换模型/提供商时会实时同步。

## 依赖

- 已安装带 Web 界面（浏览端 GUI）的 DeepSeek Harness。
- 原生模型选择插件 `@deepseek-ai/dsh-client-ui-model-selection`（默认 Web 组合自带，它提供本插件读取的 `modelDirectories` 客户端服务）。若该插件被禁用，徽标不显示也不会报错。

## 显示位置与效果

```
... 模型选择器 [ opencode-go ] [ 发送 ]
```

徽标样式对齐原生模型名称（13px / 字重 500 / `var(--dsw-alias-label-secondary)`），超过 140px 省略，鼠标悬停可看到完整值。

## 目录结构

```
dsh-model-provider-badge/
├── package.json          # dsh.client 声明 + exports["./client"]
├── lib/
│   ├── index.js          # 节点端：空 apply()，让宿主 Loader 能识别该条目
│   ├── client.js         # 浏览器端：window.__ModuleLoader__.load({ id, factory })
│   └── types/            # 两端 .d.ts
├── src/
│   ├── index.ts          # 节点端可读源码
│   └── client.ts         # 浏览器端可读源码
├── README.md / README.zh.md / LICENSE / .gitignore
```

遵循 DeepSeek Harness 官方客户端插件标准：

- `package.json` 声明 `"dsh": { "client": { "platform": "web" } }` 以及指向浏览器产物的 `exports["./client"]`。
- `lib/index.js` 提供空 `apply()`，使该包能作为宿主 Loader 条目出现（参考任意 `dsh-client-ui-*` 包的节点端）。
- `lib/client.js` 通过 `window.__ModuleLoader__.load({ id, factory })` 注册（`id` = 包名），并导出 Cordis 插件 `{ inject: ["slots"], apply }`。
- 通过向 Web 组合添加一行挂载（见下文）。

## 在另一台机器（例如 macOS）上安装

### 1. 打包

```bash
cd dsh-model-provider-badge
npm pack
# -> dsh-model-provider-badge-0.1.0.tgz
```

把 tarball（以及整个源码文件夹）拷贝到目标机器。

### 2. 让 DSH Loader 能解析该包

Web 端 client-modules 节点端会按包名从 DSH 安装目录解析插件包
（从 web-app 锚点执行 `require.resolve('<包名>/package.json')`）。因此该包必须位于你 DSH Web 应用可达的 `node_modules` 中。

推荐方式（npm/pnpm 安装）：

```bash
# 在 DSH Web 应用安装所在目录，或从 deepseek-harness 源码树运行时在仓库根目录：
npm install ./path/to/dsh-model-provider-badge-0.1.0.tgz
```

如果 DSH 是 pnpm 全局 CLI 安装，请把 tarball 安装到 `@deepseek-ai/dsh-web-app` 可解析的安装目录，或把该包加入 `@deepseek-ai/dsh-web-app` 的 `dependencies` 后重新执行安装。

### 3. 在 Web 组合中添加插件行

追加一行 `dsh.client`（浏览器名册）行。profile 自己的补丁文件是 `$DSH_HOME/cordis.patch.yml`（参考 `@deepseek-ai/dsh-web-app` 内置的 `cordis.patch.yml` 格式）。例如：

```yaml
# $DSH_HOME/cordis.patch.yml
- insert:
    - id: model-provider-badge
      name: 'dsh-model-provider-badge'
```

如果你用别的配置文件组合，就把同一行加入对应文件。`id` 是组合里的插件 id，`name` 是已安装的包名。

### 4. 重启 DSH（Web profile）

新增插件包只会在重新扫描时被识别，所以重启进程后打开 GUI，应能在模型选择器旁看到提供商徽标。

> 首次添加任何新浏览器插件时，可能在界面中需要批准该 Client 包。

## 卸载

- 从 `cordis.patch.yml` 移除 `model-provider-badge` 行。
- 从安装中移除该包（`npm uninstall dsh-model-provider-badge`）。
- 重启。

## 行为细节

- 读取 `ctx.modelDirectories.directoryFor(sessionId).store`，显示 `current.provider`（例如 `opencode-go`）。
- 订阅目录 store，因此在原生选择器中切换模型/提供商会实时更新。
- 目录为空时自动加载，无需先打开选择器即可显示徽标。
- 仅适用于普通（非寻址）会话；寻址子代理会话的目录不可用，此时徽标不显示。

## 从源码构建

`lib/*` 已提交且是实际加载的产物，因此安装无需构建。若要重新生成 bundle，需使用 DeepSeek Harness 仓库工具链（`tsdown` 的客户端插件外部格式，输出 `window.__ModuleLoader__.load`）；参考任一 `@deepseek-ai/dsh-client-ui-*` 包的打包方式：

```bash
pnpm install
pnpm build   # tsdown -> lib/client.js, lib/index.js
```

## License

MIT
