import fetch from 'node-fetch';
import { config } from 'dotenv';

config();
const BITQUERY_API_URL = 'https://streaming.bitquery.io/graphql';
const BITQUERY_TOKEN = process.env.ACCESS_TOKEN;
const X402_DISCOVERY_API = 'https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources';
const USDC_CONTRACT = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const MAX_RESOURCES = 300; // Limit to 300 resources to avoid API errors

// Fetch a single page with retry logic
async function fetchPageWithRetry(url, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url);
      
      // Check if response is OK
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // Get response text first to check if it's valid
      const text = await response.text();
      if (!text || text.trim().length === 0) {
        throw new Error('Empty response from server');
      }
      
      // Parse JSON
      const data = JSON.parse(text);
      return data;
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      // Exponential backoff: wait 1s, 2s, 4s
      const waitTime = Math.pow(2, attempt - 1) * 1000;
      console.log(`\nRetry attempt ${attempt}/${maxRetries} after ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}

// Fetch all x402 resources (handles pagination)
async function fetchX402Resources() {
  try {
    const allItems = [];
    let offset = 0;
    const limit = 100;
    let total = null;
    let hasMore = true;
    
    while (hasMore) {
      const url = `${X402_DISCOVERY_API}?limit=${limit}&offset=${offset}`;
      
      try {
        const data = await fetchPageWithRetry(url);
        
        if (data.items && Array.isArray(data.items)) {
          allItems.push(...data.items);
        }
        
        // Get pagination info
        if (data.pagination) {
          total = data.pagination.total;
          const fetched = allItems.length;
          process.stdout.write(`\rFetched ${fetched}/${Math.min(total, MAX_RESOURCES)} resources...`);
          
          // Check if we have more to fetch (but limit to MAX_RESOURCES)
          if (fetched >= MAX_RESOURCES || fetched >= total || data.items.length === 0) {
            hasMore = false;
          } else {
            offset += limit;
          }
        } else {
          // No pagination info, check if we got any items or reached max
          if (!data.items || data.items.length === 0 || allItems.length >= MAX_RESOURCES) {
            hasMore = false;
          } else {
            offset += limit;
          }
        }
        
        // Small delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`\nError fetching page at offset ${offset}:`, error.message);
        // If we have some items, continue with what we have
        if (allItems.length > 0) {
          console.log(`Continuing with ${allItems.length} resources already fetched...`);
          hasMore = false;
        } else {
          throw error;
        }
      }
    }
    
    console.log(); // New line after progress
    return allItems;
  } catch (error) {
    console.error('Error fetching x402 resources:', error);
    throw error;
  }
}

// Query Bitquery for payment stats for a payTo address
async function getPaymentStats(payToAddress) {
  const query = `query MyQuery {
    EVM(dataset: combined, network: base) {
      Transfers(
        where: {
          Block: {Time: {since_relative: {days_ago: 7}}}, 
          Transfer: {
            Currency: {SmartContract: {is: "${USDC_CONTRACT}"}}, 
            Receiver: {is: "${payToAddress}"}
          }
        }
      ) {
        Transfer {
          Receiver
        }
        amount7days: sum(of: Transfer_Amount)
        amountInUSD7days: sum(of: Transfer_AmountInUSD)
        totalUniqueUsers7days: count(distinct: Transfer_Sender)
        totalTransactions7days: count(distinct: Transaction_Hash)
        transactions24h: count(
          distinct: Transaction_Hash
          if: {Block: {Time: {since_relative: {hours_ago: 24}}}}
        )
      }
    }
  }`;

  try {
    const response = await fetch(BITQUERY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BITQUERY_TOKEN}`
      },
      body: JSON.stringify({
        query: query,
        variables: {}
      })
    });

    const result = await response.json();
    
    if (result.errors) {
      console.error(`Error querying Bitquery for ${payToAddress}:`, result.errors);
      return null;
    }

    const transfers = result.data?.EVM?.Transfers?.[0];
    return transfers || null;
  } catch (error) {
    console.error(`Error fetching payment stats for ${payToAddress}:`, error);
    return null;
  }
}

// Extract service name from resource URI
function extractServiceName(resource) {
  try {
    const url = new URL(resource);
    // Try to extract meaningful name from domain or path
    const hostname = url.hostname;
    const pathname = url.pathname;
    
    // Remove common prefixes
    let name = hostname.replace(/^www\./, '');
    
    // If pathname has meaningful segments, use them
    if (pathname && pathname !== '/') {
      const segments = pathname.split('/').filter(s => s && !s.startsWith('x402'));
      if (segments.length > 0) {
        name = `${name}${segments[0]}`;
      }
    }
    
    return name || resource;
  } catch {
    return resource;
  }
}

// Main function
async function main() {
  console.log('Fetching x402 resources...');
  const resources = await fetchX402Resources();
  
  console.log(`Found ${resources.length} resources`);
  console.log('Extracting payTo addresses and resources...\n');

  // Extract unique payTo addresses with their associated resources
  const payToMap = new Map();
  
  for (const item of resources) {
    if (item.accepts && Array.isArray(item.accepts)) {
      for (const accept of item.accepts) {
        if (accept.payTo && accept.resource) {
          const payTo = accept.payTo.toLowerCase();
          if (!payToMap.has(payTo)) {
            payToMap.set(payTo, {
              payTo: accept.payTo,
              resources: [],
              serviceName: extractServiceName(accept.resource)
            });
          }
          payToMap.get(payTo).resources.push(accept.resource);
        }
      }
    }
  }

  console.log(`Found ${payToMap.size} unique payTo addresses`);
  console.log('Fetching payment stats from Bitquery...\n');

  // Fetch payment stats for each payTo address
  const results = [];
  let processed = 0;
  
  for (const [payTo, data] of payToMap) {
    processed++;
    process.stdout.write(`\rProcessing ${processed}/${payToMap.size}: ${data.payTo.substring(0, 10)}...`);
    
    const stats = await getPaymentStats(payTo);
    
    if (stats) {
      const parsedAmount = parseFloat(stats.amount7days) || 0;
      results.push({
        payTo: data.payTo,
        serviceName: data.serviceName,
        resource: data.resources[0], // Use first resource as primary
        amount7days: parsedAmount,
        amountInUSD7days: parseFloat(stats.amountInUSD7days) || 0,
        totalUniqueUsers7days: stats.totalUniqueUsers7days || 0,
        totalTransactions7days: stats.totalTransactions7days || 0,
        transactions24h: stats.transactions24h || 0
      });
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('\n\nSorting results by amount7days...\n');

  // Sort by amount7days (descending)
  results.sort((a, b) => b.amount7days - a.amount7days);

  // Display results
  console.log('='.repeat(120));
  console.log('TOP X402 SERVICES BY PAYMENT VOLUME (7 DAYS)');
  console.log('='.repeat(120));
  console.log();
  
  // Format numbers
  function formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(2) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(2) + 'K';
    }
    return num.toFixed(2);
  }

  function formatUSDC(amount) {
    // Bitquery already returns amounts in USDC (human-readable), not in smallest units
    return formatNumber(amount);
  }

  // Display top services
  const topN = Math.min(50, results.length);
  console.log(`${'Rank'.padEnd(6)}${'Service Name'.padEnd(40)}${'PayTo Address'.padEnd(44)}${'Amount (USDC)'.padEnd(15)}${'Users'.padEnd(10)}${'Txs 7d'.padEnd(10)}${'Txs 24h'.padEnd(10)}`);
  console.log('-'.repeat(120));

  for (let i = 0; i < topN; i++) {
    const item = results[i];
    const rank = (i + 1).toString().padEnd(6);
    const serviceName = (item.serviceName.length > 38 ? item.serviceName.substring(0, 35) + '...' : item.serviceName).padEnd(40);
    const payTo = item.payTo.padEnd(44);
    const amount = formatUSDC(item.amount7days).padEnd(15);
    const users = item.totalUniqueUsers7days.toString().padEnd(10);
    const txs7d = item.totalTransactions7days.toString().padEnd(10);
    const txs24h = item.transactions24h.toString().padEnd(10);
    
    console.log(`${rank}${serviceName}${payTo}${amount}${users}${txs7d}${txs24h}`);
  }

  console.log();
  console.log('='.repeat(120));
  console.log(`Total services analyzed: ${results.length}`);
  console.log('='.repeat(120));
}

// Run the application
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

