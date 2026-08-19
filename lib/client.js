window.__ModuleLoader__.load({
  id: 'dsh-model-provider-badge',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    let react = require('react');

    /**
     * 服务依赖（fiber 激活门控）：`slots` 用于注册徽标所在的
     * `conversation.input.right` 插槽。`modelDirectories` 由
     * `@deepseek-ai/dsh-client-ui-model-selection` 提供，属于运行时可选读取，
     * 因此不在 inject 中声明，而在 apply 内用 ctx.get 判断。
     */
    const inject = ['slots'];

    /**
     * 徽标样式：对齐原生模型名称（conversation.input.model 的 trigger 标签）——
     * 13px / weight 500 / line-height 20px / 次要色，超长省略截断。
     */
    const LABEL_STYLE = {
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: 13,
      fontWeight: 500,
      lineHeight: '20px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      minWidth: 0,
      maxWidth: 140
    };

    /**
     * Client 插件主体。
     * @param ctx - client cordis 上下文（slots、modelDirectories 等服务）。
     */
    function apply(ctx) {
      const slots = ctx.get('slots');
      if (slots === undefined) return;

      slots.inject('conversation.input.right', () => slots.register(
        {
          name: 'conversation.input.right',
          id: 'model-provider-badge',
          order: -1000
        },
        (props) => {
          const service = ctx.get('modelDirectories');
          const [provider, setProvider] = react.useState(null);

          react.useEffect(() => {
            // 解析当前会话的共享模型目录（与原生选择器同一实例）。
            let directory = null;
            if (service !== undefined && props.sessionId != null) {
              try {
                directory = service.directoryFor(props.sessionId);
              } catch (err) {
                directory = null;
              }
            }
            if (directory === null) {
              setProvider(null);
              return;
            }
            const store = directory.store;
            // 读取 provider 并订阅，切换模型/提供商会实时更新。
            const update = () => {
              const snap = store.getSnapshot();
              const current = snap == null ? null : snap.current;
              setProvider(current == null ? null : current.provider);
              // 目录空闲时主动加载一次，避免先打开选择器才能看到徽标。
              if (snap != null && snap.status === 'idle') {
                try {
                  directory.load().catch(() => undefined);
                } catch (err) {
                  // noop
                }
              }
            };
            update();
            const stop = store.subscribe(update);
            return () => {
              try {
                stop();
              } catch (err) {
                // noop
              }
            };
          }, [props.sessionId]);

          if (provider == null) return null;
          return react.createElement('span', {
            style: LABEL_STYLE,
            title: provider
          }, provider);
        }
      ));
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});
