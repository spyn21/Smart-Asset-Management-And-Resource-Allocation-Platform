const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const ASSETS = [
  { name: 'Canon EOS 90D DSLR', category: 'DSLR Cameras', description: 'Professional DSLR camera with 32.5MP sensor', quantityTotal: 5, condition: 'Excellent' },
  { name: 'Sony A7 III Mirrorless', category: 'DSLR Cameras', description: 'Full-frame mirrorless camera for events', quantityTotal: 3, condition: 'Good' },
  { name: 'Godox Studio Light Kit', category: 'Studio Lighting', description: '3-point lighting setup with softboxes', quantityTotal: 4, condition: 'Good' },
  { name: 'LED Panel Light 600W', category: 'Studio Lighting', description: 'Bi-color LED panel for video shoots', quantityTotal: 6, condition: 'Good' },
  { name: 'JBL PA Speaker System', category: 'Audio Systems', description: '2000W PA system with subwoofer', quantityTotal: 2, condition: 'Good' },
  { name: 'Shure SM58 Microphone', category: 'Audio Systems', description: 'Dynamic vocal microphone', quantityTotal: 10, condition: 'Excellent' },
  { name: 'Wireless Mic Set', category: 'Audio Systems', description: 'UHF wireless microphone system (2 channels)', quantityTotal: 4, condition: 'Good' },
  { name: 'Traditional Dance Costume Set', category: 'Costumes', description: 'Complete costume set for cultural performances', quantityTotal: 15, condition: 'Good' },
  { name: 'Western Formal Attire', category: 'Costumes', description: 'Blazers and formal wear for events', quantityTotal: 20, condition: 'Fair' },
  { name: 'Stage Backdrop 10x8ft', category: 'Stage Props', description: 'Collapsible stage backdrop frame', quantityTotal: 3, condition: 'Good' },
  { name: 'Decorative Pillars Set', category: 'Stage Props', description: 'Set of 4 decorative stage pillars', quantityTotal: 2, condition: 'Good' },
  { name: 'Zoom H6 Recorder', category: 'Recording Equipment', description: '6-track portable audio recorder', quantityTotal: 3, condition: 'Excellent' },
  { name: 'Rode VideoMic Pro', category: 'Recording Equipment', description: 'On-camera shotgun microphone', quantityTotal: 5, condition: 'Good' },
  { name: 'Folding Stage Platform', category: 'Event Infrastructure', description: 'Modular 4x8ft folding stage sections', quantityTotal: 8, condition: 'Good' },
  { name: 'Pipe and Drape Kit', category: 'Event Infrastructure', description: 'Adjustable pipe and drape system', quantityTotal: 2, condition: 'Good' },
];

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 12);
  const userPassword = await bcrypt.hash('user123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@iitr.ac.in' },
    update: {},
    create: {
      email: 'admin@iitr.ac.in',
      password: adminPassword,
      name: 'Cultural Council Admin',
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'student@iitr.ac.in' },
    update: {},
    create: {
      email: 'student@iitr.ac.in',
      password: userPassword,
      name: 'Demo Student',
      role: 'USER',
    },
  });

  for (const asset of ASSETS) {
    await prisma.asset.upsert({
      where: { id: `seed-${asset.name.replace(/\s+/g, '-').toLowerCase()}` },
      update: {},
      create: {
        id: `seed-${asset.name.replace(/\s+/g, '-').toLowerCase()}`,
        ...asset,
        quantityAvailable: asset.quantityTotal,
        status: 'AVAILABLE',
      },
    });
  }

  console.log('Seed complete!');
  console.log('Admin: admin@iitr.ac.in / admin123');
  console.log('User:  student@iitr.ac.in / user123');
  console.log(`Created ${ASSETS.length} assets`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
