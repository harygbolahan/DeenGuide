import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export const AyahActions = ({ onPlay, onShare, onBookmark, isBookmarked }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Pressable 
        style={[styles.button, { backgroundColor: colors.cardSecondary }]} 
        onPress={onPlay}
      >
        <Text style={styles.icon}>▶️</Text>
      </Pressable>

      <Pressable 
        style={[styles.button, { backgroundColor: colors.cardSecondary }]} 
        onPress={onShare}
      >
        <Text style={styles.icon}>🔗</Text>
      </Pressable>

      <Pressable 
        style={[styles.button, { backgroundColor: isBookmarked ? colors.primaryLight : colors.cardSecondary }]} 
        onPress={onBookmark}
      >
        <Text style={styles.icon}>{isBookmarked ? '🔖' : '📑'}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
  },
});
