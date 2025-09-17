import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { format } from 'date-fns';
import { createObjectCsvWriter } from 'csv-writer';
import { Token, VolumeData, HistoricalData, Config } from './types';
import { CoinGeckoAPI } from './coingecko';

export class VolumeTracker {
  private api: CoinGeckoAPI;
  private config: Config;
  private historicalData: HistoricalData;

  constructor(config: Config) {
    this.api = new CoinGeckoAPI();
    this.config = config;
    this.historicalData = this.loadHistoricalData();
    
    // Ensure output directory exists
    if (!existsSync(this.config.outputDir)) {
      mkdirSync(this.config.outputDir, { recursive: true });
    }
  }

  private loadHistoricalData(): HistoricalData {
    if (existsSync(this.config.historyFile)) {
      try {
        const data = readFileSync(this.config.historyFile, 'utf8');
        return JSON.parse(data);
      } catch (error) {
        console.error('Error loading historical data:', error);
      }
    }
    return {};
  }

  private saveHistoricalData(): void {
    writeFileSync(
      this.config.historyFile,
      JSON.stringify(this.historicalData, null, 2)
    );
  }

  async trackVolumes(): Promise<void> {
    const tokens = await this.api.getAllBittensorTokens();
    const date = format(new Date(), 'yyyy-MM-dd');
    const timestamp = new Date().toISOString();

    // Filter tokens if specific subnets requested
    let filteredTokens = tokens;
    if (this.config.subnets && this.config.subnets.length > 0) {
      filteredTokens = tokens.filter(token => 
        this.config.subnets!.includes(token.symbol.toUpperCase())
      );
      console.log(`\nFiltered to ${filteredTokens.length} tokens: ${this.config.subnets.join(', ')}`);
    }

    // Process volume data
    const volumeData: VolumeData[] = filteredTokens.map(token => ({
      id: token.id,
      symbol: token.symbol.toUpperCase(),
      name: token.name,
      volume_24h: token.total_volume || 0,
      volume_24h_millions: Math.round((token.total_volume || 0) / 1_000_000 * 100) / 100,
      price: token.current_price || 0,
      market_cap: token.market_cap || 0,
      market_cap_rank: token.market_cap_rank || 0,
      price_change_24h_pct: token.price_change_percentage_24h || 0,
      timestamp
    }));

    // Sort by volume
    volumeData.sort((a, b) => b.volume_24h - a.volume_24h);

    // Update historical data
    if (!this.historicalData[date]) {
      this.historicalData[date] = {};
    }
    
    volumeData.forEach(data => {
      this.historicalData[date][data.symbol] = data;
    });

    this.saveHistoricalData();

    // Display summary
    this.displaySummary(volumeData, date);

    // Export data
    await this.exportData(volumeData, date);
  }

  private displaySummary(data: VolumeData[], date: string): void {
    console.log('\n' + '='.repeat(80));
    console.log(`BITTENSOR SUBNET VOLUMES - ${date}`);
    console.log('='.repeat(80));

    const totalVolume = data.reduce((sum, token) => sum + token.volume_24h, 0);
    console.log(`\nTotal 24h Volume: $${totalVolume.toLocaleString()} ($${(totalVolume/1_000_000).toFixed(2)}M)`);
    console.log(`Active Tokens: ${data.length}`);

    console.log('\nTop 20 Tokens by Volume:');
    console.log('-'.repeat(80));
    
    data.slice(0, 20).forEach((token, i) => {
      console.log(
        `${(i + 1).toString().padStart(2)}. ${token.symbol.padEnd(8)} ${token.name.padEnd(25)} ` +
        `$${token.volume_24h.toLocaleString().padStart(15)} (${token.volume_24h_millions}M)`
      );
    });
  }

  private async exportData(data: VolumeData[], date: string): Promise<void> {
    const timestamp = format(new Date(), 'yyyyMMdd_HHmmss');

    if (this.config.outputFormat === 'json' || this.config.outputFormat === 'both') {
      const jsonFile = join(this.config.outputDir, `volumes_${timestamp}.json`);
      writeFileSync(jsonFile, JSON.stringify({
        date,
        timestamp: new Date().toISOString(),
        total_volume: data.reduce((sum, token) => sum + token.volume_24h, 0),
        token_count: data.length,
        tokens: data
      }, null, 2));
      console.log(`\nJSON data saved to: ${jsonFile}`);
    }

    if (this.config.outputFormat === 'csv' || this.config.outputFormat === 'both') {
      const csvFile = join(this.config.outputDir, `volumes_${timestamp}.csv`);
      const csvWriter = createObjectCsvWriter({
        path: csvFile,
        header: [
          { id: 'symbol', title: 'Symbol' },
          { id: 'name', title: 'Name' },
          { id: 'volume_24h', title: 'Volume 24h ($)' },
          { id: 'volume_24h_millions', title: 'Volume 24h (M)' },
          { id: 'price', title: 'Price ($)' },
          { id: 'market_cap', title: 'Market Cap ($)' },
          { id: 'market_cap_rank', title: 'MC Rank' },
          { id: 'price_change_24h_pct', title: 'Price Change 24h (%)' }
        ]
      });

      await csvWriter.writeRecords(data);
      console.log(`CSV data saved to: ${csvFile}`);
    }
  }

  async exportHistorical(symbol?: string, days: number = 30): Promise<void> {
    const dates = Object.keys(this.historicalData).sort().slice(-days);
    
    if (symbol) {
      // Export single token history
      const history = dates.map(date => ({
        date,
        ...this.historicalData[date][symbol.toUpperCase()] || { volume_24h: 0, price: 0 }
      }));

      const filename = join(this.config.outputDir, `${symbol}_history_${days}d.csv`);
      const csvWriter = createObjectCsvWriter({
        path: filename,
        header: [
          { id: 'date', title: 'Date' },
          { id: 'volume_24h', title: 'Volume 24h ($)' },
          { id: 'price', title: 'Price ($)' }
        ]
      });

      await csvWriter.writeRecords(history);
      console.log(`Historical data for ${symbol} saved to: ${filename}`);
    } else {
      // Export all token history
      const allHistory: any[] = [];
      
      dates.forEach(date => {
        Object.entries(this.historicalData[date]).forEach(([sym, data]) => {
          allHistory.push({
            date,
            symbol: sym,
            ...data
          });
        });
      });

      const filename = join(this.config.outputDir, `all_history_${days}d.json`);
      writeFileSync(filename, JSON.stringify(allHistory, null, 2));
      console.log(`All historical data saved to: ${filename}`);
    }
  }

  getTokenHistory(symbol: string, days: number = 30): VolumeData[] {
    const dates = Object.keys(this.historicalData).sort().slice(-days);
    return dates
      .map(date => this.historicalData[date][symbol.toUpperCase()])
      .filter(data => data !== undefined);
  }
}