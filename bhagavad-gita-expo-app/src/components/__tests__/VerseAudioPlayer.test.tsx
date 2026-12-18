import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { VerseAudioPlayer } from '../VerseAudioPlayer';

const mockUseAudioPlayer = useAudioPlayer as jest.Mock;
const mockUseAudioPlayerStatus = useAudioPlayerStatus as jest.Mock;

function createMockPlayer() {
  return {
    id: 1,
    playing: false,
    paused: true,
    loop: false,
    isLoaded: true,
    isBuffering: false,
    currentTime: 0,
    duration: 24,
    playbackRate: 1,
    play: jest.fn(),
    pause: jest.fn(),
    replace: jest.fn(),
    seekTo: jest.fn(() => Promise.resolve()),
    setPlaybackRate: jest.fn(),
    remove: jest.fn(),
  };
}

function createMockStatus(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    currentTime: 0,
    duration: 24,
    playing: false,
    loop: false,
    didJustFinish: false,
    isBuffering: false,
    isLoaded: true,
    playbackRate: 1,
    playbackState: 'ready',
    timeControlStatus: 'paused',
    reasonForWaitingToPlay: '',
    mute: false,
    shouldCorrectPitch: true,
    ...overrides,
  };
}

describe('VerseAudioPlayer', () => {
  let mockPlayer: ReturnType<typeof createMockPlayer>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayer = createMockPlayer();
    mockUseAudioPlayer.mockReturnValue(mockPlayer);
    mockUseAudioPlayerStatus.mockReturnValue(createMockStatus());
  });

  it('renders play button, timestamps, 1x speed pill, and repeat toggle', () => {
    const { getByTestId, getByText } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    expect(getByTestId('verse-audio-player')).toBeTruthy();
    expect(getByTestId('audio-play-pause-button').props.accessibilityLabel).toBe(
      'Play Sanskrit recitation'
    );
    expect(getByTestId('audio-elapsed-time').props.children).toBe('0:00');
    expect(getByTestId('audio-total-time').props.children).toBe('0:24');
    expect(getByText('1x')).toBeTruthy();
    expect(getByText('Sanskrit Recitation')).toBeTruthy();
    expect(getByTestId('audio-loop-button').props.accessibilityState).toEqual({
      checked: false,
    });
  });

  it('toggles play and pause via expo-audio player', () => {
    const { getByTestId, rerender } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    fireEvent.press(getByTestId('audio-play-pause-button'));
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);

    mockUseAudioPlayerStatus.mockReturnValue(createMockStatus({ playing: true, currentTime: 8 }));
    rerender(<VerseAudioPlayer chapter={2} verse={47} />);

    expect(getByTestId('audio-play-pause-button').props.accessibilityLabel).toBe(
      'Pause Sanskrit recitation'
    );
    expect(getByTestId('audio-elapsed-time').props.children).toBe('0:08');

    fireEvent.press(getByTestId('audio-play-pause-button'));
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
  });

  it('cycles playback rate through 1x -> 1.25x -> 0.75x -> 1x without restarting', () => {
    mockUseAudioPlayerStatus.mockReturnValue(createMockStatus({ playing: true, currentTime: 10 }));
    const { getByTestId, getByText } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    const speedBtn = getByTestId('audio-speed-button');
    fireEvent.press(speedBtn);
    expect(getByText('1.25x')).toBeTruthy();
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(1.25, 'high');

    fireEvent.press(speedBtn);
    expect(getByText('0.75x')).toBeTruthy();
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(0.75, 'high');

    fireEvent.press(speedBtn);
    expect(getByText('1x')).toBeTruthy();
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(1, 'high');

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it('toggles single-verse repeat and replays when didJustFinish fires', async () => {
    const { getByTestId, rerender } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    const loopBtn = getByTestId('audio-loop-button');
    fireEvent.press(loopBtn);
    expect(mockPlayer.loop).toBe(true);
    expect(loopBtn.props.accessibilityState).toEqual({ checked: true });

    mockUseAudioPlayerStatus.mockReturnValue(
      createMockStatus({ didJustFinish: true, currentTime: 24 })
    );
    await act(async () => {
      rerender(<VerseAudioPlayer chapter={2} verse={47} />);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayer.play).toHaveBeenCalled();
  });

  it('displays loading indicator while buffering', () => {
    mockUseAudioPlayerStatus.mockReturnValue(
      createMockStatus({ isBuffering: true, isLoaded: false })
    );
    const { getByTestId, getByText } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    expect(getByTestId('audio-loading-indicator')).toBeTruthy();
    expect(getByText('Loading recitation...')).toBeTruthy();
  });

  it('stops playback immediately on unmount and when screen loses focus', () => {
    const { rerender, unmount } = render(
      <VerseAudioPlayer chapter={2} verse={47} isActive={true} />
    );

    rerender(<VerseAudioPlayer chapter={2} verse={47} isActive={false} />);
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockPlayer.pause).toHaveBeenCalledTimes(2);
  });

  it('shows unavailable state with retry button when playback fails and recovers on retry', () => {
    mockUseAudioPlayerStatus.mockReturnValue(
      createMockStatus({ playbackState: 'failed', isLoaded: false })
    );
    const { getByTestId, getByText } = render(<VerseAudioPlayer chapter={2} verse={47} />);

    expect(getByTestId('verse-audio-player-error')).toBeTruthy();
    expect(getByText('Audio unavailable')).toBeTruthy();

    mockUseAudioPlayerStatus.mockReturnValue(createMockStatus());
    fireEvent.press(getByTestId('audio-retry-button'));

    expect(mockPlayer.replace).toHaveBeenCalledWith(
      'https://www.holy-bhagavad-gita.org/media/audios/002_047.mp3'
    );
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
    expect(getByTestId('verse-audio-player')).toBeTruthy();
  });
});
