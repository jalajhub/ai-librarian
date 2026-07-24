import app from './app';
import { connectDatabase } from './db';

const port = process.env.PORT || 4000;

const startServer = async () => {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
