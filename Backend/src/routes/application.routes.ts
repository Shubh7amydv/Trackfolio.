import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplicationStats,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../controllers/application.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const applicationRouter = Router();

applicationRouter.use(requireAuth);
applicationRouter.get('/', listApplications);
applicationRouter.get('/stats', getApplicationStats);
applicationRouter.get('/:id', getApplication);
applicationRouter.post('/', createApplication);
applicationRouter.patch('/:id', updateApplication);
applicationRouter.patch('/:id/status', updateApplicationStatus);
applicationRouter.delete('/:id', deleteApplication);

export default applicationRouter;
