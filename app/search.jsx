import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FONT_FAMILIES } from '../src/constants/fonts';
import { useQuran } from '../src/context/QuranContext';
import { useTheme } from '../src/context/ThemeContext';

export default function SearchScreen() {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const { search } = useQuran();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await search(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleResultPress = (result) => {
    router.push(`/surah/${result.surah_id}`);
  };

  const renderSearchResult = ({ item }) => (
    <Pressable
      style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => handleResultPress(item)}
    >
      <View style={styles.resultHeader}>
        <Text style={[styles.surahName, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
          {item.surah_name_english}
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
      {item.text_translation && (
        <Text
          style={[styles.translationText, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}
          numberOfLines={2}
        >
          {item.text_translation}
        </Text>
      )}
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.english.bold }]}>
          Search Quran
        </Text>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}
          placeholder="Search Arabic or Translation..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={handleSearch}
          autoFocus
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => handleSearch('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </Pressable>
        )}
      </View>

      {isSearching ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : searchQuery.length < 3 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            Enter at least 3 characters to search
          </Text>
        </View>
      ) : searchResults.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            No results found
          </Text>
        </View>
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderSearchResult}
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
  },
  backIcon: {
    fontSize: 36,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearIcon: {
    fontSize: 20,
    color: '#999',
  },
  listContent: {
    padding: 16,
  },
  resultCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  resultHeader: {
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
  translationText: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
