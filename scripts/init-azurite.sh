#!/bin/bash
# Initialize Azurite blob containers to match Azure Blob Storage setup

echo "Waiting for Azurite to be ready..."
sleep 5

# Set Azurite connection details
export AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://azurite:10000/devstoreaccount1;"

echo "Creating blob containers..."

# Create user-files container (private)
az storage container create \
  --name user-files \
  --connection-string "$AZURE_STORAGE_CONNECTION_STRING" \
  --public-access off

if [ $? -eq 0 ]; then
  echo "✅ Created 'user-files' container (private)"
else
  echo "⚠️  'user-files' container may already exist"
fi

# Create website-assets container (public)
az storage container create \
  --name website-assets \
  --connection-string "$AZURE_STORAGE_CONNECTION_STRING" \
  --public-access blob

if [ $? -eq 0 ]; then
  echo "✅ Created 'website-assets' container (public - blob access)"
else
  echo "⚠️  'website-assets' container may already exist"
fi

echo "Azurite initialization complete!"
echo ""
echo "Available containers:"
az storage container list \
  --connection-string "$AZURE_STORAGE_CONNECTION_STRING" \
  --output table

exit 0
