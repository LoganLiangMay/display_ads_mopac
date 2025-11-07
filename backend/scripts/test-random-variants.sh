#!/bin/bash
# Test variant generation with random headlines
# Usage: ./scripts/test-random-variants.sh [count]
# Example: ./scripts/test-random-variants.sh 10

COUNT=${1:-5}  # Default to 5 if not specified
TEMP_FILE="mocks/.temp-random-test.json"

echo "🎲 Generating $COUNT random headlines..."
npm run generate-test-input -- $COUNT --output $TEMP_FILE

echo ""
echo "🤖 Testing variant generation..."
npm run test-variants -- --input $TEMP_FILE

# Clean up temp file
rm -f $TEMP_FILE

