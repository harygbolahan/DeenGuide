import * as FileSystem from 'expo-file-system/legacy';
import { RECITERS } from '../../constants/reciters';

export const downloadSurah = async (surahNumber, ayahCount, reciterId, onProgress) => {
  try {
    const reciter = RECITERS.find(r => r.id === reciterId);
    if (!reciter) {
      throw new Error('Reciter not found');
    }

    const surahDir = `${FileSystem.documentDirectory}audio/${reciterId}/${String(surahNumber).padStart(3, '0')}`;
    
    // Create directory if it doesn't exist
    const dirInfo = await FileSystem.getInfoAsync(surahDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(surahDir, { intermediates: true });
    }

    const downloads = [];
    for (let i = 1; i <= ayahCount; i++) {
      const paddedSurah = String(surahNumber).padStart(3, '0');
      const paddedAyah = String(i).padStart(3, '0');
      const url = `${reciter.baseUrl}/${paddedSurah}${paddedAyah}.mp3`;
      const localPath = `${surahDir}/${paddedAyah}.mp3`;

      // Check if already downloaded
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      if (!fileInfo.exists) {
        downloads.push({ url, localPath, ayahNumber: i });
      }
    }

    let completed = 0;
    const total = downloads.length;

    for (const download of downloads) {
      await FileSystem.downloadAsync(download.url, download.localPath);
      completed++;
      if (onProgress) {
        onProgress(completed, total);
      }
    }

    return { success: true, downloaded: completed };
  } catch (error) {
    console.error('Error downloading surah:', error);
    throw error;
  }
};

export const downloadJuz = async (juzNumber, ayahs, reciterId, onProgress) => {
  try {
    const reciter = RECITERS.find(r => r.id === reciterId);
    if (!reciter) {
      throw new Error('Reciter not found');
    }

    const downloads = [];
    
    for (const ayah of ayahs) {
      const surahDir = `${FileSystem.documentDirectory}audio/${reciterId}/${String(ayah.surah_number).padStart(3, '0')}`;
      
      // Create directory if it doesn't exist
      const dirInfo = await FileSystem.getInfoAsync(surahDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(surahDir, { intermediates: true });
      }

      const paddedSurah = String(ayah.surah_number).padStart(3, '0');
      const paddedAyah = String(ayah.ayah_number).padStart(3, '0');
      const url = `${reciter.baseUrl}/${paddedSurah}${paddedAyah}.mp3`;
      const localPath = `${surahDir}/${paddedAyah}.mp3`;

      // Check if already downloaded
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      if (!fileInfo.exists) {
        downloads.push({ url, localPath });
      }
    }

    let completed = 0;
    const total = downloads.length;

    for (const download of downloads) {
      await FileSystem.downloadAsync(download.url, download.localPath);
      completed++;
      if (onProgress) {
        onProgress(completed, total);
      }
    }

    return { success: true, downloaded: completed };
  } catch (error) {
    console.error('Error downloading juz:', error);
    throw error;
  }
};

export const isAyahDownloaded = async (surahNumber, ayahNumber, reciterId) => {
  try {
    const paddedSurah = String(surahNumber).padStart(3, '0');
    const paddedAyah = String(ayahNumber).padStart(3, '0');
    const localPath = `${FileSystem.documentDirectory}audio/${reciterId}/${paddedSurah}/${paddedAyah}.mp3`;
    
    const fileInfo = await FileSystem.getInfoAsync(localPath);
    return fileInfo.exists;
  } catch (error) {
    return false;
  }
};

export const deleteSurahAudio = async (surahNumber, reciterId) => {
  try {
    const surahDir = `${FileSystem.documentDirectory}audio/${reciterId}/${String(surahNumber).padStart(3, '0')}`;
    const dirInfo = await FileSystem.getInfoAsync(surahDir);
    
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(surahDir, { idempotent: true });
    }
  } catch (error) {
    console.error('Error deleting surah audio:', error);
  }
};
