# Testing Guide - Pre-Monorepo Validation

This guide helps you verify that each app can run independently in its subdirectory before setting up the monorepo.

## Prerequisites

- **Node.js**: 18+ (for client, copy-refresh, reporting)
- **Python**: 3.11 (for fraudguard)
- **AWS CLI**: Configured with credentials (for Lambda services)
- **npm/pnpm**: Package manager

## Testing Order

Test in this order to identify any structural issues early:

1. ✅ apps/client (simplest - single React app)
2. ✅ apps/reporting (simple Lambda service)
3. ✅ apps/copy-refresh (complex - multiple services)
4. ✅ apps/fraudguard (Python - different ecosystem)
5. ⚠️ apps/campaigns (mostly docs, optional)

---

## 1. apps/client - React Frontend

**What it is:** React/Vite frontend with AWS Cognito authentication

### Test Commands

```bash
cd apps/client

# Install dependencies
npm install

# Check for vulnerabilities (optional)
npm audit

# Start dev server (should open on localhost:5173)
npm run dev

# In another terminal, try building
npm run build

# Run tests (optional)
npm test
```

### Expected Results
- ✅ `npm install` completes without errors
- ✅ Dev server starts and shows login screen
- ✅ Build creates `dist/` directory
- ⚠️ May warn about missing `.env` file (expected - use `.env.example`)

### Known Dependencies (from package.json)
- React 19.1.1
- Vite 5.0.0
- AWS Amplify 6.15.8
- Zustand 5.0.8
- TailwindCSS 3.3.6

---

## 2. apps/reporting - AWS Lambda Service

**What it is:** Node.js Lambda for Google Ads reporting via SAM

### Test Commands

```bash
cd apps/reporting

# Install root dependencies
npm install

# Install Lambda function dependencies
cd src/reports-service
npm install
cd ../..

# Run test scripts
npm run test:dispatcher
npm run test:date-ranges

# Build with SAM (requires AWS SAM CLI)
sam build

# Deploy (optional - requires AWS credentials)
# sam deploy --guided
```

### Expected Results
- ✅ Both package.json files install successfully
- ✅ Test scripts run without errors
- ✅ `sam build` creates `.aws-sam/` directory
- ⚠️ May need AWS credentials for actual deployment

### Known Dependencies
- Node.js 20.x runtime
- axios 1.13.2
- AWS SAM CLI (for deployment)

---

## 3. apps/copy-refresh - Multi-Service Application

**What it is:** Frontend + Backend + 5 Lambda functions for ad copy optimization

### Test Commands

```bash
cd apps/copy-refresh

# Test frontend
cd frontend
npm install
npm run dev          # Should start on localhost:5173
npm run build        # Should create dist/
cd ..

# Test backend
cd backend
npm install
# Note: Will need .env file to actually run
# npm start          # Requires OpenAI API key, Pinecone, etc.
cd ..

# Test Lambda functions (each has its own package.json)
cd lambda/variants
npm install
cd ../apply-changes
npm install
cd ../fetch-assets
npm install
cd ../delete-assets
npm install
cd ../top-performers
npm install
cd ../..

# Deploy all lambdas (requires AWS SAM CLI)
# sam build
# sam deploy --guided
```

### Expected Results
- ✅ All 7 package.json files install successfully
- ✅ Frontend dev server starts
- ✅ Frontend builds successfully
- ⚠️ Backend needs environment variables (OpenAI, Pinecone, Redis, Google Ads API)
- ⚠️ Lambda functions need AWS credentials to deploy

### Known Dependencies
- Frontend: React 19.1.1, Vite 7.1.7, TailwindCSS 4.1.16
- Backend: Express 5.1.0, OpenAI 6.8.0, Pinecone, Redis 5.9.0
- Lambdas: Various AWS SDK packages

### Environment Variables Needed (backend)
```bash
# OpenAI
OPENAI_API_KEY=

# Pinecone
PINECONE_API_KEY=
PINECONE_ENVIRONMENT=
PINECONE_INDEX_NAME=

# Redis
REDIS_HOST=
REDIS_PORT=

# Google Ads
GOOGLE_ADS_DEVELOPER_TOKEN=
GOOGLE_ADS_CLIENT_ID=
GOOGLE_ADS_CLIENT_SECRET=
GOOGLE_ADS_REFRESH_TOKEN=
```

---

## 4. apps/fraudguard - Python Microservices

**What it is:** ML-based fraud detection with 8 Lambda services + dashboard

### Test Commands

```bash
cd apps/fraudguard

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install each service's dependencies
pip install -r tests/requirements.txt
pip install -r dashboard/requirements.txt
pip install -r honeypot/requirements.txt
pip install -r scripts/requirements.txt
pip install -r src/ingestion/requirements.txt
pip install -r src/google_ads_tracking/requirements.txt
pip install -r src/ai_analyzer/requirements.txt
pip install -r src/honeypot/requirements.txt
pip install -r src/google_ads_ingestion/requirements.txt
pip install -r src/decision_combiner/requirements.txt
pip install -r src/orchestrator/requirements.txt

# Run dashboard (Streamlit app)
cd dashboard
streamlit run app.py  # Should open on localhost:8501
cd ..

# Build with SAM (requires AWS SAM CLI)
# sam build
# sam deploy --guided

# Deactivate venv when done
deactivate
```

### Expected Results
- ✅ Virtual environment creates successfully
- ✅ All requirements.txt install without conflicts
- ✅ Dashboard starts (may show empty data without AWS resources)
- ⚠️ Lambda functions need AWS Bedrock access for AI analysis
- ⚠️ Needs DynamoDB tables, S3 buckets from SAM deployment

### Known Dependencies
- Python 3.11
- boto3 (AWS SDK)
- streamlit (dashboard)
- pandas, plotly (data viz)
- google-ads (Google Ads API)

### AWS Services Required
- Lambda
- DynamoDB
- S3
- SageMaker (for ML models)
- Bedrock (for Claude AI)
- API Gateway

---

## 5. apps/campaigns - Documentation + Planning

**What it is:** Mostly markdown docs, some Node.js modules

### Test Commands (Optional)

```bash
cd apps/campaigns

# Check if any Node.js modules exist
cd "1. Marin Adtech/2. Agentic Campaign Manager/Module-Agentic_Campaign_Manager"
# If package.json exists:
# npm install
# npm run dev

# Python utility scripts (for document extraction)
cd ../../..
python3 extract_pdf.py
python3 extract_docx_to_markdown.py
python3 extract_pdfs_to_markdown.py
```

### Expected Results
- ⚠️ This is primarily documentation
- ⚠️ May have incomplete/experimental code modules
- ⚠️ Python scripts may need additional dependencies

---

## Quick Validation Script

Here's a quick script to check if the basic structure is sound:

```bash
#!/bin/bash
echo "🔍 Checking repository structure..."

echo ""
echo "📦 Node.js Apps:"
find apps -name "package.json" | wc -l
echo "   package.json files found"

echo ""
echo "🐍 Python Apps:"
find apps -name "requirements.txt" | wc -l
echo "   requirements.txt files found"

echo ""
echo "📁 Directory Structure:"
ls -la apps/

echo ""
echo "✅ Validation complete. See TESTING_GUIDE.md for detailed testing."
```

---

## Common Issues & Solutions

### Issue: `npm install` fails with peer dependency warnings
**Solution:** Use `npm install --legacy-peer-deps` or switch to pnpm once monorepo is set up

### Issue: Python version mismatch
**Solution:** Use `pyenv` to install Python 3.11: `pyenv install 3.11 && pyenv local 3.11`

### Issue: AWS credentials not configured
**Solution:** Run `aws configure` or set environment variables

### Issue: Missing environment variables
**Solution:** Copy `.env.example` to `.env` and fill in values

---

## Next Steps After Testing

Once you've verified the apps work:

1. ✅ Apps install and run independently → Proceed with monorepo setup
2. ⚠️ Some apps have issues → Document in TESTING_RESULTS.md
3. ❌ Critical failures → Fix before monorepo setup

---

## Claude Code Testing Prompt

If you want Claude Code to test for you, use this prompt:

```
Please test each app in the apps/ directory:

1. For each Node.js app (client, reporting, copy-refresh/*):
   - cd into the directory
   - Run npm install
   - Check if dev/build scripts are defined
   - Report any errors

2. For fraudguard (Python):
   - Create a virtual environment
   - Install requirements from all requirements.txt files
   - Report any dependency conflicts

3. Document results in TESTING_RESULTS.md with:
   - Which apps installed successfully
   - Any missing dependencies or errors
   - Environment variables needed
   - Whether each app can start/build
```

---

## Summary

| App | Complexity | Dependencies | Can Test Locally? |
|-----|-----------|--------------|-------------------|
| **client** | Low | 1 package.json | ✅ Yes - just needs npm |
| **reporting** | Low | 2 package.json | ✅ Yes - SAM optional |
| **copy-refresh** | High | 7 package.json | ⚠️ Partial - needs APIs |
| **fraudguard** | High | 11 requirements.txt | ⚠️ Partial - needs AWS |
| **campaigns** | Low | Mostly docs | ⚠️ Optional |

**Recommendation:** Test client and reporting first to validate the approach works before tackling the complex services.
