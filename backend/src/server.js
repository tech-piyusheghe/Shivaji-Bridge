import { env, validateEnv } from './config/env.js';
import { createApp } from './app.js';

validateEnv();

const app = createApp();

app.listen(env.port, () => {
  console.log(`Shivaji Brigade Backend API running on http://localhost:${env.port}`);
});
