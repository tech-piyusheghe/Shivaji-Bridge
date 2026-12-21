import { albumsController } from '../controllers/albumsController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(albumsController);
