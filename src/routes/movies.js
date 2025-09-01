
const router = require('express').Router();
const { prisma } = require('../db');

// CRUD Movies
router.get('/', async (req, res, next) => {
  try {
    const items = await prisma.movie.findMany();
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, priceCents } = req.body;
    const item = await prisma.movie.create({ data: { title, priceCents } });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.movie.findUnique({ where: { id: Number(req.params.id) } });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { title, priceCents } = req.body;
    const item = await prisma.movie.update({ where: { id: Number(req.params.id) }, data: { title, priceCents } });
    res.json(item);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.movie.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { next(e); }
});

module.exports = router;
