# Database Migrations

This directory contains TypeORM migrations for the purifier-backend project.

## Current State

The application has been refactored from Knex.js to TypeORM. The existing database structure is preserved and TypeORM entities are configured to match the existing schema.

## Migration Commands

### Generate new migration
Automatically generate a migration based on entity changes:
```bash
npm run migration:generate src/migrations/MigrationName
```

### Create empty migration
Create an empty migration file for manual changes:
```bash
npm run migration:create src/migrations/MigrationName
```

### Run migrations
Execute pending migrations:
```bash
npm run migration:run
```

### Revert last migration
Roll back the most recent migration:
```bash
npm run migration:revert
```

### Show migration status
Display which migrations have been run:
```bash
npm run migration:show
```

## Notes

- Migrations are **NOT** automatically run on application startup (`migrationsRun: false`)
- Always test migrations on a copy of production data first
- The `migrations` table tracks which migrations have been executed
- All migrations should be backward compatible when possible

## Entity Updates

When modifying TypeORM entities:
1. Make the entity changes
2. Generate a migration: `npm run migration:generate src/migrations/DescriptiveName`
3. Review the generated SQL
4. Test on development database
5. Run `npm run migration:run` to apply