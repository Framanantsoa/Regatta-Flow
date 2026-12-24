import { Router } from 'express';
import statController from '../controllers/StatController.js';

const statRouter = Router();

statRouter.get('/actual', (req, res, next) => statController.actual(req, res, next));
statRouter.get('/forecast', (req, res, next) => statController.forecast(req, res, next));

export default statRouter;
