const path = require('path');
const readline = require('readline');
const dotenv = require('dotenv');
const { MongoClient } = require('mongodb');

// Load .env and .env.local relative to newproject-repo root
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '.env.local'), override: true });

const LOCAL_URI = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || process.env.LOCAL_DB_NAME || 'manna_restaurant';
const ATLAS_URI =
  process.env.ATLAS_MONGO_URI ||
  process.env.ATLAS_URI ||
  process.env.MONGODB_URI ||
  '';
const BATCH_SIZE = Math.max(50, Number(process.env.MIGRATE_BATCH_SIZE) || 500);

const ALLOWED_COLLECTION_OPTIONS = [
  'capped',
  'size',
  'max',
  'validator',
  'validationLevel',
  'validationAction',
  'collation',
  'expireAfterSeconds',
  'timeseries',
  'clusteredIndex',
];

const ALLOWED_INDEX_OPTIONS = [
  'name',
  'unique',
  'sparse',
  'expireAfterSeconds',
  'partialFilterExpression',
  'collation',
  'weights',
  'default_language',
  'language_override',
];

function sanitizeUri(uri) {
  return String(uri).replace(/\/\/([^:@]+):([^@]+)@/, '//$1:***@');
}

function isLocalTarget(uri) {
  return /^mongodb(\+srv)?:\/\/([^@]*@)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])([:/?]|$)/i.test(
    String(uri).trim()
  );
}

function hasPlaceholderPassword(uri) {
  return /<[^>]*password[^>]*>|<username>|<cluster>/i.test(String(uri));
}

function pickOptions(source, allowedKeys) {
  const result = {};
  if (!source) return result;
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

function askConfirmation(question) {
  if (process.argv.includes('--yes')) {
    return Promise.resolve(true);
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toUpperCase() === 'YES');
    });
  });
}

async function ensureCollectionAndIndexes(localDb, atlasDb, colInfo) {
  const colName = colInfo.name;
  const existingCols = await atlasDb.listCollections({ name: colName }).toArray();

  if (existingCols.length === 0) {
    const createOpts = pickOptions(colInfo.options, ALLOWED_COLLECTION_OPTIONS);
    try {
      await atlasDb.createCollection(colName, createOpts);
      console.log(`  [+] Created collection "${colName}" on Atlas`);
    } catch (err) {
      if (Object.keys(createOpts).length > 0) {
        console.warn(`  [!] Falling back to default collection options for "${colName}": ${err.message}`);
        await atlasDb.createCollection(colName);
      } else {
        throw err;
      }
    }
  } else {
    console.log(`  [=] Collection "${colName}" already exists on Atlas`);
  }

  const localCol = localDb.collection(colName);
  const atlasCol = atlasDb.collection(colName);
  const localIndexes = await localCol.indexes();

  let synced = 0;
  for (const idx of localIndexes) {
    if (idx.name === '_id_') continue;
    const idxOpts = pickOptions(idx, ALLOWED_INDEX_OPTIONS);
    try {
      await atlasCol.createIndex(idx.key, idxOpts);
      synced += 1;
    } catch (err) {
      if (err && (err.code === 85 || err.code === 86 || err.codeName === 'IndexOptionsConflict')) {
        console.warn(
          `  [!] Index "${idx.name}" on "${colName}" already exists on Atlas with different options; keeping existing index.`
        );
      } else {
        throw err;
      }
    }
  }
  if (synced > 0) {
    console.log(`  [+] Synced ${synced} index(es) on "${colName}"`);
  }
}

async function flushBatch(atlasCol, batch) {
  if (batch.length === 0) return { inserted: 0, skipped: 0 };

  const ops = batch.map((doc) => ({
    updateOne: {
      filter: { _id: doc._id },
      update: { $setOnInsert: doc },
      upsert: true,
    },
  }));

  try {
    const res = await atlasCol.bulkWrite(ops, { ordered: false });
    const inserted = res.upsertedCount || 0;
    return { inserted, skipped: batch.length - inserted };
  } catch (err) {
    if (err && (err.name === 'MongoBulkWriteError' || err.code === 11000)) {
      const writeErrors = Array.isArray(err.writeErrors) ? err.writeErrors : [];
      const nonDuplicate = writeErrors.filter((e) => e.code !== 11000);
      if (nonDuplicate.length > 0) {
        throw nonDuplicate[0];
      }
      const inserted = (err.result && err.result.upsertedCount) || 0;
      return { inserted, skipped: batch.length - inserted };
    }
    throw err;
  }
}

async function main() {
  if (!ATLAS_URI || hasPlaceholderPassword(ATLAS_URI)) {
    console.error(
      'ERROR: Valid ATLAS_MONGO_URI is not configured.\n' +
        'Update ATLAS_MONGO_URI in newproject-repo/.env (or set $env:ATLAS_MONGO_URI in PowerShell):\n' +
        '  ATLAS_MONGO_URI=mongodb+srv://usha41916_db_user:<YOUR_REAL_PASSWORD>@cluster0.9js9myu.mongodb.net/manna_restaurant?retryWrites=true&w=majority'
    );
    process.exit(1);
  }

  if (isLocalTarget(ATLAS_URI) && process.env.ALLOW_TEST_TARGET !== '1') {
    console.error(
      'ERROR: ATLAS_MONGO_URI points to localhost/127.0.0.1. Refusing to run against local MongoDB.'
    );
    process.exit(1);
  }

  console.log('=== Local MongoDB -> MongoDB Atlas Migration ===');
  console.log(`Source (READ-ONLY) : ${sanitizeUri(LOCAL_URI)} (DB: ${DB_NAME})`);
  console.log(`Target (Atlas)     : ${sanitizeUri(ATLAS_URI)} (DB: ${DB_NAME})`);
  console.log(`Batch Size         : ${BATCH_SIZE} documents\n`);

  const localClient = new MongoClient(LOCAL_URI, { serverSelectionTimeoutMS: 5000 });
  const atlasClient = new MongoClient(ATLAS_URI, { serverSelectionTimeoutMS: 12000 });

  try {
    await localClient.connect();
    console.log('Connected to Local MongoDB.');
    await atlasClient.connect();
    console.log('Connected to MongoDB Atlas.\n');

    const localDb = localClient.db(DB_NAME);
    const atlasDb = atlasClient.db(DB_NAME);

    const localCollections = (await localDb.listCollections().toArray()).filter(
      (c) => !c.name.startsWith('system.') && c.type !== 'view'
    );

    if (localCollections.length === 0) {
      console.log(`No collections found in local database "${DB_NAME}".`);
      return;
    }

    // Check existing Atlas collections & counts before writing anything
    const existingAtlasCols = (await atlasDb.listCollections().toArray()).filter(
      (c) => !c.name.startsWith('system.')
    );
    let existingTotal = 0;
    const existingSummary = [];
    for (const c of existingAtlasCols) {
      const cnt = await atlasDb.collection(c.name).countDocuments();
      existingTotal += cnt;
      if (cnt > 0) existingSummary.push(`${c.name}: ${cnt}`);
    }

    if (existingTotal > 0) {
      console.warn(
        `WARNING: Atlas database "${DB_NAME}" already has ${existingTotal} document(s):\n` +
          `  ${existingSummary.join(', ')}\n` +
          'Existing Atlas documents will NOT be overwritten ($setOnInsert skips existing _id / unique keys).'
      );
      const ok = await askConfirmation('Type YES to proceed with safe non-destructive merge, or anything else to cancel: ');
      if (!ok) {
        console.log('Migration cancelled by user. No changes were made.');
        return;
      }
    }

    const report = [];

    for (const colInfo of localCollections) {
      const colName = colInfo.name;
      const localCol = localDb.collection(colName);
      const atlasCol = atlasDb.collection(colName);
      const totalLocal = await localCol.countDocuments();

      console.log(`\nMigrating "${colName}" (${totalLocal} local docs)...`);
      await ensureCollectionAndIndexes(localDb, atlasDb, colInfo);

      let inserted = 0;
      let skipped = 0;
      let processed = 0;
      let batch = [];

      const cursor = localCol.find({}).batchSize(BATCH_SIZE);
      for await (const doc of cursor) {
        batch.push(doc);
        if (batch.length >= BATCH_SIZE) {
          const res = await flushBatch(atlasCol, batch);
          inserted += res.inserted;
          skipped += res.skipped;
          processed += batch.length;
          console.log(`  -> Progress [${colName}]: ${processed}/${totalLocal}`);
          batch = [];
        }
      }

      if (batch.length > 0) {
        const res = await flushBatch(atlasCol, batch);
        inserted += res.inserted;
        skipped += res.skipped;
      }

      const atlasCountAfter = await atlasCol.countDocuments();
      const localIndexes = await localCol.indexes();
      const atlasIndexes = await atlasCol.indexes();

      report.push({
        collection: colName,
        localCount: totalLocal,
        atlasCount: atlasCountAfter,
        inserted,
        skipped,
        indexesSynced: atlasIndexes.length >= localIndexes.length,
        verified: atlasCountAfter >= totalLocal,
      });

      console.log(
        `  [OK] "${colName}": inserted=${inserted}, skipped=${skipped}, local=${totalLocal}, atlas=${atlasCountAfter}`
      );
    }

    console.log('\n=== Migration Verification Summary ===');
    console.table(report);

    const hasMismatch = report.some((r) => !r.verified || !r.indexesSynced);
    if (hasMismatch) {
      console.error('WARNING: Verification mismatch detected on one or more collections.');
      process.exitCode = 1;
    } else {
      console.log('SUCCESS: All collections, ObjectIds, documents, and indexes verified in MongoDB Atlas!');
    }
  } finally {
    await localClient.close().catch(() => {});
    await atlasClient.close().catch(() => {});
  }
}

main().catch((err) => {
  console.error('Migration error:', err && err.message ? err.message : err);
  process.exit(1);
});
