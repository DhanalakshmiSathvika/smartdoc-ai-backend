# SmartDoc AI - Document Analysis Platform

## 🚀 Overview

SmartDoc AI is a comprehensive document analysis platform that uses artificial intelligence to verify documents for accuracy and efficiency. The platform provides:

- **ATS Compatibility Scoring** - Analyzes documents for Applicant Tracking System compatibility
- **Emotion Analysis** - Detects tone, sentiment, and emotional context in documents
- **Quality Assessment** - Evaluates grammar, formatting, and overall document quality
- **Document Importance Ranking** - Compares documents and provides importance percentages
- **Multi-format Support** - Handles PDF, DOC, DOCX, and TXT files

## 📁 Project Structure

```
smartdoc-ai/
├── backend/
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   ├── .env               # Environment variables
│   ├── uploads/           # Temporary file uploads
│   └── logs/              # Application logs
├── frontend/
│   ├── index.html         # Main HTML file
│   ├── styles.css         # CSS styles
│   ├── app.js            # Frontend JavaScript
│   └── assets/           # Static assets
└── README.md             # This file
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v14.0.0 or higher)
- npm (v6.0.0 or higher)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/smartdoc-ai.git
   cd smartdoc-ai/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Create required directories**
   ```bash
   mkdir uploads logs
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Serve the frontend**
   ```bash
   # Option 1: Use the backend to serve frontend (recommended)
   # Place frontend files in backend/public/ directory
   
   # Option 2: Use a simple HTTP server
   npx http-server . -p 8080
   
   # Option 3: Use Python (if available)
   python -m http.server 8080
   ```

## 📊 API Endpoints

### POST /api/analyze
Upload and analyze a document

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: document file

**Response:**
```json
{
  "documentInfo": {
    "type": "Resume/CV",
    "size": "0.8 MB",
    "wordCount": 650
  },
  "scores": {
    "atsScore": 87,
    "emotionTone": "Professional",
    "importance": 88,
    "qualityGrade": "A"
  },
  "chartData": {
    "labels": ["ATS Score", "Readability", "Emotion Tone", "Compliance", "Format Quality", "Importance"],
    "values": [87, 85, 90, 78, 92, 88]
  },
  "insights": {
    "ats": [...],
    "emotion": [...],
    "quality": [...]
  }
}
```

### GET /api/analyze/example/:type
Get example analysis for different document types

**Parameters:**
- `type`: resume | school | legal | report

## 🔧 Features

### 1. Document Upload
- Drag & drop interface
- Multi-format support (PDF, DOC, DOCX, TXT)
- File size validation (max 10MB)
- Real-time upload feedback

### 2. ATS Analysis
- Keyword optimization detection
- Professional formatting validation
- Industry-specific scoring
- Actionable improvement suggestions

### 3. Emotion Analysis
- Sentiment detection using NLP
- Tone classification (Professional, Positive, Formal, etc.)
- Emotional context evaluation
- Confidence scoring

### 4. Quality Assessment
- Grammar and spell checking
- Formatting consistency analysis
- Readability scoring
- Structure evaluation

### 5. Document Comparison
- Importance ranking algorithm
- Comparative analysis
- Percentage-based scoring
- Document type consideration

### 6. Interactive Dashboard
- Real-time analysis results
- Interactive charts and graphs
- Detailed insights breakdown
- Export capabilities

## 🎯 Document Types Supported

### Resume/CV Analyzer
- ATS compatibility scoring
- Skills analysis
- Format optimization
- Achievement quantification

### School Circular Analyzer
- Policy compliance checking
- Clarity assessment
- Institutional language validation
- Readability optimization

### Legal Document Checker
- Compliance validation
- Risk assessment
- Legal terminology analysis
- Clause completeness check

### Business Report Analyzer
- Quality metrics evaluation
- Bias detection
- Data presentation analysis
- Professional formatting check

## 🔒 Security Features

- File type validation
- Size restrictions
- Temporary file cleanup
- CORS protection
- Input sanitization

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   PORT=3000
   ```

2. **Build and Deploy**
   ```bash
   npm install --production
   npm start
   ```

3. **Process Management (PM2)**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "smartdoc-ai"
   pm2 startup
   pm2 save
   ```

### Docker Deployment

1. **Create Dockerfile**
   ```dockerfile
   FROM node:16-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and Run**
   ```bash
   docker build -t smartdoc-ai .
   docker run -p 3000:3000 smartdoc-ai
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- document.test.js
```

## 📈 Performance Optimization

- File processing optimization
- Memory management for large documents
- Caching strategies
- Async processing
- Rate limiting

## 🛡️ Error Handling

- Comprehensive error logging
- User-friendly error messages
- Graceful failure handling
- File cleanup on errors
- Validation middleware

## 🔄 Future Enhancements

- [ ] Advanced AI integration (OpenAI, Google Cloud)
- [ ] Database storage for analysis history
- [ ] User authentication and profiles
- [ ] Batch document processing
- [ ] API rate limiting
- [ ] Document templates
- [ ] Export to multiple formats
- [ ] Real-time collaboration features

## 📝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **VisionHolder Team**
  - Akhila Nallameli
  - Sarayu Rayabharam
  - Veda Kanaka Durga Pachigolla
  - Dhanalakshmi Sathvika Sannidhi (Team Lead)

## 📞 Support

For support, email support@smartdoc-ai.com or create an issue in the GitHub repository.

---

**SmartDoc AI** - Transforming document verification with artificial intelligence 🤖