# Quick Setup Guide

## Prerequisites
- Node.js 18+
- PostgreSQL database (local or Supabase)

## 1. Install Dependencies
```bash
npm install
```

## 2. Environment Setup
```bash
cp .env.example .env
```

Edit `.env` with your database URL:
```
DATABASE_URL="postgresql://username:password@localhost:5432/diet_tracker?schema=public"
```

## 3. Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Create and run migrations (for new database)
npx prisma migrate dev --name init

# Or deploy migrations (for existing database)
npx prisma migrate deploy
```

## 4. Start Development Server
```bash
npm run dev
```

Visit http://localhost:3000

## 5. Usage Flow
1. **Add Foods**: Go to /foods and add foods with nutrition info
2. **Create Recipes**: Go to /recipes and build recipes from your foods  
3. **Plan Meals**: Go to /daily-meals and plan your daily nutrition

## Production Deployment
- **Vercel + Supabase**: Recommended for easy deployment
- **Manual**: Any Node.js host with PostgreSQL

See README.md for detailed instructions.