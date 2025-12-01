import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';
import { FONT_FAMILIES } from '../../constants/fonts';
import { useAudio } from '../../context/AudioContext';
import { useTheme } from '../../context/ThemeContext';

export const AudioPlayerBar = ({ surahName, ayahNumber, onPrevious, onNext, hasNext, hasPrevious, onClose, settings }) => {
  const { colors } = useTheme();
  const { isPlaying, pause, resume, playbackStatus, playlist, currentIndex } = useAudio();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (playbackStatus?.isLoaded && playbackStatus.durationMillis > 0) {
      const progressPercent = (playbackStatus.positionMillis / playbackStatus.durationMillis) * 100;
      setProgress(progressPercent);
    } else {
      setProgress(0);
    }
  }, [playbackStatus]);

  const formatTime = (millis) => {
    if (!millis) return '0:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const currentTime = formatTime(playbackStatus?.positionMillis);
  const totalTime = formatTime(playbackStatus?.durationMillis);
  const playlistInfo = playlist.length > 0 ? `${currentIndex + 1}/${playlist.length}` : '';
  
  // Show active settings indicator
  const hasActiveSettings = settings && (
    settings.repeatSelection !== 'once' ||
    settings.repeatAyah !== 'none' ||
    settings.playbackSpeed !== 'normal' ||
    settings.delayBetweenAyah !== 'none'
  );

  return (
    <Animated.View
      entering={FadeInUp.duration(300)}
      exiting={FadeOutDown.duration(300)}
      style={[styles.container, { backgroundColor: colors.primary }]}
    >
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${progress}%` }
            ]} 
          />
        </View>
      </View>

      <View style={styles.content}>
        {/* Info Section */}
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={[styles.surahName, { fontFamily: FONT_FAMILIES.english.semiBold }]}>
              {surahName}
              {hasActiveSettings && <Text style={styles.settingsIndicator}> ⚙️</Text>}
            </Text>
            {playlistInfo && (
              <Text style={[styles.playlistInfo, { fontFamily: FONT_FAMILIES.english.regular }]}>
                {playlistInfo}
              </Text>
            )}
          </View>
          <View style={styles.metaRow}>
            <Text style={[styles.ayahNumber, { fontFamily: FONT_FAMILIES.english.regular }]}>
              Ayah {ayahNumber}
            </Text>
            <Text style={[styles.timeText, { fontFamily: FONT_FAMILIES.english.regular }]}>
              {currentTime} / {totalTime}
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable 
            style={styles.btn} 
            onPress={onPrevious}
            disabled={!hasPrevious}
          >
            <SkipBack size={22} color={hasPrevious ? "#fff" : "rgba(255, 255, 255, 0.4)"} />
          </Pressable>

          <Pressable 
            style={[styles.btn, styles.playBtn]} 
            onPress={isPlaying ? pause : resume}
          >
            {isPlaying ? (
              <Pause size={24} color="#fff" fill="#fff" />
            ) : (
              <Play size={24} color="#fff" fill="#fff" />
            )}
          </Pressable>

          <Pressable 
            style={styles.btn} 
            onPress={onNext}
            disabled={!hasNext}
          >
            <SkipForward size={22} color={hasNext ? "#fff" : "rgba(255, 255, 255, 0.4)"} />
          </Pressable>
        </View>

        {/* Close Button */}
        <Pressable style={styles.closeBtn} onPress={onClose}>
          <X size={22} color="#fff" />
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  progressBackground: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingTop: 8,
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  surahName: {
    fontSize: 15,
    color: '#fff',
  },
  playlistInfo: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
    marginLeft: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ayahNumber: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  timeText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  settingsIndicator: {
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 16,
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
