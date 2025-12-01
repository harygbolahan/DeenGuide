import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { FONT_FAMILIES } from '../../src/constants/fonts';
import { RECITERS } from '../../src/constants/reciters';
import { TRANSLATIONS } from '../../src/constants/translations';
import { useSettings } from '../../src/context/SettingsContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function SettingsScreen() {
  const { colors, theme, setTheme } = useTheme();
  const {
    fontSizeArabic,
    fontSizeTranslation,
    selectedReciter,
    selectedTranslation,
    showTranslation,
    gaplessPlayback,
    updateFontSizeArabic,
    updateFontSizeTranslation,
    updateSelectedReciter,
    updateSelectedTranslation,
    toggleTranslation,
    toggleGaplessPlayback,
  } = useSettings();

  const fontSizes = ['small', 'medium', 'large', 'xlarge'];
  const themes = ['light', 'dark', 'mushaf'];

  const SettingSection = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: FONT_FAMILIES.english.semiBold }]}>
        {title}
      </Text>
      {children}
    </View>
  );

  const SettingRow = ({ label, value, onPress }) => (
    <Pressable
      style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
    >
      <Text style={[styles.settingLabel, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}>
        {label}
      </Text>
      <Text style={[styles.settingValue, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.medium }]}>
        {value}
      </Text>
    </Pressable>
  );

  const ToggleRow = ({ label, value, onToggle }) => (
    <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.settingLabel, { color: colors.text, fontFamily: FONT_FAMILIES.english.regular }]}>
        {label}
      </Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: colors.primary }} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.english.bold }]}>
          Settings
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <SettingSection title="Appearance">
          <View style={styles.themeButtons}>
            {themes.map((t) => (
              <Pressable
                key={t}
                style={[
                  styles.themeButton,
                  { backgroundColor: theme === t ? colors.primary : colors.card, borderColor: colors.border },
                ]}
                onPress={() => setTheme(t)}
              >
                <Text
                  style={[
                    styles.themeButtonText,
                    { color: theme === t ? '#FFFFFF' : colors.text, fontFamily: FONT_FAMILIES.english.medium },
                  ]}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </SettingSection>

        <SettingSection title="Font Size">
          <Text style={[styles.subLabel, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            Arabic Text
          </Text>
          <View style={styles.fontButtons}>
            {fontSizes.map((size) => (
              <Pressable
                key={size}
                style={[
                  styles.fontButton,
                  {
                    backgroundColor: fontSizeArabic === size ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => updateFontSizeArabic(size)}
              >
                <Text
                  style={[
                    styles.fontButtonText,
                    { color: fontSizeArabic === size ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {size.charAt(0).toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.subLabel, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            Translation Text
          </Text>
          <View style={styles.fontButtons}>
            {fontSizes.map((size) => (
              <Pressable
                key={size}
                style={[
                  styles.fontButton,
                  {
                    backgroundColor: fontSizeTranslation === size ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => updateFontSizeTranslation(size)}
              >
                <Text
                  style={[
                    styles.fontButtonText,
                    { color: fontSizeTranslation === size ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {size.charAt(0).toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>
        </SettingSection>

        <SettingSection title="Translation">
          <ToggleRow label="Show Translation" value={showTranslation} onToggle={toggleTranslation} />
          {TRANSLATIONS.map((trans) => (
            <Pressable
              key={trans.id}
              style={[
                styles.settingRow,
                {
                  backgroundColor: selectedTranslation === trans.id ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => updateSelectedTranslation(trans.id)}
            >
              <Text
                style={[
                  styles.settingLabel,
                  {
                    color: selectedTranslation === trans.id ? '#FFFFFF' : colors.text,
                    fontFamily: FONT_FAMILIES.english.regular,
                  },
                ]}
              >
                {trans.name}
              </Text>
            </Pressable>
          ))}
        </SettingSection>

        <SettingSection title="Audio">
          <ToggleRow label="Gapless Playback" value={gaplessPlayback} onToggle={toggleGaplessPlayback} />
          {RECITERS.map((reciter) => (
            <Pressable
              key={reciter.id}
              style={[
                styles.settingRow,
                {
                  backgroundColor: selectedReciter === reciter.id ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => updateSelectedReciter(reciter.id)}
            >
              <View>
                <Text
                  style={[
                    styles.settingLabel,
                    {
                      color: selectedReciter === reciter.id ? '#FFFFFF' : colors.text,
                      fontFamily: FONT_FAMILIES.english.regular,
                    },
                  ]}
                >
                  {reciter.name}
                </Text>
                <Text
                  style={[
                    styles.reciterStyle,
                    {
                      color: selectedReciter === reciter.id ? '#FFFFFF' : colors.textSecondary,
                      fontFamily: FONT_FAMILIES.english.regular,
                    },
                  ]}
                >
                  {reciter.style}
                </Text>
              </View>
            </Pressable>
          ))}
        </SettingSection>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary, fontFamily: FONT_FAMILIES.english.regular }]}>
            DeenGuide v1.0.0
          </Text>
        </View>
      </ScrollView>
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
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  subLabel: {
    fontSize: 14,
    marginTop: 12,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 14,
  },
  reciterStyle: {
    fontSize: 12,
    marginTop: 2,
  },
  themeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  themeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeButtonText: {
    fontSize: 14,
  },
  fontButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  fontButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  fontButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 12,
  },
});
