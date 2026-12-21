import { galleryController } from '../controllers/galleryController.js';
import { buildResourceRouter } from './resourceRouteFactory.js';

export default buildResourceRouter(galleryController);
