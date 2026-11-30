# Meeting Tracker - Next.js + PostgreSQL

A full-stack meeting tracker application built with Next.js 15, TypeScript, and PostgreSQL. Deploy to Vercel in minutes!

## 🚀 Features

- 🔐 **Email-based Authentication** with JWT
- 📅 **Interactive Calendar** to view and schedule meetings
- 📝 **Meeting Management** - Create, edit, and delete meetings
- 💬 **Collaborative Notes** with voice input
- 👤 **User Profiles** with colored avatars
- ✏️ **Edit Your Notes** inline
- 🎤 **Voice Input** for dictating notes
- 📊 **Meeting Statistics** dashboard

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL (Neon)
- **Styling**: Tailwind CSS
- **Authentication**: JWT + bcrypt
- **Icons**: Lucide React
- **Deployment**: Vercel

## 📦 Quick Start

### 1. Clone or use this directory

```bash
cd meetingtracker-nextjs
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up PostgreSQL database

#### Option A: Neon (Recommended - Free tier available)

1. Go to [Neon](https://neon.tech)
2. Create a free account
3. Create a new project
4. Copy the connection string

#### Option B: Vercel Postgres

1. Go to your Vercel dashboard
2. Create a new Postgres database
3. Copy the connection string

### 4. Configure environment variables

Create `.env.local`:

```env
DATABASE_URL=postgresql://user:password@host/database
JWT_SECRET=your-long-random-secret-key-here
```

### 5. Initialize the database

The tables will be created automatically on first API call, or you can run:

```bash
npm run build
```

### 6. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🌐 Deploy to Vercel

### One-Click Deploy

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Add environment variables:
   - `DATABASE_URL`: Your Neon/PostgreSQL connection string
   - `JWT_SECRET`: A random secret key

6. Click "Deploy"

That's it! Your app is live 🎉

### Environment Variables on Vercel

Go to your project settings > Environment Variables:

```
DATABASE_URL = postgresql://user:password@host/database
JWT_SECRET = your-secret-key
```

## 📂 Project Structure

```
meetingtracker-nextjs/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── meetings/     # Meeting endpoints
│   │   ├── notes/        # Notes endpoints
│   │   └── users/        # Users endpoint
│   ├── components/       # React components
│   ├── dashboard/        # Dashboard page
│   └── page.tsx          # Home/Login page
├── lib/
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database connection
│   └── types.ts          # TypeScript types
└── .env.local            # Environment variables
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create meeting
- `GET /api/meetings/[id]` - Get meeting by ID
- `PUT /api/meetings/[id]` - Update meeting
- `DELETE /api/meetings/[id]` - Delete meeting

### Notes
- `GET /api/meetings/[id]/notes` - Get meeting notes
- `POST /api/meetings/[id]/notes` - Add note
- `PUT /api/notes/[id]` - Update note
- `DELETE /api/notes/[id]` - Delete note

### Users
- `GET /api/users` - Get all users

## 🔒 Security

- Passwords hashed with bcrypt
- JWT authentication for all protected routes
- User can only edit/delete their own notes
- PostgreSQL parameterized queries prevent SQL injection

## 💾 Database Schema

### Users
- id, username, email, password (hashed)
- full_name, avatar_color
- created_at

### Meetings
- id, title, description
- start_time, end_time
- created_by (references users)
- created_at

### Notes
- id, meeting_id (references meetings)
- user_id (references users)
- content, created_at

## 🎨 Features

### Voice Input
Uses Web Speech API (built-in browser feature)
- Click microphone icon in note textarea
- Speak your note
- Text appears in real-time

### Profile Dropdown
- Click your avatar to see menu
- View profile info
- Logout option

### Calendar
- Monthly view with navigation
- Click any date to create meeting
- Click meeting to view details

## 🐛 Troubleshooting

### Database Connection Error

Make sure your `DATABASE_URL` is correct and includes SSL:
```
postgresql://user:password@host/database?sslmode=require
```

### JWT Secret Error

Generate a secure random string:
```bash
openssl rand -base64 32
```

Add to `.env.local`:
```
JWT_SECRET=your-generated-secret
```

### Build Errors

Clear cache and rebuild:
```bash
rm -rf .next
npm run build
```

## 📝 License

MIT

## 🤝 Contributing

Feel free to open issues and pull requests!
