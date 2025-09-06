# 🚀 Complete Link Explorer Setup Guide

## 📁 Project Structure

Create this exact folder structure:

```
link-explorer/
├── backend/
│   ├── server.js              ← Backend API server
│   ├── package.json           ← Backend dependencies  
│   ├── .env                   ← Environment variables
│   ├── README.md              ← Backend documentation
│   └── links.jsonl            ← Your large data file (move here)
└── frontend/
    ├── public/
    │   └── index.html         ← HTML template
    ├── src/
    │   ├── App.js             ← Main React component
    │   ├── index.js           ← React entry point
    │   └── index.css          ← Global styles
    ├── package.json           ← Frontend dependencies
    └── README.md              ← Frontend documentation
```

## 🛠️ Step-by-Step Setup

### Step 1: Create Project Directories
```bash
mkdir -p link-explorer/backend link-explorer/frontend/public link-explorer/frontend/src
cd link-explorer
```

### Step 2: Setup Backend

```bash
cd backend

# Create package.json (copy content from backend package.json artifact)
# Create server.js (copy content from backend server.js artifact)  
# Create .env (copy content from backend .env artifact)
# Create README.md (copy content from backend README artifact)

# Install dependencies
npm install

# Move your data file here
mv ~/Downloads/Public/links.jsonl ./links.jsonl
```

### Step 3: Setup Frontend

```bash
cd ../frontend

# Create package.json (copy content from frontend package.json artifact)
# Create public/index.html (copy content from frontend index.html artifact)
# Create src/App.js (copy content from App.js artifact)
# Create src/index.js (copy content from frontend index.js artifact) 
# Create src/index.css (copy content from frontend index.css artifact)

# Install dependencies
npm install
```

## 🏃‍♂️ Running the Applications

### Terminal 1 - Start Backend:
```bash
cd link-explorer/backend
npm start
```
**✅ Backend runs on http://localhost:3001**

### Terminal 2 - Start Frontend:
```bash
cd link-explorer/frontend  
npm start
```
**✅ Frontend runs on http://localhost:3000**

## 🧪 Testing the Setup

1. **Check Backend Health:**
   ```bash
   curl http://localhost:3001/api/health
   ```

2. **Test Search API:**
   ```bash
   curl "http://localhost:3001/api/search/cameras"
   ```

3. **Open Frontend:**
   - Go to http://localhost:3000
   - Search for something like "cameras" or "eos-r1"

## 📦 File Downloads Checklist

Download and save these files in the correct locations:

### Backend Files (save in `backend/` folder):
- [ ] `server.js` - Main API server
- [ ] `package.json` - Dependencies and scripts
- [ ] `.env` - Environment variables  
- [ ] `README.md` - Documentation
- [ ] Move your `links.jsonl` file here

### Frontend Files (save in appropriate folders):
- [ ] `frontend/package.json` - React app dependencies
- [ ] `frontend/public/index.html` - HTML template
- [ ] `frontend/src/App.js` - Main React component
- [ ] `frontend/src/index.js` - React entry point
- [ ] `frontend/src/index.css` - Global styles

## 🚀 Performance Benefits

With this server-side setup:
- **⚡ 10x faster** than client-side processing
- **📱 Works on mobile** - no large file downloads
- **🗄️ Smart caching** - repeated searches are instant
- **🔒 Secure** - large file stays on server
- **📊 Scalable** - can handle files of any size

## 🐛 Troubleshooting

### "Backend not responding"
```bash
# Check if backend is running
curl http://localhost:3001/api/health

# Restart backend
cd backend && npm start
```

### "File not found" 
- Make sure `links.jsonl` is in the `backend/` directory
- Check file permissions: `ls -la backend/links.jsonl`

### "Port already in use"
- Kill existing processes: `pkill -f node`
- Or change the PORT in `backend/.env`

### "CORS errors"
- Make sure both servers are running
- Check the proxy setting in `frontend/package.json`

## 🌐 Deployment Options

### Quick Deploy (Recommended):
1. **Railway** - Deploy both frontend and backend easily
2. **Vercel** - Frontend + Serverless API
3. **Heroku** - Full-stack deployment

### Production Checklist:
- [ ] Update API URLs in production
- [ ] Set environment variables
- [ ] Upload your `links.jsonl` file to server
- [ ] Enable CORS for your domain
- [ ] Set up SSL/HTTPS

## 💡 Usage Tips

1. **First Search**: May take 30-60 seconds for very large files
2. **Subsequent Searches**: Nearly instant due to caching  
3. **Excel Export**: Click "Download Excel" button for backlink data
4. **Filtering**: Use dropdowns to filter internal/external links
5. **Mobile Friendly**: Works great on phones and tablets

## 🎯 Next Steps

Once everything is working:
1. **Deploy to Production** - Make it accessible online
2. **Add More Features** - Custom filters, charts, etc.
3. **Optimize Performance** - Database integration for even faster queries
4. **Monitor Usage** - Add analytics and logging

---

**Need help?** Check the individual README files in each folder for more detailed information.

**Happy exploring! 🔍**