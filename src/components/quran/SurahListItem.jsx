import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { FONT_FAMILIES } from '../../constants/fonts';
import { useTheme } from '../../context/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SurahListItem = ({ surah, onPress }) => {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <AnimatedPressable
      style={[styles.container, { backgroundColor: colors.card }, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      android_ripple={{ color: colors.primaryLight }}
    >
      {/* Number Badge */}
      <View style={[styles.badge, { backgroundColor: colors.primary }]}>
        <Text style={[styles.badgeText, { fontFamily: FONT_FAMILIES.english.bold }]}>
          {surah.number}
        </Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
          {surah.name_english}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
          {surah.revelation_place} • {surah.ayah_count} Ayahs
        </Text>
      </View>

      {/* Arabic Name */}
      <Text style={[styles.arabic, { color: colors.text, fontFamily: FONT_FAMILIES.arabic.quran }]}>
        {surah.name_arabic}
      </Text>

      <ChevronRight size={20} color={colors.textSecondary} style={styles.chevron} />
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  badgeText: {
    color: '#fff',
    fontSize: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
  },
  arabic: {
    fontSize: 22,
    marginRight: 8,
  },
  chevron: {
    opacity: 0.5,
  },
});
