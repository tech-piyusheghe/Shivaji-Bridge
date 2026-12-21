import { announcementsController } from '../controllers/announcementsController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(announcementsController);
