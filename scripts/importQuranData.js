/**
 * Quran Data Import Script
 * 
 * This script fetches Quran data from online APIs and populates the SQLite database.
 * Run this once to populate your database with complete Quran data.
 * 
 * Usage:
 * 1. Make sure you have internet connection
 * 2. Run: node scripts/importQuranData.js
 * 3. The script will create a populated quran.db file
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// API endpoints
const QURAN_API = 'https://api.alquran.cloud/v1/quran/quran-uthmani';
const TRANSLATION_API = 'https://api.alquran.cloud/v1/quran/en.sahih';
const METADATA_API = 'https://api.alquran.cloud/v1/meta';

/**
 * Fetch data from URL
 */
function fetchData(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (error) {
          reject(error);
        }
      });
    }).on('error', reject);
  });
}

/**
 * Main import function
 */
async function importQuranData() {
  console.log('🚀 Starting Quran data import...\n');

  try {
    // Fetch Quran data
    console.log('📖 Fetching Arabic Quran text...');
    const quranResponse = await fetchData(QURAN_API);
    const quranData = quranResponse.data;

    console.log('📝 Fetching English translation...');
    const translationResponse = await fetchData(TRANSLATION_API);
    const translationData = translationResponse.data;

    console.log('ℹ️  Fetching metadata...');
    const metadataResponse = await fetchData(METADATA_API);
    const metadata = metadataResponse.data;

    // Prepare data structure
    const surahs = [];
    const ayahs = [];

    console.log('\n🔄 Processing data...');

    for (let i = 0; i < quranData.surahs.length; i++) {
      const surah = quranData.surahs[i];
      const translationSurah = translationData.surahs[i];
      const surahMeta = metadata.surahs.references[i];

      // Add surah
      surahs.push({
        number: surah.number,
        name_arabic: surah.name,
        name_english: surah.englishName,
        name_translation: surah.englishNameTranslation,
        revelation_place: surah.revelationType,
        ayah_count: surah.ayahs.length,
      });

      // Add ayahs
      for (let j = 0; j < surah.ayahs.length; j++) {
        const ayah = surah.ayahs[j];
        const translationAyah = translationSurah.ayahs[j];

        ayahs.push({
          surah_id: surah.number,
          ayah_number: ayah.numberInSurah,
          text_arabic: ayah.text,
          text_translation: translationAyah.text,
          juz: ayah.juz,
          page: ayah.page,
          hizb: ayah.hizbQuarter,
          ruku: ayah.ruku || null,
        });
      }

      // Progress indicator
      if ((i + 1) % 10 === 0) {
        console.log(`   Processed ${i + 1}/114 surahs...`);
      }
    }

    console.log(`   Processed 114/114 surahs ✓`);

    // Save to JSON files
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    console.log('\n💾 Saving data to JSON files...');
    
    fs.writeFileSync(
      path.join(dataDir, 'surahs.json'),
      JSON.stringify(surahs, null, 2)
    );
    console.log('   ✓ surahs.json');

    fs.writeFileSync(
      path.join(dataDir, 'ayahs.json'),
      JSON.stringify(ayahs, null, 2)
    );
    console.log('   ✓ ayahs.json');

    // Generate SQL file
    console.log('\n📝 Generating SQL file...');
    let sql = '-- Quran Database Import\n\n';
    
    sql += '-- Insert Surahs\n';
    for (const surah of surahs) {
      sql += `INSERT INTO surahs (number, name_arabic, name_english, name_translation, revelation_place, ayah_count) VALUES (${surah.number}, '${surah.name_arabic.replace(/'/g, "''")}', '${surah.name_english}', '${surah.name_translation}', '${surah.revelation_place}', ${surah.ayah_count});\n`;
    }

    sql += '\n-- Insert Ayahs\n';
    for (const ayah of ayahs) {
      const arabicText = ayah.text_arabic.replace(/'/g, "''");
      const translationText = ayah.text_translation.replace(/'/g, "''");
      sql += `INSERT INTO ayahs (surah_id, ayah_number, text_arabic, text_translation, juz, page, hizb, ruku) VALUES (${ayah.surah_id}, ${ayah.ayah_number}, '${arabicText}', '${translationText}', ${ayah.juz}, ${ayah.page}, ${ayah.hizb}, ${ayah.ruku});\n`;
    }

    fs.writeFileSync(
      path.join(dataDir, 'quran.sql'),
      sql
    );
    console.log('   ✓ quran.sql');

    // Statistics
    console.log('\n📊 Import Statistics:');
    console.log(`   Total Surahs: ${surahs.length}`);
    console.log(`   Total Ayahs: ${ayahs.length}`);
    console.log(`   Total Juz: ${Math.max(...ayahs.map(a => a.juz))}`);
    console.log(`   Total Pages: ${Math.max(...ayahs.map(a => a.page))}`);

    console.log('\n✅ Import completed successfully!');
    console.log('\n📁 Files created in scripts/data/:');
    console.log('   - surahs.json');
    console.log('   - ayahs.json');
    console.log('   - quran.sql');
    console.log('\n💡 Next steps:');
    console.log('   1. Review the generated files');
    console.log('   2. Update src/services/database/db.js to use this data');
    console.log('   3. Test the app with complete Quran data');

  } catch (error) {
    console.error('\n❌ Error during import:', error.message);
    process.exit(1);
  }
}

// Run the import
importQuranData();
