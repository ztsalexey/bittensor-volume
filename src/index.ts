#!/usr/bin/env node

import { Command } from 'commander';
import { VolumeTracker } from './tracker';
import { Config } from './types';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const program = new Command();

program
  .name('bittensor-volume-tracker')
  .description('Track 24h volumes for Bittensor subnet tokens')
  .version('1.0.0');

program
  .command('track')
  .description('Fetch and track current 24h volumes')
  .option('-s, --subnets <subnets...>', 'Filter specific subnet tokens (e.g., TAO SN64 SN62)')
  .option('-o, --output <format>', 'Output format: json, csv, or both', 'both')
  .option('-d, --dir <directory>', 'Output directory', './data')
  .action(async (options) => {
    const config: Config = {
      outputFormat: options.output as 'json' | 'csv' | 'both',
      outputDir: options.dir,
      subnets: options.subnets,
      historyFile: join(options.dir, 'history.json'),
      fetchAll: !options.subnets
    };

    const tracker = new VolumeTracker(config);
    await tracker.trackVolumes();
  });

program
  .command('export')
  .description('Export historical data')
  .option('-s, --symbol <symbol>', 'Export specific token history')
  .option('-d, --days <days>', 'Number of days to export', '30')
  .option('--dir <directory>', 'Output directory', './data')
  .action(async (options) => {
    const config: Config = {
      outputFormat: 'both',
      outputDir: options.dir,
      historyFile: join(options.dir, 'history.json'),
      fetchAll: true
    };

    const tracker = new VolumeTracker(config);
    await tracker.exportHistorical(options.symbol, parseInt(options.days));
  });

program
  .command('update')
  .description('Update volumes for all tokens (daily task)')
  .option('-d, --dir <directory>', 'Output directory', './data')
  .action(async (options) => {
    const config: Config = {
      outputFormat: 'both',
      outputDir: options.dir,
      historyFile: join(options.dir, 'history.json'),
      fetchAll: true
    };

    console.log('='.repeat(80));
    console.log('DAILY VOLUME UPDATE');
    console.log('='.repeat(80));
    console.log(`Time: ${new Date().toISOString()}`);

    const tracker = new VolumeTracker(config);
    await tracker.trackVolumes();
  });

program
  .command('list')
  .description('List all available tokens')
  .action(async () => {
    const { CoinGeckoAPI } = await import('./coingecko');
    const api = new CoinGeckoAPI();
    const tokens = await api.getAllBittensorTokens();
    
    console.log('\nAll Bittensor Ecosystem Tokens:');
    console.log('='.repeat(80));
    
    tokens
      .sort((a, b) => (b.total_volume || 0) - (a.total_volume || 0))
      .forEach((token, i) => {
        console.log(
          `${(i + 1).toString().padStart(3)}. ${token.symbol.toUpperCase().padEnd(8)} ` +
          `${token.name.padEnd(30)} Volume: $${(token.total_volume || 0).toLocaleString()}`
        );
      });
  });

// Parse command line arguments
program.parse();

// If no command provided, show help
if (!process.argv.slice(2).length) {
  program.outputHelp();
}