/**
 * Expo Router entry point.
 * Also registers the RNTP PlaybackService for background audio.
 */
import 'expo-router/entry';
import TrackPlayer from 'react-native-track-player';
import { PlaybackService } from './src/providers/TrackPlayerProvider';

TrackPlayer.registerPlaybackService(() => PlaybackService);
