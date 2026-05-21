import { n as o, t as s } from './Button-C2dhS7Sh.js';
import { n as c, t as l } from './Card-CtXDaUj9.js';
import { t as a, r as i } from './HalftoneMark-XgIuCzeJ.js';
import { t as d, n as u } from './Input-CL9mwEde.js';
import { t as T, n as w } from './MiniPlayer-B34OgIBg.js';
import {
  n as _,
  s as b,
  i as g,
  c as h,
  a as m,
  o as v,
  t as x,
  r as y,
} from './Select-DIAIVeOt.js';
import { n as f, t as p } from './Slider-DCcpZLTL.js';
import { n as M, t as N } from './Stack-Czwbmr8s.js';
import { r as A, i as D, a as E, n as O, t as j, o as k } from './TopBar-CHUHvxAp.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as C, a as S } from './sampleData-l041XLhr.js';
function P({ title: e, caption: t, children: n }) {
  return (0, L.jsxs)(`section`, {
    style: { padding: `var(--ht-space-12) 0`, borderTop: `1px solid var(--ht-rule)` },
    children: [
      (0, L.jsxs)(N, {
        direction: `row`,
        align: `baseline`,
        justify: `between`,
        style: { marginBottom: 24 },
        children: [
          (0, L.jsx)(`h2`, {
            style: { font: `600 20px/1.2 var(--ht-font-body)`, margin: 0, color: `var(--ht-text)` },
            children: e,
          }),
          t &&
            (0, L.jsx)(`span`, {
              style: {
                font: `500 11px/1.3 var(--ht-font-mono)`,
                letterSpacing: `0.1em`,
                textTransform: `uppercase`,
                color: `var(--ht-text-muted)`,
              },
              children: t,
            }),
        ],
      }),
      (0, L.jsx)(l, {
        variant: `outline`,
        padding: 6,
        children: (0, L.jsx)(N, { gap: 6, children: n }),
      }),
    ],
  });
}
function F({ label: e, caption: t, children: n }) {
  return (0, L.jsxs)(`div`, {
    style: {
      display: `grid`,
      gridTemplateColumns: `minmax(0, 1fr) auto`,
      gap: 24,
      alignItems: `start`,
    },
    children: [
      (0, L.jsxs)(`div`, {
        children: [
          (0, L.jsx)(`div`, {
            style: { font: `500 17px/1.3 var(--ht-font-body)`, color: `var(--ht-text)` },
            children: e,
          }),
          t &&
            (0, L.jsx)(`div`, {
              style: {
                marginTop: 4,
                font: `450 14px/1.45 var(--ht-font-body)`,
                color: `var(--ht-text-muted)`,
                maxWidth: `52ch`,
              },
              children: t,
            }),
        ],
      }),
      (0, L.jsx)(`div`, { style: { minWidth: 240 }, children: n }),
    ],
  });
}
var I, L, R, z, B;
t(() => {
  (I = e(n(), 1)),
    k(),
    D(),
    M(),
    O(),
    w(),
    i(),
    c(),
    h(),
    v(),
    y(),
    u(),
    f(),
    o(),
    C(),
    (L = r()),
    (R = {
      title: `Anchor screens/Settings`,
      parameters: { layout: `fullscreen` },
      decorators: [
        (e) =>
          (0, L.jsx)(`div`, { style: { padding: 0, margin: -24 }, children: (0, L.jsx)(e, {}) }),
      ],
    }),
    (z = {
      name: `Settings — playback`,
      render: () => {
        const [e, t] = (0, I.useState)([62]);
        return (0, L.jsx)(E, {
          topBar: (0, L.jsx)(j, { brand: (0, L.jsx)(a, { variant: `lockup`, size: 22 }) }),
          miniPlayer: (0, L.jsx)(T, { track: S, playing: !0, progress: 0.42 }),
          children: (0, L.jsxs)(A, {
            size: `narrow`,
            children: [
              (0, L.jsxs)(`header`, {
                style: { padding: `var(--ht-space-12) 0 var(--ht-space-8)` },
                children: [
                  (0, L.jsx)(`span`, {
                    style: {
                      font: `500 11px/1.3 var(--ht-font-mono)`,
                      letterSpacing: `0.1em`,
                      textTransform: `uppercase`,
                      color: `var(--ht-text-muted)`,
                    },
                    children: `Settings`,
                  }),
                  (0, L.jsx)(`h1`, {
                    style: {
                      font: `italic 400 56px/1 var(--ht-font-display)`,
                      letterSpacing: `-0.025em`,
                      margin: `12px 0 0`,
                      color: `var(--ht-text)`,
                    },
                    children: `Make it yours.`,
                  }),
                ],
              }),
              (0, L.jsxs)(P, {
                title: `Playback`,
                caption: `Audio quality & ReplayGain`,
                children: [
                  (0, L.jsx)(F, {
                    label: `Streaming quality`,
                    caption: `Halftone HiFi includes 24-bit lossless on supported tracks.`,
                    children: (0, L.jsxs)(g, {
                      defaultValue: `lossless`,
                      children: [
                        (0, L.jsx)(m, {
                          value: `hi-res`,
                          description: `24/96 where available. Wi-Fi only by default.`,
                          children: `Hi-res lossless`,
                        }),
                        (0, L.jsx)(m, {
                          value: `lossless`,
                          description: `FLAC / ALAC where available.`,
                          children: `Lossless (recommended)`,
                        }),
                        (0, L.jsx)(m, {
                          value: `hifi`,
                          description: `320kbps Opus / AAC. Saves data.`,
                          children: `High`,
                        }),
                      ],
                    }),
                  }),
                  (0, L.jsx)(F, {
                    label: `ReplayGain`,
                    caption: `Levels match across albums and tracks so loud songs don't punch you.`,
                    children: (0, L.jsx)(b, { defaultChecked: !0, 'aria-label': `ReplayGain` }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Crossfade`,
                    caption: `Seconds of overlap between tracks.`,
                    children: (0, L.jsx)(p, {
                      defaultValue: [4],
                      max: 12,
                      step: 0.5,
                      'aria-label': `Crossfade seconds`,
                    }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Output volume`,
                    caption: `Software output gain.`,
                    children: (0, L.jsx)(p, { value: e, onValueChange: t, 'aria-label': `Volume` }),
                  }),
                ],
              }),
              (0, L.jsxs)(P, {
                title: `The DJ`,
                caption: `Voice, persona, model`,
                children: [
                  (0, L.jsx)(F, {
                    label: `DJ voice`,
                    caption: `What the DJ sounds like between tracks.`,
                    children: (0, L.jsxs)(x, {
                      defaultValue: `kaytranada`,
                      'aria-label': `DJ voice`,
                      children: [
                        (0, L.jsx)(_, { value: `kaytranada`, children: `Kaytranada cadence` }),
                        (0, L.jsx)(_, { value: `worldwide`, children: `Worldwide-FM` }),
                        (0, L.jsx)(_, { value: `shipping`, children: `BBC shipping-forecast` }),
                      ],
                    }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Model`,
                    caption: `Owl Alpha is free; Sonnet 4.6 is sharper but costs $.`,
                    children: (0, L.jsxs)(x, {
                      defaultValue: `sonnet`,
                      'aria-label': `DJ model`,
                      children: [
                        (0, L.jsx)(_, { value: `owl`, children: `Owl Alpha (free)` }),
                        (0, L.jsx)(_, { value: `haiku`, children: `Claude Haiku 4.5` }),
                        (0, L.jsx)(_, {
                          value: `sonnet`,
                          children: `Claude Sonnet 4.6 (recommended)`,
                        }),
                      ],
                    }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Talk frequency`,
                    caption: `How often the DJ speaks between tracks.`,
                    children: (0, L.jsx)(p, {
                      defaultValue: [2],
                      max: 5,
                      step: 1,
                      'aria-label': `Talk frequency`,
                    }),
                  }),
                ],
              }),
              (0, L.jsxs)(P, {
                title: `Accessibility`,
                caption: `Reading, motion, contrast`,
                children: [
                  (0, L.jsx)(F, {
                    label: `Body font`,
                    caption: `Atkinson Hyperlegible is designed for dyslexia.`,
                    children: (0, L.jsxs)(g, {
                      defaultValue: `default`,
                      children: [
                        (0, L.jsx)(m, { value: `default`, children: `Söhne (default)` }),
                        (0, L.jsx)(m, { value: `hyperlegible`, children: `Atkinson Hyperlegible` }),
                      ],
                    }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Reduced motion`,
                    caption: `The signature poster peel becomes an opacity crossfade. The idle field slows by half.`,
                    children: (0, L.jsx)(b, { 'aria-label': `Reduced motion` }),
                  }),
                  (0, L.jsx)(F, {
                    label: `High contrast`,
                    caption: `Pushes role tokens to maximum AA.`,
                    children: (0, L.jsx)(b, { 'aria-label': `High contrast` }),
                  }),
                ],
              }),
              (0, L.jsxs)(P, {
                title: `Account`,
                caption: `You're signed in as sasha@halftone.fm`,
                children: [
                  (0, L.jsx)(F, {
                    label: `Display name`,
                    children: (0, L.jsx)(d, { defaultValue: `Sasha` }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Personal-data export`,
                    caption: `Get every track, listen, prompt, and DJ session as a downloadable ZIP.`,
                    children: (0, L.jsx)(s, { variant: `secondary`, children: `Request export` }),
                  }),
                  (0, L.jsx)(F, {
                    label: `Delete account`,
                    caption: `Removes everything. We will miss the music you played.`,
                    children: (0, L.jsx)(s, { variant: `destructive`, children: `Delete account` }),
                  }),
                ],
              }),
            ],
          }),
        });
      },
    }),
    (z.parameters = {
      ...z.parameters,
      docs: {
        ...z.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Settings — playback',
  render: () => {
    const [vol, setVol] = useState([62]);
    return <AppShell topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />} miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}>
        <Container size="narrow">
          <header style={{
          padding: 'var(--ht-space-12) 0 var(--ht-space-8)'
        }}>
            <span style={{
            font: '500 11px/1.3 var(--ht-font-mono)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)'
          }}>
              Settings
            </span>
            <h1 style={{
            font: 'italic 400 56px/1 var(--ht-font-display)',
            letterSpacing: '-0.025em',
            margin: '12px 0 0',
            color: 'var(--ht-text)'
          }}>
              Make it yours.
            </h1>
          </header>

          <Section title="Playback" caption="Audio quality & ReplayGain">
            <Field label="Streaming quality" caption="Halftone HiFi includes 24-bit lossless on supported tracks.">
              <RadioGroup defaultValue="lossless">
                <RadioItem value="hi-res" description="24/96 where available. Wi-Fi only by default.">Hi-res lossless</RadioItem>
                <RadioItem value="lossless" description="FLAC / ALAC where available.">Lossless (recommended)</RadioItem>
                <RadioItem value="hifi" description="320kbps Opus / AAC. Saves data.">High</RadioItem>
              </RadioGroup>
            </Field>
            <Field label="ReplayGain" caption="Levels match across albums and tracks so loud songs don't punch you.">
              <Switch defaultChecked aria-label="ReplayGain" />
            </Field>
            <Field label="Crossfade" caption="Seconds of overlap between tracks.">
              <Slider defaultValue={[4]} max={12} step={0.5} aria-label="Crossfade seconds" />
            </Field>
            <Field label="Output volume" caption="Software output gain.">
              <Slider value={vol} onValueChange={setVol} aria-label="Volume" />
            </Field>
          </Section>

          <Section title="The DJ" caption="Voice, persona, model">
            <Field label="DJ voice" caption="What the DJ sounds like between tracks.">
              <Select defaultValue="kaytranada" aria-label="DJ voice">
                <SelectItem value="kaytranada">Kaytranada cadence</SelectItem>
                <SelectItem value="worldwide">Worldwide-FM</SelectItem>
                <SelectItem value="shipping">BBC shipping-forecast</SelectItem>
              </Select>
            </Field>
            <Field label="Model" caption="Owl Alpha is free; Sonnet 4.6 is sharper but costs $.">
              <Select defaultValue="sonnet" aria-label="DJ model">
                <SelectItem value="owl">Owl Alpha (free)</SelectItem>
                <SelectItem value="haiku">Claude Haiku 4.5</SelectItem>
                <SelectItem value="sonnet">Claude Sonnet 4.6 (recommended)</SelectItem>
              </Select>
            </Field>
            <Field label="Talk frequency" caption="How often the DJ speaks between tracks.">
              <Slider defaultValue={[2]} max={5} step={1} aria-label="Talk frequency" />
            </Field>
          </Section>

          <Section title="Accessibility" caption="Reading, motion, contrast">
            <Field label="Body font" caption="Atkinson Hyperlegible is designed for dyslexia.">
              <RadioGroup defaultValue="default">
                <RadioItem value="default">Söhne (default)</RadioItem>
                <RadioItem value="hyperlegible">Atkinson Hyperlegible</RadioItem>
              </RadioGroup>
            </Field>
            <Field label="Reduced motion" caption="The signature poster peel becomes an opacity crossfade. The idle field slows by half.">
              <Switch aria-label="Reduced motion" />
            </Field>
            <Field label="High contrast" caption="Pushes role tokens to maximum AA.">
              <Switch aria-label="High contrast" />
            </Field>
          </Section>

          <Section title="Account" caption="You're signed in as sasha@halftone.fm">
            <Field label="Display name">
              <Input defaultValue="Sasha" />
            </Field>
            <Field label="Personal-data export" caption="Get every track, listen, prompt, and DJ session as a downloadable ZIP.">
              <Button variant="secondary">Request export</Button>
            </Field>
            <Field label="Delete account" caption="Removes everything. We will miss the music you played.">
              <Button variant="destructive">Delete account</Button>
            </Field>
          </Section>
        </Container>
      </AppShell>;
  }
}`,
          ...z.parameters?.docs?.source,
        },
      },
    }),
    (B = [`Default`]);
})();
export { z as Default, B as __namedExportsOrder, R as default };
