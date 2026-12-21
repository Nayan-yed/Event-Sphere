import { env } from '../config/env.js';
import {
  IEventRepository,
  IFileStorageAdapter,
  IRegistrationRepository,
} from './interfaces.js';
import { LocalJsonStore } from './local/LocalJsonStore.js';
import { LocalEventRepository } from './local/LocalEventRepository.js';
import { LocalRegistrationRepository } from './local/LocalRegistrationRepository.js';
import { LocalFileStorageAdapter } from './local/LocalFileStorageAdapter.js';
import { DynamoDbEventRepository } from './aws/DynamoDbEventRepository.js';
import { DynamoDbRegistrationRepository } from './aws/DynamoDbRegistrationRepository.js';
import { S3FileStorageAdapter } from './aws/S3FileStorageAdapter.js';

export interface RepositoryContainer {
  eventRepository: IEventRepository;
  registrationRepository: IRegistrationRepository;
  fileStorage: IFileStorageAdapter;
}

export function createRepositories(): RepositoryContainer {
  let eventRepository: IEventRepository;
  let registrationRepository: IRegistrationRepository;

  if (env.storageProvider === 'dynamodb') {
    eventRepository = new DynamoDbEventRepository({
      region: env.awsRegion,
      tableName: env.dynamoDbEventsTable,
      endpoint: env.dynamoDbEndpoint || undefined,
    });
    registrationRepository = new DynamoDbRegistrationRepository({
      region: env.awsRegion,
      tableName: env.dynamoDbRegistrationsTable,
      endpoint: env.dynamoDbEndpoint || undefined,
    });
  } else {
    const store = new LocalJsonStore(env.localDbPath);
    eventRepository = new LocalEventRepository(store);
    registrationRepository = new LocalRegistrationRepository(store);
  }

  const fileStorage: IFileStorageAdapter =
    env.fileStorageProvider === 's3'
      ? new S3FileStorageAdapter({
          region: env.awsRegion,
          bucketName: env.s3BucketName,
        })
      : new LocalFileStorageAdapter(env.localUploadDir);

  return {
    eventRepository,
    registrationRepository,
    fileStorage,
  };
}
