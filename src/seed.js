
const { prisma } = require('./db');

async function main() {
  // Clear
  await prisma.booking.deleteMany();
  await prisma.show.deleteMany();
  await prisma.row.deleteMany();
  await prisma.hall.deleteMany();
  await prisma.theater.deleteMany();
  await prisma.movie.deleteMany();

  const movie = await prisma.movie.create({ data: { title: 'The Void', priceCents: 35000 } });
  const theater = await prisma.theater.create({ data: { name: 'Caprae Cineplex', city: 'Bengaluru' } });

  const hall = await prisma.hall.create({
    data: {
      name: 'Hall 1',
      theaterId: theater.id,
      rows: {
        create: [
          { rowLabel: 'A', seatCount: 8 },
          { rowLabel: 'B', seatCount: 10 },
          { rowLabel: 'C', seatCount: 12 }
        ]
      }
    },
    include: { rows: true }
  });

  const now = new Date();
  const show1 = await prisma.show.create({ data: { movieId: movie.id, hallId: hall.id, startsAt: new Date(now.getTime() + 60*60*1000) } });
  const show2 = await prisma.show.create({ data: { movieId: movie.id, hallId: hall.id, startsAt: new Date(now.getTime() + 3*60*60*1000) } });

  console.log({ movie, theater, hall, show1, show2 });
}

main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
