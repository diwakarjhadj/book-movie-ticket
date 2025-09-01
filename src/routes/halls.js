
const router = require('express').Router();
const { prisma } = require('../db');

// CRUD Halls
router.get('/', async (req, res, next) => {
  try {
    const items = await prisma.hall.findMany({ include: { rows: true, theater: true } });
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { theaterId, name, rows } = req.body; // rows: [{rowLabel:'A', seatCount:10}, ...]
    if (!Array.isArray(rows) || rows.some(r => r.seatCount < 6)) {
      return res.status(400).json({ error: 'Each row must have seatCount >= 6' });
    }
    const item = await prisma.hall.create({
      data: {
        name,
        theaterId: Number(theaterId),
        rows: { create: rows.map(r => ({ rowLabel: r.rowLabel, seatCount: r.seatCount })) }
      },
      include: { rows: true }
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.hall.findUnique({ where: { id: Number(req.params.id) }, include: { rows: true, theater: true } });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name } = req.body;
    const item = await prisma.hall.update({ where: { id: Number(req.params.id) }, data: { name } });
    res.json(item);
  } catch (e) { next(e); }
});

// Upsert layout rows for a hall
router.put('/:id/layout', async (req, res, next) => {
  try {
    const hallId = Number(req.params.id);
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.some(r => r.seatCount < 6)) {
      return res.status(400).json({ error: 'Each row must have seatCount >= 6' });
    }
    // Replace all rows atomically
    const result = await prisma.$transaction(async (tx) => {
      await tx.row.deleteMany({ where: { hallId } });
      for (const r of rows) {
        await tx.row.create({ data: { hallId, rowLabel: r.rowLabel, seatCount: r.seatCount } });
      }
      return tx.hall.findUnique({ where: { id: hallId }, include: { rows: true } });
    });
    res.json(result);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.hall.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { next(e); }
});

module.exports = router;
