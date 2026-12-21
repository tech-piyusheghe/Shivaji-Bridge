import { activitiesController } from '../controllers/activitiesController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(activitiesController);
