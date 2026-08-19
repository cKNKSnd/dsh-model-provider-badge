/**
 * dsh-model-provider-badge — browser half source.
 *
 * Registers a small read-only badge into the additive `conversation.input.right`
 * seat (bottom-right of the composer, beside the stock model selector). It shows
 * the active provider id for the current session, styled like the stock model
 * label, and updates live when the user changes model/provider.
 *
 * Data comes from the `modelDirectories` client service (owned by
 * `@deepseek-ai/dsh-client-ui-model-selection`): `directoryFor(sessionId)`
 * returns the shared per-session directory whose `store` carries `current`
 * (provider / model / reasoningEffort). If the service is absent (that plugin is
 * not mounted) the badge renders nothing.
 */
import * as React from "react";

export const inject = ["slots"];

const LABEL_STYLE: React.CSSProperties = {
  color: "var(--dsw-alias-label-secondary)",
  fontSize: 13,
  fontWeight: 500,
  lineHeight: "20px",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  minWidth: 0,
  maxWidth: 140,
};

export function apply(ctx: any) {
  const slots = ctx.get("slots");
  if (slots === undefined) return;

  slots.inject(
    "conversation.input.right",
    () =>
      slots.register(
        { name: "conversation.input.right", id: "model-provider-badge", order: -1000 },
        (props: any) => {
          const service = ctx.get("modelDirectories");
          const [provider, setProvider] = React.useState<string | null>(null);

          React.useEffect(() => {
            let directory: any = null;
            if (service !== undefined && props.sessionId != null) {
              try {
                directory = service.directoryFor(props.sessionId);
              } catch {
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
                  directory.load().catch(() => undefined);
                } catch {
                  /* noop */
                }
              }
            };
            update();
            const stop = store.subscribe(update);
            return () => {
              try {
                stop();
              } catch {
                /* noop */
              }
            };
          }, [props.sessionId]);

          if (provider == null) return null;
          return React.createElement("span", { style: LABEL_STYLE, title: provider }, provider);
        },
      ),
  );
}
