
const router = require('express').Router();
const { prisma } = require('../db');

// Helper: find contiguous seats of size n within seatMap rows
async function findContiguousBlock(tx, showId, groupSize) {
  const show = await tx.show.findUnique({ where: { id: showId }, include: { hall: { include: { rows: true } } } });
  if (!show) return null;
  const bookings = await tx.booking.findMany({ where: { showId } });
  const bookedSet = new Set(bookings.map(b => `${b.rowLabel}-${b.seatNumber}`));

  for (const r of show.hall.rows.sort((a,b)=>a.rowLabel.localeCompare(b.rowLabel))) {
    let run = 0, start = 1;
    for (let s = 1; s <= r.seatCount; s++) {
      const key = `${r.rowLabel}-${s}`;
      if (!bookedSet.has(key)) {
        run++;
        if (run === groupSize) {
          const seats = Array.from({length: groupSize}, (_,i)=>({ rowLabel: r.rowLabel, seatNumber: start + i }));
          return seats;
        }
      } else {
        run = 0;
        start = s + 1;
      }
    }
  }
  return null;
}

// Book specific seats OR together for a group
router.post('/', async (req, res, next) => {
  try {
    const { showId, seats, groupSize } = req.body;
    const show = await prisma.show.findUnique({ where: { id: Number(showId) }, include: { movie: true } });
    if (!show) return res.status(404).json({ error: 'Show not found' });

    const result = await prisma.$transaction(async (tx) => {
      let seatsToBook = seats;
      if (!seatsToBook || seatsToBook.length === 0) {
        if (!groupSize || groupSize < 1) throw new Error('Provide seats or a valid groupSize');
        const block = await findContiguousBlock(tx, show.id, groupSize);
        if (!block) return { booked: false, reason: 'NO_CONTIGUOUS_SEATS' };
        seatsToBook = block;
      }

      // Attempt to insert bookings — unique(showId,row,seat) prevents double-booking
      const created = [];
      for (const s of seatsToBook) {
        const b = await tx.booking.create({
          data: {
            showId: show.id,
            rowLabel: s.rowLabel,
            seatNumber: Number(s.seatNumber),
            amountCents: show.movie.priceCents
          }
        }).catch(e => {
          if (e.code === 'P2002') {
            throw new Error(`Seat already booked: ${s.rowLabel}-${s.seatNumber}`);
          }
          throw e;
        });
        created.push(b);
      }
      return { booked: true, seats: created };
    }, { timeout: 10000 });

    if (!result.booked) {
      // Suggest alternatives if requested seats couldn't be booked together
      // Suggest next 5 shows of same movie with any hall after current start
      const alternatives = await prisma.show.findMany({
        where: {
          movieId: show.movieId,
          startsAt: { gte: show.startsAt }
        },
        orderBy: { startsAt: 'asc' },
        take: 10
      });

      const suggestions = [];
      for (const alt of alternatives) {
        const seatsBlock = await prisma.$transaction(async (tx) => await findContiguousBlock(tx, alt.id, groupSize || (seats?.length || 1)));
        if (seatsBlock) {
          suggestions.push({ showId: alt.id, startsAt: alt.startsAt, hallId: alt.hallId, seats: seatsBlock });
        }
        if (suggestions.length >= 5) break;
      }
      return res.status(409).json({ error: 'Cannot book seats together', suggestions });
    }

    res.status(201).json(result);
  } catch (e) { next(e); }
});

module.exports = router;
