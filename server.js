const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Data directory
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'expenses.json');

// Ensure data directory exists
const ensureDataDir = async () => {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
};

// Initialize with empty data if file doesn't exist
const initializeDataFile = async () => {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      transactions: [],
      categories: [
        'Food', 'Transport', 'Subscription', 'Learning', 'Room Expenses',
        'Wear', 'Selfcare', 'Miscellaneous', 'Groceries', 'Decoration', 'Equipment'
      ],
      paymentModes: ['UPI', 'Cash', 'Card', 'Amazon Pay', 'Bank Transfer', 'Direct Debit', 'UPI Lite'],
      bankAccounts: ['HDFC', 'SBI'],
      settings: {
        currency: '₹',
        dateFormat: 'DD/MM/YYYY',
        theme: 'light'
      }
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
};

// Read all data
app.get('/api/data', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading data:', error);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Save all data
app.post('/api/data', async (req, res) => {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving data:', error);
    res.status(500).json({ error: 'Failed to save data' });
  }
});

// Start server
const startServer = async () => {
  await ensureDataDir();
  await initializeDataFile();

  app.listen(PORT, () => {
    console.log(`✅ Data server running on http://localhost:${PORT}`);
    console.log(`📁 Data stored in: ${DATA_FILE}`);
  });
};

startServer();
