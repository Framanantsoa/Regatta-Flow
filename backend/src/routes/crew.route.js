import { Router } from 'express';
import crewController from '../controllers/CrewController.js';

const crewRouter = Router();

crewRouter.get('/lookup/club', (req, res, next) => crewController.lookupClub(req, res, next));
crewRouter.get('/lookup/ship', (req, res, next) => crewController.lookupShip(req, res, next));
crewRouter.get('/lookup/skipper', (req, res, next) => crewController.lookupSkipper(req, res, next));
crewRouter.get('/lookup/sponsor', (req, res, next) => crewController.lookupSponsor(req, res, next));
crewRouter.get('/lookup/member', (req, res, next) => crewController.lookupMember(req, res, next));

crewRouter.get('/ship-categories', (req, res, next) => crewController.shipCategories(req, res, next))

crewRouter.get('/', (req, res, next) => crewController.index(req, res, next));
crewRouter.get('/:id', (req, res, next) => crewController.show(req, res, next));
crewRouter.post('/', (req, res, next) => crewController.store(req, res, next));
crewRouter.put('/:id', (req, res, next) => crewController.update(req, res, next));

export default crewRouter;
