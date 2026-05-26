import jwt from 'jsonwebtoken';

export const auth = (roles = []) => (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    const user = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    if (roles.length && !roles.includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};
