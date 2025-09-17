# Quick Start Guide

## 1. Install Dependencies
```bash
npm install
```

## 2. Basic Usage

### Get current volumes for ALL subnet tokens (~126 tokens)
```bash
npm run track
```

### Get volumes for specific tokens only
```bash
npm run track -- --subnets TAO SN64 SN62 SN34
```

### Get historical data for a specific token (see boilerplate-examples)
```bash
cd boilerplate-examples
npx tsx fetch-specific-token.ts SN34 7
```

## 3. Output

All data is saved to the `data/` directory:
- `data/volumes_*.json` - Complete volume data
- `data/volumes_*.csv` - Spreadsheet format
- `data/history.json` - Historical database (builds over time)

## 4. Examples

Check the `boilerplate-examples/` directory for:
- Sample data files (SN34 7-day volumes)
- Reusable scripts
- Usage examples

## 5. Daily Tracking

To build historical data, run daily:
```bash
npm run update
```

Or add to cron:
```bash
0 9 * * * cd /path/to/project && npm run update
```