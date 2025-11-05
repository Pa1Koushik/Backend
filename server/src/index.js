import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';

dotenv.config();

const PORT = process.env.PORT || 4000;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb://librechat_user:m1crogr1d2025L@172.168.0.185:27017/librechat?authSource=admin';

const DB_NAME = 'UserCollection';
const TRANSACTION_COLLECTION = 'TransactionDetails';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

let client;
let db;

async function connectMongo() {
  client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  db = client.db(DB_NAME);
  console.log(`✅ Connected to MongoDB → Database: ${DB_NAME}`);
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/transactions', async (_req, res) => {
  try {
    console.log(`📦 Fetching data from collection: ${TRANSACTION_COLLECTION}`);
    const collection = db.collection(TRANSACTION_COLLECTION);
    const transactions = await collection.find({}).sort({ transactionDateTime: -1 }).toArray();

    console.log(`✅ Found ${transactions.length} transactions`);
    res.json(transactions);
  } catch (err) {
    console.error('❌ Error fetching transactions:', err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.get('/api/users', async (_req, res) => {
    try {
      const usersCollection = db.collection('userDetails');
      const users = await usersCollection.find({}).toArray();
      return res.json(users);
    } catch (err) {
      console.error('Error fetching users', err);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

connectMongo()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on http://172.168.0.208:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });

process.on('SIGINT', async () => {
  try {
    await client?.close();
    console.log('🛑 MongoDB connection closed');
  } finally {
    process.exit(0);
  }
});
