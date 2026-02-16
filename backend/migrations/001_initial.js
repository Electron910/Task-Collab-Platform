require('dotenv').config();
const { sequelize } = require('../src/config/database');
require('../src/models');

async function migrate() {
  try {
    console.log('🔄 Running migrations...');

    // Try to enable pg_trgm extension for text search
    try {
      await sequelize.query('CREATE EXTENSION IF NOT EXISTS pg_trgm;');
      console.log('✅ pg_trgm extension enabled');
    } catch (e) {
      console.log('⚠️  pg_trgm extension not available (search may be slower)');
    }

    await sequelize.sync({ force: true });
    console.log('✅ All tables created successfully');

    // Create indexes manually if needed
    try {
      await sequelize.query(`
        CREATE INDEX IF NOT EXISTS idx_tasks_title_trgm 
        ON tasks USING gin (title gin_trgm_ops);
      `);
      console.log('✅ Trigram index created');
    } catch (e) {
      console.log('⚠️  Trigram index not created');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();