import { Router } from 'express';
import { parseJobDescriptionController, resumeSuggestionsController } from '../controllers/ai.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const aiRouter = Router();

aiRouter.use(requireAuth);
aiRouter.post('/parse-job-description', parseJobDescriptionController);
aiRouter.post('/resume-suggestions', resumeSuggestionsController);

export default aiRouter;
