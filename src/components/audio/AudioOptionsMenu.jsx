import { Check, DownloadCloud, Play, X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../constants/fonts';
import { RECITERS } from '../../constants/reciters';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';

export const AudioOptionsMenu = ({ visible, onClose, surah, onDownloadSurah, onPlayAll }) => {
  const { colors } = useTheme();
  const { selectedReciter, updateSelectedReciter } = useSettings();
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const handleDownloadSurah = async () => {
    setDownloading(true);
    try {
      await onDownloadSurah((completed, total) => {
        setDownloadProgress((completed / total) * 100);
      });
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.menu, { backgroundColor: colors.card }]} onPress={(e) => e.stopPropagation()}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text, fontFamily: FONT_FAMILIES.english.bold }]}>
              Audio Options
            </Text>
            <Pressable onPress={onClose}>
              <X size={22} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView style={styles.content}>
            {/* Play All */}
            <Pressable 
              style={[styles.option, { backgroundColor: colors.cardSecondary }]} 
              onPress={onPlayAll}
            >
              <Play size={20} color={colors.primary} />
              <Text style={[styles.optionText, { color: colors.text, fontFamily: FONT_FAMILIES.english.medium }]}>
                Play All Ayahs
              </Text>
            </Pressable>

            {/* Download Surah */}
            <Pressable 
              style={[styles.option, { backgroundColor: colors.cardSecondary }]} 
              onPress={handleDownloadSurah}
              disabled={downloading}
            >
              <DownloadCloud size={20} color={colors.primary} />
              <View style={styles.optionContent}>
                <Text style={[styles.optionText, { color: colors.text, fontFamily: FONT_FAMILIES.english.medium }]}>
                  {downloading ? `Downloading... ${downloadProgress.toFixed(0)}%` : 'Download Entire Surah'}
                </Text>
                <Text style={[styles.optionSubtext, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
                  {surah?.ayah_count} ayahs
                </Text>
              </View>
            </Pressable>

            {/* Reciter Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.semiBold }]}>
                Select Reciter
              </Text>
              {RECITERS.map((reciter) => (
                <Pressable
                  key={reciter.id}
                  style={[
                    styles.reciterOption,
                    { backgroundColor: selectedReciter === reciter.id ? colors.primaryLight : colors.cardSecondary }
                  ]}
                  onPress={() => updateSelectedReciter(reciter.id)}
                >
                  <View style={styles.reciterInfo}>
                    <Text style={[
                      styles.reciterName,
                      { 
                        color: selectedReciter === reciter.id ? colors.primary : colors.text,
                        fontFamily: FONT_FAMILIES.english.medium 
                      }
                    ]}>
                      {reciter.name}
                    </Text>
                    <Text style={[styles.reciterStyle, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
                      {reciter.style}
                    </Text>
                  </View>
                  {selectedReciter === reciter.id && (
                    <Check size={18} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  menu: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
  },
  content: {
    padding: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    gap: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionText: {
    fontSize: 15,
  },
  optionSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 13,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  reciterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  reciterInfo: {
    flex: 1,
  },
  reciterName: {
    fontSize: 14,
    marginBottom: 2,
  },
  reciterStyle: {
    fontSize: 11,
  },
});
