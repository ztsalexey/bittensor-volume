import axios from 'axios';
import { Token, MarketChartData } from './types';

export class CoinGeckoAPI {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  private rateLimitDelay = 12000; // 12 seconds between calls for free tier

  async getAllBittensorTokens(): Promise<Token[]> {
    const allTokens: Token[] = [];
    let page = 1;
    let hasMore = true;

    console.log('Fetching all Bittensor ecosystem tokens...');

    while (hasMore) {
      try {
        const response = await axios.get(`${this.baseUrl}/coins/markets`, {
          params: {
            vs_currency: 'usd',
            category: 'bittensor-ecosystem',
            order: 'market_cap_desc',
            per_page: 250,
            page: page,
            sparkline: false,
            locale: 'en'
          },
          timeout: 10000
        });

        const tokens = response.data;
        
        if (!tokens || tokens.length === 0) {
          hasMore = false;
        } else {
          allTokens.push(...tokens);
          console.log(`  Page ${page}: Found ${tokens.length} tokens (Total: ${allTokens.length})`);
          
          if (tokens.length < 250) {
            hasMore = false;
          } else {
            page++;
            await this.delay(this.rateLimitDelay);
          }
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 429) {
          console.log('Rate limit hit! Waiting 60 seconds...');
          await this.delay(60000);
        } else {
          console.error(`Error fetching page ${page}:`, error);
          hasMore = false;
        }
      }
    }

    console.log(`\nTotal tokens fetched: ${allTokens.length}`);
    return allTokens;
  }

  async getHistoricalVolume(coinId: string, days: number): Promise<MarketChartData | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days: days,
          interval: 'daily'
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      console.error(`Error fetching historical data for ${coinId}:`, error);
      return null;
    }
  }

  async searchTokens(query: string): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/search`, {
        params: { query },
        timeout: 10000
      });

      return response.data.coins || [];
    } catch (error) {
      console.error(`Error searching for ${query}:`, error);
      return [];
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}