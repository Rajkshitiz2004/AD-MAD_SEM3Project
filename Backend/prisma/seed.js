// Seed script — creates default categories for a demo user
// Run: node prisma/seed.js (after migrations)
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'Personal',  color: '#6750A4', icon: 'account'         },
  { name: 'College',   color: '#0288D1', icon: 'school'           },
  { name: 'Work',      color: '#F57C00', icon: 'briefcase'        },
  { name: 'Health',    color: '#2E7D32', icon: 'heart'            },
  { name: 'Shopping',  color: '#7D5260', icon: 'cart'             },
  { name: 'Other',     color: '#625B71', icon: 'dots-horizontal'  },
];

async function main() {
  console.log('🌱 Seeding default categories for demo user…');

  // Upsert a demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      googleId: 'demo-google-id-000',
      name:     'Demo User',
      email:    'demo@example.com',
    },
  });

  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where:  { userId_name: { userId: user.id, name: cat.name } },
      update: cat,
      create: { ...cat, userId: user.id },
    });
  }

  console.log('✅ Seed complete.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
