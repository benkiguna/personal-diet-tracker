# Diet Tracker

A personal diet and nutrition tracking web application built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

## Features

### Phase 1 (Current)
- **Food Management**: Add and manage foods with complete nutritional information
- **Recipe Creation**: Build custom recipes using your food database
- **Daily Meal Planning**: Plan meals for each day with automatic nutrition calculations
- **Nutrition Tracking**: Real-time calculation of calories, macros, and micronutrients
- **Responsive Design**: Clean, modern interface optimized for mobile and desktop

### Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Validation**: Zod schemas
- **UI Components**: Custom components with Tailwind CSS
- **Date Handling**: date-fns

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (local or hosted)
- npm or yarn

### Installation

1. **Clone and install dependencies**
   ```bash
   cd diet-tracker
   npm install
   ```

2. **Set up your database**
   
   For local PostgreSQL:
   ```bash
   # Create database
   createdb diet_tracker
   ```
   
   For Supabase (recommended for deployment):
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings → Database
   - Copy your connection string

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database URL:
   ```
   # Local PostgreSQL
   DATABASE_URL="postgresql://username:password@localhost:5432/diet_tracker?schema=public"
   
   # Or Supabase
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev --name init
   
   # (Optional) View your database
   npx prisma studio
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide

### 1. Add Foods
Start by adding foods to your database with nutritional information:
- Navigate to "Foods" in the navigation
- Click "Add Food" 
- Enter name, brand (optional), and nutrition per 100g
- Save the food

### 2. Create Recipes
Build recipes using your foods:
- Navigate to "Recipes"
- Click "Add Recipe"
- Add ingredients with quantities
- Include instructions and serving information
- Nutrition is automatically calculated

### 3. Plan Daily Meals
Track your daily nutrition:
- Navigate to "Daily Meals"
- Select a date
- Add food items or recipe servings to different meals
- View real-time nutrition summaries

## Database Schema

### Core Models

**Food**
- Nutritional information per 100g
- Optional brand and barcode
- Timestamps for tracking

**Recipe**
- Collection of foods with quantities
- Serving information and instructions
- Automatic nutrition calculation

**DailyMenu**
- Date-based meal planning
- Collection of meal items

**MealItem**
- Links foods/recipes to specific meals
- Tracks quantities and portions
- Supports breakfast, lunch, dinner, snacks

## API Endpoints

### Foods
- `GET /api/foods` - List all foods
- `POST /api/foods` - Create food
- `PUT /api/foods/[id]` - Update food  
- `DELETE /api/foods/[id]` - Delete food

### Recipes  
- `GET /api/recipes` - List all recipes with ingredients
- `POST /api/recipes` - Create recipe with ingredients
- `PUT /api/recipes/[id]` - Update recipe
- `DELETE /api/recipes/[id]` - Delete recipe

### Daily Menus
- `GET /api/daily-menus?date=YYYY-MM-DD` - Get meals for date
- `POST /api/daily-menus` - Create/update daily menu

## Deployment

### Vercel + Supabase (Recommended)

1. **Set up Supabase**
   - Create account at [supabase.com](https://supabase.com)
   - Create new project
   - Copy database URL from Settings → Database

2. **Deploy to Vercel**
   - Push code to GitHub
   - Connect repository to [vercel.com](https://vercel.com)
   - Add environment variable: `DATABASE_URL`
   - Deploy

3. **Run migrations**
   ```bash
   # From your local machine
   npx prisma migrate deploy
   ```

### Manual Deployment

For other hosting providers, ensure:
- Node.js 18+ runtime
- PostgreSQL database
- Environment variables configured
- Prisma migrations run: `npx prisma migrate deploy`

## Development

### Database Changes
When modifying the schema:
```bash
# Create migration
npx prisma migrate dev --name descriptive_name

# Reset database (dev only)
npx prisma migrate reset
```

### Code Quality
```bash
# Type checking
npm run build

# Linting  
npm run lint
```

## Architecture

### Frontend Structure
```
src/
├── app/                 # Next.js 14 App Router pages
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components
│   ├── foods/          # Food management components
│   ├── recipes/        # Recipe components
│   └── meals/          # Meal planning components  
├── lib/                # Utilities and configurations
│   ├── prisma.ts       # Database client
│   ├── validations.ts  # Zod schemas
│   └── nutrition.ts    # Nutrition calculations
└── types/              # TypeScript type definitions
```

### Key Design Decisions

- **Next.js App Router**: Modern React architecture with server components
- **Prisma ORM**: Type-safe database access with automatic migrations  
- **Zod Validation**: Runtime type validation for API endpoints
- **Tailwind CSS**: Utility-first styling for rapid development
- **Component Architecture**: Modular, reusable components with clear separation

## Contributing

This is a personal project, but suggestions and improvements are welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes  
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues or questions:
- Check the GitHub issues
- Review the database schema in `prisma/schema.prisma`  
- Use `npx prisma studio` to inspect your database
- Check browser console for client-side errors
- Check server logs for API errors
