declare module 'howler' {
  export interface HowlOptions {
    src: string | string[];
    volume?: number;
    html5?: boolean;
    loop?: boolean;
    preload?: boolean | 'metadata';
    autoplay?: boolean;
    mute?: boolean;
    rate?: number;
    pool?: number;
    format?: string[];
    xhr?: {
      method?: string;
      headers?: Record<string, string>;
      withCredentials?: boolean;
    };
    onload?: () => void;
    onloaderror?: (id: number, error: unknown) => void;
    onplay?: (id: number) => void;
    onplayerror?: (id: number, error: unknown) => void;
    onend?: (id: number) => void;
    onpause?: (id: number) => void;
    onstop?: (id: number) => void;
    onmute?: (id: number) => void;
    onvolume?: (id: number) => void;
    onrate?: (id: number) => void;
    onseek?: (id: number) => void;
    onfade?: (id: number) => void;
    onunlock?: () => void;
  }

  export class Howl {
    constructor(options: HowlOptions);
    play(spriteOrId?: string | number): number;
    pause(id?: number): Howl;
    stop(id?: number): Howl;
    mute(muted?: boolean, id?: number): Howl | boolean;
    volume(): number;
    volume(volume: number, id?: number): Howl;
    rate(): number;
    rate(rate: number, id?: number): Howl;
    fade(from: number, to: number, duration: number, id?: number): Howl;
    seek(): number;
    seek(time: number, id?: number): Howl;
    playing(id?: number): boolean;
    duration(id?: number): number;
    state(): 'unloaded' | 'loading' | 'loaded';
    on(event: string, fn: (...args: never[]) => void, id?: number): Howl;
    once(event: string, fn: (...args: never[]) => void, id?: number): Howl;
    off(event: string, fn?: (...args: never[]) => void, id?: number): Howl;
    unload(): void;
  }

  export interface HowlerGlobal {
    ctx: AudioContext | null;
    masterGain: GainNode | null;
    volume(volume?: number): number;
    mute(muted: boolean): void;
    stop(): void;
    autoUnlock: boolean;
    html5PoolSize: number;
    autoSuspend: boolean;
    usingWebAudio: boolean;
    noAudio: boolean;
    codecs(ext: string): boolean;
    unload(): void;
  }

  export const Howler: HowlerGlobal;
}
