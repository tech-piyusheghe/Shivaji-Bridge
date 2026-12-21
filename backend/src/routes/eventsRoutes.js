import { eventsController } from '../controllers/eventsController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(eventsController);
