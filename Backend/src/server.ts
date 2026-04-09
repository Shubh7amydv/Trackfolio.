import app from './app';
import { assertRequiredEnv, env } from './config/env';
import { connectToDatabase } from './config/database';

async function bootstrap(): Promise<void> {
  assertRequiredEnv();
  await connectToDatabase();

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
