/**
 * Language Detection Utility
 * Detects programming languages from code snippets and natural language
 */

/**
 * Detect programming language from code snippet
 * @param {string} code - Code snippet to analyze
 * @returns {string} - Detected language
 */
function detectLanguageFromCode(code) {
  if (!code || typeof code !== 'string') {
    return 'unknown';
  }

  const trimmedCode = code.trim();

  // Python indicators
  if (trimmedCode.includes('def ') || 
      trimmedCode.includes('import ') && (trimmedCode.includes('print(') || trimmedCode.includes('from ')) ||
      trimmedCode.includes('lambda ') ||
      trimmedCode.match(/^\s*(if|for|while|def|class)\s+\w+.*:/m)) {
    return 'python';
  }

  // JavaScript/TypeScript indicators
  if (trimmedCode.includes('function ') ||
      trimmedCode.includes('const ') ||
      trimmedCode.includes('let ') ||
      trimmedCode.includes('var ') ||
      trimmedCode.includes('=>') ||
      trimmedCode.includes('console.log')) {
    return 'javascript';
  }

  // React/JSX indicators
  if (trimmedCode.includes('import React') ||
      trimmedCode.includes('from "react"') ||
      trimmedCode.includes('from \'react\'') ||
      trimmedCode.includes('React.') ||
      trimmedCode.match(/<[A-Z]\w+\s*\/?>/m) ||
      trimmedCode.includes('return (') && trimmedCode.includes('<>')) {
    return 'react';
  }

  // TSX indicators
  if (trimmedCode.includes('interface ') ||
      trimmedCode.includes('type ') ||
      trimmedCode.includes(': React.FC') ||
      trimmedCode.includes('.tsx')) {
    return 'tsx';
  }

  // Java indicators
  if (trimmedCode.includes('public class') ||
      trimmedCode.includes('public static void main') ||
      trimmedCode.includes('System.out.println') ||
      trimmedCode.match(/public\s+\w+\s+\w+\s*\(/)) {
    return 'java';
  }

  // C/C++ indicators
  if (trimmedCode.includes('#include') ||
      trimmedCode.includes('printf(') ||
      trimmedCode.includes('scanf(') ||
      trimmedCode.includes('cout') ||
      trimmedCode.includes('using namespace')) {
    return trimmedCode.includes('using namespace') || trimmedCode.includes('cout') ? 'cpp' : 'c';
  }

  // SQL indicators
  if (trimmedCode.match(/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\s+/i) ||
      trimmedCode.includes('FROM ') ||
      trimmedCode.includes('WHERE ') ||
      trimmedCode.includes('JOIN ')) {
    return 'sql';
  }

  // HTML indicators
  if (trimmedCode.match(/^<(!DOCTYPE|html|head|body|div|span|p|h[1-6])/i) ||
      trimmedCode.includes('</') && trimmedCode.includes('>')) {
    return 'html';
  }

  // CSS indicators
  if (trimmedCode.match(/^\s*\w+(\s*,\s*\w+)*\s*\{/) ||
      trimmedCode.includes('@media') ||
      trimmedCode.includes('@keyframes') ||
      trimmedCode.includes(':hover') ||
      trimmedCode.includes('background:') || trimmedCode.includes('color:')) {
    return 'css';
  }

  return 'unknown';
}

/**
 * Detect language from natural language query
 * @param {string} query - User query/question
 * @returns {string} - Detected language or 'en' for English
 */
function detectLanguageFromQuery(query) {
  if (!query || typeof query !== 'string') {
    return 'en';
  }

  const lowerQuery = query.toLowerCase();

  // Telugu
  if (/[అ-హ]/.test(query) || lowerQuery.includes('ఎలా') || lowerQuery.includes('ఏమిటి')) {
    return 'te';
  }

  // Tamil
  if (/[அ-ஹ]/.test(query) || lowerQuery.includes('எப்படி') || lowerQuery.includes('என்ன')) {
    return 'ta';
  }

  // Hindi
  if (/[ऀ-ॿ]/.test(query) || lowerQuery.includes('कैसे') || lowerQuery.includes('क्या') || lowerQuery.includes('नमस्ते')) {
    return 'hi';
  }

  // Malayalam
  if (/[അ-ൿ]/.test(query) || lowerQuery.includes('എങ്ങനെ') || lowerQuery.includes('എന്താണ്')) {
    return 'ml';
  }

  // Kannada
  if (/[ಅ-೿]/.test(query) || lowerQuery.includes('ಹೇಗೆ') || lowerQuery.includes('ಏನು')) {
    return 'kn';
  }

  // Punjabi
  if (/[ਅ-ੴ]/.test(query) || lowerQuery.includes('ਕਿਵੇਂ') || lowerQuery.includes('ਕੀ')) {
    return 'pa';
  }

  // Bengali
  if (/[ঀ-৿]/.test(query) || lowerQuery.includes('কিভাবে') || lowerQuery.includes('কী')) {
    return 'bn';
  }

  return 'en';
}

/**
 * Get language display name
 */
function getLanguageDisplayName(lang) {
  const names = {
    python: 'Python',
    javascript: 'JavaScript',
    java: 'Java',
    cpp: 'C++',
    c: 'C',
    react: 'React',
    jsx: 'JSX',
    tsx: 'TSX',
    sql: 'SQL',
    html: 'HTML',
    css: 'CSS',
    te: 'తెలుగు',
    ta: 'தமிழ்',
    hi: 'हिंदी',
    ml: 'മലയാളം',
    kn: 'ಕನ್ನಡ',
    pa: 'ਪੰਜਾਬੀ',
    bn: 'বাংলা',
    en: 'English',
  };
  return names[lang] || lang;
}

module.exports = {
  detectLanguageFromCode,
  detectLanguageFromQuery,
  getLanguageDisplayName,
};

