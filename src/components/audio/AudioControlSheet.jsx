import { Check, ChevronDown, ChevronRight, Settings } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../constants/fonts';
import { RECITERS } from '../../constants/reciters';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';

export const AudioControlSheet = ({ 
  visible, 
  onClose, 
  surah, 
  ayahs = [],
  onPlay,
  startAyah = 1,
  endAyah = null 
}) => {
  const { colors } = useTheme();
  const { selectedReciter, updateSelectedReciter } = useSettings();
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showReciterList, setShowReciterList] = useState(false);
  
  // Audio settings state
  const [startRange, setStartRange] = useState(startAyah);
  const [endRange, setEndRange] = useState(endAyah || surah?.ayah_count || 1);
  const [repeatSelection, setRepeatSelection] = useState('once'); // once, infinite, custom
  const [repeatAyah, setRepeatAyah] = useState('none'); // none, 1, 2, 3, 5
  const [delayBetweenAyah, setDelayBetweenAyah] = useState('none'); // none, 1s, 2s, 3s, 5s
  const [playbackSpeed, setPlaybackSpeed] = useState('normal'); // slow, normal, fast
  const [stopAfterRange, setStopAfterRange] = useState(true);
  const [streamWithoutDownload, setStreamWithoutDownload] = useState(false);
  const [scrollWhilePlaying, setScrollWhilePlaying] = useState(true);
  const [wordByWordHighlight, setWordByWordHighlight] = useState(true);

  const selectedReciterData = RECITERS.find(r => r.id === selectedReciter);

  const handlePlay = () => {
    onPlay({
      startRange,
      endRange,
      repeatSelection,
      repeatAyah,
      delayBetweenAyah,
      playbackSpeed,
      stopAfterRange,
      streamWithoutDownload,
      scrollWhilePlaying,
      wordByWordHighlight,
    });
    onClose();
  };

  const OptionRow = ({ icon: Icon, label, value, onPress, showChevron = true }) => (
    <Pressable 
      style={[styles.optionRow, { backgroundColor: colors.surface }]} 
      onPress={onPress}
    >
      {Icon && <Icon size={20} color={colors.textSecondary} />}
      <Text style={[styles.optionLabel, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}>
        {label}
      </Text>
      <Text style={[styles.optionValue, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.medium }]}>
        {value}
      </Text>
      {showChevron && <ChevronRight size={18} color={colors.textSecondary} />}
    </Pressable>
  );

  const ToggleRow = ({ icon: Icon, label, value, onValueChange }) => (
    <View style={[styles.optionRow, { backgroundColor: colors.surface }]}>
      {Icon && <Icon size={20} color={colors.textSecondary} />}
      <Text style={[styles.optionLabel, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text, fontFamily: FONT_FAMILIES.english.bold }]}>
              Audio
            </Text>
            <Pressable onPress={onClose}>
              <ChevronDown size={24} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Start Range */}
            <OptionRow
              label="Start Range"
              value={`${surah?.name_english || 'Surah'} ${surah?.number || ''}:${startRange}`}
              onPress={() => {/* TODO: Show ayah picker */}}
            />

            {/* End Range */}
            <OptionRow
              label="End Range"
              value={`${surah?.name_english || 'Surah'} ${surah?.number || ''}:${endRange}`}
              onPress={() => {/* TODO: Show ayah picker */}}
            />

            {/* Reciter */}
            <Pressable 
              style={[styles.optionRow, { backgroundColor: colors.surface }]} 
              onPress={() => setShowReciterList(!showReciterList)}
            >
              <Text style={[styles.optionLabel, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}>
                Reciter
              </Text>
              <Text style={[styles.optionValue, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.medium }]}>
                {selectedReciterData?.name || 'Select'}
              </Text>
              <ChevronRight size={18} color={colors.textSecondary} />
            </Pressable>

            {/* Reciter List */}
            {showReciterList && (
              <View style={[styles.subSection, { backgroundColor: colors.background }]}>
                {RECITERS.map((reciter) => (
                  <Pressable
                    key={reciter.id}
                    style={[styles.reciterItem, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      updateSelectedReciter(reciter.id);
                      setShowReciterList(false);
                    }}
                  >
                    <View style={styles.reciterInfo}>
                      <Text style={[styles.reciterName, { color: colors.text, fontFamily: FONT_FAMILIES.english.medium }]}>
                        {reciter.name}
                      </Text>
                      <Text style={[styles.reciterStyle, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
                        {reciter.style}
                      </Text>
                    </View>
                    {selectedReciter === reciter.id && (
                      <Check size={20} color={colors.primary} />
                    )}
                  </Pressable>
                ))}
              </View>
            )}

            {/* Repeat Selection */}
            <OptionRow
              label="Repeat selection"
              value={repeatSelection === 'infinite' ? '∞' : repeatSelection === 'once' ? 'Once' : repeatSelection}
              onPress={() => {
                const options = ['once', 'infinite', '2x', '3x', '5x'];
                const currentIndex = options.indexOf(repeatSelection);
                setRepeatSelection(options[(currentIndex + 1) % options.length]);
              }}
            />

            {/* Repeat Ayah */}
            <OptionRow
              label="Repeat Ayah"
              value={repeatAyah === 'none' ? 'None' : `${repeatAyah}x`}
              onPress={() => {
                const options = ['none', '1', '2', '3', '5'];
                const currentIndex = options.indexOf(repeatAyah);
                setRepeatAyah(options[(currentIndex + 1) % options.length]);
              }}
            />

            {/* Advanced Settings */}
            <Pressable 
              style={[styles.advancedHeader, { backgroundColor: colors.surface }]} 
              onPress={() => setShowAdvanced(!showAdvanced)}
            >
              <Settings size={20} color={colors.textSecondary} />
              <Text style={[styles.advancedTitle, { color: colors.text, fontFamily: FONT_FAMILIES.english.medium }]}>
                Advanced Settings
              </Text>
              <ChevronRight 
                size={18} 
                color={colors.textSecondary} 
                style={{ transform: [{ rotate: showAdvanced ? '90deg' : '0deg' }] }}
              />
            </Pressable>

            {showAdvanced && (
              <View style={[styles.advancedSection, { backgroundColor: colors.background }]}>
                {/* Delay Between Ayah */}
                <OptionRow
                  label="Delay between Ayah"
                  value={delayBetweenAyah === 'none' ? 'None' : delayBetweenAyah}
                  onPress={() => {
                    const options = ['none', '1s', '2s', '3s', '5s'];
                    const currentIndex = options.indexOf(delayBetweenAyah);
                    setDelayBetweenAyah(options[(currentIndex + 1) % options.length]);
                  }}
                  showChevron={false}
                />

                {/* Playback Speed */}
                <OptionRow
                  label="Playback speed"
                  value={playbackSpeed.charAt(0).toUpperCase() + playbackSpeed.slice(1)}
                  onPress={() => {
                    const options = ['slow', 'normal', 'fast'];
                    const currentIndex = options.indexOf(playbackSpeed);
                    setPlaybackSpeed(options[(currentIndex + 1) % options.length]);
                  }}
                  showChevron={false}
                />

                {/* Stop After Range */}
                <ToggleRow
                  label="Stop after range"
                  value={stopAfterRange}
                  onValueChange={setStopAfterRange}
                />

                {/* Stream Without Download */}
                <ToggleRow
                  label="Stream without downloading"
                  value={streamWithoutDownload}
                  onValueChange={setStreamWithoutDownload}
                />

                {/* Scroll While Playing */}
                <ToggleRow
                  label="Scroll while playing"
                  value={scrollWhilePlaying}
                  onValueChange={setScrollWhilePlaying}
                />

                {/* Word by Word Highlighting */}
                <ToggleRow
                  label="Word by word audio highlighting"
                  value={wordByWordHighlight}
                  onValueChange={setWordByWordHighlight}
                />
              </View>
            )}
          </ScrollView>

          {/* Footer Buttons */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Pressable 
              style={[styles.button, styles.cancelButton]} 
              onPress={onClose}
            >
              <Text style={[styles.buttonText, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
                Cancel
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.button, styles.playButton, { backgroundColor: colors.primary }]} 
              onPress={handlePlay}
            >
              <Text style={[styles.buttonText, styles.playButtonText, { fontFamily: FONT_FAMILIES.english.semiBold }]}>
                Play
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
  },
  content: {
    paddingVertical: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  optionLabel: {
    flex: 1,
    fontSize: 15,
  },
  optionValue: {
    fontSize: 14,
    marginRight: 4,
  },
  advancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    marginTop: 8,
  },
  advancedTitle: {
    flex: 1,
    fontSize: 15,
  },
  advancedSection: {
    paddingVertical: 8,
  },
  subSection: {
    paddingVertical: 8,
  },
  reciterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reciterInfo: {
    flex: 1,
  },
  reciterName: {
    fontSize: 14,
    marginBottom: 2,
  },
  reciterStyle: {
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  playButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    fontSize: 16,
  },
  playButtonText: {
    color: '#fff',
  },
});
