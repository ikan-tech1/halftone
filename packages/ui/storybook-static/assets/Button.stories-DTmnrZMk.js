import { n, t as r } from './Button-C2dhS7Sh.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
var i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y;
e(() => {
  n(),
    (i = t()),
    ({ expect: a, fn: o, userEvent: s, within: c } = __STORYBOOK_MODULE_TEST__),
    (l = { title: `Primitives/Button`, component: r, args: { onClick: o() } }),
    (u = { args: { children: `Play` } }),
    (d = { args: { variant: `secondary`, children: `Add to queue` } }),
    (f = { args: { variant: `ghost`, children: `Why am I hearing this?` } }),
    (p = { args: { variant: `editorial`, children: `More like this.` } }),
    (m = { args: { variant: `machine`, children: `ASK THE DJ` } }),
    (h = { args: { variant: `destructive`, children: `Remove account` } }),
    (g = { args: { children: `Loading…`, loading: !0 } }),
    (_ = {
      render: () =>
        (0, i.jsxs)(`div`, {
          style: { display: `flex`, gap: 12, alignItems: `center` },
          children: [
            (0, i.jsx)(r, { size: `sm`, children: `Small` }),
            (0, i.jsx)(r, { size: `md`, children: `Medium` }),
            (0, i.jsx)(r, { size: `lg`, children: `Large` }),
          ],
        }),
    }),
    (v = {
      args: { children: `Click me` },
      play: async ({ canvasElement: e, args: t }) => {
        const n = await c(e).findByRole(`button`, { name: /click me/i });
        await s.click(n), await a(t.onClick).toHaveBeenCalled();
      },
    }),
    (u.parameters = {
      ...u.parameters,
      docs: {
        ...u.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    children: 'Play'
  }
}`,
          ...u.parameters?.docs?.source,
        },
      },
    }),
    (d.parameters = {
      ...d.parameters,
      docs: {
        ...d.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    variant: 'secondary',
    children: 'Add to queue'
  }
}`,
          ...d.parameters?.docs?.source,
        },
      },
    }),
    (f.parameters = {
      ...f.parameters,
      docs: {
        ...f.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    variant: 'ghost',
    children: 'Why am I hearing this?'
  }
}`,
          ...f.parameters?.docs?.source,
        },
      },
    }),
    (p.parameters = {
      ...p.parameters,
      docs: {
        ...p.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    variant: 'editorial',
    children: 'More like this.'
  }
}`,
          ...p.parameters?.docs?.source,
        },
      },
    }),
    (m.parameters = {
      ...m.parameters,
      docs: {
        ...m.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    variant: 'machine',
    children: 'ASK THE DJ'
  }
}`,
          ...m.parameters?.docs?.source,
        },
      },
    }),
    (h.parameters = {
      ...h.parameters,
      docs: {
        ...h.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    variant: 'destructive',
    children: 'Remove account'
  }
}`,
          ...h.parameters?.docs?.source,
        },
      },
    }),
    (g.parameters = {
      ...g.parameters,
      docs: {
        ...g.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    children: 'Loading…',
    loading: true
  }
}`,
          ...g.parameters?.docs?.source,
        },
      },
    }),
    (_.parameters = {
      ..._.parameters,
      docs: {
        ..._.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 12,
    alignItems: 'center'
  }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
}`,
          ..._.parameters?.docs?.source,
        },
      },
    }),
    (v.parameters = {
      ...v.parameters,
      docs: {
        ...v.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    children: 'Click me'
  },
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    const button = await canvas.findByRole('button', {
      name: /click me/i
    });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  }
}`,
          ...v.parameters?.docs?.source,
        },
      },
    }),
    (y = [
      `Primary`,
      `Secondary`,
      `Ghost`,
      `Editorial`,
      `Machine`,
      `Destructive`,
      `Loading`,
      `Sizes`,
      `Interaction`,
    ]);
})();
export {
  h as Destructive,
  p as Editorial,
  f as Ghost,
  v as Interaction,
  g as Loading,
  m as Machine,
  u as Primary,
  d as Secondary,
  _ as Sizes,
  y as __namedExportsOrder,
  l as default,
};
