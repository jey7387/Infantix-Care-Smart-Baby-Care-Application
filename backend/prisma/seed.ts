import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed vaccination schedule
  const vaccinationSchedule = [
    { name: 'Hepatitis B (HepB)', recommendedAgeWeeks: 0, description: 'First dose at birth' },
    { name: 'Hepatitis B (HepB)', recommendedAgeWeeks: 4, description: 'Second dose' },
    { name: 'Rotavirus (RV)', recommendedAgeWeeks: 6, description: 'First dose' },
    { name: 'DTaP', recommendedAgeWeeks: 6, description: 'Diphtheria, Tetanus, Pertussis - First dose' },
    { name: 'Hib', recommendedAgeWeeks: 6, description: 'Haemophilus influenzae type b - First dose' },
    { name: 'PCV13', recommendedAgeWeeks: 6, description: 'Pneumococcal conjugate - First dose' },
    { name: 'IPV', recommendedAgeWeeks: 6, description: 'Polio - First dose' },
    { name: 'Rotavirus (RV)', recommendedAgeWeeks: 10, description: 'Second dose' },
    { name: 'DTaP', recommendedAgeWeeks: 10, description: 'Second dose' },
    { name: 'Hib', recommendedAgeWeeks: 10, description: 'Second dose' },
    { name: 'PCV13', recommendedAgeWeeks: 10, description: 'Second dose' },
    { name: 'IPV', recommendedAgeWeeks: 10, description: 'Second dose' },
    { name: 'Rotavirus (RV)', recommendedAgeWeeks: 14, description: 'Third dose (if needed)' },
    { name: 'DTaP', recommendedAgeWeeks: 14, description: 'Third dose' },
    { name: 'Hib', recommendedAgeWeeks: 14, description: 'Third dose' },
    { name: 'PCV13', recommendedAgeWeeks: 14, description: 'Third dose' },
    { name: 'IPV', recommendedAgeWeeks: 14, description: 'Third dose' },
    { name: 'Hepatitis B (HepB)', recommendedAgeWeeks: 24, description: 'Third dose' },
    { name: 'DTaP', recommendedAgeWeeks: 52, description: 'Fourth dose' },
    { name: 'Hib', recommendedAgeWeeks: 52, description: 'Fourth dose' },
    { name: 'PCV13', recommendedAgeWeeks: 52, description: 'Fourth dose' },
    { name: 'IPV', recommendedAgeWeeks: 52, description: 'Fourth dose' },
    { name: 'MMR', recommendedAgeWeeks: 52, description: 'Measles, Mumps, Rubella - First dose' },
    { name: 'Varicella', recommendedAgeWeeks: 52, description: 'Chickenpox - First dose' },
    { name: 'Hepatitis A (HepA)', recommendedAgeWeeks: 52, description: 'First dose' },
  ];

  for (const vaccine of vaccinationSchedule) {
    await prisma.vaccinationSchedule.create({
      data: vaccine,
    }).catch(() => {
      // Ignore duplicates
    });
  }

  console.log('✅ Seeded vaccination schedule');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

