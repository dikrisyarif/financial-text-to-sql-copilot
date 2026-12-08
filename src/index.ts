import express from 'express';
import dotenv from 'dotenv';
import queryRoute from './routes/queryRoute';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'financial-text-to-sql-copilot' });
});

app.use('/api', queryRoute);

app.listen(PORT, () => {
  console.log(`Copilot API running at http://localhost:${PORT}`);
});