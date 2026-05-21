import { n, t as r } from './IconButton-teoWEoru.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
var i, a, o, s, c, l, u, d, f, p, m, h;
e(() => {
  n(),
    (i = t()),
    ({ expect: a, fn: o, userEvent: s, within: c } = __STORYBOOK_MODULE_TEST__),
    (l = () =>
      (0, i.jsx)(`svg`, {
        viewBox: `0 0 16 16`,
        width: `16`,
        height: `16`,
        'aria-hidden': !0,
        children: (0, i.jsx)(`path`, {
          d: `M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z`,
          fill: `none`,
          stroke: `currentColor`,
          strokeWidth: `1.4`,
        }),
      })),
    (u = { title: `Primitives/IconButton`, component: r, args: { onClick: o() } }),
    (d = { args: { label: `Like`, children: (0, i.jsx)(l, {}) } }),
    (f = { args: { label: `Like`, variant: `solid`, children: (0, i.jsx)(l, {}) } }),
    (p = { args: { label: `Play`, variant: `accent`, children: (0, i.jsx)(l, {}) } }),
    (m = {
      args: { label: `Like`, children: (0, i.jsx)(l, {}) },
      play: async ({ canvasElement: e, args: t }) => {
        const n = await c(e).findByRole(`button`, { name: /like/i });
        await s.click(n), await a(t.onClick).toHaveBeenCalled();
      },
    }),
    (d.parameters = {
      ...d.parameters,
      docs: {
        ...d.parameters?.docs,
        source: {
          originalSource: `{
  args: {
    label: 'Like',
    children: <Heart />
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
    label: 'Like',
    variant: 'solid',
    children: <Heart />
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
    label: 'Play',
    variant: 'accent',
    children: <Heart />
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
    label: 'Like',
    children: <Heart />
  },
  play: async ({
    canvasElement,
    args
  }) => {
    const c = within(canvasElement);
    const btn = await c.findByRole('button', {
      name: /like/i
    });
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalled();
  }
}`,
          ...m.parameters?.docs?.source,
        },
      },
    }),
    (h = [`Ghost`, `Solid`, `Accent`, `Interaction`]);
})();
export {
  p as Accent,
  d as Ghost,
  m as Interaction,
  f as Solid,
  h as __namedExportsOrder,
  u as default,
};
