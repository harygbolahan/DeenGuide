import { createContext, useContext, useEffect, useState } from 'react';
import {
  getFontSizeArabic,
  getFontSizeTranslation,
  getGaplessPlayback,
  getSelectedReciter,
  getSelectedTranslation,
  getShowTranslation,
  setFontSizeArabic,
  setFontSizeTranslation,
  setGaplessPlayback,
  setSelectedReciter,
  setSelectedTranslation,
  setShowTranslation,
} from '../services/storage/storageService';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [fontSizeArabic, setFontSizeArabicState] = useState('medium');
  const [fontSizeTranslation, setFontSizeTranslationState] = useState('medium');
  const [selectedReciter, setSelectedReciterState] = useState('alafasy');
  const [selectedTranslation, setSelectedTranslationState] = useState('en-sahih');
  const [showTranslation, setShowTranslationState] = useState(true);
  const [gaplessPlayback, setGaplessPlaybackState] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const [arabic, translation, reciter, trans, show, gapless] = await Promise.all([
      getFontSizeArabic(),
      getFontSizeTranslation(),
      getSelectedReciter(),
      getSelectedTranslation(),
      getShowTranslation(),
      getGaplessPlayback(),
    ]);

    setFontSizeArabicState(arabic);
    setFontSizeTranslationState(translation);
    setSelectedReciterState(reciter);
    setSelectedTranslationState(trans);
    setShowTranslationState(show);
    setGaplessPlaybackState(gapless);
  };

  const updateFontSizeArabic = async (size) => {
    setFontSizeArabicState(size);
    await setFontSizeArabic(size);
  };

  const updateFontSizeTranslation = async (size) => {
    setFontSizeTranslationState(size);
    await setFontSizeTranslation(size);
  };

  const updateSelectedReciter = async (reciterId) => {
    setSelectedReciterState(reciterId);
    await setSelectedReciter(reciterId);
  };

  const updateSelectedTranslation = async (translationId) => {
    setSelectedTranslationState(translationId);
    await setSelectedTranslation(translationId);
  };

  const toggleTranslation = async () => {
    const newValue = !showTranslation;
    setShowTranslationState(newValue);
    await setShowTranslation(newValue);
  };

  const toggleGaplessPlayback = async () => {
    const newValue = !gaplessPlayback;
    setGaplessPlaybackState(newValue);
    await setGaplessPlayback(newValue);
  };

  return (
    <SettingsContext.Provider
      value={{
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
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};
