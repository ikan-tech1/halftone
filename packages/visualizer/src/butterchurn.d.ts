/**
 * Minimal type declarations for butterchurn and butterchurn-presets.
 * These packages do not ship TypeScript types.
 */

declare module 'butterchurn' {
  interface VisualizerOptions {
    width: number;
    height: number;
    pixelRatio?: number;
    textureRatio?: number;
  }

  interface ButterchurnVisualizer {
    connectAudio(sourceNode: AudioNode): void;
    loadPreset(preset: unknown, blendTime: number): void;
    render(): void;
    setRendererSize(width: number, height: number): void;
  }

  const butterchurn: {
    createVisualizer(
      ctx: AudioContext,
      canvas: HTMLCanvasElement,
      options: VisualizerOptions,
    ): ButterchurnVisualizer;
  };

  export default butterchurn;
}

declare module 'butterchurn-presets' {
  const butterchurnPresets: {
    getPresets(): Record<string, unknown>;
  };
  export default butterchurnPresets;
}
