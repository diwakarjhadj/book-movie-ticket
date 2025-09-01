
const router = require('express').Router();
const { prisma } = require('../db');

// CRUD Theaters
router.get('/', async (req, res, next) => {
  try {
    const items = await prisma.theater.findMany({ include: { halls: true } });
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, city } = req.body;
    const item = await prisma.theater.create({ data: { name, city } });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.theater.findUnique({
      where: { id: Number(req.params.id) },
      include: { halls: true }
    });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, city } = req.body;
    const item = await prisma.theater.update({ where: { id: Number(req.params.id) }, data: { name, city } });
    res.json(item);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.theater.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { next(e); }
});

module.exports = router;
