import { n as b, t as x } from './Input-CL9mwEde.js';
import {
  a as C,
  o as ae,
  t as ce,
  i as ie,
  r as oe,
  c as re,
  s as se,
  n as w,
} from './Select-DIAIVeOt.js';
import { t as S, i as ee, r as ne, n as te } from './Slider-DCcpZLTL.js';
import { n as le, t as ue } from './Toggle-DOTK5gqd.js';
import { t as a, n as i } from './cn-DJfF_MAJ.js';
import {
  y as _,
  _ as c,
  i as d,
  n as f,
  v as g,
  t as h,
  a as l,
  s as m,
  r as p,
  g as u,
} from './dist-BH8YIHEa.js';
import { n as o, r as s } from './dist-Bgq8Fmzx.js';
import { n as v, t as y } from './dist-DUfsJjfT.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
var T,
  E,
  D,
  de = t(() => {
    (T = e(n(), 1)),
      i(),
      (E = r()),
      (D = (0, T.forwardRef)(({ font: e = `body`, invalid: t, className: n, ...r }, i) =>
        (0, E.jsx)(`textarea`, {
          ref: i,
          'aria-invalid': t || void 0,
          className: a(
            `block w-full min-h-[88px] resize-y px-3 py-2`,
            `rounded-small border bg-surface-lift text-text`,
            `placeholder:text-text-muted`,
            `transition-[border-color] duration-micro ease-confident`,
            `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
            t ? `border-hot-coral` : `border-rule`,
            e === `mono` ? `font-mono text-body-sm` : `font-body text-body`,
            n,
          ),
          ...r,
        }),
      ));
  });
function fe(e) {
  const {
      __scopeCheckbox: t,
      checked: n,
      children: r,
      defaultChecked: i,
      disabled: a,
      form: o,
      name: s,
      onCheckedChange: c,
      required: l,
      value: u = `on`,
      internal_do_not_use_render: f,
    } = e,
    [p, m] = d({ prop: n, defaultProp: i ?? !1, onChange: c, caller: M }),
    [h, g] = A.useState(null),
    [_, v] = A.useState(null),
    y = A.useRef(!1),
    b = h ? !!o || !!h.closest(`form`) : !0,
    x = {
      checked: p,
      disabled: a,
      setChecked: m,
      control: h,
      setControl: g,
      name: s,
      form: o,
      value: u,
      hasConsumerStoppedPropagationRef: y,
      required: l,
      defaultChecked: O(i) ? !1 : i,
      isFormControl: b,
      bubbleInput: _,
      setBubbleInput: v,
    };
  return (0, j.jsx)(N, { scope: t, ...x, children: pe(f) ? f(x) : r });
}
function pe(e) {
  return typeof e == `function`;
}
function O(e) {
  return e === `indeterminate`;
}
function k(e) {
  return O(e) ? `indeterminate` : e ? `checked` : `unchecked`;
}
var A,
  j,
  M,
  me,
  he,
  N,
  P,
  F,
  I,
  L,
  R,
  z,
  B,
  V,
  ge = t(() => {
    (A = e(n(), 1)),
      o(),
      c(),
      _(),
      p(),
      ne(),
      h(),
      v(),
      m(),
      (j = r()),
      (M = `Checkbox`),
      ([me, he] = u(M)),
      ([N, P] = me(M)),
      (F = `CheckboxTrigger`),
      (I = A.forwardRef(({ __scopeCheckbox: e, onKeyDown: t, onClick: n, ...r }, i) => {
        const {
            control: a,
            value: o,
            disabled: c,
            checked: u,
            required: d,
            setControl: f,
            setChecked: p,
            hasConsumerStoppedPropagationRef: m,
            isFormControl: h,
            bubbleInput: _,
          } = P(F, e),
          v = s(i, f),
          y = A.useRef(u);
        return (
          A.useEffect(() => {
            const e = a?.form;
            if (e) {
              const t = () => p(y.current);
              return e.addEventListener(`reset`, t), () => e.removeEventListener(`reset`, t);
            }
          }, [a, p]),
          (0, j.jsx)(l.button, {
            type: `button`,
            role: `checkbox`,
            'aria-checked': O(u) ? `mixed` : u,
            'aria-required': d,
            'data-state': k(u),
            'data-disabled': c ? `` : void 0,
            disabled: c,
            value: o,
            ...r,
            ref: v,
            onKeyDown: g(t, (e) => {
              e.key === `Enter` && e.preventDefault();
            }),
            onClick: g(n, (e) => {
              p((e) => (O(e) ? !0 : !e)),
                _ &&
                  h &&
                  ((m.current = e.isPropagationStopped()), m.current || e.stopPropagation());
            }),
          })
        );
      })),
      (I.displayName = F),
      (L = A.forwardRef((e, t) => {
        const {
          __scopeCheckbox: n,
          name: r,
          checked: i,
          defaultChecked: a,
          required: o,
          disabled: s,
          value: c,
          onCheckedChange: l,
          form: u,
          ...d
        } = e;
        return (0, j.jsx)(fe, {
          __scopeCheckbox: n,
          checked: i,
          defaultChecked: a,
          disabled: s,
          required: o,
          onCheckedChange: l,
          name: r,
          form: u,
          value: c,
          internal_do_not_use_render: ({ isFormControl: e }) =>
            (0, j.jsxs)(j.Fragment, {
              children: [
                (0, j.jsx)(I, { ...d, ref: t, __scopeCheckbox: n }),
                e && (0, j.jsx)(V, { __scopeCheckbox: n }),
              ],
            }),
        });
      })),
      (L.displayName = M),
      (R = `CheckboxIndicator`),
      (z = A.forwardRef((e, t) => {
        const { __scopeCheckbox: n, forceMount: r, ...i } = e,
          a = P(R, n);
        return (0, j.jsx)(y, {
          present: r || O(a.checked) || a.checked === !0,
          children: (0, j.jsx)(l.span, {
            'data-state': k(a.checked),
            'data-disabled': a.disabled ? `` : void 0,
            ...i,
            ref: t,
            style: { pointerEvents: `none`, ...e.style },
          }),
        });
      })),
      (z.displayName = R),
      (B = `CheckboxBubbleInput`),
      (V = A.forwardRef(({ __scopeCheckbox: e, ...t }, n) => {
        const {
            control: r,
            hasConsumerStoppedPropagationRef: i,
            checked: a,
            defaultChecked: o,
            required: c,
            disabled: u,
            name: d,
            value: p,
            form: m,
            bubbleInput: h,
            setBubbleInput: g,
          } = P(B, e),
          _ = s(n, g),
          v = ee(a),
          y = f(r);
        A.useEffect(() => {
          const e = h;
          if (!e) return;
          const t = window.HTMLInputElement.prototype,
            n = Object.getOwnPropertyDescriptor(t, `checked`).set,
            r = !i.current;
          if (v !== a && n) {
            const t = new Event(`click`, { bubbles: r });
            (e.indeterminate = O(a)), n.call(e, O(a) ? !1 : a), e.dispatchEvent(t);
          }
        }, [h, v, a, i]);
        const b = A.useRef(O(a) ? !1 : a);
        return (0, j.jsx)(l.input, {
          type: `checkbox`,
          'aria-hidden': !0,
          defaultChecked: o ?? b.current,
          required: c,
          disabled: u,
          name: d,
          value: p,
          form: m,
          ...t,
          tabIndex: -1,
          ref: _,
          style: {
            ...t.style,
            ...y,
            position: `absolute`,
            pointerEvents: `none`,
            opacity: 0,
            margin: 0,
            transform: `translateX(-100%)`,
          },
        });
      })),
      (V.displayName = B);
  }),
  H,
  U,
  W,
  _e = t(() => {
    ge(),
      (H = e(n(), 1)),
      i(),
      (U = r()),
      (W = (0, H.forwardRef)(({ id: e, children: t, description: n, className: r, ...i }, o) => {
        const s = e ?? `ht-checkbox-${i.name ?? Math.random().toString(36).slice(2, 8)}`;
        return (0, U.jsxs)(`div`, {
          className: a(`flex items-start gap-3`, r),
          children: [
            (0, U.jsx)(L, {
              ref: o,
              id: s,
              className: a(
                `mt-[2px] h-5 w-5 rounded-sharp border-2 border-rule-strong shrink-0`,
                `data-[state=checked]:bg-accent data-[state=checked]:border-accent`,
                `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
              ),
              ...i,
              children: (0, U.jsx)(z, {
                className: `flex items-center justify-center text-accent-text`,
                children: (0, U.jsx)(`svg`, {
                  width: `14`,
                  height: `14`,
                  viewBox: `0 0 14 14`,
                  fill: `none`,
                  'aria-hidden': !0,
                  children: (0, U.jsx)(`path`, {
                    d: `M2 7.5L5.5 11L12 4`,
                    stroke: `currentColor`,
                    strokeWidth: `2.4`,
                    strokeLinecap: `square`,
                    strokeLinejoin: `miter`,
                  }),
                }),
              }),
            }),
            t &&
              (0, U.jsxs)(`label`, {
                htmlFor: s,
                className: `flex flex-col gap-1 cursor-pointer select-none`,
                children: [
                  (0, U.jsx)(`span`, { className: `text-body text-text font-body`, children: t }),
                  n &&
                    (0, U.jsx)(`span`, {
                      className: `text-body-sm text-text-muted font-body`,
                      children: n,
                    }),
                ],
              }),
          ],
        });
      }));
  }),
  G,
  K,
  ve,
  ye,
  be,
  xe,
  q,
  J,
  Y,
  X,
  Z,
  Q,
  $,
  Se;
t(() => {
  (G = e(n(), 1)),
    b(),
    de(),
    re(),
    le(),
    ae(),
    _e(),
    oe(),
    te(),
    (K = r()),
    ({ expect: ve, userEvent: ye, within: be } = __STORYBOOK_MODULE_TEST__),
    (xe = { title: `Primitives/Form controls` }),
    (q = {
      render: () =>
        (0, K.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 16, maxWidth: 480 },
          children: [
            (0, K.jsx)(x, { placeholder: `Search or ask.` }),
            (0, K.jsx)(x, { placeholder: `Disabled`, disabled: !0 }),
            (0, K.jsx)(x, { placeholder: `Invalid`, invalid: !0 }),
            (0, K.jsx)(D, {
              placeholder: `Tell us a record you've worn out. We'll start there.`,
              rows: 4,
            }),
          ],
        }),
    }),
    (J = {
      render: () => {
        const [e, t] = (0, G.useState)(!0);
        return (0, K.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 16 },
          children: [
            (0, K.jsxs)(`div`, {
              style: { display: `flex`, alignItems: `center`, gap: 12 },
              children: [
                (0, K.jsx)(se, { checked: e, onCheckedChange: t, 'aria-label': `ReplayGain` }),
                (0, K.jsx)(`label`, {
                  style: { fontFamily: `var(--ht-font-body)` },
                  children: `ReplayGain on`,
                }),
              ],
            }),
            (0, K.jsx)(ue, { label: `Vocal kill`, children: `Vocal kill` }),
          ],
        });
      },
    }),
    (Y = {
      render: () =>
        (0, K.jsxs)(ie, {
          defaultValue: `lossless`,
          children: [
            (0, K.jsx)(C, {
              value: `hi-res`,
              description: `FLAC / ALAC, 24-bit / 96kHz where available.`,
              children: `Hi-res lossless`,
            }),
            (0, K.jsx)(C, {
              value: `lossless`,
              description: `Always FLAC / ALAC where available.`,
              children: `Lossless`,
            }),
            (0, K.jsx)(C, {
              value: `hifi`,
              description: `320 kbps Opus or AAC.`,
              children: `High quality (Wi-Fi only)`,
            }),
          ],
        }),
    }),
    (X = {
      render: () =>
        (0, K.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 12 },
          children: [
            (0, K.jsx)(W, {
              defaultChecked: !0,
              description: `Show me concerts near my home location.`,
              children: `Concerts near you`,
            }),
            (0, K.jsx)(W, {
              description: `Pre-show: setlist + warm-up. Post-show: recap.`,
              children: `Pre/post-show playlists`,
            }),
          ],
        }),
    }),
    (Z = {
      render: () =>
        (0, K.jsxs)(ce, {
          defaultValue: `kaytranada`,
          'aria-label': `DJ voice`,
          children: [
            (0, K.jsx)(w, { value: `kaytranada`, children: `Kaytranada cadence` }),
            (0, K.jsx)(w, { value: `worldwide`, children: `Worldwide-FM` }),
            (0, K.jsx)(w, { value: `shipping`, children: `BBC shipping-forecast` }),
          ],
        }),
    }),
    (Q = {
      render: () => {
        const [e, t] = (0, G.useState)([42]);
        return (0, K.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 24, maxWidth: 480 },
          children: [
            (0, K.jsx)(S, { value: e, onValueChange: t, 'aria-label': `Volume` }),
            (0, K.jsx)(S, {
              defaultValue: [20],
              useAccent: !0,
              size: `seek`,
              'aria-label': `Seek`,
            }),
          ],
        });
      },
    }),
    ($ = {
      render: () => (0, K.jsx)(x, { placeholder: `Type here` }),
      play: async ({ canvasElement: e }) => {
        const t = await be(e).findByPlaceholderText(`Type here`);
        await ye.type(t, `cocteau twins`), await ve(t).toHaveValue(`cocteau twins`);
      },
    }),
    (q.parameters = {
      ...q.parameters,
      docs: {
        ...q.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    maxWidth: 480
  }}>
      <Input placeholder="Search or ask." />
      <Input placeholder="Disabled" disabled />
      <Input placeholder="Invalid" invalid />
      <Textarea placeholder="Tell us a record you've worn out. We'll start there." rows={4} />
    </div>
}`,
          ...q.parameters?.docs?.source,
        },
      },
    }),
    (J.parameters = {
      ...J.parameters,
      docs: {
        ...J.parameters?.docs,
        source: {
          originalSource: `{
  render: () => {
    const [on, setOn] = useState(true);
    return <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }}>
        <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12
      }}>
          <Switch checked={on} onCheckedChange={setOn} aria-label="ReplayGain" />
          <label style={{
          fontFamily: 'var(--ht-font-body)'
        }}>ReplayGain on</label>
        </div>
        <Toggle label="Vocal kill">Vocal kill</Toggle>
      </div>;
  }
}`,
          ...J.parameters?.docs?.source,
        },
      },
    }),
    (Y.parameters = {
      ...Y.parameters,
      docs: {
        ...Y.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <RadioGroup defaultValue="lossless">
      <RadioItem value="hi-res" description="FLAC / ALAC, 24-bit / 96kHz where available.">Hi-res lossless</RadioItem>
      <RadioItem value="lossless" description="Always FLAC / ALAC where available.">Lossless</RadioItem>
      <RadioItem value="hifi" description="320 kbps Opus or AAC.">High quality (Wi-Fi only)</RadioItem>
    </RadioGroup>
}`,
          ...Y.parameters?.docs?.source,
        },
      },
    }),
    (X.parameters = {
      ...X.parameters,
      docs: {
        ...X.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  }}>
      <Checkbox defaultChecked description="Show me concerts near my home location.">
        Concerts near you
      </Checkbox>
      <Checkbox description="Pre-show: setlist + warm-up. Post-show: recap.">Pre/post-show playlists</Checkbox>
    </div>
}`,
          ...X.parameters?.docs?.source,
        },
      },
    }),
    (Z.parameters = {
      ...Z.parameters,
      docs: {
        ...Z.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <Select defaultValue="kaytranada" aria-label="DJ voice">
      <SelectItem value="kaytranada">Kaytranada cadence</SelectItem>
      <SelectItem value="worldwide">Worldwide-FM</SelectItem>
      <SelectItem value="shipping">BBC shipping-forecast</SelectItem>
    </Select>
}`,
          ...Z.parameters?.docs?.source,
        },
      },
    }),
    (Q.parameters = {
      ...Q.parameters,
      docs: {
        ...Q.parameters?.docs,
        source: {
          originalSource: `{
  render: () => {
    const [val, setVal] = useState([42]);
    return <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      maxWidth: 480
    }}>
        <Slider value={val} onValueChange={setVal} aria-label="Volume" />
        <Slider defaultValue={[20]} useAccent size="seek" aria-label="Seek" />
      </div>;
  }
}`,
          ...Q.parameters?.docs?.source,
        },
      },
    }),
    ($.parameters = {
      ...$.parameters,
      docs: {
        ...$.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <Input placeholder="Type here" />,
  play: async ({
    canvasElement
  }) => {
    const c = within(canvasElement);
    const input = await c.findByPlaceholderText('Type here');
    await userEvent.type(input, 'cocteau twins');
    await expect(input).toHaveValue('cocteau twins');
  }
}`,
          ...$.parameters?.docs?.source,
        },
      },
    }),
    (Se = [
      `TextInputs`,
      `SwitchAndToggle`,
      `Radios`,
      `Checkboxes`,
      `Selects`,
      `Sliders`,
      `InputInteraction`,
    ]);
})();
export {
  X as Checkboxes,
  $ as InputInteraction,
  Y as Radios,
  Z as Selects,
  Q as Sliders,
  J as SwitchAndToggle,
  q as TextInputs,
  Se as __namedExportsOrder,
  xe as default,
};
