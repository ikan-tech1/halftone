import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta = { title: 'Foundations/Typography' };
export default meta;

export const Faces: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
      <Specimen
        label="Display — PP Editorial New"
        usage="Track titles, lyrics, editorial heroes. Always italic at hero scale."
        sample="Heaven or Las Vegas."
        family="var(--ht-font-display)"
        style="italic"
        size={140}
        tracking="-0.025em"
      />
      <Specimen
        label="Machine — PP Neue Machina"
        usage="AI / machine / audio-tech surfaces only. Plain Ultrabold for hero."
        sample="LISTENING."
        family="var(--ht-font-machine)"
        size={96}
        weight={850}
        tracking="-0.02em"
        upper
      />
      <Specimen
        label="Body — Söhne"
        usage="13-22px reading body. The most-considered grotesk shipped this decade."
        sample="A grain that breathes; type that does work; chrome that holds."
        family="var(--ht-font-body)"
        size={20}
      />
      <Specimen
        label="Mono — PP Fraktion Mono"
        usage="Captions, timestamps, BPM/key, signal path, folio numbers. The truth voice."
        sample="04:32 / 06:11   ·   F# MINOR   ·   124 BPM   ·   SIDE A / TRACK 3"
        family="var(--ht-font-mono)"
        size={13}
        tracking="0.04em"
        upper
      />
    </div>
  ),
};

export const Scale: StoryObj = {
  render: () => {
    const steps: Array<[string, number]> = [
      ['monumental — 240', 240],
      ['cover — 180', 180],
      ['now-playing — 140', 140],
      ['display — 96', 96],
      ['hero — 64', 64],
      ['subhero — 32', 32],
      ['section — 24', 24],
      ['body-lg — 20', 20],
      ['body — 17', 17],
      ['body-sm — 14', 14],
      ['caption — 13', 13],
      ['micro — 11', 11],
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {steps.map(([label, size]) => (
          <div
            key={label}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 24,
              borderBottom: '1px solid var(--ht-rule)',
              paddingBottom: 12,
            }}
          >
            <span
              style={{
                font: 'italic 400 ' + size + 'px/0.95 var(--ht-font-display)',
                color: 'var(--ht-text)',
                letterSpacing: '-0.02em',
              }}
            >
              Halftone
            </span>
            <span
              style={{
                font: '400 11px/1.3 var(--ht-font-mono)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    );
  },
};

function Specimen({
  label,
  usage,
  sample,
  family,
  style,
  size,
  weight,
  tracking,
  upper,
}: {
  label: string;
  usage: string;
  sample: string;
  family: string;
  style?: string;
  size: number;
  weight?: number;
  tracking?: string;
  upper?: boolean;
}) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span
        style={{
          font: '500 11px/1.3 var(--ht-font-mono)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        {label}
      </span>
      <span
        style={{
          font: '450 17px/1.5 var(--ht-font-body)',
          color: 'var(--ht-text-muted)',
          maxWidth: '60ch',
        }}
      >
        {usage}
      </span>
      <span
        style={{
          fontFamily: family,
          fontStyle: style,
          fontWeight: weight ?? 400,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: tracking,
          textTransform: upper ? 'uppercase' : 'none',
          color: 'var(--ht-text)',
        }}
      >
        {sample}
      </span>
    </section>
  );
}
