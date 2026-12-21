import { EventRecord } from '../../types/models.js';
import { EventQueryFilter, IEventRepository } from '../interfaces.js';

/**
 * AWS DynamoDB Event Repository Adapter (Ready for AWS SDK v3 wiring).
 *
 * Local development uses LocalEventRepository (STORAGE_PROVIDER=local).
 * To activate DynamoDB in AWS Lambda / ECS:
 *   1. Install @aws-sdk/client-dynamodb and @aws-sdk/lib-dynamodb
 *   2. Set STORAGE_PROVIDER=dynamodb, AWS_REGION, and DYNAMODB_EVENTS_TABLE
 *   3. Wire DynamoDBDocumentClient commands (Scan, GetCommand, PutCommand, UpdateCommand, DeleteCommand)
 */
export class DynamoDbEventRepository implements IEventRepository {
  constructor(
    private readonly config: {
      region: string;
      tableName: string;
      endpoint?: string;
    },
  ) {}

  private notConfiguredError(operation: string): never {
    throw new Error(
      `DynamoDbEventRepository.${operation} is a prepared AWS adapter (table=${this.config.tableName}, region=${this.config.region}). ` +
        `Install @aws-sdk/lib-dynamodb and configure AWS credentials, or use STORAGE_PROVIDER=local for local runs.`,
    );
  }

  async findAll(_filter?: EventQueryFilter): Promise<EventRecord[]> {
    this.notConfiguredError('findAll');
  }

  async findById(_id: string): Promise<EventRecord | null> {
    this.notConfiguredError('findById');
  }

  async create(_event: EventRecord): Promise<EventRecord> {
    this.notConfiguredError('create');
  }

  async update(_id: string, _updates: Partial<EventRecord>): Promise<EventRecord | null> {
    this.notConfiguredError('update');
  }

  async delete(_id: string): Promise<boolean> {
    this.notConfiguredError('delete');
  }
}
