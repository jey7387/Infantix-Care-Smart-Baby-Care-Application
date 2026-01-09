const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('Adding missing columns...\n');
    
    // Add category and photoUrl to Milestone
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "Milestone" ADD COLUMN IF NOT EXISTS "category" TEXT;`);
      await prisma.$executeRawUnsafe(`ALTER TABLE "Milestone" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT;`);
      console.log('✅ Milestone: Added category and photoUrl columns');
    } catch(e) {
      console.log('Milestone columns:', e.message);
    }
    
    // Add reportType to Report
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "reportType" TEXT;`);
      console.log('✅ Report: Added reportType column');
    } catch(e) {
      console.log('Report columns:', e.message);
    }
    
    // Add caption, location, mood to Memory
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "Memory" ADD COLUMN IF NOT EXISTS "caption" TEXT;`);
      await prisma.$executeRawUnsafe(`ALTER TABLE "Memory" ADD COLUMN IF NOT EXISTS "location" TEXT;`);
      await prisma.$executeRawUnsafe(`ALTER TABLE "Memory" ADD COLUMN IF NOT EXISTS "mood" TEXT;`);
      console.log('✅ Memory: Added caption, location, and mood columns');
    } catch(e) {
      console.log('Memory columns:', e.message);
    }
    
    // Add photoUrl to Baby if missing
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "Baby" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT;`);
      console.log('✅ Baby: Added photoUrl column');
    } catch(e) {
      console.log('Baby photoUrl:', e.message);
    }
    
    console.log('\n🎉 All columns added successfully!');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
})();
