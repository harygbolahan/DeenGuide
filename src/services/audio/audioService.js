import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { RECITERS } from '../../constants/reciters';

let sound = null;
let currentAyah = null;
let nextSound = null;
let isPreloading = false;

export const initAudio = async () => {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });
  } catch (error) {
    console.error('Error initializing audio:', error);
  }
};

export const playAyah = async (surahNumber, ayahNumber, reciterId, onPlaybackStatusUpdate) => {
  try {
    // If we have a preloaded sound for this ayah, use it
    if (nextSound && nextSound.ayahNumber === ayahNumber && nextSound.surahNumber === surahNumber) {
      console.log('Using preloaded audio for ayah', ayahNumber);
      
      // Stop current playback if any
      if (sound) {
        await sound.unloadAsync();
      }
      
      sound = nextSound.sound;
      currentAyah = { surahNumber, ayahNumber };
      nextSound = null;
      
      // Set the status update callback and start playing
      sound.setOnPlaybackStatusUpdate(onPlaybackStatusUpdate);
      await sound.playAsync();
      
      console.log('✓ Preloaded audio playing');
      return sound;
    }

    // Stop current playback if any
    if (sound) {
      await sound.unloadAsync();
      sound = null;
    }

    const reciter = RECITERS.find(r => r.id === reciterId);
    if (!reciter) {
      throw new Error('Reciter not found');
    }

    const audioUri = getAudioUri(reciterId, surahNumber, ayahNumber, reciter);

    console.log(`Attempting to play: Surah ${surahNumber}, Ayah ${ayahNumber}`);
    console.log(`Audio URL: ${audioUri}`);

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: audioUri },
      { shouldPlay: true },
      onPlaybackStatusUpdate
    );

    sound = newSound;
    currentAyah = { surahNumber, ayahNumber };
    
    console.log('✓ Audio loaded and playing');
    return sound;
  } catch (error) {
    console.error('Error playing ayah:', error);
    console.error('Error details:', error.message);
    throw error;
  }
};

const getAudioUri = (reciterId, surahNumber, ayahNumber, reciter) => {
  // Check if audio is downloaded locally
  const localPath = getLocalAudioPath(reciterId, surahNumber, ayahNumber);
  
  try {
    // For now, just use online URL (FileSystem.getInfoAsync is async)
    // We'll handle local files in a future update
    const paddedSurah = String(surahNumber).padStart(3, '0');
    const paddedAyah = String(ayahNumber).padStart(3, '0');
    return `${reciter.baseUrl}/${paddedSurah}${paddedAyah}.mp3`;
  } catch (error) {
    const paddedSurah = String(surahNumber).padStart(3, '0');
    const paddedAyah = String(ayahNumber).padStart(3, '0');
    return `${reciter.baseUrl}/${paddedSurah}${paddedAyah}.mp3`;
  }
};

export const preloadNextAyah = async (surahNumber, ayahNumber, reciterId) => {
  if (isPreloading) {
    console.log('Already preloading, skipping...');
    return;
  }

  try {
    isPreloading = true;
    
    // Clear any existing preloaded sound
    if (nextSound) {
      await nextSound.sound.unloadAsync();
      nextSound = null;
    }

    const reciter = RECITERS.find(r => r.id === reciterId);
    if (!reciter) {
      throw new Error('Reciter not found');
    }

    const audioUri = getAudioUri(reciterId, surahNumber, ayahNumber, reciter);

    console.log(`Preloading next ayah: Surah ${surahNumber}, Ayah ${ayahNumber}`);

    const { sound: preloadedSound } = await Audio.Sound.createAsync(
      { uri: audioUri },
      { shouldPlay: false }
    );

    nextSound = {
      sound: preloadedSound,
      surahNumber,
      ayahNumber,
    };
    
    console.log('✓ Next ayah preloaded');
    isPreloading = false;
  } catch (error) {
    console.error('Error preloading next ayah:', error);
    isPreloading = false;
  }
};

export const pauseAudio = async () => {
  if (sound) {
    await sound.pauseAsync();
  }
};

export const resumeAudio = async () => {
  if (sound) {
    await sound.playAsync();
  }
};

export const stopAudio = async () => {
  if (sound) {
    await sound.stopAsync();
    await sound.unloadAsync();
    sound = null;
    currentAyah = null;
  }
  
  // Clear preloaded sound
  if (nextSound) {
    await nextSound.sound.unloadAsync();
    nextSound = null;
  }
};

export const getPlaybackStatus = async () => {
  if (sound) {
    return await sound.getStatusAsync();
  }
  return null;
};

export const getLocalAudioPath = (reciterId, surahNumber, ayahNumber) => {
  const paddedSurah = String(surahNumber).padStart(3, '0');
  const paddedAyah = String(ayahNumber).padStart(3, '0');
  return `${FileSystem.documentDirectory}audio/${reciterId}/${paddedSurah}/${paddedAyah}.mp3`;
};

export const getCurrentAyah = () => currentAyah;
