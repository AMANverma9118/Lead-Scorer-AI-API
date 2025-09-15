require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db'); 
const apiRoutes = require('./routes/api');


connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.send('Lead Scoring API is running. Check the README.md for usage instructions.');
});

app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});