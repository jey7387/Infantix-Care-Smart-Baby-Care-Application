const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    // Create Milestone table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Milestone" (
        "id" TEXT NOT NULL,
        "babyId" TEXT NOT NULL,
        "title" TEXT NOT NULL,
        "date" TIMESTAMP(3) NOT NULL,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Milestone_pkey" PRIMARY KEY ("id")
      );
    `);
    
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Milestone_babyId_date_idx" ON "Milestone"("babyId", "date");
    `);
    
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_babyId_fkey" 
        FOREIGN KEY ("babyId") REFERENCES "Baby"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch(e) {
      console.log('Milestone FK already exists');
    }
    
    console.log('✅ Milestone table created');
    
    // Create Report table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Report" (
        "id" TEXT NOT NULL,
        "babyId" TEXT NOT NULL,
        "title" TEXT,
        "date" TIMESTAMP(3) NOT NULL,
        "fileUrl" TEXT NOT NULL,
        "fileType" TEXT NOT NULL,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
      );
    `);
    
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Report_babyId_date_idx" ON "Report"("babyId", "date");
    `);
    
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Report" ADD CONSTRAINT "Report_babyId_fkey" 
        FOREIGN KEY ("babyId") REFERENCES "Baby"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch(e) {
      console.log('Report FK already exists');
    }
    
    console.log('✅ Report table created');
    
    // Create Memory table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Memory" (
        "id" TEXT NOT NULL,
        "babyId" TEXT NOT NULL,
        "photoUrl" TEXT NOT NULL,
        "month" TEXT NOT NULL,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Memory_pkey" PRIMARY KEY ("id")
      );
    `);
    
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Memory_babyId_month_idx" ON "Memory"("babyId", "month");
    `);
    
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Memory" ADD CONSTRAINT "Memory_babyId_fkey" 
        FOREIGN KEY ("babyId") REFERENCES "Baby"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch(e) {
      console.log('Memory FK already exists');
    }
    
    console.log('✅ Memory table created');
    console.log('\n🎉 All tables created successfully!');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
})();
