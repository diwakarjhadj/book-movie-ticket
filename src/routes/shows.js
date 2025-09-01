
const router = require('express').Router();
const { prisma } = require('../db');

// CRUD Shows
router.get('/', async (req, res, next) => {
  try {
    const items = await prisma.show.findMany({ include: { hall: true, movie: true } });
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { movieId, hallId, startsAt } = req.body;
    const item = await prisma.show.create({
      data: { movieId: Number(movieId), hallId: Number(hallId), startsAt: new Date(startsAt) },
      include: { movie: true, hall: true }
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.show.findUnique({ where: { id: Number(req.params.id) }, include: { movie: true, hall: { include: { rows: true } } } });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) { next(e); }
});

// Seat map (booked vs empty)
router.get('/:id/seats', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const show = await prisma.show.findUnique({ where: { id }, include: { hall: { include: { rows: true } } } });
    if (!show) return res.status(404).json({ error: 'Show not found' });

    const bookings = await prisma.booking.findMany({ where: { showId: id } });
    const bookedSet = new Set(bookings.map(b => `${b.rowLabel}-${b.seatNumber}`));

    const seatMap = show.hall.rows.map(r => ({
      rowLabel: r.rowLabel,
      seats: Array.from({ length: r.seatCount }, (_, i) => ({
        number: i + 1,
        booked: bookedSet.has(`${r.rowLabel}-${i + 1}`)
      }))
    }));

    res.json({ showId: id, seatMap });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { startsAt, hallId } = req.body;
    const data = {};
    if (startsAt) data.startsAt = new Date(startsAt);
    if (hallId) data.hallId = Number(hallId);
    const item = await prisma.show.update({ where: { id: Number(req.params.id) }, data });
    res.json(item);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.show.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { next(e); }
});

module.exports = router;
