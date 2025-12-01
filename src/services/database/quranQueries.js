import { getDatabase } from './db';

export const getAllSurahs = async () => {
  const db = await getDatabase();
  const result = await db.getAllAsync('SELECT * FROM surahs ORDER BY number');
  return result;
};

export const getSurahById = async (surahId) => {
  try {
    const db = await getDatabase();
    const result = await db.getFirstAsync('SELECT * FROM surahs WHERE id = ?', [surahId]);
    return result;
  } catch (error) {
    console.error('Error getting surah by id:', error);
    throw error;
  }
};

export const getSurahByNumber = async (surahNumber) => {
  try {
    const db = await getDatabase();
    const result = await db.getFirstAsync('SELECT * FROM surahs WHERE number = ?', [surahNumber]);
    return result;
  } catch (error) {
    console.error('Error getting surah by number:', error);
    throw error;
  }
};

export const getAyahsBySurah = async (surahId) => {
  try {
    const db = await getDatabase();
    const result = await db.getAllAsync(
      'SELECT * FROM ayahs WHERE surah_id = ? ORDER BY ayah_number',
      [surahId]
    );
    return result;
  } catch (error) {
    console.error('Error getting ayahs by surah:', error);
    throw error;
  }
};

export const getAyahsByJuz = async (juzNumber) => {
  const db = await getDatabase();
  const result = await db.getAllAsync(
    `SELECT a.*, s.name_arabic as surah_name, s.number as surah_number 
     FROM ayahs a 
     JOIN surahs s ON a.surah_id = s.id 
     WHERE a.juz = ? 
     ORDER BY a.page, a.ayah_number`,
    [juzNumber]
  );
  return result;
};

export const getJuzList = async () => {
  const db = await getDatabase();
  const result = await db.getAllAsync(
    `SELECT DISTINCT juz, 
     MIN(page) as start_page,
     (SELECT s.name_arabic FROM surahs s 
      JOIN ayahs a2 ON s.id = a2.surah_id 
      WHERE a2.juz = ayahs.juz 
      ORDER BY a2.page, a2.ayah_number 
      LIMIT 1) as start_surah
     FROM ayahs 
     GROUP BY juz 
     ORDER BY juz`
  );
  return result;
};

export const searchQuran = async (searchTerm) => {
  const db = await getDatabase();
  const searchPattern = `%${searchTerm}%`;
  const result = await db.getAllAsync(
    `SELECT a.*, s.name_arabic as surah_name, s.name_english as surah_name_english, s.number as surah_number
     FROM ayahs a
     JOIN surahs s ON a.surah_id = s.id
     WHERE a.text_arabic LIKE ? OR a.text_translation LIKE ?
     ORDER BY a.surah_id, a.ayah_number
     LIMIT 50`,
    [searchPattern, searchPattern]
  );
  return result;
};
