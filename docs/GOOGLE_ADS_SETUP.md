# Google Ads API Integration Setup Guide

This guide will help you connect your Google Ads account to the Copy Cleanup application for realistic testing with real data.

## Prerequisites

- Google Ads account with test data
- Developer Token (you have explorer access)
- Google Cloud Project with OAuth 2.0 credentials

## Setup Steps

### 1. Configure Environment Variables

Add the following to your `.env` file in the `/backend` directory:

```bash
# Google Ads API Configuration
GOOGLE_ADS_DEVELOPER_TOKEN=your_developer_token_here
GOOGLE_ADS_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_ADS_CLIENT_SECRET=your_client_secret_here
GOOGLE_ADS_REFRESH_TOKEN=your_refresh_token_here
GOOGLE_ADS_CUSTOMER_ID=1234567890
GOOGLE_ADS_LOGIN_CUSTOMER_ID=
```

### 2. Get Your Credentials

#### Developer Token
You already have this with explorer access. Copy it from your Google Ads API Center.

#### OAuth 2.0 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the Google Ads API
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Configure consent screen if needed
6. Choose **Desktop app** or **Web application**
7. Copy the **Client ID** and **Client Secret**

#### Refresh Token

Generate a refresh token using one of these methods:

**Method A: Using OAuth2 Playground**
1. Go to [OAuth2 Playground](https://developers.google.com/oauthplayground/)
2. Click the gear icon (⚙️) and check "Use your own OAuth credentials"
3. Enter your Client ID and Client Secret
4. In Step 1, scroll to "Google Ads API v15" and select `https://www.googleapis.com/auth/adwords`
5. Click "Authorize APIs" and sign in with your Google account
6. In Step 2, click "Exchange authorization code for tokens"
7. Copy the **Refresh Token**

**Method B: Using google-ads-api CLI**
```bash
npx google-ads-api generate-refresh-token \
  --client-id=YOUR_CLIENT_ID \
  --client-secret=YOUR_CLIENT_SECRET
```

#### Customer ID

Your Google Ads customer ID (10 digits, no hyphens). Find it in your Google Ads account top right corner.

Example: If it shows as `123-456-7890`, use `1234567890`

### 3. Test the Integration

Start your backend server:
```bash
cd backend
npm start
```

Test the Google Ads endpoint:
```bash
curl http://localhost:3001/api/google-ads/assets
```

Or with date range:
```bash
curl "http://localhost:3001/api/google-ads/assets?startDate=2024-01-01&endDate=2024-01-31"
```

### 4. Data Mapping

The Google Ads service automatically maps Google Ads data to our Asset interface:

| Google Ads Field | Asset Field | Notes |
|------------------|-------------|-------|
| `ad.responsive_search_ad.headlines` | `assetText` | Headline text |
| `ad.responsive_search_ad.descriptions` | `assetText` | Description text |
| `metrics.impressions` | `impressions` | Direct mapping |
| `metrics.clicks` | `clicks` | Direct mapping |
| `metrics.ctr` | `ctr` | Calculated: (clicks/impressions) * 100 |
| `metrics.conversions` | `conversions` | Direct mapping |
| `metrics.conversions_value` | `revenue` | Total conversion value |
| `metrics.cost_micros` | `cost` | Converted from micros to dollars |
| `campaign.name` | `campaign` | Campaign name |
| `ad_group.name` | `adGroup` | Ad group name |
| `ad.id` | `adId` | Ad ID |

### 5. Using in the App

Once configured, you can:

1. **Fetch Real Data**: The endpoint `/api/google-ads/assets` returns real asset performance data
2. **View in Balance Sheet**: Modify AppContext to load from Google Ads instead of mock data
3. **Test Realistic Scenarios**: Use your actual headline performance for testing suggestions

## Troubleshooting

### Error: Missing credentials
- Check that all required environment variables are set in `.env`
- Restart your backend server after updating `.env`

### Error: UNAUTHENTICATED
- Verify your refresh token is valid
- Regenerate the refresh token using OAuth2 Playground
- Ensure the token has the correct scope: `https://www.googleapis.com/auth/adwords`

### Error: PERMISSION_DENIED
- Check that your developer token is approved (explorer access should work)
- Verify the customer ID is correct (no hyphens)
- Ensure your Google account has access to the customer account

### Error: No data returned
- Check your date range (default is last 30 days)
- Verify you have enabled RSAs (Responsive Search Ads) with performance data
- Try expanding the date range

## API Query Details

The service queries Google Ads for:
- Responsive Search Ads (RSAs) with headlines and descriptions
- Only enabled ads, ad groups, and campaigns
- Performance metrics aggregated by asset
- Up to 2,000 assets (sorted by impressions)

## Next Steps

1. Set up your credentials in `.env`
2. Test the `/api/google-ads/assets` endpoint
3. Optionally: Modify the frontend to fetch from this endpoint instead of mock data
4. Use real data to test the suggestion and variant generation features

## Security Notes

- Never commit your `.env` file to git
- Keep your refresh token secure
- Use a test account for development
- Explorer developer tokens are rate-limited
