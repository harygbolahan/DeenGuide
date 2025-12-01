import { AudioControlSheet } from '@/src/components/audio';
import { useSettings } from '@/src/context/SettingsContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { AudioPlayerBar } from '../../src/components/audio/AudioPlayerBar';
import { AyahCard } from '../../src/components/quran/AyahCard';
import { Bismillah } from '../../src/components/quran/Bismillah';
import { SurahHeader } from '../../src/components/quran/SurahHeader';
import { FONT_FAMILIES } from '../../src/constants/fonts';
import { useAudio } from '../../src/context/AudioContext';
import { useQuran } from '../../src/context/QuranContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function SurahDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, theme } = useTheme();
  const { getSurah, getAyahs, addNewBookmark, saveLastRead, bookmarks } = useQuran();
  const { play, playPlaylist, isPlaying, currentAyah, pause, stop, playNext, playPrevious, currentIndex } = useAudio();
  const { selectedReciter } = useSettings();
  
  const [surah, setSurah] = useState(null);
  const [ayahs, setAyahs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const [playlistStartIndex, setPlaylistStartIndex] = useState(0);
  const [activeAudioSettings, setActiveAudioSettings] = useState(null);

  useEffect(() => {
    loadSurahData();
  }, [id]);

  const loadSurahData = async () => {
    try {
      const surahData = await getSurah(parseInt(id));
      const ayahsData = await getAyahs(parseInt(id));
      setSurah(surahData);
      setAyahs(ayahsData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading surah:', error);
      setLoading(false);
    }
  };

  const handleAyahPress = async (ayah, index) => {
    await saveLastRead(ayah.surah_id, ayah.id);
    
    if (isPlaying && currentAyah?.surahNumber === surah.number && currentAyah?.ayahNumber === ayah.ayah_number) {
      pause();
    } else {
      // Create playlist from current ayah onwards
      const playlist = ayahs.slice(index).map(a => ({
        surahNumber: surah.number,
        ayahNumber: a.ayah_number,
      }));
      playPlaylist(playlist, 0);
      setPlaylistStartIndex(index);
    }
  };

  const handleAyahLongPress = (ayah, index) => {
    Alert.alert(
      'Ayah Options',
      `Surah ${surah.name_english} - Ayah ${ayah.ayah_number}`,
      [
        {
          text: 'Bookmark',
          onPress: () => handleBookmark(ayah),
        },
        {
          text: 'Play Audio',
          onPress: () => {
            const playlist = ayahs.slice(index).map(a => ({
              surahNumber: surah.number,
              ayahNumber: a.ayah_number,
            }));
            playPlaylist(playlist, 0);
            setPlaylistStartIndex(index);
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const handleBookmark = async (ayah) => {
    try {
      await addNewBookmark(ayah.surah_id, ayah.id);
      Alert.alert('Success', 'Ayah bookmarked successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to bookmark ayah');
    }
  };

  const isAyahBookmarked = (ayahId) => {
    return bookmarks.some(b => b.ayah_id === ayahId);
  };

  const handlePrevious = () => {
    playPrevious();
  };

  const handleNext = () => {
    playNext();
  };

  // Calculate current ayah index based on playlist position
  const currentAyahIndex = playlistStartIndex + currentIndex;

  const handlePlayWithSettings = (audioSettings) => {
    if (ayahs.length === 0) return;

    console.log('🎵 Playing with settings:', audioSettings);

    // Filter ayahs based on range
    const startIdx = ayahs.findIndex(a => a.ayah_number === audioSettings.startRange);
    const endIdx = ayahs.findIndex(a => a.ayah_number === audioSettings.endRange);
    
    const filteredAyahs = ayahs.slice(
      startIdx >= 0 ? startIdx : 0,
      endIdx >= 0 ? endIdx + 1 : ayahs.length
    );

    console.log(`📖 Playing ayahs ${audioSettings.startRange} to ${audioSettings.endRange} (${filteredAyahs.length} ayahs)`);

    // Create base playlist
    let playlist = filteredAyahs.map(ayah => ({
      surahNumber: surah.number,
      ayahNumber: ayah.ayah_number,
    }));

    // Apply ayah repeat
    if (audioSettings.repeatAyah && audioSettings.repeatAyah !== 'none') {
      const repeatTimes = parseInt(audioSettings.repeatAyah);
      console.log(`🔁 Repeating each ayah ${repeatTimes} times`);
      playlist = playlist.flatMap(ayah => 
        Array(repeatTimes + 1).fill(ayah)
      );
    }

    // Apply selection repeat
    if (audioSettings.repeatSelection && audioSettings.repeatSelection !== 'once') {
      if (audioSettings.repeatSelection === 'infinite') {
        console.log('♾️ Infinite repeat enabled (100x)');
        const originalPlaylist = [...playlist];
        for (let i = 0; i < 99; i++) {
          playlist = [...playlist, ...originalPlaylist];
        }
      } else {
        const repeatTimes = parseInt(audioSettings.repeatSelection.replace('x', ''));
        console.log(`🔁 Repeating selection ${repeatTimes} times`);
        const originalPlaylist = [...playlist];
        for (let i = 1; i < repeatTimes; i++) {
          playlist = [...playlist, ...originalPlaylist];
        }
      }
    }

    console.log(`📋 Final playlist: ${playlist.length} items`);

    // Show settings summary
    if (audioSettings.delayBetweenAyah !== 'none') {
      console.log(`⏱️ Delay between ayahs: ${audioSettings.delayBetweenAyah}`);
    }
    if (audioSettings.playbackSpeed !== 'normal') {
      console.log(`⚡ Playback speed: ${audioSettings.playbackSpeed}`);
    }
    if (audioSettings.stopAfterRange) {
      console.log('🛑 Will stop after range');
    }
    if (audioSettings.scrollWhilePlaying) {
      console.log('📜 Scroll while playing enabled');
    }
    if (audioSettings.wordByWordHighlight) {
      console.log('✨ Word-by-word highlighting enabled');
    }

    // Store settings for display
    setActiveAudioSettings(audioSettings);

    // Start playback
    playPlaylist(playlist, 0);
    setPlaylistStartIndex(startIdx >= 0 ? startIdx : 0);

    // Show success message
    const settingsSummary = [];
    if (audioSettings.repeatSelection !== 'once') {
      settingsSummary.push(`Repeat: ${audioSettings.repeatSelection === 'infinite' ? '∞' : audioSettings.repeatSelection}`);
    }
    if (audioSettings.repeatAyah !== 'none') {
      settingsSummary.push(`Ayah repeat: ${audioSettings.repeatAyah}x`);
    }
    if (audioSettings.playbackSpeed !== 'normal') {
      settingsSummary.push(`Speed: ${audioSettings.playbackSpeed}`);
    }
    if (audioSettings.delayBetweenAyah !== 'none') {
      settingsSummary.push(`Delay: ${audioSettings.delayBetweenAyah}`);
    }

    Alert.alert(
      '🎵 Audio Started',
      `Playing ${filteredAyahs.length} ayah(s)` +
      (settingsSummary.length > 0 ? `\n\n${settingsSummary.join('\n')}` : ''),
      [{ text: 'OK' }]
    );
  };

  const showAudioPlayer = currentAyah !== null;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={28} color="#FFFFFF" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={[styles.surahName, { fontFamily: FONT_FAMILIES.english.bold }]}>
            {surah?.name_english}
          </Text>
          <Text style={[styles.surahInfo, { fontFamily: FONT_FAMILIES.english.regular }]}>
            {surah?.name_translation} • {surah?.ayah_count} Ayahs
          </Text>
        </View>
        <Text style={[styles.surahArabic, { fontFamily: FONT_FAMILIES.arabic.regular }]}>
          {surah?.name_arabic}
        </Text>
      </View>

      <FlatList
        data={ayahs}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={surah ? () => (
          <>
            <SurahHeader 
              surah={surah}
              ayahs={ayahs}
              onAudioOptions={() => setShowAudioMenu(true)}
            />
            {surah.number !== 1 && surah.number !== 9 && <Bismillah />}
          </>
        ) : null}
        renderItem={({ item, index }) => (
          <AyahCard
            ayah={item}
            index={index}
            onPress={() => handleAyahPress(item, index)}
            onLongPress={() => handleAyahLongPress(item, index)}
            isBookmarked={isAyahBookmarked(item.id)}
          />
        )}
        contentContainerStyle={[styles.listContent, showAudioPlayer && { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      />

      {showAudioPlayer && (
        <AudioPlayerBar 
          surahName={surah?.name_english} 
          ayahNumber={currentAyah.ayahNumber}
          onPrevious={handlePrevious}
          onNext={handleNext}
          hasNext={currentAyahIndex < ayahs.length - 1}
          hasPrevious={currentAyahIndex > 0}
          settings={activeAudioSettings}
          onClose={() => {
            stop();
            setActiveAudioSettings(null);
          }}
        />
      )}

      <AudioControlSheet
        visible={showAudioMenu}
        onClose={() => setShowAudioMenu(false)}
        surah={surah}
        ayahs={ayahs}
        onPlay={handlePlayWithSettings}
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
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 10,
  },

  headerContent: {
    flex: 1,
  },
  surahName: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 3,
  },
  surahInfo: {
    fontSize: 12,
    color: '#E8F5E9',
  },
  surahArabic: {
    fontSize: 20,
    color: '#FFFFFF',
    marginLeft: 10,
  },
  listContent: {
    paddingVertical: 8,
  },
});
