import { randomUUID } from 'crypto';
import mongoose from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const { Schema, model } = mongoose;

const JWT_SECRET =
  process.env.JWT_SECRET || 'personal-expense-tracker-secret-key';

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      unique: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error('Email is invalid');
        }
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      trim: true,
      minlength: [8, 'Password must be at least 8 characters long'],
      validate(value) {
        if (!this.isModified('password')) {
          return;
        }
        const passwordRegex =
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/;
        if (!passwordRegex.test(value)) {
          throw new Error(
            'Password must include uppercase, lowercase, number, and special character (!@#$%^&*)'
          );
        }
      },
    },
    age: {
      type: Number,
      default: 18,
      validate(value) {
        if (value <= 0) {
          throw new Error('Age must be greater than 0');
        }
      },
    },
    monthlyBudget: {
      type: Number,
      default: 0,
      validate(value) {
        if (value < 0) {
          throw new Error('Monthly budget must be greater than or equal to 0');
        }
      },
    },
    tokens: [
      {
        type: String,
        required: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// hashing password before saving if it has been modified
userSchema.pre('save', async function () {
  const user = this;

  if (user.isModified('password')) {
    user.password = await bcrypt.hash(user.password, 8);
  }
});

// authenticate user by email and password
userSchema.statics.findByCredentials = async function (email, password) {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new Error('Unable to login');
  }

  const user = await this.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new Error('Unable to login');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Unable to login');
  }

  return user;
};

// generating JWT, assigning it to user.tokens then returning it
userSchema.methods.generateToken = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET, {
    jwtid: randomUUID(),
  });

  user.tokens.push(token);
  await user.save();

  return token;
};

// striping sensitive fields from JSON responses
userSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();

  delete userObject.password;
  delete userObject.tokens;

  return userObject;
};

const User = model('User', userSchema);

export default User;
