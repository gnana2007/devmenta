/**
 * Code Analysis Utility
 * Analyzes code for errors and provides explanations
 */

/**
 * Analyze code for common errors
 * @param {string} code - Code to analyze
 * @param {string} language - Programming language
 * @returns {object} - Analysis result with errors and fixed code
 */
function analyzeCode(code, language) {
  const errors = [];
  const lines = code.split('\n');

  switch (language) {
    case 'python':
      return analyzePython(code, lines, errors);
    case 'javascript':
      return analyzeJavaScript(code, lines, errors);
    case 'react':
    case 'jsx':
    case 'tsx':
      return analyzeReact(code, lines, errors);
    case 'java':
      return analyzeJava(code, lines, errors);
    case 'cpp':
    case 'c':
      return analyzeCpp(code, lines, errors);
    case 'sql':
      return analyzeSQL(code, lines, errors);
    case 'html':
      return analyzeHTML(code, lines, errors);
    case 'css':
      return analyzeCSS(code, lines, errors);
    default:
      return {
        summary: 'Language not supported for detailed analysis',
        errors: [],
        fixed_code: code,
      };
  }
}

function analyzePython(code, lines, errors) {
  let fixedCode = code;
  let lineNum = 1;

  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Missing colon after function/class/if/for/while
    if (trimmed.match(/^(def|class|if|elif|else|for|while|try|except|finally|with)\s+\w+/)) {
      if (!trimmed.endsWith(':')) {
        errors.push({
          line: lineNum,
          issue: 'Missing colon at end of statement',
          explanation: 'In Python, function definitions, class definitions, and control flow statements (if, for, while, etc.) must end with a colon (:). This tells Python that the next indented block belongs to this statement.',
          severity: 'error',
        });
        fixedCode = fixedCode.replace(line, line.replace(/(\s*)$/, ':$1'));
      }
    }

    // Indentation issues
    if (line.startsWith(' ') && !line.match(/^(\s{4}|\s{2})/)) {
      if (!errors.some(e => e.line === lineNum && e.issue.includes('indentation'))) {
        errors.push({
          line: lineNum,
          issue: 'Inconsistent indentation',
          explanation: 'Python uses indentation to define code blocks. Use 4 spaces (recommended) or consistent tabs. Mixing spaces and tabs can cause errors.',
          severity: 'warning',
        });
      }
    }

    // Undefined variable check (basic)
    if (trimmed.match(/^\w+\s*=\s*\w+\s*\+/)) {
      const varName = trimmed.match(/=\s*(\w+)/)?.[1];
      if (varName && !code.substring(0, code.indexOf(line)).includes(`${varName} =`)) {
        errors.push({
          line: lineNum,
          issue: `Variable "${varName}" may be used before assignment`,
          explanation: `You're trying to use "${varName}" before it's been assigned a value. Make sure to initialize variables before using them in calculations.`,
          severity: 'warning',
        });
      }
    }

    // Division by zero
    if (trimmed.includes('/') && !trimmed.includes('if') && !trimmed.includes('!=')) {
      const match = trimmed.match(/\/\s*(\w+)/);
      if (match && !code.includes(`if ${match[1]} != 0`) && !code.includes(`if ${match[1]} == 0`)) {
        errors.push({
          line: lineNum,
          issue: 'Potential division by zero',
          explanation: 'Dividing by zero will cause a runtime error. Always check if the divisor is not zero before performing division: `if divisor != 0: result = dividend / divisor`',
          severity: 'warning',
        });
      }
    }
  }

  return {
    summary: errors.length > 0 
      ? `Found ${errors.length} issue(s): ${errors.filter(e => e.severity === 'error').length} error(s), ${errors.filter(e => e.severity === 'warning').length} warning(s)`
      : 'No issues found. Code looks good!',
    errors,
    fixed_code: fixedCode,
  };
}

function analyzeJavaScript(code, lines, errors) {
  let fixedCode = code;
  let lineNum = 1;
  let openBraces = 0;
  let openParens = 0;
  let openBrackets = 0;

  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];

    // Count brackets
    openBraces += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
    openParens += (line.match(/\(/g) || []).length - (line.match(/\)/g) || []).length;
    openBrackets += (line.match(/\[/g) || []).length - (line.match(/\]/g) || []).length;

    const trimmed = line.trim();

    // Using var instead of let/const
    if (trimmed.match(/^\s*var\s+/)) {
      errors.push({
        line: lineNum,
        issue: 'Using "var" instead of "let" or "const"',
        explanation: 'In modern JavaScript, prefer "const" for values that don\'t change and "let" for variables that do. "var" has function scope which can lead to unexpected bugs. Use "let" or "const" instead.',
        severity: 'info',
      });
      fixedCode = fixedCode.replace(/var\s+/, 'const ');
    }

    // Missing semicolon (optional but good practice)
    if (trimmed && !trimmed.endsWith(';') && !trimmed.endsWith(',') && 
        !trimmed.endsWith('{') && !trimmed.endsWith('}') && 
        !trimmed.match(/(if|for|while|function|const|let|return)\s*\(?$/)) {
      // Just a warning, semicolons are optional in JS
    }
  }

  // Check for unmatched brackets
  if (openBraces !== 0) {
    errors.push({
      line: lines.length,
      issue: 'Unmatched curly braces { }',
      explanation: 'Every opening brace { must have a matching closing brace }. Count your braces to make sure they match.',
      severity: 'error',
    });
  }

  if (openParens !== 0) {
    errors.push({
      line: lines.length,
      issue: 'Unmatched parentheses ( )',
      explanation: 'Every opening parenthesis ( must have a matching closing parenthesis ).',
      severity: 'error',
    });
  }

  if (openBrackets !== 0) {
    errors.push({
      line: lines.length,
      issue: 'Unmatched square brackets [ ]',
      explanation: 'Every opening bracket [ must have a matching closing bracket ].',
      severity: 'error',
    });
  }

  return {
    summary: errors.length > 0
      ? `Found ${errors.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors,
    fixed_code: fixedCode,
  };
}

function analyzeReact(code, lines, errors) {
  // Start with JavaScript analysis
  const jsAnalysis = analyzeJavaScript(code, lines, []);
  const reactErrors = [];

  // React-specific checks
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Missing key prop in map
    if (trimmed.includes('.map(') && !code.substring(code.indexOf(line)).includes('key={') && !code.substring(code.indexOf(line)).includes('key=')) {
      reactErrors.push({
        line: i + 1,
        issue: 'Missing "key" prop in map function',
        explanation: 'When rendering lists in React, each element needs a unique "key" prop. This helps React efficiently update the DOM: `{items.map(item => <div key={item.id}>...</div>)}`',
        severity: 'warning',
      });
    }

    // Using class instead of className
    if (trimmed.includes(' class=') && !trimmed.includes('className')) {
      reactErrors.push({
        line: i + 1,
        issue: 'Using "class" instead of "className"',
        explanation: 'In JSX, use "className" instead of "class" because "class" is a reserved keyword in JavaScript. Change `class="..."` to `className="..."`.',
        severity: 'error',
      });
    }
  }

  // Combine JavaScript and React errors
  const allErrors = [...jsAnalysis.errors];
  reactErrors.forEach(reactError => {
    // Avoid duplicates
    if (!allErrors.some(e => e.line === reactError.line && e.issue === reactError.issue)) {
      allErrors.push(reactError);
    }
  });

  return {
    summary: allErrors.length > 0
      ? `Found ${allErrors.length} issue(s): ${allErrors.filter(e => e.severity === 'error').length} error(s), ${allErrors.filter(e => e.severity === 'warning').length} warning(s)`
      : 'No issues found. Code looks good!',
    errors: allErrors,
    fixed_code: jsAnalysis.fixed_code,
  };
}

function analyzeJava(code, lines, errors) {
  const errors_java = [];
  let lineNum = 1;

  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Missing semicolon
    if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('/*') && 
        !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') &&
        !trimmed.match(/(public|private|protected|class|interface|if|for|while)\s*\(?$/)) {
      errors_java.push({
        line: lineNum,
        issue: 'Missing semicolon',
        explanation: 'Java statements must end with a semicolon (;). Add a semicolon at the end of this line.',
        severity: 'error',
      });
    }

    // Missing closing brace
    if (trimmed.includes('{') && !trimmed.includes('}')) {
      // This is handled by bracket matching
    }
  }

  return {
    summary: errors_java.length > 0
      ? `Found ${errors_java.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors: errors_java,
    fixed_code: code,
  };
}

function analyzeCpp(code, lines, errors) {
  const errors_cpp = [];
  let lineNum = 1;

  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Missing semicolon
    if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('#') &&
        !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') &&
        !trimmed.match(/(if|for|while|else|namespace|using)\s*\(?$/)) {
      errors_cpp.push({
        line: lineNum,
        issue: 'Missing semicolon',
        explanation: 'C/C++ statements must end with a semicolon (;). Add a semicolon at the end of this line.',
        severity: 'error',
      });
    }
  }

  return {
    summary: errors_cpp.length > 0
      ? `Found ${errors_cpp.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors: errors_cpp,
    fixed_code: code,
  };
}

function analyzeSQL(code, lines, errors) {
  const errors_sql = [];
  let lineNum = 1;
  const upperCode = code.toUpperCase();

  // Missing WHERE clause in DELETE/UPDATE
  if ((upperCode.includes('DELETE FROM') || upperCode.includes('UPDATE ')) && !upperCode.includes('WHERE')) {
    errors_sql.push({
      line: 1,
      issue: 'Missing WHERE clause in DELETE/UPDATE statement',
      explanation: 'DELETE and UPDATE statements without WHERE clauses affect all rows, which can be dangerous! Always include a WHERE clause to specify which rows to modify.',
      severity: 'warning',
    });
  }

  // SQL injection warning (basic)
  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    if (line.includes("'") && line.includes('+') && (line.includes('SELECT') || line.includes('INSERT'))) {
      errors_sql.push({
        line: lineNum,
        issue: 'Potential SQL injection vulnerability',
        explanation: 'Concatenating user input directly into SQL queries can lead to SQL injection attacks. Use parameterized queries or prepared statements instead.',
        severity: 'warning',
      });
    }
  }

  return {
    summary: errors_sql.length > 0
      ? `Found ${errors_sql.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors: errors_sql,
    fixed_code: code,
  };
}

function analyzeHTML(code, lines, errors) {
  const errors_html = [];
  let openTags = 0;
  let lineNum = 1;

  // Check for unclosed tags (basic)
  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    const openTagMatches = line.match(/<([^/!][^>]*?)>/g) || [];
    const closeTagMatches = line.match(/<\/([^>]+)>/g) || [];

    openTags += openTagMatches.length - closeTagMatches.length;
  }

  // Check for common HTML errors
  if (code.includes('<img') && !code.includes('alt=')) {
    errors_html.push({
      line: 1,
      issue: 'Missing "alt" attribute in img tag',
      explanation: 'The "alt" attribute is important for accessibility and SEO. It provides alternative text when images cannot be displayed: `<img src="image.jpg" alt="Description">`',
      severity: 'info',
    });
  }

  return {
    summary: errors_html.length > 0
      ? `Found ${errors_html.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors: errors_html,
    fixed_code: code,
  };
}

function analyzeCSS(code, lines, errors) {
  const errors_css = [];
  let openBraces = 0;
  let lineNum = 1;

  for (let i = 0; i < lines.length; i++, lineNum++) {
    const line = lines[i];
    openBraces += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;

    const trimmed = line.trim();

    // Missing semicolon in property
    if (trimmed.includes(':') && !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') && trimmed.length > 0) {
      errors_css.push({
        line: lineNum,
        issue: 'Missing semicolon in CSS property',
        explanation: 'CSS properties must end with a semicolon (;). Add a semicolon after the property value.',
        severity: 'error',
      });
    }
  }

  if (openBraces !== 0) {
    errors_css.push({
      line: lines.length,
      issue: 'Unmatched curly braces { }',
      explanation: 'Every opening brace { must have a matching closing brace } in CSS.',
      severity: 'error',
    });
  }

  return {
    summary: errors_css.length > 0
      ? `Found ${errors_css.length} issue(s)`
      : 'No issues found. Code looks good!',
    errors: errors_css,
    fixed_code: code,
  };
}

module.exports = {
  analyzeCode,
};

