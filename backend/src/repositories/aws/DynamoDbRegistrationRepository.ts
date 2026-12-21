import { RegistrationRecord } from '../../types/models.js';
import { IRegistrationRepository } from '../interfaces.js';

/**
 * AWS DynamoDB Registration Repository Adapter (Ready for AWS SDK v3 wiring).
 *
 * Suggested DynamoDB Key Schema:
 *   - PK: id (Registration ID, e.g. EVT-XXXX-XXXX)
 *   - GSI1 (EventIdIndex): PK = eventId, SK = createdAt
 *   - GSI2 (AttendeeEmailIndex): PK = attendeeEmail, SK = createdAt
 */
export class DynamoDbRegistrationRepository implements IRegistrationRepository {
  constructor(
    private readonly config: {
      region: string;
      tableName: string;
      endpoint?: string;
    },
  ) {}

  private notConfiguredError(operation: string): never {
    throw new Error(
      `DynamoDbRegistrationRepository.${operation} is a prepared AWS adapter (table=${this.config.tableName}, region=${this.config.region}). ` +
        `Install @aws-sdk/lib-dynamodb and configure AWS credentials, or use STORAGE_PROVIDER=local for local runs.`,
    );
  }

  async findAll(): Promise<RegistrationRecord[]> {
    this.notConfiguredError('findAll');
  }

  async findById(_id: string): Promise<RegistrationRecord | null> {
    this.notConfiguredError('findById');
  }

  async findByEventId(_eventId: string): Promise<RegistrationRecord[]> {
    this.notConfiguredError('findByEventId');
  }

  async findByEmail(_email: string): Promise<RegistrationRecord[]> {
    this.notConfiguredError('findByEmail');
  }

  async findByEventAndEmail(_eventId: string, _email: string): Promise<RegistrationRecord | null> {
    this.notConfiguredError('findByEventAndEmail');
  }

  async create(_registration: RegistrationRecord): Promise<RegistrationRecord> {
    this.notConfiguredError('create');
  }

  async markCheckedIn(_id: string, _checkedInAt: string): Promise<RegistrationRecord | null> {
    this.notConfiguredError('markCheckedIn');
  }

  async deleteByEventId(_eventId: string): Promise<number> {
    this.notConfiguredError('deleteByEventId');
  }
}
