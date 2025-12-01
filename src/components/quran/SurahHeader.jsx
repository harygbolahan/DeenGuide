import { Headphones, Info } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../constants/fonts';
import { useTheme } from '../../context/ThemeContext';

export const SurahHeader = ({ surah, ayahs = [], onAudioOptions }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Surah Name */}
      <Text style={[styles.title, { color: colors.text, fontFamily: FONT_FAMILIES.english.bold }]}>
        {surah.name_translation}
      </Text>
      
      {/* Meta Info */}
      <Text style={[styles.meta, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
        {surah.revelation_place} • {surah.ayah_count} Ayahs
      </Text>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Pressable 
          style={[styles.btn, { backgroundColor: colors.primary }]}
          onPress={onAudioOptions}
        >
          <Headphones size={18} color="#fff" />
          <Text style={[styles.btnText, { fontFamily: FONT_FAMILIES.english.semiBold }]}>
            Audio
          </Text>
        </Pressable>

        <Pressable style={[styles.btn, { backgroundColor: colors.surface }]}>
          <Info size={18} color={colors.text} />
          <Text style={[styles.btnText, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
            Info
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 22,
    marginBottom: 6,
  },
  meta: {
    fontSize: 14,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 14,
  },
});
