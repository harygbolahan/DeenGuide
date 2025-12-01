import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  THEME: '@theme',
  FONT_SIZE_ARABIC: '@font_size_arabic',
  FONT_SIZE_TRANSLATION: '@font_size_translation',
  SELECTED_RECITER: '@selected_reciter',
  SELECTED_TRANSLATION: '@selected_translation',
  SHOW_TRANSLATION: '@show_translation',
  GAPLESS_PLAYBACK: '@gapless_playback',
};

export const getTheme = async () => {
  try {
    const theme = await AsyncStorage.getItem(KEYS.THEME);
    return theme || 'light';
  } catch (error) {
    console.error('Error getting theme:', error);
    return 'light';
  }
};

export const setTheme = async (theme) => {
  try {
    await AsyncStorage.setItem(KEYS.THEME, theme);
  } catch (error) {
    console.error('Error setting theme:', error);
  }
};

export const getFontSizeArabic = async () => {
  try {
    const size = await AsyncStorage.getItem(KEYS.FONT_SIZE_ARABIC);
    return size || 'medium';
  } catch (error) {
    console.error('Error getting font size:', error);
    return 'medium';
  }
};

export const setFontSizeArabic = async (size) => {
  try {
    await AsyncStorage.setItem(KEYS.FONT_SIZE_ARABIC, size);
  } catch (error) {
    console.error('Error setting font size:', error);
  }
};

export const getFontSizeTranslation = async () => {
  try {
    const size = await AsyncStorage.getItem(KEYS.FONT_SIZE_TRANSLATION);
    return size || 'medium';
  } catch (error) {
    console.error('Error getting font size:', error);
    return 'medium';
  }
};

export const setFontSizeTranslation = async (size) => {
  try {
    await AsyncStorage.setItem(KEYS.FONT_SIZE_TRANSLATION, size);
  } catch (error) {
    console.error('Error setting font size:', error);
  }
};

export const getSelectedReciter = async () => {
  try {
    const reciter = await AsyncStorage.getItem(KEYS.SELECTED_RECITER);
    return reciter || 'alafasy';
  } catch (error) {
    console.error('Error getting reciter:', error);
    return 'alafasy';
  }
};

export const setSelectedReciter = async (reciterId) => {
  try {
    await AsyncStorage.setItem(KEYS.SELECTED_RECITER, reciterId);
  } catch (error) {
    console.error('Error setting reciter:', error);
  }
};

export const getSelectedTranslation = async () => {
  try {
    const translation = await AsyncStorage.getItem(KEYS.SELECTED_TRANSLATION);
    return translation || 'en-sahih';
  } catch (error) {
    console.error('Error getting translation:', error);
    return 'en-sahih';
  }
};

export const setSelectedTranslation = async (translationId) => {
  try {
    await AsyncStorage.setItem(KEYS.SELECTED_TRANSLATION, translationId);
  } catch (error) {
    console.error('Error setting translation:', error);
  }
};

export const getShowTranslation = async () => {
  try {
    const show = await AsyncStorage.getItem(KEYS.SHOW_TRANSLATION);
    return show === 'true';
  } catch (error) {
    console.error('Error getting show translation:', error);
    return true;
  }
};

export const setShowTranslation = async (show) => {
  try {
    await AsyncStorage.setItem(KEYS.SHOW_TRANSLATION, show.toString());
  } catch (error) {
    console.error('Error setting show translation:', error);
  }
};

export const getGaplessPlayback = async () => {
  try {
    const gapless = await AsyncStorage.getItem(KEYS.GAPLESS_PLAYBACK);
    return gapless === 'true';
  } catch (error) {
    console.error('Error getting gapless playback:', error);
    return false;
  }
};

export const setGaplessPlayback = async (enabled) => {
  try {
    await AsyncStorage.setItem(KEYS.GAPLESS_PLAYBACK, enabled.toString());
  } catch (error) {
    console.error('Error setting gapless playback:', error);
  }
};
