# Boilerplate Examples

This directory contains example scripts and data for working with Bittensor subnet token volumes.

## Files

### Example Data (SN34 - BitMind)
- `sn34_7day_volumes.json` - 7 days of historical volume data for BitMind (subnet 34)
- `sn34_7day_volumes.csv` - Same data in CSV format

### Scripts
- `fetch-specific-token.ts` - Reusable script to fetch historical volume for any subnet token

## Usage Examples

### Fetch historical volume for a specific token:

```bash
# Default: SN34 for 7 days
npx tsx boilerplate-examples/fetch-specific-token.ts

# Custom token and period
npx tsx boilerplate-examples/fetch-specific-token.ts TAO 30
npx tsx boilerplate-examples/fetch-specific-token.ts SN64 14
npx tsx boilerplate-examples/fetch-specific-token.ts SN62 7
```

### Using the data in your code:

```typescript
import volumeData from './sn34_7day_volumes.json';

// Access the data
console.log(volumeData.token.name); // "BitMind"
console.log(volumeData.statistics.average); // Average volume

// Process volume history
volumeData.volume_history.forEach(day => {
  console.log(`${day.date}: $${day.volume_24h.toLocaleString()}`);
});
```

### CSV Format

The CSV files contain simple date/volume pairs:
```
Date,Volume_24h_USD,Volume_Millions
2025-09-09,389176,0.39
2025-09-10,262344,0.26
...
```

## Common Subnet Tokens

- TAO - Bittensor (main token)
- SN64 - Chutes
- SN62 - Ridges AI
- SN51 - Celium
- SN34 - BitMind
- SN8 - Bettensor (Taoshi)
- SN13 - Dataverse AI
- SN2 - Omron
- SN19 - Nineteen.ai

## Rate Limiting

The CoinGecko free API has a rate limit of 5-15 calls per minute. The scripts include a 12-second delay between calls to avoid hitting limits.