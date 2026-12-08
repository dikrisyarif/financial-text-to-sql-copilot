import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { askFinancialCopilot } from '../services/copilotService';

const router = Router();

const askSchema = z.object({
  question: z.string().min(3, 'Question is too short').max(500, 'Question is too long'),
});

router.post('/ask', async (req: Request, res: Response) => {
  const parsed = askSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      status: 'ERROR',
      error: parsed.error.issues[0]?.message ?? 'Invalid request payload',
    });
    return;
  }

  try {
    const result = await askFinancialCopilot(parsed.data.question);
    const httpStatus = result.status === 'BLOCKED' ? 403 : result.status === 'ERROR' ? 500 : 200;
    res.status(httpStatus).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 'ERROR',
      error: err.message || 'Internal server error',
    });
  }
});

export default router;