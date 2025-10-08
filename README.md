# 💰 Expense Tracker

A modern, full-featured expense tracking application built with React, TypeScript, and Tailwind CSS. Track your expenses, visualize spending patterns, and manage your finances effectively.

## ✨ Features

### 📊 Dashboard
- **Real-time Statistics**: Total spent, income, net balance, and transaction count
- **Visual Analytics**: Monthly trend chart, category pie chart, payment mode bar chart
- **Quick Insights**: Average daily spending, top category, and payment mode

### 💸 Transaction Management
- **Complete CRUD Operations**: Add, edit, and delete transactions
- **Rich Data Fields**: Description, amount, category, tags, date, status, payment mode, bank account, receipt images
- **Smart Filtering**: Filter by date range, categories, payment modes, bank accounts, transaction type
- **Powerful Search**: Search by description, category, or tags
- **Bulk Import**: Import from CSV files

### 🎨 User Experience
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works on mobile, tablet, and desktop
- **File-Based Storage**: Persistent data in local JSON file
- **Customizable Settings**: Manage categories, payment modes, bank accounts
- **Data Export**: Export to CSV for backup

## 🚀 Getting Started

### Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Start the app: `npm run dev`

This starts:
- Frontend on `http://localhost:3000`
- Backend on `http://localhost:3001`

### Available Scripts

- `npm start` - Run frontend only
- `npm run server` - Run backend only
- `npm run dev` - Run both servers concurrently
- `npm run build` - Build for production

## 🛠️ Tech Stack

- **React 19** + **TypeScript**
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Express.js** - Backend API
- **File-based storage** - JSON persistence

## 📁 Data Storage

All data is stored in `/data/expenses.json`:
- Persistent across browser sessions
- Easy to backup
- Private and local

## 🔒 Privacy

- Local storage only - no cloud sync
- Your data never leaves your device
- CSV files with personal data are gitignored

---

**Made with ❤️ for better expense tracking**
