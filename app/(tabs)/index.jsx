import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BookOpen, ChevronRight, Search } from 'lucide-react-native';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SurahListItem } from '../../src/components/quran/SurahListItem';
import { FONT_FAMILIES } from '../../src/constants/fonts';
import { useQuran } from '../../src/context/QuranContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function QuranScreen() {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const { surahs, isLoading, lastRead } = useQuran();

  const handleSurahPress = (surah) => {
    router.push(`/surah/${surah.id}`);
  };

  const handleSearchPress = () => {
    router.push('/search');
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading Quran...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={[styles.headerGreeting, { color: colors.primaryLight, fontFamily: FONT_FAMILIES.english.medium }]}>
            Assalamu Alaikum
          </Text>
          <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.english.bold }]}>
            Holy Quran
          </Text>
        </View>
        <Pressable onPress={handleSearchPress} style={[styles.searchButton, { backgroundColor: colors.primaryDark }]}>
          <Search size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      {lastRead && (
        <Pressable
          style={[styles.lastReadCard, { backgroundColor: colors.card }]}
          onPress={() => router.push(`/surah/${lastRead.surah_id}`)}
        >
          <View style={[styles.lastReadIcon, { backgroundColor: colors.primaryLight }]}>
            <BookOpen size={20} color={colors.primary} />
          </View>
          <View style={styles.lastReadContent}>
            <Text style={[styles.lastReadLabel, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.medium }]}>
              Continue Reading
            </Text>
            <Text style={[styles.lastReadText, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
              {lastRead.surah_name}
            </Text>
            <Text style={[styles.lastReadAyah, { color: colors.textTertiary, fontFamily: FONT_FAMILIES.english.regular }]}>
              Ayah {lastRead.ayah_number}
            </Text>
          </View>
          <ChevronRight size={20} color={colors.primary} />
        </Pressable>
      )}

      <FlatList
        data={surahs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SurahListItem surah={item} onPress={() => handleSurahPress(item)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerGreeting: {
    fontSize: 12,
    marginBottom: 3,
  },
  headerTitle: {
    fontSize: 26,
    color: '#FFFFFF',
  },
  searchButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },

  lastReadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  lastReadIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  lastReadContent: {
    flex: 1,
  },
  lastReadLabel: {
    fontSize: 11,
    marginBottom: 3,
  },
  lastReadText: {
    fontSize: 15,
    marginBottom: 2,
  },
  lastReadAyah: {
    fontSize: 12,
  },

  listContent: {
    paddingBottom: 16,
    paddingTop: 6,
  },
});
