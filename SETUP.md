# GamTix - Setup Guide

## Database Setup with Prisma

### Prerequisites

- Neon PostgreSQL database account
- Database connection string added to `.env`

### Initial Setup

1. **Install dependencies** (already done):

   ```bash
   pnpm install
   ```

2. **Generate Prisma Client**:

   ```bash
   pnpm prisma:generate
   ```

3. **Push schema to database** (when ready to use real database):

   ```bash
   pnpm prisma:push
   ```

4. **Open Prisma Studio** (database GUI):
   ```bash
   pnpm prisma:studio
   ```

### Mock Data Mode

For frontend-only demonstrations (e.g., final year project presentations), you can use mock data without connecting to the database:

1. Set `USE_MOCK_DATA="true"` in your `.env` file
2. The application will use sample data from `lib/mock-data.ts`
3. No database connection required

### Real Database Mode

When ready to use the actual database:

1. Set `USE_MOCK_DATA="false"` in your `.env` file
2. Ensure `DATABASE_URL` is properly configured
3. Run `pnpm db:setup` to generate client and push schema
4. The application will connect to your Neon PostgreSQL database

## Environment Variables

See `.env.example` for all available configuration options.

### Key Variables:

- `DATABASE_URL` - Neon PostgreSQL connection string
- `USE_MOCK_DATA` - Toggle between mock data (`true`) and real database (`false`)
- `NODE_ENV` - Application environment (`development`, `production`, `test`)

## Development Workflow

### Week 1 - Frontend Demo (Current)

```bash
# .env
USE_MOCK_DATA="true"

# Run the app
pnpm dev
```

### Week 3 - Backend Integration

```bash
# .env
USE_MOCK_DATA="false"

# Setup database
pnpm db:setup

# Run the app
pnpm dev
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm prisma:generate` - Generate Prisma Client
- `pnpm prisma:push` - Push schema to database
- `pnpm prisma:studio` - Open Prisma Studio GUI
- `pnpm db:setup` - Generate client and push schema (combines above)

## Mock Data

The mock data system includes:

- 3 sample users (admin, organizer, attendee)
- 6 sample events with Gambian themes
- Multiple ticket categories
- Sample tickets and orders
- Dashboard statistics

All mock data is defined in `lib/mock-data.ts` and can be customized as needed.

## Database Schema

The Prisma schema (`prisma/schema.prisma`) includes:

- Users with role-based access
- Events with organizer relationships
- Ticket categories with inventory management
- Orders and payment tracking
- Sessions for authentication
- OTP codes for verification

## Troubleshooting

### Build Errors

If you encounter build errors, ensure:

1. Prisma Client is generated: `pnpm prisma:generate`
2. Environment variables are set correctly
3. `USE_MOCK_DATA` is set to `"true"` if not connecting to database

### Database Connection Issues

- Verify `DATABASE_URL` is correct in `.env`
- Check Neon database is active
- Ensure IP is whitelisted in Neon dashboard (if applicable)

### Mock Data Not Working

- Confirm `USE_MOCK_DATA="true"` in `.env` file (string "true", not boolean)
- Restart development server after changing `.env`
