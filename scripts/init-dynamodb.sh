#!/bin/sh

echo "Waiting for DynamoDB to be ready..."
sleep 5

echo "Creating DynamoDB table: CatalogItems"

aws dynamodb create-table \
  --endpoint-url http://dynamodb:8000 \
  --table-name CatalogItems \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1 \
  2>&1

# Check if table was created successfully or already exists
if [ $? -eq 0 ]; then
  echo "✓ DynamoDB table created successfully!"
else
  echo "⚠ Table might already exist or there was an error"
  aws dynamodb describe-table \
    --endpoint-url http://dynamodb:8000 \
    --table-name CatalogItems \
    --region us-east-1 > /dev/null 2>&1

  if [ $? -eq 0 ]; then
    echo "✓ DynamoDB table already exists and is ready!"
  else
    echo "✗ Failed to create or verify table"
    exit 1
  fi
fi

echo "DynamoDB initialization complete!"
