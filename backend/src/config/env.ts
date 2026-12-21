import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.resolve(backendRoot, '.env') });
dotenv.config({ path: path.resolve(backendRoot, '../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 4000}`,
  organizerKey: (process.env.ORGANIZER_KEY || '').trim(),
  storageProvider: (process.env.STORAGE_PROVIDER || 'local') as 'local' | 'dynamodb',
  fileStorageProvider: (process.env.FILE_STORAGE_PROVIDER || 'local') as 'local' | 's3',
  localDbPath: path.resolve(backendRoot, process.env.LOCAL_DB_PATH || './data/eventsphere-db.json'),
  localUploadDir: path.resolve(backendRoot, process.env.LOCAL_UPLOAD_DIR || './uploads'),
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  dynamoDbEndpoint: process.env.DYNAMODB_ENDPOINT || '',
  dynamoDbEventsTable: process.env.DYNAMODB_EVENTS_TABLE || 'eventsphere-events',
  dynamoDbRegistrationsTable: process.env.DYNAMODB_REGISTRATIONS_TABLE || 'eventsphere-registrations',
  s3BucketName: process.env.S3_BUCKET_NAME || 'eventsphere-posters-dev',
};
