# Bittensor Volume Tracker

Track 24-hour trading volumes for all 126+ Bittensor subnet tokens from CoinGecko.

## Installation

```bash
npm install
```

## Usage

### Track all tokens
```bash
npm run track
```

### Track specific subnets only
```bash
npm run track -- --subnets TAO SN64 SN62 SN51
```

### Update daily (for cron job)
```bash
npm run update
```

### Export historical data
```bash
# Export all tokens (last 30 days)
npm run export

# Export specific token history
npm run export -- --symbol TAO --days 90

# Export to specific directory
npm run export -- --dir ./exports
```

### List all available tokens
```bash
npx tsx src/index.ts list
```

## Commands

- `track` - Fetch current 24h volumes
  - `--subnets <tokens...>` - Filter specific tokens (e.g., TAO SN64)
  - `--output <format>` - Output format: json, csv, or both (default: both)
  - `--dir <path>` - Output directory (default: ./data)

- `update` - Daily update task (same as track but formatted for cron)

- `export` - Export historical data
  - `--symbol <token>` - Export specific token
  - `--days <number>` - Days of history (default: 30)

- `list` - Show all available tokens sorted by volume

## Output Files

- `data/history.json` - Complete historical database
- `data/volumes_YYYYMMDD_HHMMSS.json` - Daily snapshot (JSON)
- `data/volumes_YYYYMMDD_HHMMSS.csv` - Daily snapshot (CSV)
- `data/{SYMBOL}_history_{N}d.csv` - Token-specific history

## Cron Setup

Add to crontab for daily updates:
```bash
0 9 * * * cd /path/to/historical-bittensor && npm run update
```

## Data Structure

```json
{
  "2025-09-16": {
    "TAO": {
      "id": "bittensor",
      "symbol": "TAO",
      "name": "Bittensor",
      "volume_24h": 59793076,
      "volume_24h_millions": 59.79,
      "price": 344.75,
      "market_cap": 3308787602,
      "market_cap_rank": 50,
      "price_change_24h_pct": 0.50573,
      "timestamp": "2025-09-16T23:45:00.000Z"
    }
  }
}
```

## Features

- Fetches ALL tokens from Bittensor ecosystem (handles pagination)
- Configurable output formats (JSON/CSV/both)
- Historical data tracking
- Token filtering by symbol
- Rate limit handling
- Proper TypeScript types
- CLI interface

## Examples

See the `boilerplate-examples/` directory for:
- Working example with SN34 (BitMind) 7-day volume data
- Reusable script to fetch any token's historical volumes
- Sample JSON and CSV outputs