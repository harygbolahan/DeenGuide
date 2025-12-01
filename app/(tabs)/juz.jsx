import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../src/constants/fonts';
import { useQuran } from '../../src/context/QuranContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function JuzScreen() {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const { juzList } = useQuran();

  const handleJuzPress = (juz) => {
    // Navigate to juz detail screen (to be implemented)
    console.log('Juz pressed:', juz);
  };

  const renderJuzItem = ({ item }) => (
    <Pressable
      style={[styles.juzCard, { backgroundColor: colors.card }]}
      onPress={() => handleJuzPress(item)}
      android_ripple={{ color: colors.primaryLight }}
    >
      {/* Number Badge */}
      <View style={[styles.badge, { backgroundColor: colors.primary }]}>
        <Text style={[styles.badgeText, { fontFamily: FONT_FAMILIES.english.bold }]}>
          {item.juz}
        </Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
          Juz {item.juz}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
          {item.start_surah} • Page {item.start_page}
        </Text>
      </View>

      <ChevronRight size={20} color={colors.textSecondary} style={styles.chevron} />
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.english.bold }]}>
          Juz List
        </Text>
      </View>

      <FlatList
        data={juzList}
        keyExtractor={(item) => item.juz.toString()}
        renderItem={renderJuzItem}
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
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  listContent: {
    paddingVertical: 8,
  },
  juzCard: {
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
  chevron: {
    opacity: 0.5,
  },
});
