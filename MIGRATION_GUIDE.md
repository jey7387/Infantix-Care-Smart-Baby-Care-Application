# Database Migration Guide

## Memory System Migration

To enable the new memory folder features, you need to run a Prisma migration:

### Steps:

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Run the migration:**
   ```bash
   npx prisma migrate dev --name add_memory_folders
   ```

3. **If you get errors about the table already existing, you can reset and migrate:**
   ```bash
   npx prisma migrate reset
   npx prisma migrate dev
   ```

4. **Or generate the migration without applying:**
   ```bash
   npx prisma migrate dev --create-only --name add_memory_folders
   ```

### What the migration adds:

- `MemoryFolder` table for organizing memories into folders
- `folderId` field in `Memory` table
- `isFavorite` field in `Memory` table for favorite photos

### Note:

The memory system will work without folders if the migration hasn't been run yet. Photos will be saved without folder assignment until you run the migration.



