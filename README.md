# x402 Services Summary

A terminal application that fetches and displays the top **x402 services** by payment volume. This tool helps you discover the most active **x402 API** services and analyze payment analytics for **x402 servers**.

## Features

- 🔍 Fetches x402 resources from the Coinbase Discovery API
- 📊 Queries payment statistics using Bitquery GraphQL API
- 📈 Displays top x402 services sorted by 7-day payment volume
- 🎯 Shows comprehensive metrics: transaction counts, unique users, and payment amounts

## Prerequisites

- Node.js (v14 or higher)
- Bitquery API access token

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd x402-summary
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
ACCESS_TOKEN=your_bitquery_access_token_here
```

## Getting Started

### Get Your Bitquery Access Token

1. [Sign up for a Bitquery account](https://account.bitquery.io/user/account?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)
2. [Generate an API access token](https://account.bitquery.io/user/api_v2/access_tokens?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)
3. Add the token to your `.env` file

### Run the Application

```bash
npm start
```

The application will:
1. Fetch x402 resources from the discovery API
2. Extract unique payTo addresses
3. Query Bitquery for payment statistics
4. Display the top x402 services sorted by payment volume

## Documentation

- **[x402 Data APIs Documentation](https://docs.bitquery.io/docs/examples/x402/x402-data-apis/?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)** - Learn how to query x402 payment data
- **[Bitquery IDE - Payment Analytics Query](https://ide.bitquery.io/Payment-analytics-related-specific-x402-server?_gl=1*ig6fm9*_ga*NTI3MjM3MTAxLjE3NjQ1ODMwNjE.*_ga_ZWB80TDH9J*czE3NjU4OTQ3MDMkbzE1JGcxJHQxNzY1ODk0OTU3JGo1MiRsMCRoMA..&utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)** - Explore the GraphQL query used for payment analytics

## Sample Output

Here's an example of the top x402 services by payment volume:

| Rank | Service Name | PayTo Address | Amount (USDC) | Users | Txs 7d | Txs 24h |
|------|--------------|---------------|---------------|-------|--------|---------|
| 1 | x402.aiape.techsignals | 0x27599d824bbb4f506f985af865d840f61ba848c8 | 70.34K | 119 | 703450 | 80605 |
| 2 | pay.lnpay.airesource | 0x66FA4D79cA84016b42352BE33C908Dd812952Ec8 | 50.64K | 137 | 4149907 | 593371 |
| 3 | ainalyst-api.xyzclick | 0x5E50d23EC14Ea4436582029a25313e5048e01D10 | 9.72K | 2004 | 625023 | 9 |
| 4 | pay.codenut.aicredit-drop | 0x8d8Fa42584a727488eeb0E29405AD794a105bb9b | 5.61K | 1520 | 23249 | 7724 |
| 5 | x402.lucyos.aitools | 0x83240485b70e5c820e5f180533fc6156470cfd0e | 3.97K | 1265 | 397453 | 62403 |
| 6 | x402-secure-api.t54.aitools | 0x0495d60c927B97d67D5018C6AA65C9b2bebaeED9 | 3.59K | 3151 | 3042937 | 414825 |
| 7 | recoup-api-git-sweetmantech-myc-355... | 0x749B7b7A6944d72266Be9500FC8C221B6A7554Ce | 1.86K | 2 | 19 | 7 |
| 8 | x402factory.aibase | 0x402B79eCb8C09348739e17eFc14768066De645fe | 537.73 | 8 | 27 | 0 |
| 9 | api.gazette.botcredits | 0x2e77bd054327568024ec8e0633406cbe2ce02ddd | 360.00 | 2 | 36 | 10 |
| 10 | x402factory.aibase | 0x402FaCcC3fAeb72351CC2b68C7966faF5f22B0d4 | 249.44 | 6 | 40 | 14 |
| 11 | api.grove.cityv1 | 0x079d8cAB4dA9B5817612E98b8f6fC72CB1cB25a6 | 181.70 | 12 | 311 | 54 |
| 12 | pay.x402monopoly.comapi | 0xD4c98eFec1E380E1E6fF702F70b41B656b9C2a2f | 130.45 | 4 | 9790 | 1481 |
| 13 | x402-poker-server-production.up.rai... | 0xb1D321629B47DA8886cb2d1F30E377F01C8d2189 | 108.72 | 4 | 1492 | 23 |
| 14 | pay.x402labs.devechokit_diy | 0x96B72596F48Af3FE7E8f2956b019e30260468F8E | 53.99 | 2 | 2 | 0 |
| 15 | acp-x402.virtuals.ioacp-budget | 0x6a1FE26D54ab0d3E1e3168f2e0c0cDa5cC0A0A4A | 52.98 | 22 | 600 | 27 |
| 16 | polymarketeer.vercel.appapi | 0xfbd7b7Ed48146aD9bEfF956212c77cE056815ad0 | 49.89 | 11 | 728 | 145 |
| 17 | bitcoin.x420.devapi | 0x93109d14F6665a9c9675290D3cD5A6c07bBAfdbd | 48.54 | 1 | 33 | 0 |
| 18 | x402.asksurf.aitools | 0x4e2ef8df36a74b168333e92686018c3b3fb2e3e7 | 37.40 | 2 | 187 | 24 |
| 19 | bazaaro-agent.vercel.appapi | 0x159A514CbA2941D3Fb5F3BC06237eA3531200748 | 33.74 | 2 | 24 | 2 |
| 20 | gateway.grapevine.fyicid | 0x9991A6C50CD5A59c1dD084BbD825238c783A912a | 20.15 | 13 | 151 | 10 |

## How It Works

1. **Resource Discovery**: Fetches x402 resources from the Coinbase Discovery API (limited to 300 resources to avoid rate limiting)
2. **Address Extraction**: Extracts unique `payTo` addresses and associated resource URIs
3. **Payment Analytics**: Queries Bitquery GraphQL API for each payTo address to get:
   - 7-day payment volume (amount7days)
   - Total unique users
   - Transaction counts (7 days and 24 hours)
4. **Ranking**: Sorts services by 7-day payment volume and displays the top 50

## Configuration

The application can be configured by modifying constants in `index.js`:

- `MAX_RESOURCES`: Maximum number of resources to fetch (default: 300)
- `USDC_CONTRACT`: USDC contract address on Base network
- `X402_DISCOVERY_API`: x402 discovery API endpoint

## Rate Limiting

The application includes built-in rate limiting:
- 200ms delay between API page requests
- 100ms delay between Bitquery queries
- Automatic retry logic with exponential backoff

## Troubleshooting

### Error: "Unexpected end of JSON input"
- The API may be rate limiting. The application will retry automatically and continue with available data.

### Error: "HTTP 429: Too Many Requests"
- The application will continue with the resources already fetched. Consider reducing `MAX_RESOURCES` if this persists.

### Missing services in results
- Some services may have zero payment volume in the last 7 days and won't appear in the results.

## Resources

- [Bitquery Account Signup](https://account.bitquery.io/user/account?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)
- [Get API Access Token](https://account.bitquery.io/user/api_v2/access_tokens?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)
- [x402 Documentation](https://docs.bitquery.io/docs/examples/x402/x402-data-apis/?utm_source=github&utm_medium=readme&utm_campaign=x402_services_terminal)

## License

MIT

