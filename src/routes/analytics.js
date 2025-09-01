
const router = require('express').Router();
const { prisma } = require('../db');

// GMV and ticket count for a movie in a period
router.get('/movie', async (req, res, next) => {
  try {
    const { movieId, from, to } = req.query;
    const mId = Number(movieId);
    const fromDt = from ? new Date(from) : new Date('1970-01-01');
    const toDt = to ? new Date(to) : new Date('2999-12-31');

    const shows = await prisma.show.findMany({
      where: { movieId: mId, startsAt: { gte: fromDt, lte: toDt } },
      select: { id: true }
    });
    const showIds = shows.map(s => s.id);

    const bookings = await prisma.booking.findMany({ where: { showId: { in: showIds } } });
    const tickets = bookings.length;
    const gmvCents = bookings.reduce((sum, b) => sum + b.amountCents, 0);

    res.json({ movieId: mId, from: fromDt, to: toDt, tickets, gmvCents, gmv: (gmvCents / 100).toFixed(2) });
  } catch (e) { next(e); }
});

module.exports = router;
