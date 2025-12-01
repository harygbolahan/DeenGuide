import { createContext, useContext, useState } from 'react';
import {
  addBookmark,
  getAllBookmarks,
  getLastRead,
  removeBookmark,
  updateBookmarkNote,
  updateLastRead,
} from '../services/database/bookmarkQueries';
import {
  getAllSurahs,
  getAyahsBySurah,
  getJuzList,
  getSurahById,
  searchQuran,
} from '../services/database/quranQueries';

const QuranContext = createContext();

export const QuranProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [surahs, setSurahs] = useState([]);
  const [juzList, setJuzList] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [lastRead, setLastRead] = useState(null);

  // This will be called from splash screen after DB is ready
  const initializeQuran = async () => {
    try {
      await loadSurahs();
      await loadJuzList();
      await loadBookmarks();
      await loadLastRead();
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading Quran data:', error);
      setIsLoading(false);
    }
  };

  const loadSurahs = async () => {
    const data = await getAllSurahs();
    setSurahs(data);
  };

  const loadJuzList = async () => {
    const data = await getJuzList();
    setJuzList(data);
  };

  const loadBookmarks = async () => {
    const data = await getAllBookmarks();
    setBookmarks(data);
  };

  const loadLastRead = async () => {
    const data = await getLastRead();
    setLastRead(data);
  };

  const getSurah = async (surahId) => {
    return await getSurahById(surahId);
  };

  const getAyahs = async (surahId) => {
    return await getAyahsBySurah(surahId);
  };

  const search = async (searchTerm) => {
    return await searchQuran(searchTerm);
  };

  const addNewBookmark = async (surahId, ayahId, note = null) => {
    await addBookmark(surahId, ayahId, note);
    await loadBookmarks();
  };

  const deleteBookmark = async (bookmarkId) => {
    await removeBookmark(bookmarkId);
    await loadBookmarks();
  };

  const updateBookmark = async (bookmarkId, note) => {
    await updateBookmarkNote(bookmarkId, note);
    await loadBookmarks();
  };

  const saveLastRead = async (surahId, ayahId) => {
    await updateLastRead(surahId, ayahId);
    await loadLastRead();
  };

  return (
    <QuranContext.Provider
      value={{
        isLoading,
        surahs,
        juzList,
        bookmarks,
        lastRead,
        getSurah,
        getAyahs,
        search,
        addNewBookmark,
        deleteBookmark,
        updateBookmark,
        saveLastRead,
        initializeQuran, // Expose this so splash screen can call it
      }}
    >
      {children}
    </QuranContext.Provider>
  );
};

export const useQuran = () => {
  const context = useContext(QuranContext);
  if (!context) {
    throw new Error('useQuran must be used within QuranProvider');
  }
  return context;
};
