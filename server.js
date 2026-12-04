const express = require('express');
require('dotenv').config();
require('./database/database');
const app = express();
const PORT = process.env.PORT || 4400;
const userRouter = require('./router/userRouter');





app.use(express.json());
app.use(userRouter);





app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});