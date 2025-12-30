const CodeAnalysis = require('../models/CodeAnalysis');
const { detectLanguageFromCode, getLanguageDisplayName } = require('../utils/languageDetection');
const { analyzeCode } = require('../utils/codeAnalyzer');

/**
 * Analyze code and return errors with explanations
 * Enhanced with automatic language detection and comprehensive error analysis
 */
exports.analyzeCode = async (req, res) => {
  try {
    let { code, language, fileName } = req.body;

    // Validation
    if (!code || !code.trim()) {
      return res.status(400).json({ 
        error: 'Code is required' 
      });
    }

    const codeToAnalyze = code.trim();

    // Auto-detect language if not provided
    if (!language) {
      language = detectLanguageFromCode(codeToAnalyze);
      if (language === 'unknown') {
        return res.status(400).json({ 
          error: 'Could not detect programming language. Please specify the language.',
          hint: 'Supported languages: python, javascript, java, cpp, c, react, jsx, tsx, sql, html, css'
        });
      }
    }

    // Normalize language names
    language = language.toLowerCase();
    const languageMap = {
      'js': 'javascript',
      'ts': 'typescript',
      'jsx': 'react',
      'tsx': 'react',
      'py': 'python',
      'c++': 'cpp',
    };
    language = languageMap[language] || language;

    // Validate supported languages
    const supportedLanguages = ['python', 'javascript', 'java', 'cpp', 'c', 'react', 'jsx', 'tsx', 'sql', 'html', 'css'];
    if (!supportedLanguages.includes(language)) {
      return res.status(400).json({ 
        error: `Language "${language}" is not supported`,
        supportedLanguages,
      });
    }

    // Analyze code
    const analysisResult = analyzeCode(codeToAnalyze, language);

    // Save to database
    const codeAnalysis = new CodeAnalysis({
      code: codeToAnalyze,
      language,
      summary: analysisResult.summary,
      errors: analysisResult.errors,
      fixed_code: analysisResult.fixed_code || codeToAnalyze,
      fileName: fileName || '',
    });

    await codeAnalysis.save();

    // Return structured response
    res.json({
      success: true,
      data: {
        id: codeAnalysis._id,
        language: language,
        languageDisplay: getLanguageDisplayName(language),
        summary: analysisResult.summary,
        errors: analysisResult.errors,
        fixed_code: analysisResult.fixed_code || codeToAnalyze,
        original_code: codeToAnalyze,
        timestamp: codeAnalysis.createdAt.toISOString(),
      }
    });
  } catch (error) {
    console.error('Code analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze code',
      message: error.message 
    });
  }
};

// @route   GET /api/code/history
// @desc    Get code analysis history
// @access  Public
exports.getHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const analyses = await CodeAnalysis.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('language summary errors fileName createdAt')
      .lean();

    res.json({
      success: true,
      count: analyses.length,
      data: analyses.map(a => ({
        id: a._id,
        language: a.language,
        languageDisplay: getLanguageDisplayName(a.language),
        summary: a.summary,
        errorCount: a.errors ? a.errors.length : 0,
        fileName: a.fileName,
        timestamp: a.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch history',
      message: error.message 
    });
  }
};

// @route   GET /api/code/:id
// @desc    Get specific code analysis by ID
// @access  Public
exports.getAnalysis = async (req, res) => {
  try {
    const analysis = await CodeAnalysis.findById(req.params.id);

    if (!analysis) {
      return res.status(404).json({ 
        error: 'Analysis not found' 
      });
    }

    res.json({
      success: true,
      data: {
        id: analysis._id,
        language: analysis.language,
        languageDisplay: getLanguageDisplayName(analysis.language),
        code: analysis.code,
        summary: analysis.summary,
        errors: analysis.errors,
        fixed_code: analysis.fixed_code,
        fileName: analysis.fileName,
        timestamp: analysis.createdAt.toISOString(),
      }
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch analysis',
      message: error.message 
    });
  }
};
