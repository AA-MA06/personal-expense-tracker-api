import verify from 'jsonwebtoken';
import User from '../models/user.js';

const JWT_SECRET =
  process.env.JWT_SECRET || 'personal-expense-tracker-secret-key';

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error();
    }

    const token = authHeader.replace('Bearer ', '').trim();
    if (!token) {
      throw new Error();
    }

    const decoded = verify(token, JWT_SECRET);
    const user = await User.findOne({ _id: decoded._id, tokens: token });

    if (!user) {
      throw new Error();
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).send({ error: 'Please authenticate' });
  }
};

export default auth;
