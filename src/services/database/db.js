import * as SQLite from 'expo-sqlite';
import ayahsData from '../../../scripts/data/ayahs.json';
import surahsData from '../../../scripts/data/surahs.json';

let db = null;
let isInitializing = false;
let initPromise = null;

export const initDatabase = async () => {
  // Prevent multiple simultaneous initializations
  if (isInitializing) {
    console.log('Database initialization already in progress, waiting...');
    return initPromise;
  }
  
  if (db) {
    console.log('Database already initialized');
    return db;
  }

  isInitializing = true;
  
  initPromise = (async () => {
    try {
      console.log('Starting database initialization...');
      
      // Ensure SQLite module is available
      if (!SQLite || !SQLite.openDatabaseAsync) {
        throw new Error('SQLite module not available. Please ensure expo-sqlite is properly installed.');
      }
      
      // Open or create the database with retry logic
      console.log('Opening database...');
      let retries = 3;
      let lastError;
      
      while (retries > 0 && !db) {
        try {
          db = await SQLite.openDatabaseAsync('quran.db');
          console.log('Database opened successfully');
          break;
        } catch (err) {
          lastError = err;
          retries--;
          console.log(`Failed to open database, retries left: ${retries}`);
          if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
      }
      
      if (!db) {
        throw lastError || new Error('Failed to open database after retries');
      }
      
      // FORCE RESET: Set this to true to completely reset the database
      const FORCE_RESET = false;
      
      if (FORCE_RESET) {
        console.log('🔄 Force reset enabled - clearing all data...');
        await resetDatabase();
        console.log('Database initialized successfully with fresh data');
        isInitializing = false;
        return db;
      }
      
      // Create tables if they don't exist
      console.log('Creating tables...');
      await createTables();
      console.log('Tables created');
      
      // Check if we need to seed initial data
      console.log('Checking for existing data...');
      const surahCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM surahs');
      
      // If we don't have all 114 surahs, reload the complete data
      if (surahCount.count !== 114) {
        console.log(`Found ${surahCount.count} surahs, loading complete Quran data...`);
        // Clear existing data
        await db.execAsync('DELETE FROM ayahs; DELETE FROM surahs; DELETE FROM bookmarks; DELETE FROM last_read;');
        await seedInitialData();
      } else {
        console.log('Complete Quran data already loaded (114 surahs)');
      }

      console.log('✅ Database initialized successfully');
      isInitializing = false;
      return db;
    } catch (error) {
      isInitializing = false;
      db = null;
      console.error('❌ Error initializing database:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
      throw error;
    }
  })();
  
  return initPromise;
};

const createTables = async () => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS surahs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number INTEGER NOT NULL,
      name_arabic TEXT NOT NULL,
      name_english TEXT NOT NULL,
      name_translation TEXT NOT NULL,
      revelation_place TEXT NOT NULL,
      ayah_count INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ayahs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surah_id INTEGER NOT NULL,
      ayah_number INTEGER NOT NULL,
      text_arabic TEXT NOT NULL,
      text_translation TEXT,
      juz INTEGER NOT NULL,
      page INTEGER NOT NULL,
      hizb INTEGER,
      ruku INTEGER,
      FOREIGN KEY (surah_id) REFERENCES surahs(id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surah_id INTEGER NOT NULL,
      ayah_id INTEGER NOT NULL,
      note TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (surah_id) REFERENCES surahs(id),
      FOREIGN KEY (ayah_id) REFERENCES ayahs(id)
    );

    CREATE TABLE IF NOT EXISTS last_read (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      surah_id INTEGER NOT NULL,
      ayah_id INTEGER NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (surah_id) REFERENCES surahs(id),
      FOREIGN KEY (ayah_id) REFERENCES ayahs(id)
    );

    CREATE INDEX IF NOT EXISTS idx_ayahs_surah ON ayahs(surah_id);
    CREATE INDEX IF NOT EXISTS idx_ayahs_juz ON ayahs(juz);
    CREATE INDEX IF NOT EXISTS idx_bookmarks_surah ON bookmarks(surah_id);
  `);
};

const seedInitialData = async () => {
  console.log('Loading complete Quran data...');
  
  // Insert all 114 surahs
  console.log(`Inserting ${surahsData.length} surahs...`);
  for (const surah of surahsData) {
    await db.runAsync(
      'INSERT INTO surahs (number, name_arabic, name_english, name_translation, revelation_place, ayah_count) VALUES (?, ?, ?, ?, ?, ?)',
      [surah.number, surah.name_arabic, surah.name_english, surah.name_translation, surah.revelation_place, surah.ayah_count]
    );
  }
  console.log('✓ Surahs inserted');

  // Insert all 6236 ayahs in batches for better performance
  console.log(`Inserting ${ayahsData.length} ayahs...`);
  const batchSize = 100;
  for (let i = 0; i < ayahsData.length; i += batchSize) {
    const batch = ayahsData.slice(i, i + batchSize);
    for (const ayah of batch) {
      await db.runAsync(
        'INSERT INTO ayahs (surah_id, ayah_number, text_arabic, text_translation, juz, page, hizb, ruku) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [ayah.surah_id, ayah.ayah_number, ayah.text_arabic, ayah.text_translation, ayah.juz, ayah.page, ayah.hizb, ayah.ruku]
      );
    }
    if ((i + batchSize) % 1000 === 0) {
      console.log(`  Inserted ${Math.min(i + batchSize, ayahsData.length)}/${ayahsData.length} ayahs...`);
    }
  }
  console.log('✓ All ayahs inserted');
  console.log('✓ Complete Quran data loaded successfully!');
};

export const getDatabase = async () => {
  if (!db) {
    throw new Error('Database not initialized. Please wait for app initialization to complete.');
  }
  return db;
};

// Utility function to completely reset the database
export const resetDatabase = async () => {
  try {
    if (!db) {
      db = await SQLite.openDatabaseAsync('quran.db');
    }
    
    console.log('🗑️  Dropping all tables...');
    await db.execAsync(`
      DROP TABLE IF EXISTS bookmarks;
      DROP TABLE IF EXISTS last_read;
      DROP TABLE IF EXISTS ayahs;
      DROP TABLE IF EXISTS surahs;
    `);
    console.log('✓ All tables dropped');
    
    console.log('📋 Creating fresh tables...');
    await createTables();
    console.log('✓ Tables created');
    
    console.log('📥 Loading complete Quran data...');
    await seedInitialData();
    console.log('✅ Database reset complete!');
    
    return true;
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
};
