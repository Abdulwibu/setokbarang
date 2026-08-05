import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial stock inventory and user data...');

  const items = [
    {
      code: 'BRG-1001',
      name: 'Laptop Asus ThinkBook 14',
      category: 'Elektronik',
      totalQty: 10,
      availableQty: 8,
      unit: 'Unit',
      location: 'Rak A-1',
    },
    {
      code: 'BRG-1002',
      name: 'Proyektor Epson EB-X400',
      category: 'Elektronik',
      totalQty: 5,
      availableQty: 4,
      unit: 'Unit',
      location: 'Rak A-2',
    },
    {
      code: 'BRG-1003',
      name: 'Kabel HDMI 10 Meter',
      category: 'Aksesori',
      totalQty: 15,
      availableQty: 12,
      unit: 'Pcs',
      location: 'Rak B-1',
    },
    {
      code: 'BRG-1004',
      name: 'Mouse Wireless Logitech M330',
      category: 'Aksesori',
      totalQty: 20,
      availableQty: 18,
      unit: 'Pcs',
      location: 'Rak B-2',
    },
    {
      code: 'BRG-1005',
      name: 'Printer HP Smart Tank 515',
      category: 'Elektronik',
      totalQty: 3,
      availableQty: 3,
      unit: 'Unit',
      location: 'Rak A-3',
    },
    {
      code: 'BRG-1006',
      name: 'Tang Kombinasi Heavy Duty',
      category: 'Peralatan',
      totalQty: 8,
      availableQty: 8,
      unit: 'Pcs',
      location: 'Toolbox 1',
    },
  ];

  for (const item of items) {
    await prisma.item.upsert({
      where: { code: item.code },
      update: {},
      create: item,
    });
  }

  // Seed Users
  const users = [
    {
      code: 'USR-001',
      name: 'Budi Santoso',
      department: 'Divisi IT',
      phone: '081234567890',
      email: 'budi@perusahaan.com',
    },
    {
      code: 'USR-002',
      name: 'Siti Rahmawati',
      department: 'HRD & GA',
      phone: '081987654321',
      email: 'siti@perusahaan.com',
    },
    {
      code: 'USR-003',
      name: 'Ahmad Fauzi',
      department: 'Operasional',
      phone: '085711223344',
      email: 'ahmad@perusahaan.com',
    },
    {
      code: 'USR-004',
      name: 'Dewi Lestari',
      department: 'Keuangan',
      phone: '082133445566',
      email: 'dewi@perusahaan.com',
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { code: user.code },
      update: {},
      create: user,
    });
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
