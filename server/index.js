import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';

mongoose.set('strictQuery', true);

mongoose
  .connect(config.MONGODB_URI)
  .then(() => {
    const server = app.listen(config.PORT, config.HOST, () => {
      console.info(`API listening on ${config.HOST}:${config.PORT}`);
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.on(signal, () => {
        server.close(() => {
          mongoose.disconnect().then(
            () => process.exit(0),
            () => process.exit(1),
          );
        });
      });
    }
  })
  .catch(() => {
    console.error('Server could not connect to MongoDB. Check the connection settings.');
    process.exitCode = 1;
  });