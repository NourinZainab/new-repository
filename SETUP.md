# Setup Guide - Your Neon Database

## 🗄️ Your Database Info

**Project ID**: `snowy-star-05118662`  
**Branch ID**: `br-lively-heart-bdlv8f4u`  
**Provider**: Neon PostgreSQL

---

## 🔑 Get Your Connection String

1. Go to [Neon Dashboard](https://console.neon.tech)
2. Select project: **snowy-star-05118662**
3. Select branch: **br-lively-heart-bdlv8f4u**
4. Click "Connection Details"
5. Copy the connection string

Your connection string will look like:
```
postgresql://neondb_owner:YOUR_PASSWORD@ep-snowy-star-05118662.us-east-2.aws.neon.tech/neondb?sslmode=require
```

---

## ⚙️ Configure Environment Variables

### Local Development

Edit `.env.local`:

```env
# Your Neon Database
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-snowy-star-05118662.us-east-2.aws.neon.tech/neondb?sslmode=require

# Generate a random secret (or use this command: openssl rand -base64 32)
JWT_SECRET=your-long-random-secret-here
```

---

## 🚀 Deploy to Vercel

### Step 1: Push to GitHub

```bash
cd /Users/minhaj/Downloads/NOURIN/meetingtracker-nextjs

git init
git add .
git commit -m "Initial commit - Meeting Tracker"

# Create a new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/meetingtracker.git
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure Environment Variables:

**Add these two variables:**

| Name | Value |
|------|-------|
| `DATABASE_URL` | `postgresql://neondb_owner:YOUR_PASSWORD@ep-snowy-star-05118662.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET` | Generate random string with `openssl rand -base64 32` |

4. Click **Deploy**

---

## 🧪 Test Locally First

```bash
# Install dependencies
npm install

# Make sure .env.local has your DATABASE_URL and JWT_SECRET

# Run development server
npm run dev
```

Open http://localhost:3000

---

## 📊 Database Tables

The app will automatically create these tables on first API call:

- **users** - User accounts and profiles
- **meetings** - Meeting information
- **notes** - Meeting notes with user attribution

---

## 🔍 Verify Database Connection

You can check your database using Neon's SQL Editor:

1. Go to Neon Dashboard
2. Select your project: **snowy-star-05118662**
3. Click "SQL Editor"
4. Run:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see: `users`, `meetings`, `notes`

---

## 🐛 Troubleshooting

### "Connection failed"
- Double-check your password in `DATABASE_URL`
- Make sure `?sslmode=require` is at the end
- Check if your Neon database is active

### "JWT_SECRET not defined"
- Make sure `.env.local` exists in project root
- Restart your dev server after adding variables

### Tables not created
- Make a test API call (try to register)
- Check Neon dashboard → Data → Tables
- Tables create automatically on first use

---

## 📱 After Deployment

Your app will be live at:
```
https://your-project-name.vercel.app
```

### First Steps:
1. Register a new account
2. Create a meeting
3. Add notes with voice input
4. Invite team members!

---

## 🎯 Neon Free Tier Limits

Your current plan includes:
- ✅ 0.5 GB storage (enough for thousands of meetings)
- ✅ Unlimited databases
- ✅ 1 compute instance
- ✅ Always-on availability

**Perfect for this application!**

---

## 🔐 Security Notes

**Never commit these to GitHub:**
- ❌ `.env.local`
- ❌ Your database password
- ❌ JWT_SECRET

**Already ignored in `.gitignore`** ✅

---

## 📞 Need Help?

**Neon Dashboard**: https://console.neon.tech  
**Vercel Dashboard**: https://vercel.com/dashboard  
**Project Location**: `/Users/minhaj/Downloads/NOURIN/meetingtracker-nextjs/`

---

## ✅ Checklist

- [ ] Copy connection string from Neon dashboard
- [ ] Add `DATABASE_URL` to `.env.local`
- [ ] Generate and add `JWT_SECRET`
- [ ] Run `npm install`
- [ ] Test locally with `npm run dev`
- [ ] Push to GitHub
- [ ] Deploy on Vercel
- [ ] Add environment variables on Vercel
- [ ] Test production deployment
- [ ] Register first user

**You're all set!** 🎉
