import { Router } from 'express';
import { Types } from 'mongoose';
import Expense from '../models/expense.js';
import auth from '../middleware/auth.js';

const router = new Router();

// POST /expenses - creating an expense owned by the auth user
router.post('/expenses', auth, async (req, res) => {
  try {
    const expense = new Expense({
      ...req.body,
      owner: req.user._id,
    });

    await expense.save();
    res.status(201).send(expense);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// GET /expenses - returning auth user's expenses
router.get('/expenses', auth, async (req, res) => {
  try {
    const filter = { owner: req.user._id };

    if (req.query.category) {
      filter.category = req.query.category.toString().trim().toLowerCase();
    }

    if (req.query.isPaid !== undefined) {
      filter.isPaid = req.query.isPaid === 'true';
    }

    const expenses = await Expense.find(filter).sort({ createdAt: -1 });
    res.send(expenses);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// GET /expenses/:id - getting a single expense by ID owned by the auth user
router.get('/expenses/:id', auth, async (req, res) => {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    const expense = await Expense.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    res.send(expense);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// PATCH /expenses/:id - updating an expense owned by the auth user
router.patch('/expenses/:id', auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ['title', 'amount', 'category', 'notes', 'isPaid'];
  const isValidOperation = updates.every((update) =>
    allowedUpdates.includes(update)
  );

  if (!isValidOperation || updates.length === 0) {
    return res.status(400).send({ error: 'Invalid updates!' });
  }

  try {
    if (!Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    res.send(expense);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// DELETE /expenses/:id - deleting an expense owned by the auth user
router.delete('/expenses/:id', auth, async (req, res) => {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' });
    }

    res.send(expense);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

export default router;