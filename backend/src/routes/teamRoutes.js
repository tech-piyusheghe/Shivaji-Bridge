import { teamController } from '../controllers/teamController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(teamController);
