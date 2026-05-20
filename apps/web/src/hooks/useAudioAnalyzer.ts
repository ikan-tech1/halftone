import { useMemo } from 'react';
import { usePlayerStore } from '../stores/playerStore';

interface AudioAnalyzerHandle {
  analyser: AnalyserNode | null;
  frequencyData: Uint8Array<ArrayBuffer>;
  waveformData: Uint8Array<ArrayBuffer>;
}

export function useAudioAnalyzer(): AudioAnalyzerHandle {
  const analyser = usePlayerStore((s) => s.analyser);

  const { frequencyData, waveformData } = useMemo(() => {
    const fftSize = analyser?.fftSize ?? 1024;
    return {
      frequencyData: new Uint8Array(new ArrayBuffer(fftSize / 2)),
      waveformData: new Uint8Array(new ArrayBuffer(fftSize)),
    };
  }, [analyser]);

  return { analyser, frequencyData, waveformData };
}
