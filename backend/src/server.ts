import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`\n🚀 EventSphere API running at http://localhost:${env.port}`);
  console.log(`   Storage Provider : ${env.storageProvider}`);
  console.log(`   File Storage     : ${env.fileStorageProvider}`);
  console.log(`   Local DB Path    : ${env.localDbPath}\n`);
});
