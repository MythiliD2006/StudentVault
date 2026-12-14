# StudentVault 🎓

A web-based Student Record Management System built to store, manage, search, and export student information using a centralized database.

## 🚀 Features

- **Dashboard:** View student statistics and records.
- **Add Students:** Register new student details.
- **View Students:** Display student records in a structured table.
- **Search:** Search records by name, register number, email, or department.
- **Edit Students:** Update existing student information.
- **Delete Students:** Remove student records.
- **Export JSON:** Download student records in JSON format.
- **Export CSV:** Download student records in CSV format.
- **Cloud Database:** Store records using Supabase.

## 🛠️ Tech Stack

- React.js
- Vite
- JavaScript
- Supabase
- CSS
- Lucide React

## ⚙️ Installation and Setup

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd StudentVault
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the root directory:

   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

## 🔐 Environment Variables

Never commit your `.env` file or private credentials to GitHub. Configure the required environment variables separately when deploying.

## 🌐 Database

StudentVault uses Supabase as its backend database to store and retrieve student records.

## 📌 Project Status

Core student management and data export features implemented. Deployment and further improvements are in progress.

## 👩‍💻 Author

Developed as a student project.

