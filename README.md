# dsh-model-provider-badge

A **DeepSeek Harness (DSH)** web client plugin that shows the **active model
provider name** in the composer, beside the stock model selector — so when you
use a non-official model you can see at a glance which provider it comes from,
e.g. `opencode-go`.

It is a pure browser-side UI plugin (a `dsh.client` row). It adds a small
read-only badge into the additive `conversation.input.right` seat (bottom-right
of the input, next to the model selector, left of the send button) and reads the
same per-session model directory the stock selector uses, so it stays in sync
when you switch model/provider.

## Requirements

- A DeepSeek Harness install with the Web profile (the browser GUI).
- The stock model-selection plugin `@deepseek-ai/dsh-client-ui-model-selection`
  (it is part of the default Web composition and provides the `modelDirectories`
  client service this badge reads). If that plugin is disabled the badge renders
  nothing rather than erroring.

## What it looks like / where it appears

```
... model selector [ opencode-go ] [ send ]
```

The badge is styled to match the stock model label (13px / weight 500 /
`var(--dsw-alias-label-secondary)`), truncated with an ellipsis beyond 140px,
and its full value is available as a tooltip.

## Package layout

```
dsh-model-provider-badge/
├── package.json          # dsh.client declaration + exports["./client"]
├── lib/
│   ├── index.js          # node half: empty apply() so the host Loader sees the entry
│   ├── client.js         # browser half: window.__ModuleLoader__.load({ id, factory })
│   └── types/            # .d.ts for both halves
├── src/
│   ├── index.ts          # readable node-half source
│   └── client.ts         # readable browser-half source
├── README.md / README.zh.md / LICENSE / .gitignore
```

This mirrors the official DeepSeek Harness client-plugin standard:

- `package.json` declares `"dsh": { "client": { "platform": "web" } }`
  and `exports["./client"]` pointing at the built browser bundle.
- `lib/index.js` provides an empty `apply()` so the package appears as a host
  Loader entry (see the node half of any shipped `dsh-client-ui-*` package).
- `lib/client.js` registers itself with the shell module loader
  (`window.__ModuleLoader__.load({ id, factory })`, `id` = package name) and
  exports a Cordis plugin `{ inject: ["slots"], apply }`.
- The plugin is mounted by adding a row to the Web composition (see below).

## Install on another machine (e.g. macOS)

### 1. Package it

```bash
cd dsh-model-provider-badge
npm pack
# -> dsh-model-provider-badge-0.1.0.tgz
```

Transfer the tarball (plus this folder as the source) to the target machine.

### 2. Make the package resolvable by the DSH Loader

The web client-modules node half resolves plugin packages by name from the DSH
install (`require.resolve('<name>/package.json')` from the web-app anchor). So
the package must live in the `node_modules` reachable from your DSH web app.

Recommended (npm/pnpm-based install):

```bash
# from the directory that owns the DSH web app installation,
# or the repo root if you run DSH from the deepseek-harness source tree:
npm install ./path/to/dsh-model-provider-badge-0.1.0.tgz
```

If you run DSH as a pnpm global CLI, install the tarball into the install that
`@deepseek-ai/dsh-web-app` resolves from, or add it as a `dependencies` entry of
`@deepseek-ai/dsh-web-app` and re-run your package manager's install.

### 3. Add the plugin row to the Web composition

Append a `dsh.client` browser-roster row. The profile's own patch file is
`$DSH_HOME/cordis.patch.yml` (see also the `cordis.patch.yml` that ships inside
`@deepseek-ai/dsh-web-app` for the reference format). For example:

```yaml
# $DSH_HOME/cordis.patch.yml
- insert:
    - id: model-provider-badge
      name: 'dsh-model-provider-badge'
```

If your environment composes a different surface file, add the same row there.
The `id` is the plugin's composition id; `name` is the installed package name.

### 4. Restart DSH (Web profile)

New plugin packages are only picked up on a fresh scan, so restart the process,
then open the GUI. You should see the provider badge beside the model selector.

> The first time you add *any* new browser plugin you may be asked to approve
> the newly registered Client package in the UI.

## Uninstall

- Remove the `model-provider-badge` row from `cordis.patch.yml`.
- Remove the package from the install (`npm uninstall dsh-model-provider-badge`).
- Restart.

## Behavior details

- Reads `ctx.modelDirectories.directoryFor(sessionId).store` and displays
  `current.provider` (e.g. `opencode-go`).
- Subscribes to the directory store, so it updates when you change model/provider
  in the stock selector.
- Loads the directory if it is idle, so the badge appears without you opening the
  selector first.
- Works in normal (non-addressed) sessions. For addressed subagent sessions the
  directory is unavailable and the badge renders nothing.

## Build from source

`lib/*` is committed and is what actually loads, so no build step is required to
install. To regenerate the bundle you need the DeepSeek Harness monorepo toolchain
(`tsdown` with the client-plugin external format that emits
`window.__ModuleLoader__.load`); mirror the packaging of a shipped
`@deepseek-ai/dsh-client-ui-*` package:

```bash
pnpm install
pnpm build   # tsdown -> lib/client.js, lib/index.js
```

## License

MIT
