import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function futureDate(daysFromNow: number, hour: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

async function main() {
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_SAMPLE_SEED !== 'true') {
    throw new Error('Sample seeding requires ALLOW_SAMPLE_SEED=true in a non-production environment.');
  }

  const password = await bcrypt.hash('password123', 12);
  const accounts: { email: string; name: string; role: UserRole }[] = [
    { email: 'admin@eventease.com', name: 'Admin User', role: UserRole.ADMIN },
    { email: 'staff@eventease.com', name: 'Staff Member', role: UserRole.STAFF },
    { email: 'john@example.com', name: 'John Doe', role: UserRole.EVENT_OWNER },
    { email: 'jane@example.com', name: 'Jane Smith', role: UserRole.EVENT_OWNER },
  ];
  const users = new Map<string, string>();
  for (const account of accounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: { ...account, password, emailVerifiedAt: new Date() },
    });
    users.set(account.email, user.id);
  }

  const samples = [
    { title: 'Product showcase', creatorId: users.get('john@example.com')!, location: 'Main auditorium', days: 14, capacity: 120 },
    { title: 'Community workshop', creatorId: users.get('jane@example.com')!, location: 'Studio 2', days: 21, capacity: 45 },
    { title: 'Team planning session', creatorId: users.get('john@example.com')!, location: 'Online', days: 30, capacity: 30 },
  ];
  for (const sample of samples) {
    const existing = await prisma.event.findFirst({ where: { title: sample.title, creatorId: sample.creatorId } });
    if (existing) continue;
    await prisma.event.create({ data: {
      title: sample.title, creatorId: sample.creatorId, location: sample.location,
      description: `Sample ${sample.title.toLowerCase()} event for local development.`,
      startDate: futureDate(sample.days, 10), endDate: futureDate(sample.days, 16),
      maxAttendees: sample.capacity, isPublic: true, status: 'PUBLISHED',
    } });
  }
  console.log('Sample accounts and upcoming events are ready. Existing records were preserved.');
}

main().catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
