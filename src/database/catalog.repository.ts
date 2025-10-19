import { Injectable, Inject } from '@nestjs/common';
import {
  PutCommand,
  GetCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { CatalogItem } from '../catalog/entities/catalog-item.entity';
import { CATALOG_TABLE_NAME } from '../common/config/dynamodb.config';

@Injectable()
export class CatalogRepository {
  constructor(
    @Inject('DYNAMODB_CLIENT')
    private readonly docClient: DynamoDBDocumentClient,
  ) {}

  async create(item: CatalogItem): Promise<CatalogItem> {
    await this.docClient.send(
      new PutCommand({
        TableName: CATALOG_TABLE_NAME,
        Item: item,
      }),
    );
    return item;
  }

  async findById(id: string): Promise<CatalogItem | null> {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: CATALOG_TABLE_NAME,
        Key: { id },
      }),
    );

    return result.Item ? (result.Item as CatalogItem) : null;
  }

  async findAll(): Promise<CatalogItem[]> {
    const result = await this.docClient.send(
      new ScanCommand({
        TableName: CATALOG_TABLE_NAME,
      }),
    );

    return (result.Items || []) as CatalogItem[];
  }

  async findByTitle(title: string): Promise<CatalogItem | null> {
    const result = await this.docClient.send(
      new ScanCommand({
        TableName: CATALOG_TABLE_NAME,
        FilterExpression: 'title = :title',
        ExpressionAttributeValues: {
          ':title': title,
        },
      }),
    );

    return result.Items && result.Items.length > 0
      ? (result.Items[0] as CatalogItem)
      : null;
  }

  async updateStatus(id: string, status: string): Promise<CatalogItem | null> {
    const result = await this.docClient.send(
      new UpdateCommand({
        TableName: CATALOG_TABLE_NAME,
        Key: { id },
        UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': status,
          ':updatedAt': new Date().toISOString(),
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes ? (result.Attributes as CatalogItem) : null;
  }

  async update(
    id: string,
    updates: Partial<CatalogItem>,
  ): Promise<CatalogItem | null> {
    const updateExpressions: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    Object.entries(updates).forEach(([key, value], index) => {
      if (key !== 'id') {
        updateExpressions.push(`#attr${index} = :val${index}`);
        expressionAttributeNames[`#attr${index}`] = key;
        expressionAttributeValues[`:val${index}`] = value;
      }
    });

    updateExpressions.push(`#updatedAt = :updatedAt`);
    expressionAttributeNames['#updatedAt'] = 'updatedAt';
    expressionAttributeValues[':updatedAt'] = new Date().toISOString();

    const result = await this.docClient.send(
      new UpdateCommand({
        TableName: CATALOG_TABLE_NAME,
        Key: { id },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes ? (result.Attributes as CatalogItem) : null;
  }
}
