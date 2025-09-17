import axios from 'axios';
import { format } from 'date-fns';
import { writeFileSync } from 'fs';

/**
 * Example: Fetch historical volume data for a specific Bittensor subnet token
 * This example uses SN34 (BitMind) but can be adapted for any token
 */

interface VolumeDataPoint {
  date: string;
  timestamp: number;
  volume_24h: number;
  volume_millions: number;
}

async function getTokenHistoricalVolume(tokenSymbol: string, days: number = 7) {
  console.log(`Fetching ${days} days of historical volume data for ${tokenSymbol}...\n`);
  
  // Step 1: Find the coin ID for the token
  const marketsUrl = 'https://api.coingecko.com/api/v3/coins/markets';
  const marketsParams = {
    vs_currency: 'usd',
    category: 'bittensor-ecosystem',
    order: 'market_cap_desc',
    per_page: 250,
    sparkline: false
  };

  try {
    const response = await axios.get(marketsUrl, { params: marketsParams });
    const tokens = response.data;
    
    // Find the token by symbol
    const token = tokens.find((t: any) => 
      t.symbol.toUpperCase() === tokenSymbol.toUpperCase()
    );
    
    if (!token) {
      console.error(`Token ${tokenSymbol} not found!`);
      return;
    }

    console.log(`Found: ${token.name} (${token.symbol.toUpperCase()})`);
    console.log(`Coin ID: ${token.id}`);
    console.log(`Current Price: $${token.current_price}`);
    console.log(`Current 24h Volume: $${token.total_volume?.toLocaleString()}\n`);

    // Step 2: Fetch historical data
    console.log(`Fetching ${days}-day historical volumes...`);
    
    const chartUrl = `https://api.coingecko.com/api/v3/coins/${token.id}/market_chart`;
    const chartParams = {
      vs_currency: 'usd',
      days: days,
      interval: 'daily'
    };

    // Rate limiting - wait 12 seconds between API calls
    await new Promise(resolve => setTimeout(resolve, 12000));

    const chartResponse = await axios.get(chartUrl, { params: chartParams });
    const chartData = chartResponse.data;

    if (!chartData.total_volumes) {
      console.error('No volume data found!');
      return;
    }

    // Step 3: Process volume data
    const volumeHistory: VolumeDataPoint[] = chartData.total_volumes.map(([timestamp, volume]: [number, number]) => ({
      date: format(new Date(timestamp), 'yyyy-MM-dd'),
      timestamp,
      volume_24h: Math.round(volume),
      volume_millions: Math.round(volume / 1_000_000 * 100) / 100
    }));

    // Step 4: Display results
    console.log(`\n${days}-Day Volume History for ${tokenSymbol} (${token.name}):`);
    console.log('=' .repeat(50));
    
    volumeHistory.forEach(entry => {
      console.log(
        `${entry.date}: $${entry.volume_24h.toLocaleString()} (${entry.volume_millions}M)`
      );
    });

    // Step 5: Calculate statistics
    const volumes = volumeHistory.map(v => v.volume_24h);
    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const maxVolume = Math.max(...volumes);
    const minVolume = Math.min(...volumes);

    console.log('\n' + '=' .repeat(50));
    console.log('Statistics:');
    console.log(`Average Volume: $${Math.round(avgVolume).toLocaleString()}`);
    console.log(`Maximum Volume: $${maxVolume.toLocaleString()}`);
    console.log(`Minimum Volume: $${minVolume.toLocaleString()}`);

    // Step 6: Save to files
    const jsonData = {
      token: {
        id: token.id,
        symbol: tokenSymbol.toUpperCase(),
        name: token.name,
        current_price: token.current_price,
        market_cap: token.market_cap,
        market_cap_rank: token.market_cap_rank
      },
      period: `${days}_days`,
      generated_at: new Date().toISOString(),
      volume_history: volumeHistory,
      statistics: {
        average: avgVolume,
        maximum: maxVolume,
        minimum: minVolume
      }
    };

    const filePrefix = `${tokenSymbol.toLowerCase()}_${days}day_volumes`;
    
    writeFileSync(`${filePrefix}.json`, JSON.stringify(jsonData, null, 2));
    console.log(`\nData saved to: ${filePrefix}.json`);

    // Create CSV
    const csv = [
      'Date,Volume_24h_USD,Volume_Millions',
      ...volumeHistory.map(v => `${v.date},${v.volume_24h},${v.volume_millions}`)
    ].join('\n');
    
    writeFileSync(`${filePrefix}.csv`, csv);
    console.log(`CSV saved to: ${filePrefix}.csv`);

  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 429) {
      console.error('Rate limit hit! Please wait 60 seconds and try again.');
    } else {
      console.error('Error fetching data:', error);
    }
  }
}

// Example usage
if (require.main === module) {
  // Get command line arguments
  const args = process.argv.slice(2);
  const tokenSymbol = args[0] || 'SN34';
  const days = parseInt(args[1]) || 7;
  
  getTokenHistoricalVolume(tokenSymbol, days);
}

export { getTokenHistoricalVolume };