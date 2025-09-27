// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Global variables
let uploadedFile = null;
let analysisChart = null;

// DOM Elements
const fileUpload = document.getElementById('fileUpload');
const fileInput = document.getElementById('fileInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const welcomeMessage = document.getElementById('welcomeMessage');
const loadingState = document.getElementById('loadingState');
const analysisResults = document.getElementById('analysisResults');

// Event listeners
document.addEventListener('DOMContentLoaded', initializeApp);

function initializeApp() {
    // File upload handling
    fileUpload.addEventListener('click', () => fileInput.click());
    fileUpload.addEventListener('dragover', handleDragOver);
    fileUpload.addEventListener('dragleave', handleDragLeave);
    fileUpload.addEventListener('drop', handleDrop);
    fileInput.addEventListener('change', handleFileSelect);
    analyzeBtn.addEventListener('click', analyzeDocument);
}

// File handling functions
function handleDragOver(e) {
    e.preventDefault();
    fileUpload.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    fileUpload.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    fileUpload.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
}

function handleFile(file) {
    const allowedTypes = [
        'application/pdf', 
        'application/msword', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
        'text/plain'
    ];
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!allowedTypes.includes(file.type)) {
        showAlert('Please upload a PDF, DOC, DOCX, or TXT file.', 'error');
        return;
    }
    
    if (file.size > maxSize) {
        showAlert('File size should be less than 10MB.', 'error');
        return;
    }

    uploadedFile = file;
    updateFileUploadUI(file);
    analyzeBtn.disabled = false;
}

function updateFileUploadUI(file) {
    const uploadIcon = fileUpload.querySelector('.upload-icon');
    const uploadText = fileUpload.querySelector('.upload-text');
    const uploadSubtext = fileUpload.querySelectorAll('.upload-subtext')[0];

    uploadIcon.textContent = '✅';
    uploadText.textContent = file.name;
    uploadSubtext.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB - Ready to analyze`;
}

// Analysis functions
async function analyzeDocument() {
    if (!uploadedFile) {
        showAlert('Please select a file first.', 'error');
        return;
    }

    try {
        showLoading();
        
        const formData = new FormData();
        formData.append('document', uploadedFile);
        
        const response = await fetch(`${API_BASE_URL}/analyze`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const analysisData = await response.json();
        displayAnalysisResults(analysisData);
        
    } catch (error) {
        console.error('Analysis error:', error);
        showAlert('Failed to analyze document. Please try again.', 'error');
        hideLoading();
    }
}

async function analyzeExample(type) {
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/analyze/example/${type}`, {
            method: 'GET'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const analysisData = await response.json();
        displayAnalysisResults(analysisData);
        
    } catch (error) {
        console.error('Example analysis error:', error);
        // Fallback to local example data if API is not available
        const analysisData = generateExampleData(type);
        displayAnalysisResults(analysisData);
    }
}

// UI state management
function showLoading() {
    welcomeMessage.style.display = 'none';
    analysisResults.classList.remove('show');
    loadingState.classList.remove('hidden');
}

function hideLoading() {
    loadingState.classList.add('hidden');
    welcomeMessage.style.display = 'block';
}

function displayAnalysisResults(data) {
    loadingState.classList.add('hidden');
    
    // Update document info
    document.getElementById('docType').textContent = data.documentInfo.type;
    document.getElementById('docSize').textContent = data.documentInfo.size;
    document.getElementById('wordCount').textContent = data.documentInfo.wordCount;
    document.getElementById('analyzeTime').textContent = new Date().toLocaleString();

    // Update scores with animation
    animateScore('atsScore', data.scores.atsScore + '%');
    animateScore('emotionScore', data.scores.emotionTone);
    animateScore('importanceScore', data.scores.importance + '%');
    animateScore('qualityScore', data.scores.qualityGrade);

    // Update insights
    updateInsights('atsInsights', data.insights.ats);
    updateInsights('emotionInsights', data.insights.emotion);
    updateInsights('qualityInsights', data.insights.quality);

    // Create chart
    createAnalysisChart(data.chartData);

    // Show results with animation
    analysisResults.classList.add('show');
}

function animateScore(elementId, finalValue) {
    const element = document.getElementById(elementId);
    const isNumber = finalValue.includes('%');
    
    if (isNumber) {
        const targetNum = parseInt(finalValue);
        let currentNum = 0;
        const increment = targetNum / 30; // 30 frames for smooth animation
        
        const timer = setInterval(() => {
            currentNum += increment;
            if (currentNum >= targetNum) {
                currentNum = targetNum;
                clearInterval(timer);
            }
            element.textContent = Math.floor(currentNum) + '%';
        }, 50);
    } else {
        element.textContent = finalValue;
    }
}

function updateInsights(elementId, insights) {
    const list = document.getElementById(elementId);
    list.innerHTML = insights.map(insight => 
        `<li><span class="insight-icon ${insight.type}"></span>${insight.text}</li>`
    ).join('');
}

function createAnalysisChart(chartData) {
    const ctx = document.getElementById('analysisChart').getContext('2d');
    
    if (analysisChart) {
        analysisChart.destroy();
    }

    analysisChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'Document Analysis',
                data: chartData.values,
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(102, 126, 234, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(102, 126, 234, 1)',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        color: '#718096'
                    },
                    grid: {
                        color: '#e2e8f0'
                    },
                    angleLines: {
                        color: '#e2e8f0'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    cornerRadius: 8
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Utility functions
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="float: right; background: none; border: none; color: inherit; cursor: pointer;">&times;</button>
    `;
    
    // Add alert styles
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        z-index: 1000;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        background: ${type === 'error' ? '#e53e3e' : '#48bb78'};
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Fallback example data (in case backend is not available)
function generateExampleData(type) {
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

// CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .alert {
        animation: slideIn 0.3s ease;
    }
`;
document.head.appendChild(style);