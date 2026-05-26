import express from 'express';
import { Setting } from '../models/Setting.js';
import { auth } from '../middleware/auth.js';
import { ROLES, TV_MODES } from '../config/constants.js';

const router = express.Router();

router.get('/', auth(), async (_req, res) => {
  let setting = await Setting.findOne();
  if (!setting) setting = await Setting.create({});
  res.json(setting);
});

router.put('/tv', auth([ROLES.ADMIN]), async (req, res) => {
  const { tvMode, tvRouting } = req.body;
  const updated = await Setting.findOneAndUpdate({}, {
    tvMode: tvMode || TV_MODES.MIRRORED,
    tvRouting: tvRouting || { tv1: ['Doctor', 'Counseling'], tv2: ['Lab', 'Pharmacy'] }
  }, { upsert: true, new: true });
  req.app.locals.io.emit('tv:settings', updated);
  res.json(updated);
});

export default router;
