/*!
 * dsh-model-provider-badge — built browser bundle.
 *
 * This is the artifact the web client-modules node half serves at
 * /plugins/dsh-model-provider-badge/client.js. It must register the package
 * with the shell module loader via `window.__ModuleLoader__.load` and export
 * a Cordis plugin (`{ inject, apply }`). Regenerate from src/ with the DSH
 * monorepo toolchain (`pnpm build` / tsdown client-plugin format); the
 * committed bundle below is kept in sync and is what actually loads.
 */
window.__ModuleLoader__.load({
  id: "dsh-model-provider-badge",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    let react = require("react");

    function apply(ctx) {
      const slots = ctx.get("slots");
      if (slots === void 0) return;
      slots.inject("conversation.input.right", () => slots.register(
        {
          name: "conversation.input.right",
          id: "model-provider-badge",
          order: -1000
        },
        (props) => {
          const service = ctx.get("modelDirectories");
          const [provider, setProvider] = react.useState(null);
          react.useEffect(() => {
            let directory = null;
            if (service !== void 0 && props.sessionId != null) {
              try {
                directory = service.directoryFor(props.sessionId);
              } catch (e) {
                directory = null;
              }
            }
            if (directory === null) {
              setProvider(null);
              return;
            }
            const store = directory.store;
            const update = () => {
              const snap = store.getSnapshot();
              const current = snap == null ? null : snap.current;
              setProvider(current == null ? null : current.provider);
              if (snap != null && snap.status === "idle") {
                try {
                  directory.load().catch(() => void 0);
                } catch (e) {
                  /* noop */
                }
              }
            };
            update();
            const stop = store.subscribe(update);
            return () => {
              try {
                stop();
              } catch (e) {
                /* noop */
              }
            };
          }, [props.sessionId]);

          if (provider == null) return null;
          return react.createElement(
            "span",
            {
              style: {
                color: "var(--dsw-alias-label-secondary)",
                fontSize: 13,
                fontWeight: 500,
                lineHeight: "20px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
                maxWidth: 140
              },
              title: provider
            },
            provider
          );
        }
      ));
    }

    var inject = ["slots"];
    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});
