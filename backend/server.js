// server.js - Backend API for Link Explorer
const express = require('express');
const fs = require('fs');
const readline = require('readline');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Cache for frequently searched terms
const cache = new Map();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    cache_size: cache.size,
    timestamp: new Date().toISOString()
  });
});

// API endpoint to find matching pages
app.get('/api/search/:query', async (req, res) => {
  const { query } = req.params;
  const normalizedQuery = query.toLowerCase().trim();
  
  console.log(`🔍 Searching for: ${query}`);
  
  if (!normalizedQuery) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const cacheKey = `search_${normalizedQuery}`;
  const cachedResult = cache.get(cacheKey);
  
  // Return cached result if available and not expired
  if (cachedResult && Date.now() - cachedResult.timestamp < CACHE_TTL) {
    console.log(`📦 Returning cached result for: ${query}`);
    return res.json(cachedResult.data);
  }

  try {
    const pageCount = {};
    const filePath = path.join(__dirname, 'links.jsonl');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        error: 'links.jsonl file not found. Please place it in the backend directory.' 
      });
    }

    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let processedLines = 0;
    const startTime = Date.now();

    for await (const line of rl) {
      if (line.trim()) {
        processedLines++;
        
        try {
          const linkData = JSON.parse(line);
          
          // Find pages that are targeted by links containing the search term
          if (
            linkData.target &&
            linkData.target.toLowerCase().includes(normalizedQuery) &&
            linkData.origin !== linkData.target &&
            linkData.target.startsWith("https://www.canon")
          ) {
            const url = linkData.target;
            pageCount[url] = (pageCount[url] || 0) + 1;
          }
        } catch (parseError) {
          // Skip malformed JSON lines
          continue;
        }

        // Log progress every 50,000 lines
        if (processedLines % 50000 === 0) {
          console.log(`⏳ Processed ${processedLines.toLocaleString()} lines for search: ${query}`);
        }
      }
    }

    // Convert to array and sort by count (most referenced first)
    const pages = Object.entries(pageCount)
      .map(([url, count]) => ({ url, count }))
      .sort((a, b) => b.count - a.count);

    const processingTime = Date.now() - startTime;
    const result = { 
      pages, 
      totalProcessed: processedLines,
      processingTimeMs: processingTime,
      cached: false
    };
    
    // Cache the result
    cache.set(cacheKey, {
      data: { ...result, cached: true },
      timestamp: Date.now()
    });

    console.log(`✅ Search completed: ${pages.length} unique pages found from ${processedLines.toLocaleString()} lines in ${processingTime}ms`);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error processing search:', error);
    res.status(500).json({ 
      error: 'Internal server error while processing search',
      details: error.message 
    });
  }
});

// API endpoint to find backlinks for a specific page
app.get('/api/backlinks', async (req, res) => {
  const { target } = req.query;
  
  console.log(`🔗 Finding backlinks for: ${target}`);
  
  if (!target) {
    return res.status(400).json({ error: 'Target URL parameter is required' });
  }

  const cacheKey = `backlinks_${target}`;
  const cachedResult = cache.get(cacheKey);
  
  // Return cached result if available and not expired
  if (cachedResult && Date.now() - cachedResult.timestamp < CACHE_TTL) {
    console.log(`📦 Returning cached backlinks for: ${target}`);
    return res.json(cachedResult.data);
  }

  try {
    const backlinks = [];
    const filePath = path.join(__dirname, 'links.jsonl');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        error: 'links.jsonl file not found. Please place it in the backend directory.' 
      });
    }

    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let processedLines = 0;
    const startTime = Date.now();

    for await (const line of rl) {
      if (line.trim()) {
        processedLines++;
        
        try {
          const linkData = JSON.parse(line);
          
          // Find all links that point to the target URL (excluding self-links)
          if (linkData.target === target && linkData.origin !== target) {
            backlinks.push({
              origin: linkData.origin,
              target: linkData.target,
              anchor: linkData.anchor,
              intern: linkData.intern === 'internal',
              follow: linkData.follow === 'yes',
              target_status: linkData.target_status
            });
          }
        } catch (parseError) {
          // Skip malformed JSON lines
          continue;
        }

        // Log progress every 50,000 lines
        if (processedLines % 50000 === 0) {
          console.log(`⏳ Processed ${processedLines.toLocaleString()} lines for backlinks`);
        }
      }
    }

    const processingTime = Date.now() - startTime;
    const result = { 
      backlinks, 
      totalProcessed: processedLines,
      processingTimeMs: processingTime,
      cached: false
    };
    
    // Cache the result
    cache.set(cacheKey, {
      data: { ...result, cached: true },
      timestamp: Date.now()
    });

    console.log(`✅ Backlinks found: ${backlinks.length} links from ${processedLines.toLocaleString()} lines in ${processingTime}ms`);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error processing backlinks:', error);
    res.status(500).json({ 
      error: 'Internal server error while finding backlinks',
      details: error.message 
    });
  }
});

// Cleanup expired cache entries periodically
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned ${cleaned} expired cache entries`);
  }
}, 10 * 60 * 1000); // Clean every 10 minutes

app.listen(PORT, () => {
  console.log(`🚀 Link Explorer Backend API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔍 Search endpoint: http://localhost:${PORT}/api/search/{query}`);
  console.log(`🔗 Backlinks endpoint: http://localhost:${PORT}/api/backlinks?target={url}`);
});