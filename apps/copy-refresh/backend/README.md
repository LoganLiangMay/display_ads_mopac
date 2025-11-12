# Copy Cleanup Backend

Node.js/Express backend for the Copy Cleanup ad copy optimization tool.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run tests
npm run test-variants
```

## Testing

For comprehensive testing documentation, see **[TESTING.md](./TESTING.md)**.

### Quick Testing Commands

```bash
# Test variant generation (single headline)
npm run test-variants

# Test with 10 random headlines
npm run test-random-variants 10

# Generate random test data
npm run generate-test-input 5 --output mocks/my-test.json

# NEW: Generate industry-specific headlines and variants
npm run generate-industry-variants -- --industry "Fashion Retail" --count 5
```

## Project Structure

```
backend/
├── src/
│   ├── cli/              # CLI testing tools
│   ├── data/             # Headlines database (1,782 headlines)
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   │   ├── openai.service.ts      # OpenAI integration
│   │   ├── variants.service.ts    # Variant generation
│   │   ├── prompts.service.ts     # Prompt templates
│   │   └── headlines.service.ts   # Data access
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
├── scripts/              # Testing & data generation scripts
├── mocks/                # Mock test data files
└── TESTING.md            # Comprehensive testing guide
```

## Key Features

### Variant Generation
- **Marginal Tweaks**: 3 variants per headline with small word swaps
- **OpenAI GPT-4o**: Temperature 0.7 for creative variation
- **Single API Call**: 1 call per headline (3 variants returned)
- **Performance**: ~1 second per headline

### Data Source
- **Headlines Database**: 1,782 headlines with performance metrics
- **Valid Headlines**: ~891 with real CTR/conversion data
- **Load Time**: < 100ms target, typically 1-3ms

## API Endpoints

### POST `/api/generate-variants`
Generate variants for multiple assets.

**Request**:
```json
{
  "assetIds": ["hl_0001", "hl_0002"]
}
```

**Response**:
```json
{
  "success": true,
  "variants": {
    "hl_0001": [
      {
        "id": "uuid",
        "originalAssetId": "hl_0001",
        "variantText": "Order Now",
        "variantType": "marginal-tweak",
        "characterCount": 9,
        "createdAt": "2025-11-07T..."
      }
    ]
  }
}
```

## Environment Variables

Create a `.env` file in the project root:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

## Development Scripts

```bash
# Start server
npm start

# Test OpenAI connection
npm run test-openai

# Test variant generation
npm run test-variants

# Test with random headlines
npm run test-random-variants 10

# Generate test data
npm run generate-test-input 5 --output mocks/test.json

# Generate mock data (full dataset)
npm run generate-mock-data

# NEW: Generate industry-specific headlines
npm run generate-industry-headlines -- --industry "Tech SaaS" --count 10 --output mocks/tech.json

# NEW: Generate industry headlines + variants (full workflow)
npm run generate-industry-variants -- --industry "Fitness" --count 5
```

## Testing Workflows

See **[TESTING.md](./TESTING.md)** for detailed workflows including:
- Quick smoke tests
- Multi-asset testing
- Random headline sampling
- Reproducible test suites
- Edge case testing

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express 5
- **Language**: TypeScript
- **AI**: OpenAI GPT-4o
- **Testing**: Custom CLI tools

## Documentation

- **[TESTING.md](./TESTING.md)** - Comprehensive testing guide
- **[../docs/architecture/](../docs/architecture/)** - System architecture
- **[../docs/prd/](../docs/prd/)** - Product requirements

## Related

- **Frontend**: See `../frontend/README.md`
- **Architecture**: See `../docs/architecture.md`
- **PRD**: See `../docs/prd.md`

