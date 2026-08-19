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
├── package.json          # dsh.client + dsh.bundle.patch 声明 + exports["./client"]
├── cordis.patch.yml      # dsh.bundle.patch 层：安装时自动插入插件行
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

- `package.json` 声明 `"dsh": { "client": { "platform": "web" }, "bundle": { "patch": "./cordis.patch.yml" } }`
  以及指向浏览器产物的 `exports["./client"]`。
- `cordis.patch.yml` 是 `dsh.bundle.patch` 层：官方 CLI 会把该包加入 profile 的 bundle 栈，启动时由本 patch 插入插件行——无需手动编辑任何 profile。
- `lib/index.js` 提供空 `apply()`，使该包能作为宿主 Loader 条目出现（参考任意 `dsh-client-ui-*` 包的节点端）。
- `lib/client.js` 通过 `window.__ModuleLoader__.load({ id, factory })` 注册（`id` = 包名），并导出 Cordis 插件 `{ inject: ["slots"], apply }`。

## 安装 / 使用（另一台电脑同样适用）

前置要求：DSH 已安装（`dsh web` 可启动），Node.js ≥ 20，pnpm ≥ 10。

### 方式一：本地 tarball（无需发布）

在包目录打包：

```sh
cd dsh-model-provider-badge
pnpm pack
```

得到 `dsh-model-provider-badge-0.1.0.tgz`，复制到目标电脑后安装：

```sh
dsh plugin --profile web add ./dsh-model-provider-badge-0.1.0.tgz
```

### 方式二：发布到 npm 后安装

```sh
cd dsh-model-provider-badge
pnpm publish
dsh plugin --profile web add dsh-model-provider-badge
```

### 方式三：Git 仓库

```sh
dsh plugin --profile web add git+https://github.com/<you>/dsh-model-provider-badge.git
```

> 安装完成后**重启 dsh web 进程**，新的 client bundle 才会进入页面启动清单（`window.__DSH_BOOT__`）。
> 首次添加新浏览器插件时，首次会话可能在界面中需要批准该 Client 包。

## 卸载

```sh
dsh plugin --profile web remove dsh-model-provider-badge
```

然后重启 dsh web 进程。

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
