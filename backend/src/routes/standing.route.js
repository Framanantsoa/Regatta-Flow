import { Router } from 'express';
import standingController from '../controllers/StandingController.js';

const standingRouter = Router();

standingRouter.get('/', (req, res, next) => standingController.index(req, res, next));
standingRouter.get('/eligible', (req, res, next) => standingController.eligible(req, res, next));
standingRouter.post('/', (req, res, next) => standingController.store(req, res, next));
standingRouter.put('/:stageId', (req, res, next) => standingController.update(req, res, next));

export default standingRouter;
