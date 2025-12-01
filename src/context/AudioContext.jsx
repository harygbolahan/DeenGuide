import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  initAudio,
  pauseAudio,
  playAyah,
  preloadNextAyah,
  resumeAudio,
  stopAudio
} from '../services/audio/audioService';
import { useSettings } from './SettingsContext';

const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAyah, setCurrentAyah] = useState(null);
  const [playbackStatus, setPlaybackStatus] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { selectedReciter } = useSettings();

  // Use refs to always have latest values in callback
  const playlistRef = React.useRef([]);
  const currentIndexRef = React.useRef(0);
  const preloadedRef = React.useRef(new Set());

  // Keep refs in sync
  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    initAudio();
  }, []);

  const onPlaybackStatusUpdate = React.useCallback((status) => {
    setPlaybackStatus(status);
    setIsPlaying(status.isPlaying);

    const currentPlaylist = playlistRef.current;
    const currentIdx = currentIndexRef.current;

    // Preload next ayah when current is 50% played
    if (status.isLoaded && status.positionMillis > 0 && status.durationMillis > 0) {
      const progress = status.positionMillis / status.durationMillis;
      if (progress > 0.5 && currentPlaylist.length > 0 && currentIdx < currentPlaylist.length - 1) {
        const nextIndex = currentIdx + 1;
        const nextAyah = currentPlaylist[nextIndex];
        const preloadKey = `${nextAyah.surahNumber}-${nextAyah.ayahNumber}`;
        
        // Only preload once
        if (!preloadedRef.current.has(preloadKey)) {
          console.log('Preloading ayah', nextAyah.ayahNumber);
          preloadedRef.current.add(preloadKey);
          preloadNextAyah(nextAyah.surahNumber, nextAyah.ayahNumber, selectedReciter);
        }
      }
    }

    // Handle auto-play next ayah
    if (status.didJustFinish && currentPlaylist.length > 0 && currentIdx < currentPlaylist.length - 1) {
      const nextIndex = currentIdx + 1;
      const nextAyah = currentPlaylist[nextIndex];
      console.log(`Ayah ${currentIdx + 1}/${currentPlaylist.length} finished, playing ayah ${nextIndex + 1}...`);
      
      // Update refs immediately before playing
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      setCurrentAyah({ surahNumber: nextAyah.surahNumber, ayahNumber: nextAyah.ayahNumber });
      
      // Play immediately (should use preloaded audio)
      playAyah(nextAyah.surahNumber, nextAyah.ayahNumber, selectedReciter, onPlaybackStatusUpdate)
        .then(() => {
          console.log(`✓ Ayah ${nextIndex + 1} playing successfully`);
          setIsPlaying(true);
        })
        .catch(error => console.error('Error playing next ayah:', error));
    } else if (status.didJustFinish) {
      console.log('✓ Playlist finished - all ayahs played');
    }
  }, [selectedReciter]);

  const play = async (surahNumber, ayahNumber) => {
    try {
      await playAyah(surahNumber, ayahNumber, selectedReciter, onPlaybackStatusUpdate);
      setCurrentAyah({ surahNumber, ayahNumber });
      setIsPlaying(true);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const playPlaylist = async (ayahsList, startIndex = 0) => {
    try {
      console.log('Starting playlist with', ayahsList.length, 'ayahs, starting at index', startIndex);
      preloadedRef.current.clear(); // Clear preload tracking
      
      // Update state and refs
      setPlaylist(ayahsList);
      playlistRef.current = ayahsList;
      setCurrentIndex(startIndex);
      currentIndexRef.current = startIndex;
      
      const firstAyah = ayahsList[startIndex];
      console.log('Playing first ayah:', firstAyah.ayahNumber);
      
      await playAyah(firstAyah.surahNumber, firstAyah.ayahNumber, selectedReciter, onPlaybackStatusUpdate);
      setCurrentAyah({ surahNumber: firstAyah.surahNumber, ayahNumber: firstAyah.ayahNumber });
      setIsPlaying(true);
      
      // Preload the next ayah immediately
      if (ayahsList.length > startIndex + 1) {
        const nextAyah = ayahsList[startIndex + 1];
        const preloadKey = `${nextAyah.surahNumber}-${nextAyah.ayahNumber}`;
        console.log('Preloading next ayah:', nextAyah.ayahNumber);
        preloadedRef.current.add(preloadKey);
        preloadNextAyah(nextAyah.surahNumber, nextAyah.ayahNumber, selectedReciter);
      }
    } catch (error) {
      console.error('Error playing playlist:', error);
    }
  };

  const pause = async () => {
    try {
      await pauseAudio();
      setIsPlaying(false);
    } catch (error) {
      console.error('Error pausing audio:', error);
    }
  };

  const resume = async () => {
    try {
      // Check if audio has finished (didJustFinish or at the end)
      if (playbackStatus?.didJustFinish || (playbackStatus && playbackStatus.positionMillis >= playbackStatus.durationMillis)) {
        // Replay the current ayah
        if (currentAyah) {
          console.log('Audio finished, replaying current ayah:', currentAyah.ayahNumber);
          await playAyah(currentAyah.surahNumber, currentAyah.ayahNumber, selectedReciter, onPlaybackStatusUpdate);
          setIsPlaying(true);
        }
      } else {
        // Normal resume
        await resumeAudio();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error resuming audio:', error);
    }
  };

  const stop = async () => {
    try {
      await stopAudio();
      setIsPlaying(false);
      setCurrentAyah(null);
      setPlaybackStatus(null);
      setPlaylist([]);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  };

  const playNext = async () => {
    if (playlist.length > 0 && currentIndex < playlist.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextAyah = playlist[nextIndex];
      setCurrentIndex(nextIndex);
      await play(nextAyah.surahNumber, nextAyah.ayahNumber);
      
      // Preload the next one
      if (playlist.length > nextIndex + 1) {
        const followingAyah = playlist[nextIndex + 1];
        preloadNextAyah(followingAyah.surahNumber, followingAyah.ayahNumber, selectedReciter);
      }
    }
  };

  const playPrevious = async () => {
    if (playlist.length > 0 && currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      const prevAyah = playlist[prevIndex];
      setCurrentIndex(prevIndex);
      await play(prevAyah.surahNumber, prevAyah.ayahNumber);
    }
  };

  return (
    <AudioContext.Provider
      value={{
        isPlaying,
        currentAyah,
        playbackStatus,
        playlist,
        currentIndex,
        play,
        playPlaylist,
        pause,
        resume,
        stop,
        playNext,
        playPrevious,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
};
