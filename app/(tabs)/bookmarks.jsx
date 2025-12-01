import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../src/constants/fonts';
import { useQuran } from '../../src/context/QuranContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function BookmarksScreen() {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const { bookmarks, deleteBookmark } = useQuran();

  const handleBookmarkPress = (bookmark) => {
    router.push(`/surah/${bookmark.surah_id}`);
  };

  const handleDeleteBookmark = (bookmark) => {
    Alert.alert(
      'Delete Bookmark',
      'Are you sure you want to delete this bookmark?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteBookmark(bookmark.id),
        },
      ]
    );
  };

  const renderBookmarkItem = ({ item }) => (
    <Pressable
      style={[styles.bookmarkCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => handleBookmarkPress(item)}
      onLongPress={() => handleDeleteBookmark(item)}
    >
      <View style={styles.bookmarkHeader}>
        <Text style={[styles.surahName, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
          {item.surah_name}
        </Text>
        <Text style={[styles.ayahNumber, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
          Ayah {item.ayah_number}
        </Text>
      </View>
      <Text
        style={[styles.arabicText, { color: colors.text, fontFamily: FONT_FAMILIES.arabic.regular }]}
        numberOfLines={2}
      >
        {item.text_arabic}
      </Text>
      {item.note && (
        <Text style={[styles.note, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
          Note: {item.note}
        </Text>
      )}
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.english.bold }]}>
          Bookmarks
        </Text>
      </View>

      {bookmarks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            No bookmarks yet
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            Long press on any ayah to bookmark it
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBookmarkItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    padding: 16,
  },
  bookmarkCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  bookmarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  surahName: {
    fontSize: 16,
  },
  ayahNumber: {
    fontSize: 14,
  },
  arabicText: {
    fontSize: 20,
    textAlign: 'right',
    marginBottom: 8,
  },
  note: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});
