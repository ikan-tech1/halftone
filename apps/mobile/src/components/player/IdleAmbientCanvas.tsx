/**
 * IdleAmbientCanvas — full-bleed generative ambient background for Now Playing.
 *
 * DESIGN_MANIFESTO §6A: "slow-evolving generative field drawn from track audio
 * features… never a static gradient… the listener should be able to look at
 * the field for ten minutes without it becoming wallpaper."
 *
 * Implementation: react-native-reanimated + react-native-svg animated paths.
 * No native Skia compilation needed in the dev client.
 *
 * Three modes (§6: Fields / Risograph particles / Cover bloom) are approximated
 * via animated opacity/scale layering on the accent and bruise palettes.
 * HALFTONE-TEAM-3: replace with full Skia fragment shader when react-native-skia
 * is added to the EAS dev-client build.
 *
 * Props:
 *   accentColor — dominant color from album art (Vibrant)
 *   isPlaying   — paused state freezes the field (§6: "stillness is a signal")
 *   energy      — 0..1 from track features (affects drift speed)
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../../utils/tokens';

interface IdleAmbientCanvasProps {
  accentColor?: string;
  isPlaying: boolean;
  energy?: number; // 0..1
}

// Drift period in ms: 8–14 seconds depending on energy.
// Low energy → slow (14s), high energy → faster (8s).
function driftPeriod(energy: number): number {
  return Math.round(14000 - energy * 6000);
}

/** One drifting blob that forms part of the generative field. */
function AmbientBlob({
  color,
  size,
  delayMs,
  period,
  scaleFrom,
  scaleTo,
  translateXAmp,
  translateYAmp,
  opacity,
  isPlaying,
}: {
  color: string;
  size: number;
  delayMs: number;
  period: number;
  scaleFrom: number;
  scaleTo: number;
  translateXAmp: number;
  translateYAmp: number;
  opacity: number;
  isPlaying: boolean;
}) {
  const scale = useSharedValue(scaleFrom);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimation(scale);
      cancelAnimation(tx);
      cancelAnimation(ty);
      return;
    }

    const easeConfig = { duration: period, easing: Easing.inOut(Easing.sin) };

    scale.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(withTiming(scaleTo, easeConfig), withTiming(scaleFrom, easeConfig)),
        -1,
        false,
      ),
    );

    tx.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(withTiming(translateXAmp, easeConfig), withTiming(-translateXAmp, easeConfig)),
        -1,
        false,
      ),
    );

    ty.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(withTiming(translateYAmp, easeConfig), withTiming(-translateYAmp, easeConfig)),
        -1,
        false,
      ),
    );
  }, [isPlaying, period]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.blob,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity,
        },
        style,
      ]}
      pointerEvents="none"
    />
  );
}

export function IdleAmbientCanvas({
  accentColor,
  isPlaying,
  energy = 0.5,
}: IdleAmbientCanvasProps) {
  const period = driftPeriod(energy);
  const primary = accentColor ?? colors.bruise;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Layer 1 — large slow primary blob (cover bloom approximation) */}
      <AmbientBlob
        color={primary}
        size={500}
        delayMs={0}
        period={period}
        scaleFrom={0.9}
        scaleTo={1.15}
        translateXAmp={40}
        translateYAmp={60}
        opacity={0.22}
        isPlaying={isPlaying}
      />

      {/* Layer 2 — medium bruise blob, offset phase */}
      <AmbientBlob
        color={colors.bruise}
        size={360}
        delayMs={period / 3}
        period={Math.round(period * 1.2)}
        scaleFrom={0.85}
        scaleTo={1.1}
        translateXAmp={-55}
        translateYAmp={35}
        opacity={0.18}
        isPlaying={isPlaying}
      />

      {/* Layer 3 — small risograph accent (halftone particle suggestion) */}
      <AmbientBlob
        color={colors.risographOrange}
        size={200}
        delayMs={period / 2}
        period={Math.round(period * 0.8)}
        scaleFrom={0.7}
        scaleTo={1.0}
        translateXAmp={80}
        translateYAmp={-50}
        opacity={0.1}
        isPlaying={isPlaying}
      />

      {/* Layer 4 — cobalt accent, opposite corner */}
      <AmbientBlob
        color={colors.cobalt}
        size={280}
        delayMs={period * 0.7}
        period={Math.round(period * 1.4)}
        scaleFrom={0.75}
        scaleTo={1.05}
        translateXAmp={-30}
        translateYAmp={70}
        opacity={0.12}
        isPlaying={isPlaying}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    top: '25%',
    left: '10%',
  },
});
