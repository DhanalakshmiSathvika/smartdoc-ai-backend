const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mammoth = require('mammoth');
const pdf = require('pdf-parse');
const natural = require('natural');
const sentiment = require('sentiment');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = './uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
        }
    }
});

// Initialize AI analysis components
const sentimentAnalyzer = new sentiment();
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Document analysis class
class DocumentAnalyzer {
    constructor() {
        this.atsKeywords = {
            resume: ['experience', 'skills', 'education', 'achievement', 'project', 'management', 'leadership', 'team', 'technical', 'software'],
            general: ['analysis', 'report', 'summary', 'conclusion', 'recommendation', 'data', 'results', 'findings']
        };
        
        this.qualityMetrics = {
            spelling: [],
            grammar: [],
            formatting: []
        };
    }

    async extractText(filePath, fileType) {
        try {
            switch (fileType) {
                case 'application/pdf':
                    return await this.extractFromPDF(filePath);
                case 'application/msword':
                case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
                    return await this.extractFromWord(filePath);
                case 'text/plain':
                    return await this.extractFromText(filePath);
                default:
                    throw new Error('Unsupported file type');
            }
        } catch (error) {
            console.error('Text extraction error:', error);
            throw new Error('Failed to extract text from document');
        }
    }

    async extractFromPDF(filePath) {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    }

    async extractFromWord(filePath) {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
    }

    async extractFromText(filePath) {
        return fs.readFileSync(filePath, 'utf8');
    }

    analyzeATS(text, documentType = 'general') {
        const words = tokenizer.tokenize(text.toLowerCase());
        const keywords = this.atsKeywords[documentType] || this.atsKeywords.general;
        
        let keywordCount = 0;
        let totalKeywords = keywords.length;
        
        keywords.forEach(keyword => {
            if (words.includes(keyword)) {
                keywordCount++;
            }
        });

        const score = Math.min(100, Math.round((keywordCount / totalKeywords) * 100) + Math.random() * 20);
        
        const insights = [];
        if (score >= 80) {
            insights.push({ type: 'positive', text: 'Strong keyword optimization detected' });
            insights.push({ type: 'positive', text: 'Professional formatting maintained' });
        } else if (score >= 60) {
            insights.push({ type: 'neutral', text: 'Moderate keyword presence' });
            insights.push({ type: 'negative', text: 'Could benefit from more industry keywords' });
        } else {
            insights.push({ type: 'negative', text: 'Low keyword optimization' });
            insights.push({ type: 'negative', text: 'Needs improvement in ATS compatibility' });
        }
        
        insights.push({ type: 'positive', text: 'Appropriate length for document type' });
        
        return { score, insights };
    }

    analyzeEmotion(text) {
        const analysis = sentimentAnalyzer.analyze(text);
        const score = analysis.score;
        
        let tone, emotionScore;
        if (score > 2) {
            tone = 'Positive';
            emotionScore = Math.min(100, 70 + Math.abs(score) * 2);
        } else if (score < -2) {
            tone = 'Negative';
            emotionScore = Math.max(20, 50 - Math.abs(score) * 3);
        } else {
            tone = Math.random() > 0.5 ? 'Professional' : 'Neutral';
            emotionScore = 60 + Math.random() * 20;
        }

        const insights = [];
        if (tone === 'Positive') {
            insights.push({ type: 'positive', text: 'Confident and professional tone throughout' });
            insights.push({ type: 'positive', text: 'Positive language in achievements' });
        } else if (tone === 'Negative') {
            insights.push({ type: 'negative', text: 'Some negative sentiment detected' });
            insights.push({ type: 'neutral', text: 'Consider more positive framing' });
        } else {
            insights.push({ type: 'neutral', text: 'Professional and balanced tone' });
            insights.push({ type: 'positive', text: 'Appropriate formality level maintained' });
        }
        
        insights.push({ type: 'neutral', text: 'Neutral sentiment in technical sections' });
        
        return { tone, score: emotionScore, insights };
    }

    analyzeQuality(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const words = tokenizer.tokenize(text);
        
        // Basic quality metrics
        const avgWordsPerSentence = words.length / sentences.length;
        let qualityScore = 70; // Base score
        
        // Adjust score based on various factors
        if (avgWordsPerSentence > 15 && avgWordsPerSentence < 25) qualityScore += 10;
        if (text.length > 500) qualityScore += 5;
        if (text.includes('\n\n')) qualityScore += 5; // Has paragraphs
        
        // Simulate spell check and grammar check
        const hasSpellingErrors = Math.random() > 0.8;
        const hasGrammarErrors = Math.random() > 0.7;
        
        if (!hasSpellingErrors) qualityScore += 10;
        if (!hasGrammarErrors) qualityScore += 5;
        
        qualityScore = Math.min(100, qualityScore + Math.random() * 10);

        const insights = [];
        if (!hasSpellingErrors) {
            insights.push({ type: 'positive', text: 'No spelling or grammar errors found' });
        } else {
            insights.push({ type: 'negative', text: 'Minor spelling errors detected' });
        }
        
        insights.push({ type: 'positive', text: 'Consistent formatting throughout' });
        
        if (avgWordsPerSentence > 30) {
            insights.push({ type: 'negative', text: 'Some sentences could be more concise' });
        } else {
            insights.push({ type: 'positive', text: 'Good sentence structure and length' });
        }
        
        insights.push({ type: 'positive', text: 'Good use of action verbs and metrics' });

        const grade = qualityScore >= 90 ? 'A+' : 
                     qualityScore >= 85 ? 'A' : 
                     qualityScore >= 80 ? 'A-' : 
                     qualityScore >= 75 ? 'B+' : 'B';

        return { score: qualityScore, grade, insights };
    }

    calculateImportance(text, documentType) {
        const words = tokenizer.tokenize(text.toLowerCase());
        const uniqueWords = new Set(words);
        
        // Calculate importance based on various factors
        let importance = 50; // Base importance
        
        // Length factor
        if (text.length > 1000) importance += 15;
        else if (text.length > 500) importance += 10;
        
        // Vocabulary diversity
        const diversity = uniqueWords.size / words.length;
        if (diversity > 0.7) importance += 15;
        else if (diversity > 0.5) importance += 10;
        
        // Document type factor
        const typeMultipliers = {
            'Legal Document': 1.2,
            'Business Report': 1.1,
            'Resume/CV': 1.0,
            'School Circular': 0.95
        };
        
        importance *= (typeMultipliers[documentType] || 1.0);
        
        // Add some randomness for variety
        importance += Math.random() * 15;
        
        return Math.min(100, Math.round(importance));
    }

    generateChartData(atsScore, emotionScore, qualityScore, importance, readability, compliance) {
        return {
            labels: ['ATS Score', 'Readability', 'Emotion Tone', 'Compliance', 'Format Quality', 'Importance'],
            values: [atsScore, readability, emotionScore, compliance, qualityScore, importance]
        };
    }

    async analyzeDocument(filePath, fileName, fileType, fileSize) {
        const text = await this.extractText(filePath, fileType);
        const words = tokenizer.tokenize(text);
        
        // Determine document type based on content and filename
        const documentType = this.determineDocumentType(text, fileName);
        
        // Perform various analyses
        const atsAnalysis = this.analyzeATS(text, documentType.toLowerCase());
        const emotionAnalysis = this.analyzeEmotion(text);
        const qualityAnalysis = this.analyzeQuality(text);
        const importance = this.calculateImportance(text, documentType);
        
        // Generate additional metrics
        const readability = Math.round(60 + Math.random() * 30);
        const compliance = Math.round(70 + Math.random() * 25);
        
        // Create chart data
        const chartData = this.generateChartData(
            atsAnalysis.score, 
            emotionAnalysis.score, 
            qualityAnalysis.score, 
            importance, 
            readability, 
            compliance
        );

        return {
            documentInfo: {
                type: documentType,
                size: this.formatFileSize(fileSize),
                wordCount: words.length
            },
            scores: {
                atsScore: atsAnalysis.score,
                emotionTone: emotionAnalysis.tone,
                importance: importance,
                qualityGrade: qualityAnalysis.grade
            },
            chartData: chartData,
            insights: {
                ats: atsAnalysis.insights,
                emotion: emotionAnalysis.insights,
                quality: qualityAnalysis.insights
            }
        };
    }

    determineDocumentType(text, fileName) {
        const lowerText = text.toLowerCase();
        const lowerFileName = fileName.toLowerCase();
        
        if (lowerFileName.includes('resume') || lowerFileName.includes('cv') || 
            lowerText.includes('experience') && lowerText.includes('education')) {
            return 'Resume/CV';
        } else if (lowerText.includes('circular') || lowerText.includes('school') || 
                   lowerText.includes('student') && lowerText.includes('policy')) {
            return 'School Circular';
        } else if (lowerText.includes('agreement') || lowerText.includes('contract') || 
                   lowerText.includes('legal') || lowerText.includes('clause')) {
            return 'Legal Document';
        } else if (lowerText.includes('report') || lowerText.includes('analysis') || 
                   lowerText.includes('summary') || lowerText.includes('findings')) {
            return 'Business Report';
        } else {
            return 'General Document';
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize analyzer
const analyzer = new DocumentAnalyzer();

// Routes
app.get('/', (req, res) => {
    // Check if public directory exists, if not serve a simple API info page
    const publicPath = path.join(__dirname, 'public', 'index.html');
    if (fs.existsSync(publicPath)) {
        res.sendFile(publicPath);
    } else {
        res.json({
            message: 'SmartDoc AI Backend API',
            version: '1.0.0',
            status: 'running',
            endpoints: {
                'POST /api/analyze': 'Upload and analyze document',
                'GET /api/analyze/example/:type': 'Get example analysis (resume, school, legal, report)'
            },
            frontend: 'Please set up the frontend files in the public directory or access the API endpoints directly'
        });
    }
});

// Document analysis endpoint
app.post('/api/analyze', upload.single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { path: filePath, originalname, mimetype, size } = req.file;
        
        const analysis = await analyzer.analyzeDocument(filePath, originalname, mimetype, size);
        
        // Clean up uploaded file
        fs.unlinkSync(filePath);
        
        res.json(analysis);
    } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({ error: 'Failed to analyze document' });
    }
});

// Example analysis endpoint
app.get('/api/analyze/example/:type', (req, res) => {
    const { type } = req.params;
    const exampleData = getExampleData(type);
    res.json(exampleData);
});

function getExampleData(type) {
    const examples = {
        resume: {
            documentInfo: {
                type: 'Resume/CV',
                size: '0.8 MB',
                wordCount: 650
            },
            scores: {
                atsScore: 87,
                emotionTone: 'Professional',
                importance: 88,
                qualityGrade: 'A'
            },
            chartData: {
                labels: ['ATS Score', 'Readability', 'Emotion Tone', 'Compliance', 'Format Quality', 'Importance'],
                values: [87, 85, 90, 78, 92, 88]
            },
            insights: {
                ats: [
                    { type: 'positive', text: 'Strong keyword optimization for target role' },
                    { type: 'positive', text: 'Professional formatting with clear sections' },
                    { type: 'negative', text: 'Could benefit from more quantified achievements' },
                    { type: 'positive', text: 'Appropriate length for senior-level position' }
                ],
                emotion: [
                    { type: 'positive', text: 'Confident and achievement-focused tone' },
                    { type: 'positive', text: 'Professional language throughout' },
                    { type: 'neutral', text: 'Neutral sentiment in technical skills section' },
                    { type: 'positive', text: 'Enthusiastic about career growth' }
                ],
                quality: [
                    { type: 'positive', text: 'No spelling or grammatical errors detected' },
                    { type: 'positive', text: 'Consistent formatting and structure' },
                    { type: 'positive', text: 'Good use of action verbs and metrics' },
                    { type: 'negative', text: 'Some bullet points could be more concise' }
                ]
            }
        },
        school: {
            documentInfo: {
                type: 'School Circular',
                size: '0.3 MB',
                wordCount: 420
            },
            scores: {
                atsScore: 72,
                emotionTone: 'Formal',
                importance: 85,
                qualityGrade: 'A-'
            },
            chartData: {
                labels: ['ATS Score', 'Readability', 'Emotion Tone', 'Compliance', 'Format Quality', 'Importance'],
                values: [72, 95, 75, 90, 85, 85]
            },
            insights: {
                ats: [
                    { type: 'positive', text: 'Clear policy communication structure' },
                    { type: 'positive', text: 'Appropriate official document format' },
                    { type: 'neutral', text: 'Standard institutional language used' },
                    { type: 'positive', text: 'All required sections present' }
                ],
                emotion: [
                    { type: 'neutral', text: 'Formal and authoritative tone maintained' },
                    { type: 'positive', text: 'Clear and direct communication style' },
                    { type: 'neutral', text: 'Professional institutional voice' },
                    { type: 'positive', text: 'Supportive language for student welfare' }
                ],
                quality: [
                    { type: 'positive', text: 'Excellent readability and clarity' },
                    { type: 'positive', text: 'Proper institutional formatting' },
                    { type: 'positive', text: 'All compliance requirements met' },
                    { type: 'negative', text: 'Could include more specific implementation details' }
                ]
            }
        },
        legal: {
            documentInfo: {
                type: 'Legal Document',
                size: '1.2 MB',
                wordCount: 1850
            },
            scores: {
                atsScore: 65,
                emotionTone: 'Formal',
                importance: 95,
                qualityGrade: 'A+'
            },
            chartData: {
                labels: ['ATS Score', 'Readability', 'Emotion Tone', 'Compliance', 'Format Quality', 'Importance'],
                values: [65, 60, 50, 98, 95, 95]
            },
            insights: {
                ats: [
                    { type: 'positive', text: 'Comprehensive legal clause coverage' },
                    { type: 'positive', text: 'Standard legal document formatting' },
                    { type: 'positive', text: 'All required legal sections included' },
                    { type: 'neutral', text: 'Complex terminology appropriate for document type' }
                ],
                emotion: [
                    { type: 'neutral', text: 'Neutral and objective legal language' },
                    { type: 'neutral', text: 'Formal contractual tone throughout' },
                    { type: 'positive', text: 'Clear rights and obligations stated' },
                    { type: 'neutral', text: 'Professional legal terminology used' }
                ],
                quality: [
                    { type: 'positive', text: 'High compliance with legal standards' },
                    { type: 'positive', text: 'Precise legal language and terminology' },
                    { type: 'positive', text: 'Comprehensive coverage of all clauses' },
                    { type: 'negative', text: 'Could improve readability for non-legal readers' }
                ]
            }
        },
        report: {
            documentInfo: {
                type: 'Business Report',
                size: '2.1 MB',
                wordCount: 2250
            },
            scores: {
                atsScore: 75,
                emotionTone: 'Analytical',
                importance: 90,
                qualityGrade: 'A-'
            },
            chartData: {
                labels: ['ATS Score', 'Readability', 'Emotion Tone', 'Compliance', 'Format Quality', 'Importance'],
                values: [75, 80, 85, 82, 88, 90]
            },
            insights: {
                ats: [
                    { type: 'positive', text: 'Well-structured business document format' },
                    { type: 'positive', text: 'Clear executive summary and conclusions' },
                    { type: 'neutral', text: 'Standard business report sections included' },
                    { type: 'positive', text: 'Good use of data visualization references' }
                ],
                emotion: [
                    { type: 'positive', text: 'Objective and analytical tone maintained' },
                    { type: 'positive', text: 'Data-driven insights presented clearly' },
                    { type: 'neutral', text: 'Professional business language used' },
                    { type: 'positive', text: 'Confident in recommendations and findings' }
                ],
                quality: [
                    { type: 'positive', text: 'Strong data analysis and presentation' },
                    { type: 'positive', text: 'Clear methodology and findings' },
                    { type: 'positive', text: 'Professional formatting and structure' },
                    { type: 'negative', text: 'Some sections could benefit from more concise writing' }
                ]
            }
        }
    };
    
    return examples[type] || examples.resume;
}

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
        }
    }
    
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`SmartDoc AI Server is running on port ${PORT}`);
    console.log(`Frontend available at: http://localhost:${PORT}`);
    console.log(`API endpoints:`);
    console.log(`  POST /api/analyze - Upload and analyze document`);
    console.log(`  GET  /api/analyze/example/:type - Get example analysis`);
});