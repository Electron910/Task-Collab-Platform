const { Sequelize } = require('sequelize');

let sequelize;

const databaseUrl = process.env.DATABASE_URL;

if (databaseUrl) {
  console.log('🔌 Using DATABASE_URL connection string');
  
  // Check if it's a Railway internal URL or external
  const isInternal = databaseUrl.includes('.railway.internal');
  
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: isInternal ? {} : {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 10,
      min: 2,
      acquire: 60000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    },
    retry: {
      max: 5
    }
  });
} else {
  console.log('🔌 Using individual DB params');
  
  sequelize = new Sequelize(
    process.env.DB_NAME || 'task_collab',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 20,
        min: 5,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true
      }
    }
  );
}

module.exports = { sequelize, Sequelize };