import express from 'express';
import { QueueToken } from '../models/Queue.js';
import { auth } from '../middleware/auth.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

const emitState = async (io) => {
  const active = await QueueToken.find({ status: { $ne: 'COMPLETED' } }).sort({ createdAt: 1 });
  io.emit('queue:update', active);
};

router.post('/register', auth([ROLES.RECEPTION]), async (req, res) => {
  const { patientName, department } = req.body;
  const count = await QueueToken.countDocuments();
  const token = `T-${String(count + 1).padStart(3, '0')}`;
  const item = await QueueToken.create({
    token, patientName, currentDepartment: department,
    history: [{ department, action: 'REGISTERED' }]
  });
  await emitState(req.app.locals.io);
  return res.status(201).json(item);
});

router.get('/state', auth(), async (req, res) => {
  const active = await QueueToken.find({ status: { $ne: 'COMPLETED' } }).sort({ createdAt: 1 });
  res.json(active);
});

router.post('/:department/call-next', auth([ROLES.STAFF]), async (req, res) => {
  const { department } = req.params;
  const next = await QueueToken.findOneAndUpdate(
    { currentDepartment: department, status: { $in: ['WAITING', 'HELD'] } },
    { status: 'CALLED', $push: { history: { department, action: 'CALLED' } } },
    { sort: { createdAt: 1 }, new: true }
  );
  if (!next) return res.status(404).json({ message: 'No tokens in queue' });
  req.app.locals.io.emit('token:called', { token: next.token, department });
  await emitState(req.app.locals.io);
  return res.json(next);
});

router.post('/:token/action', auth([ROLES.STAFF]), async (req, res) => {
  const { token } = req.params;
  const { action, targetDepartment } = req.body;
  const item = await QueueToken.findOne({ token });
  if (!item) return res.status(404).json({ message: 'Token not found' });

  if (action === 'RECALL') req.app.locals.io.emit('token:called', { token: item.token, department: item.currentDepartment });
  if (action === 'SKIP_HOLD') item.status = 'HELD';
  if (action === 'TRANSFER') {
    item.currentDepartment = targetDepartment;
    item.status = 'WAITING';
  }
  if (action === 'COMPLETE') item.status = 'COMPLETED';

  item.history.push({ department: item.currentDepartment, action });
  await item.save();
  await emitState(req.app.locals.io);
  return res.json(item);
});

export default router;
