const express = require('express');
const usersRepository = require('../typeorm-db');

const router = express.Router();
module.exports = router;

router.use(async function requireAdmin(req, res, next) {
  const session = req.session;
  if (!session || !Object.hasOwn(session, 'loggedIn') || session.loggedIn !== 1) {
    return res.sendStatus(401);
  }
  if (!Object.hasOwn(session, 'isAdmin') || session.isAdmin !== true) {
    return res.sendStatus(403);
  }

  const repo = await usersRepository;
  if (!repo) return res.sendStatus(503);
  res.locals.usersRepository = repo;
  return next();
});

router.get('/', async (req, res) => {
  try {
    const results = await res.locals.usersRepository.find({ where: { id: 1 } });
    return res.json(results);
  } catch {
    return res.sendStatus(500);
  }
});

router.post('/', async (req, res) => {
  const { name, address } = req.body || {};
  if (typeof name !== 'string' || typeof address !== 'string') {
    return res.sendStatus(400);
  }

  try {
    await res.locals.usersRepository.save({ name, address, role: 'user' });
    return res.sendStatus(200);
  } catch {
    return res.sendStatus(500);
  }
});
