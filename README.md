# 🛡️ AFTERIMAGE — AI-Powered Digital Identity Recovery System

> **"Your digital identity deserves a recovery plan"**

AFTERIMAGE is a privacy-first, AI-assisted cybersecurity platform that helps individuals respond calmly and systematically after a digital identity compromise.

## ✨ Core Features

### 📊 **Overview Dashboard**
- Live recovery status and incident summary
- Progress metrics and priority actions
- Interactive demo walkthrough

### 🆘 **Emergency Center**
- 6 incident types supported
- 5 triage questions for personalized recovery plans
- Official portal links and rationale

### 🗺️ **Digital Identity Map**
- Interactive dependency graph (React Flow)
- Add/remove account categories
- Visualize connections and risks

### 🤖 **AI Recovery Copilot**
- Bilingual support (English & Hindi)
- Google Gemini AI integration
- **Markdown-formatted responses** (bold, links, lists)
- Fallback guidance when AI unavailable

### 📝 **Recovery Tracker**
- 4 task states: Pending, In Progress, Completed, Needs Assistance
- Status filters and next action prompts

### 🧰 **Emergency Kit**
- Printable/downloadable `.txt` summary
- Zero secret storage (no passwords/OTPs)
- Official safety links

### 📋 **Readiness Assessment**
- Weighted preparedness checklist
- Transparent security disclosures

### 🔒 **Privacy Center**
- Data handling disclosures
- Ephemeral session reset
- India cyber safety resources

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ (Node 22 recommended)
- npm
- Optional: `GEMINI_API_KEY` for AI features

### Installation
```bash
# Clone repository
git clone https://github.com/Tanya-garg10/AFTERIMAGE-AI-Powered-Digital-Identity-Recovery-System.git
cd AFTERIMAGE-AI-Powered-Digital-Identity-Recovery-System

# Install dependencies
npm install --legacy-peer-deps

# Setup environment
cp .env.example .env
# Add GEMINI_API_KEY to .env (optional)

# Start development server
npm run dev
```

**Server runs on:** `http://localhost:3000`

### Build Commands
```bash
npm run build    # Build for production
npm run preview  # Preview production build
npm run start    # Start production server
npm run lint     # Type checking
npm run clean    # Clean build artifacts
```

## 🔧 Project Structure

```
AFTERIMAGE/
├── src/                    # React frontend
│   ├── components/        # UI components
│   ├── data/             # Rules & guidance
│   └── types/            # TypeScript types
├── api/                   # Serverless functions
│   └── copilot.ts        # Gemini API route
├── server/               # Backend logic
│   └── geminiCopilot.ts  # AI integration
├── server.ts             # Express server
├── package.json          # Dependencies
├── vite.config.ts        # Build config
├── vercel.json          # Deployment config
└── .env.example         # Environment template
```

## ⚙️ Configuration

### Environment Variables
| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Optional | Google Gemini API key |
| `PORT` | Optional | Server port (default: 3000) |
| `NODE_ENV` | Optional | `production` for production mode |

**Get Gemini API Key:**
1. Visit: https://makersuite.google.com/app/apikey
2. Create API key
3. Set as `GEMINI_API_KEY`

---

## ☁️ Deployment

### **Vercel (Recommended)**
Already configured with `vercel.json`:
1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Auto-detects Vite configuration
4. Add `GEMINI_API_KEY` environment variable (optional)
5. Deploy → Get URL like `https://afterimage.vercel.app`

### **Render**
1. Create new Web Service on [Render](https://render.com)
2. Connect GitHub repository
3. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Node Version**: 20.x
4. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `GEMINI_API_KEY`: (optional) Your Google Gemini API key
5. Deploy → Get URL like `https://afterimage.onrender.com`

**If Render build fails**, update build command to: `npm install --legacy-peer-deps && npm run build`

### **Traditional Hosting (Heroku/Railway/DigitalOcean)**
```bash
npm run build
export NODE_ENV=production
npm start
```

### **Docker**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📞 Support

- Issues: [GitHub Issues](https://github.com/Tanya-garg10/AFTERIMAGE-AI-Powered-Digital-Identity-Recovery-System/issues)
- Create new issue for bugs/features

## 📝 License

MIT License - See [LICENSE](LICENSE) file.

**Built with ❤️ for digital safety and peace of mind**
