import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AccessibilityActionEvent,
  GestureResponderEvent,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AudioPlayer, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';
import { cardStyle } from '../theme/cardStyles';
import {
  formatAudioTime,
  getNextPlaybackRate,
  PlaybackRate,
  resolveVerseAudioUrl,
} from '../utils/audio';

const LOAD_TIMEOUT_MS = 8000;
const SEEK_STEP_SECONDS = 5;

function setPlayerLoop(audioPlayer: AudioPlayer, loop: boolean) {
  audioPlayer.loop = loop;
}

export interface VerseAudioPlayerProps {
  chapter: number;
  verse: number;
  audioUrl?: string | null;
  isActive?: boolean;
}

export function VerseAudioPlayer({
  chapter,
  verse,
  audioUrl,
  isActive = true,
}: VerseAudioPlayerProps) {
  const resolvedUrl = resolveVerseAudioUrl(chapter, verse, audioUrl);
  const player = useAudioPlayer(resolvedUrl, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const [isLooping, setIsLooping] = useState(false);
  const [isLoadingPlay, setIsLoadingPlay] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [trackWidth, setTrackWidth] = useState(0);
  const [scrubTime, setScrubTime] = useState<number | null>(null);

  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const duration = Number.isFinite(status?.duration) && status.duration > 0 ? status.duration : 0;
  const rawCurrentTime =
    Number.isFinite(status?.currentTime) && status.currentTime >= 0 ? status.currentTime : 0;
  const displayedTime =
    scrubTime !== null
      ? scrubTime
      : duration > 0
        ? Math.min(rawCurrentTime, duration)
        : rawCurrentTime;
  const progress = duration > 0 ? Math.min(Math.max(displayedTime / duration, 0), 1) : 0;

  const isPlaying = Boolean(status?.playing);
  const isLoaded = Boolean(status?.isLoaded);
  const isPlaybackFailed = status?.playbackState === 'failed';
  const showError = !resolvedUrl || hasError || (isPlaybackFailed && !isLoadingPlay);
  const isBuffering =
    !showError &&
    (Boolean(status?.isBuffering) || (isActive && isLoadingPlay && !isLoaded && !isPlaying));

  const clearLoadTimeout = useCallback(() => {
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  }, []);

  const startLoadTimeout = useCallback(() => {
    clearLoadTimeout();
    loadTimeoutRef.current = setTimeout(() => {
      setIsLoadingPlay(false);
      setHasError(true);
    }, LOAD_TIMEOUT_MS);
  }, [clearLoadTimeout]);

  // Configure audio session for foreground playback (including iOS silent mode)
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch(() => {
      // Ignore on platforms where audio mode configuration is a no-op
    });
  }, []);

  // Pause immediately when screen loses focus
  useEffect(() => {
    if (!isActive) {
      clearLoadTimeout();
      try {
        player.pause();
      } catch {
        // Ignore if player already released
      }
    }
  }, [isActive, player, clearLoadTimeout]);

  // Pause and clean up timers on unmount or verse change
  useEffect(() => {
    return () => {
      clearLoadTimeout();
      try {
        player.pause();
      } catch {
        // Ignore if player already released
      }
    };
  }, [player, clearLoadTimeout]);

  // Listen to underlying HTMLAudioElement error events on web
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const media = (player as unknown as { media?: HTMLAudioElement })?.media;
    if (!media || typeof media.addEventListener !== 'function') {
      return;
    }

    const handleMediaError = () => {
      clearLoadTimeout();
      setIsLoadingPlay(false);
      setHasError(true);
    };

    media.addEventListener('error', handleMediaError);
    return () => {
      media.removeEventListener('error', handleMediaError);
    };
  }, [player, retryCount, clearLoadTimeout]);

  // Clear pending load timeout once playback starts, loads, or fails
  useEffect(() => {
    if (isPlaying || isLoaded || isPlaybackFailed) {
      clearLoadTimeout();
    }
  }, [isPlaying, isLoaded, isPlaybackFailed, clearLoadTimeout]);

  // Handle end of track: replay when repeat is enabled, otherwise reset to start
  useEffect(() => {
    if (!status?.didJustFinish) {
      return;
    }

    if (isLooping) {
      Promise.resolve(player.seekTo(0))
        .then(() => {
          player.setPlaybackRate(playbackRate, 'high');
          player.play();
        })
        .catch(() => {
          setHasError(true);
        });
    } else {
      Promise.resolve(player.seekTo(0)).catch(() => {
        // Ignore seek error after playback ends
      });
    }
  }, [status?.didJustFinish, isLooping, playbackRate, player]);

  const isOfflineOnWeb = () =>
    Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false;

  const handleTogglePlayPause = useCallback(() => {
    if (!resolvedUrl) {
      setHasError(true);
      return;
    }

    if (isPlaying) {
      clearLoadTimeout();
      setIsLoadingPlay(false);
      try {
        player.pause();
      } catch {
        // Ignore pause errors
      }
      return;
    }

    if (isOfflineOnWeb()) {
      setIsLoadingPlay(false);
      setHasError(true);
      return;
    }

    setHasError(false);
    if (!isLoaded) {
      setIsLoadingPlay(true);
      startLoadTimeout();
    }

    try {
      setPlayerLoop(player, isLooping);
      player.setPlaybackRate(playbackRate, 'high');
      if (duration > 0 && rawCurrentTime >= duration - 0.1) {
        Promise.resolve(player.seekTo(0))
          .then(() => {
            player.play();
          })
          .catch(() => {
            clearLoadTimeout();
            setIsLoadingPlay(false);
            setHasError(true);
          });
      } else {
        player.play();
      }
    } catch {
      clearLoadTimeout();
      setIsLoadingPlay(false);
      setHasError(true);
    }
  }, [
    resolvedUrl,
    isPlaying,
    isLoaded,
    isLooping,
    playbackRate,
    duration,
    rawCurrentTime,
    player,
    clearLoadTimeout,
    startLoadTimeout,
  ]);

  const handleCycleSpeed = useCallback(() => {
    const nextRate = getNextPlaybackRate(playbackRate);
    setPlaybackRate(nextRate);
    try {
      player.setPlaybackRate(nextRate, 'high');
    } catch {
      // Rate will also be applied on next play
    }
  }, [playbackRate, player]);

  const handleToggleLoop = useCallback(() => {
    const nextLoop = !isLooping;
    setIsLooping(nextLoop);
    try {
      setPlayerLoop(player, nextLoop);
    } catch {
      // Loop state is also enforced in didJustFinish handler
    }
  }, [isLooping, player]);

  const handleRetry = useCallback(() => {
    if (!resolvedUrl || isOfflineOnWeb()) {
      setHasError(true);
      return;
    }

    setHasError(false);
    setIsLoadingPlay(true);
    startLoadTimeout();

    try {
      player.replace(resolvedUrl);
      setRetryCount(count => count + 1);
      setPlayerLoop(player, isLooping);
      player.setPlaybackRate(playbackRate, 'high');
      player.play();
    } catch {
      clearLoadTimeout();
      setIsLoadingPlay(false);
      setHasError(true);
    }
  }, [resolvedUrl, isLooping, playbackRate, player, clearLoadTimeout, startLoadTimeout]);

  const handleTrackLayout = useCallback((event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  }, []);

  const getLocationX = (event: GestureResponderEvent): number => {
    const { locationX } = event.nativeEvent;
    if (typeof locationX === 'number' && Number.isFinite(locationX)) {
      return locationX;
    }
    return 0;
  };

  const seekFromLocationX = useCallback(
    (locationX: number, commit: boolean) => {
      if (trackWidth <= 0 || duration <= 0) {
        return;
      }
      const ratio = Math.min(Math.max(locationX / trackWidth, 0), 1);
      const targetSeconds = ratio * duration;

      if (commit) {
        setScrubTime(null);
        Promise.resolve(player.seekTo(targetSeconds)).catch(() => {
          // Ignore seek errors
        });
      } else {
        setScrubTime(targetSeconds);
      }
    },
    [trackWidth, duration, player]
  );

  const handleAccessibilitySeek = useCallback(
    (event: AccessibilityActionEvent) => {
      if (duration <= 0) {
        return;
      }
      const delta =
        event.nativeEvent.actionName === 'increment' ? SEEK_STEP_SECONDS : -SEEK_STEP_SECONDS;
      const target = Math.min(Math.max(displayedTime + delta, 0), duration);
      Promise.resolve(player.seekTo(target)).catch(() => {
        // Ignore seek errors
      });
    },
    [displayedTime, duration, player]
  );

  if (showError) {
    return (
      <View
        style={[cardStyle(), styles.card]}
        testID="verse-audio-player-error"
        accessibilityRole="summary"
        accessibilityLabel="Sanskrit audio unavailable"
      >
        <View style={styles.errorRow}>
          <View style={styles.errorTextWrap}>
            <MaterialCommunityIcons name="cloud-off-outline" size={18} color={colors.textMuted} />
            <View style={styles.errorCopy}>
              <Text style={styles.errorTitle}>Audio unavailable</Text>
              <Text style={styles.errorSubtitle}>
                Check your connection to play Sanskrit recitation
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.retryTouchTarget}
            onPress={handleRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry loading Sanskrit audio"
            testID="audio-retry-button"
          >
            <View style={styles.retryPill}>
              <MaterialCommunityIcons name="refresh" size={14} color={colors.accent} />
              <Text style={styles.retryText}>Retry</Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[cardStyle(), styles.card]}
      testID="verse-audio-player"
      accessibilityLabel="Sanskrit Audio Recitation Player"
    >
      {/* Top Row: Circular Gold Play/Pause Button + Scrub Bar & Timestamps */}
      <View style={styles.topRow}>
        <Pressable
          style={({ pressed }) => [styles.playButton, pressed && styles.playButtonPressed]}
          onPress={handleTogglePlayPause}
          accessibilityRole="button"
          accessibilityLabel={
            isBuffering
              ? 'Loading Sanskrit recitation'
              : isPlaying
                ? 'Pause Sanskrit recitation'
                : 'Play Sanskrit recitation'
          }
          accessibilityState={{ busy: isBuffering }}
          testID="audio-play-pause-button"
        >
          {isBuffering ? (
            <ActivityIndicator size="small" color={colors.bg} testID="audio-loading-indicator" />
          ) : (
            <MaterialCommunityIcons
              name={isPlaying ? 'pause' : 'play'}
              size={20}
              color={colors.bg}
              style={!isPlaying ? styles.playIconOffset : undefined}
            />
          )}
        </Pressable>

        <View style={styles.scrubberColumn}>
          <View
            style={styles.scrubberTouchArea}
            onLayout={handleTrackLayout}
            onStartShouldSetResponder={() => duration > 0}
            onMoveShouldSetResponder={() => duration > 0}
            onResponderGrant={e => seekFromLocationX(getLocationX(e), false)}
            onResponderMove={e => seekFromLocationX(getLocationX(e), false)}
            onResponderRelease={e => seekFromLocationX(getLocationX(e), true)}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Audio progress"
            accessibilityValue={{
              min: 0,
              max: Math.round(duration),
              now: Math.round(displayedTime),
              text: `${formatAudioTime(displayedTime)} of ${formatAudioTime(duration)}`,
            }}
            accessibilityActions={[
              { name: 'increment', label: 'Seek forward 5 seconds' },
              { name: 'decrement', label: 'Seek backward 5 seconds' },
            ]}
            onAccessibilityAction={handleAccessibilitySeek}
            testID="audio-scrubber"
          >
            <View style={styles.trackBg}>
              <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
              <View style={[styles.thumb, { left: `${progress * 100}%` }]} />
            </View>
          </View>

          <View style={styles.timestampsRow}>
            <Text style={styles.timestampText} testID="audio-elapsed-time">
              {formatAudioTime(displayedTime)}
            </Text>
            <Text style={styles.timestampText} testID="audio-total-time">
              {formatAudioTime(duration)}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Row: Label + Compact Speed & Loop Controls */}
      <View style={styles.bottomRow}>
        <Text style={styles.labelText} numberOfLines={1}>
          {isBuffering ? 'Loading recitation...' : 'Sanskrit Recitation'}
        </Text>

        <View style={styles.controlsRow}>
          <Pressable
            style={styles.controlTouchTarget}
            onPress={handleCycleSpeed}
            accessibilityRole="button"
            accessibilityLabel={`Playback speed ${playbackRate}x`}
            accessibilityHint="Cycles playback speed between 0.75x, 1x, and 1.25x"
            testID="audio-speed-button"
          >
            <View style={styles.speedPill}>
              <Text style={styles.speedText}>{`${playbackRate}x`}</Text>
            </View>
          </Pressable>

          <Pressable
            style={styles.controlTouchTarget}
            onPress={handleToggleLoop}
            accessibilityRole="button"
            accessibilityLabel="Repeat verse"
            accessibilityState={{ checked: isLooping }}
            testID="audio-loop-button"
          >
            <View style={[styles.loopPill, isLooping && styles.loopPillActive]}>
              <MaterialCommunityIcons
                name="repeat"
                size={15}
                color={isLooping ? colors.accent : colors.textMuted}
              />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonPressed: {
    opacity: 0.85,
  },
  playIconOffset: {
    marginLeft: 2,
  },
  scrubberColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  scrubberTouchArea: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: -6,
    marginBottom: -8,
  },
  trackBg: {
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.borderLight,
    justifyContent: 'center',
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  thumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.card,
    marginLeft: -6,
  },
  timestampsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  timestampText: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.textSoft,
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  labelText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    flexShrink: 1,
    marginRight: spacing.sm,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  controlTouchTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -9,
  },
  speedPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.cardHover,
    borderWidth: 1,
    borderColor: colors.border,
  },
  speedText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  loopPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.cardHover,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loopPillActive: {
    backgroundColor: colors.accentMedium,
    borderColor: colors.accent,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  errorTextWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorCopy: {
    flex: 1,
  },
  errorTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  errorSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.textMuted,
    marginTop: 1,
  },
  retryTouchTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.accent,
  },
});
