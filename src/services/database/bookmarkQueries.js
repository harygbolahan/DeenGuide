import { getDatabase } from './db';

export const getAllBookmarks = async () => {
  const db = await getDatabase();
  const result = await db.getAllAsync(
    `SELECT b.*, s.name_arabic as surah_name, s.number as surah_number, 
     a.ayah_number, a.text_arabic
     FROM bookmarks b
     JOIN surahs s ON b.surah_id = s.id
     JOIN ayahs a ON b.ayah_id = a.id
     ORDER BY b.created_at DESC`
  );
  return result;
};

export const addBookmark = async (surahId, ayahId, note = null) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO bookmarks (surah_id, ayah_id, note) VALUES (?, ?, ?)',
    [surahId, ayahId, note]
  );
  return result;
};

export const removeBookmark = async (bookmarkId) => {
  const db = await getDatabase();
  const result = await db.runAsync('DELETE FROM bookmarks WHERE id = ?', [bookmarkId]);
  return result;
};

export const updateBookmarkNote = async (bookmarkId, note) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'UPDATE bookmarks SET note = ? WHERE id = ?',
    [note, bookmarkId]
  );
  return result;
};

export const isAyahBookmarked = async (ayahId) => {
  const db = await getDatabase();
  const result = await db.getFirstAsync(
    'SELECT id FROM bookmarks WHERE ayah_id = ?',
    [ayahId]
  );
  return result !== null;
};

export const getLastRead = async () => {
  const db = await getDatabase();
  const result = await db.getFirstAsync(
    `SELECT lr.*, s.name_arabic as surah_name, s.number as surah_number, 
     a.ayah_number
     FROM last_read lr
     JOIN surahs s ON lr.surah_id = s.id
     JOIN ayahs a ON lr.ayah_id = a.id
     WHERE lr.id = 1`
  );
  return result;
};

export const updateLastRead = async (surahId, ayahId) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT OR REPLACE INTO last_read (id, surah_id, ayah_id, updated_at) 
     VALUES (1, ?, ?, CURRENT_TIMESTAMP)`,
    [surahId, ayahId]
  );
  return result;
};
