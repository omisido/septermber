# Link Explorer Backend API

Backend API server for the Link Explorer application. Processes large JSONL files efficiently and provides fast search and backlink analysis.

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ 
- npm 6+
- Your `links.jsonl` file

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Place your data file:**
   ```bash
   # Copy your links.jsonl file to this directory
   cp /path/to/your/links.jsonl ./links.jsonl
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **For development (with auto-restart):**
   ```bash
   npm run dev
   ```

## 📡 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and cache information.

### Search for Pages
```
GET /api/search/:query
```
Find all pages containing the search term in their URLs.

**Example:**
```bash
curl "http://localhost:3001/api/search/cameras"
```

### Find Backlinks
```
GET /api/backlinks?target=URL
```
Find all pages that link to a specific URL.

**Example:**
```bash
curl "http://localhost:3001/api/backlinks?target=https://www.canon.co.uk/cameras/eos-r1/"
```

## 🎯 Features

- **Streaming Processing**: Handles large files without loading everything into memory
- **Smart Caching**: Caches frequent searches for 30 minutes
- **Progress Logging**: Shows processing progress for large operations
- **Error Handling**: Graceful error handling with detailed messages
- **CORS Enabled**: Works with frontend applications
- **Self-Link Filtering**: Automatically excludes self-referencing links

## 📊 Performance

- **Memory Efficient**: Uses streaming to process large files
- **Fast Responses**: Cached results return instantly
- **Scalable**: Can handle files of 500MB+ 

## 🔧 Configuration

Environment variables (optional):
- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment mode
- `CACHE_TTL_MINUTES`: Cache duration in minutes (default: 30)

## 🚀 Deployment

### Railway (Recommended)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Manual Deployment
1. Upload all files to your server
2. Install dependencies: `npm install --production`
3. Place your `links.jsonl` file in the same directory
4. Start: `npm start`

## 📋 File Requirements

Your `links.jsonl` file should contain one JSON object per line:
```json
{"origin":"https://example.com/page1","target":"https://example.com/page2","anchor":"Link text","intern":"internal","follow":"yes","target_status":200}
```

## 🐛 Troubleshooting

### Common Issues

1. **"links.jsonl file not found"**
   - Make sure the file is in the same directory as server.js
   - Check file permissions

2. **"Port already in use"**
   - Change the PORT in .env file
   - Kill existing processes: `pkill -f node`

3. **Out of memory errors**
   - The server uses streaming, so this shouldn't happen
   - Check available disk space for cache

### Logs
The server provides detailed console logs:
- 🔍 Search operations
- 🔗 Backlink operations  
- 📦 Cache hits
- ✅ Completion status
- ❌ Error details

## 📈 Monitoring

Check server health:
```bash
curl http://localhost:3001/api/health
```

Response includes:
- Server status
- Cache size
- Current timestamp

---

Made with ❤️ for efficient link analysis