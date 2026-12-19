import connectToDatabase from './db/mongoose.js';
import express, { json } from 'express';
import userRouter from './routers/user.js';
import expenseRouter from './routers/expense.js';


const app = express();
const port = process.env.PORT || 3000;

app.use(json());
app.use(userRouter);
app.use(expenseRouter);

connectToDatabase();

app.listen(port, () => {
  console.log(`Personal Expense Tracker API listening on port ${port}`);
});


export default app;
