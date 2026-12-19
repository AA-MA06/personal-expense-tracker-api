import { Schema, model } from 'mongoose';

const expenseSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate(value) {
        if (value <= 0) {
          throw new Error('Amount must be greater than 0');
        }
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      lowercase: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    isPaid: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const Expense = model('Expense', expenseSchema);

export default Expense;
