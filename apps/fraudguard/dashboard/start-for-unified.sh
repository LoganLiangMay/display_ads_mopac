#!/bin/bash
# Start FraudGuard Dashboard for Unified Client Integration
# This script configures Streamlit for iframe embedding

echo "🛡️  Starting FraudGuard Dashboard for Unified Client..."
echo ""

# Check if dependencies are installed
if ! python -c "import streamlit" 2>/dev/null; then
  echo "❌ Streamlit not found. Installing dependencies..."
  pip install -q -r requirements.txt
fi

# Ensure .streamlit directory exists
mkdir -p .streamlit

# Set environment variables for iframe embedding
export STREAMLIT_SERVER_ENABLE_XSRF_PROTECTION=false
export STREAMLIT_SERVER_ENABLE_CORS=true
export STREAMLIT_SERVER_PORT=8501
export STREAMLIT_SERVER_ADDRESS=0.0.0.0

# Start dashboard with iframe-friendly settings
echo "✅ Starting dashboard on http://localhost:8501"
echo "   Configured for iframe embedding"
echo "   Press Ctrl+C to stop"
echo ""

cd "$(dirname "$0")"
streamlit run app.py \
  --server.port=8501 \
  --server.address=0.0.0.0 \
  --server.headless=true \
  --server.enableXsrfProtection=false \
  --server.enableCORS=true

