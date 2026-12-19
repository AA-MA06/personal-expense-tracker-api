import { Router } from 'express';
import User from '../models/user.js';
import Expense from '../models/expense.js';
import auth from '../middleware/auth.js';

const router = new Router();

// POST /users - creating a new user
router.post('/users', async (req, res) => {
  try {
    const userData = {
      username: req.body.username,
      email: req.body.email,
      password: req.body.password,
    };

    if (req.body.age !== undefined) {
      userData.age = req.body.age;
    }
    if (req.body.monthlyBudget !== undefined) {
      userData.monthlyBudget = req.body.monthlyBudget;
    }

    const user = new User(userData);
    await user.save();
    const token = await user.generateToken();

    res.status(201).send({ user, token });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).send({ error: 'Email is already registered' });
    }
    res.status(400).send({ error: error.message });
  }
});

// POST /login - auth user and return token
router.post('/login', async (req, res) => {
  try {
    const user = await User.findByCredentials(
      req.body.email,
      req.body.password
    );
    const token = await user.generateToken();

    res.status(200).send({ user, token });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// GET /profile - getting the current auth user
router.get('/profile', auth, async (req, res) => {
  res.send(req.user);
});

// PATCH /profile - updating allowed profile fields
router.patch('/profile', auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ['username', 'age', 'monthlyBudget', 'password'];
  const isValidOperation = updates.every((update) =>
    allowedUpdates.includes(update)
  );

  if (!isValidOperation || updates.length === 0) {
    return res.status(400).send({ error: 'Invalid updates!' });
  }

  try {
    updates.forEach((update) => {
      req.user[update] = req.body[update];
    });

    await req.user.save();
    res.send(req.user);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// DELETE /profile - delete auth user's account and its expenses
router.delete('/profile', auth, async (req, res) => {
  try {
    await Expense.deleteMany({ owner: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.send(req.user);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// DELETE /logout - log out of current session
router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => token !== req.token);
    await req.user.save();
    res.send({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// DELETE /logoutAll - clear all active sessions
router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.send({ message: 'Logged out from all sessions' });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

export default router;
