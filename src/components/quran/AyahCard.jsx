import { Bookmark, BookmarkCheck, Pause, Play, Share2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FONT_FAMILIES, FONT_SIZES } from '../../constants/fonts';
import { useAudio } from '../../context/AudioContext';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';

export const AyahCard = ({ ayah, index, onPress, onLongPress, isBookmarked }) => {
  const { colors } = useTheme();
  const { fontSizeArabic, fontSizeTranslation, showTranslation } = useSettings();
  const { isPlaying, currentAyah } = useAudio();
  
  const isCurrentlyPlaying = isPlaying && 
    currentAyah?.surahNumber === ayah.surah_id && 
    currentAyah?.ayahNumber === ayah.ayah_number;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 20).duration(300)}
      style={styles.container}
    >
      <Pressable 
        onPress={onPress} 
        onLongPress={onLongPress}
        style={[styles.card, { backgroundColor: colors.card }]}
        android_ripple={{ color: colors.primaryLight }}
      >
        {/* Ayah Number Badge */}
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.badgeText, { fontFamily: FONT_FAMILIES.english.semiBold }]}>
            {ayah.ayah_number}
          </Text>
        </View>

        {/* Arabic Text */}
        <Text
          style={[
            styles.arabic,
            {
              color: colors.text,
              fontFamily: FONT_FAMILIES.arabic.quran,
              fontSize: FONT_SIZES.arabic[fontSizeArabic],
            },
          ]}
        >
          {ayah.text_arabic}
        </Text>

        {/* Translation */}
        {showTranslation && ayah.text_translation && (
          <Text
            style={[
              styles.translation,
              {
                color: colors.textSecondary,
                fontFamily: FONT_FAMILIES.english.regular,
                fontSize: FONT_SIZES.translation[fontSizeTranslation],
              },
            ]}
          >
            {ayah.text_translation}
          </Text>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable 
            style={[styles.actionBtn, { backgroundColor: isCurrentlyPlaying ? colors.primary : colors.surface }]} 
            onPress={onPress}
          >
            {isCurrentlyPlaying ? (
              <Pause size={18} color={isCurrentlyPlaying ? '#fff' : colors.text} />
            ) : (
              <Play size={18} color={colors.text} />
            )}
          </Pressable>
          
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.surface }]}>
            <Share2 size={18} color={colors.text} />
          </Pressable>
          
          <Pressable 
            style={[styles.actionBtn, { backgroundColor: isBookmarked ? colors.primary : colors.surface }]} 
            onPress={onLongPress}
          >
            {isBookmarked ? (
              <BookmarkCheck size={18} color="#fff" />
            ) : (
              <Bookmark size={18} color={colors.text} />
            )}
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 6,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 13,
  },
  arabic: {
    textAlign: 'right',
    lineHeight: 40,
    marginTop: 48,
    marginBottom: 16,
  },
  translation: {
    lineHeight: 24,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
