import { StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../constants/fonts';
import { useTheme } from '../../context/ThemeContext';

export const Bismillah = () => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.text, { color: colors.text, fontFamily: FONT_FAMILIES.arabic.quran }]}>
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
    marginHorizontal: 16,
  },
  text: {
    fontSize: 28,
    textAlign: 'center',
    letterSpacing: 1,
  },
});
