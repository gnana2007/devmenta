const ChatMessage = require('../models/ChatMessage');
const { detectLanguageFromQuery, detectLanguageFromCode, getLanguageDisplayName } = require('../utils/languageDetection');
const { analyzeCode } = require('../utils/codeAnalyzer');

/**
 * Generate AI chat response based on user message
 * Handles both conceptual questions and code-related queries
 */
const generateChatResponse = async (message, detectedLang = null) => {
  // Simulate API delay for realistic UX
  await new Promise(resolve => setTimeout(resolve, 800));

  // Detect language from query if not provided
  const queryLanguage = detectedLang || detectLanguageFromQuery(message);
  const lowerMessage = message.toLowerCase().trim();

  // Check if message contains code
  const codeBlockMatch = message.match(/```[\s\S]*?```/g) || message.match(/`[^`]+`/g);
  const hasCode = codeBlockMatch !== null || message.includes('function') || message.includes('def ') || message.includes('class ');

  // Extract code if present
  let extractedCode = '';
  let codeLanguage = null;
  if (codeBlockMatch) {
    extractedCode = codeBlockMatch[0].replace(/```(\w+)?\n?/g, '').replace(/```/g, '').trim();
    const langMatch = codeBlockMatch[0].match(/```(\w+)/);
    codeLanguage = langMatch ? langMatch[1].toLowerCase() : detectLanguageFromCode(extractedCode);
  }

  // If code is detected, provide code analysis response
  if (hasCode && extractedCode) {
    const analysis = analyzeCode(extractedCode, codeLanguage);
    return {
      response: `I found some code in your message! Let me analyze it:\n\n${analysis.summary}\n\n${analysis.errors.length > 0 ? analysis.errors.map(e => `**Line ${e.line}** (${e.severity}): ${e.issue}\n${e.explanation}`).join('\n\n') : 'Great! Your code looks good.'}\n\n${analysis.fixed_code ? 'Here\'s a corrected version:\n\n```' + codeLanguage + '\n' + analysis.fixed_code + '\n```' : ''}`,
      detectedLanguage: queryLanguage,
      correctedCode: analysis.fixed_code || '',
    };
  }

  // Handle multilingual greetings
  const greetings = {
    te: { words: ['ఎలా', 'ఏమిటి', 'నమస్కారం', 'హలో'], response: 'నమస్కారం! నేను మీ కోడింగ్ ట్యూటర్‌ని. Python, JavaScript, C++, Java, React, SQL, HTML/CSS వంటి భాషలలో మీకు సహాయం చేయగలను. మీకు ఏదైనా సందేహాలు ఉంటే అడగండి!' },
    ta: { words: ['எப்படி', 'என்ன', 'வணக்கம்', 'ஹலோ'], response: 'வணக்கம்! நான் உங்கள் குறியீட்டு வழிகாட்டி. Python, JavaScript, C++, Java, React, SQL, HTML/CSS போன்ற மொழிகளில் உதவ முடியும். உங்கள் சந்தேகங்களைக் கேளுங்கள்!' },
    hi: { words: ['कैसे', 'क्या', 'नमस्ते', 'हैलो', 'हैलो'], response: 'नमस्ते! मैं आपका कोडिंग ट्यूटर हूं। Python, JavaScript, C++, Java, React, SQL, HTML/CSS जैसी भाषाओं में मदद कर सकता हूं। अपने सवाल पूछें!' },
    ml: { words: ['എങ്ങനെ', 'എന്താണ്', 'ഹലോ', 'നമസ്കാരം'], response: 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ കോഡിംഗ് ട്യൂട്ടർ ആണ്. Python, JavaScript, C++, Java, React, SQL, HTML/CSS പോലുള്ള ഭാഷകളിൽ സഹായിക്കാം. നിങ്ങളുടെ ചോദ്യങ്ങൾ ചോദിക്കൂ!' },
    kn: { words: ['ಹೇಗೆ', 'ಏನು', 'ನಮಸ್ಕಾರ', 'ಹಲೋ'], response: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕೋಡಿಂಗ್ ಟ್ಯೂಟರ್. Python, JavaScript, C++, Java, React, SQL, HTML/CSS ನಂತಹ ಭಾಷೆಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಹುದು. ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ!' },
    pa: { words: ['ਕਿਵੇਂ', 'ਕੀ', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ਹੈਲੋ'], response: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਕੋਡਿੰਗ ਟਿਊਟਰ ਹਾਂ। Python, JavaScript, C++, Java, React, SQL, HTML/CSS ਵਰਗੀਆਂ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਆਪਣੇ ਸਵਾਲ ਪੁੱਛੋ!' },
    bn: { words: ['কিভাবে', 'কী', 'নমস্কার', 'হ্যালো'], response: 'নমস্কার! আমি আপনার কোডিং টিউটর। Python, JavaScript, C++, Java, React, SQL, HTML/CSS এর মতো ভাষায় সাহায্য করতে পারি। আপনার প্রশ্ন জিজ্ঞাসা করুন!' },
  };

  // Check for greetings in detected language
  if (queryLanguage !== 'en' && greetings[queryLanguage]) {
    const greeting = greetings[queryLanguage];
    if (greeting.words.some(word => message.includes(word))) {
      return {
        response: greeting.response,
        detectedLanguage: queryLanguage,
        correctedCode: '',
      };
    }
  }

  // Conceptual question handlers
  // Error/Bug related
  if (lowerMessage.includes('error') || lowerMessage.includes('bug') || lowerMessage.includes('not working')) {
    return {
      response: `I'd be happy to help you fix that error! 🐛\n\n**To give you the best help, please share:**\n1. The error message you're seeing\n2. The code that's causing the issue\n3. What you expected to happen\n\n**Common debugging tips:**\n• Check for typos in variable names\n• Make sure all brackets/parentheses are closed\n• Look at the line number in the error message\n• Read the error message carefully - it usually tells you what's wrong!\n• Check if all variables are initialized before use\n\n**Example:**\n\`\`\`python\n# Error: NameError\nprint(x)  # x is not defined\n\n# Fixed:\nx = 5\nprint(x)  # Works!\n\`\`\`\n\nFeel free to paste your code and I'll help you debug it step by step!`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // Loops
  if (lowerMessage.includes('loop') || lowerMessage.includes('for loop') || lowerMessage.includes('while loop')) {
    return {
      response: `Great question about loops! 🔄\n\n**What is a loop?**\nA loop is like telling your program to repeat something multiple times. Think of it like doing homework problems - instead of writing the same steps for each problem, you use a pattern.\n\n**Types of loops:**\n\n**1. For loop** - When you know how many times to repeat\n\`\`\`python\nfor i in range(5):\n    print(i)  # Prints 0,1,2,3,4\n\`\`\`\n\n\`\`\`javascript\nfor (let i = 0; i < 5; i++) {\n    console.log(i);  // Prints 0,1,2,3,4\n}\n\`\`\`\n\n**2. While loop** - When you repeat until a condition is met\n\`\`\`python\ncount = 0\nwhile count < 5:\n    print(count)\n    count += 1\n\`\`\`\n\n**Tip:** Always make sure your loop has a way to stop, or it will run forever (infinite loop)! 🔁\n\nNeed help with a specific loop? Share your code!`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // Functions
  if (lowerMessage.includes('function') || lowerMessage.includes('def ') || lowerMessage.includes('method')) {
    return {
      response: `Functions are one of the most important concepts in programming! 📦\n\n**What is a function?**\nA function is like a recipe - you write instructions once, then use them many times by just calling the function name.\n\n**Why use functions?**\n✅ Avoid repeating the same code\n✅ Make code easier to read and organize\n✅ Fix bugs in one place instead of many\n✅ Share code with others easily\n\n**Example in Python:**\n\`\`\`python\ndef greet(name):\n    message = f"Hello, {name}!"\n    return message\n\n# Use the function\nresult = greet("Student")\nprint(result)  # Output: Hello, Student!\n\`\`\`\n\n**Example in JavaScript:**\n\`\`\`javascript\nfunction greet(name) {\n    return \`Hello, \${name}!\`;\n}\n\n// Use the function\nconst result = greet("Student");\nconsole.log(result);  // Output: Hello, Student!\n\`\`\`\n\n**Key parts:**\n• **def/function** - keyword to define a function\n• **name** - what you call your function\n• **parameters** - inputs (like "name" above)\n• **return** - output you get back\n\nTry creating your own function! What would you like it to do?`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // Arrays/Lists
  if (lowerMessage.includes('array') || lowerMessage.includes('list') || lowerMessage.includes('[]')) {
    return {
      response: `Arrays (or Lists) are containers that hold multiple values! 📋\n\n**What is an array?**\nThink of it like a shopping list - you can add items, remove items, and access items by their position.\n\n**Example in Python:**\n\`\`\`python\n# Create a list\nfruits = ["apple", "banana", "orange"]\n\n# Access elements\nprint(fruits[0])  # apple (first item)\nprint(fruits[1])  # banana (second item)\n\n# Add items\nfruits.append("grape")\n\n# Loop through\nfor fruit in fruits:\n    print(fruit)\n\`\`\`\n\n**Example in JavaScript:**\n\`\`\`javascript\n// Create an array\nconst fruits = ["apple", "banana", "orange"];\n\n// Access elements\nconsole.log(fruits[0]);  // apple (first item, index starts at 0)\n\n// Add items\nfruits.push("grape");\n\n// Loop through\nfruits.forEach(fruit => console.log(fruit));\n\`\`\`\n\n**Remember:** Array indices start at 0, not 1! Need help with a specific array operation?`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // Variables
  if (lowerMessage.includes('variable') || lowerMessage.includes('var ') || lowerMessage.includes('let ') || lowerMessage.includes('const ')) {
    return {
      response: `Variables are like labeled boxes that store values! 📦\n\n**What is a variable?**\nA variable is a name you give to a value so you can use it later. Like labeling a box with "apples" - you know what's inside without looking.\n\n**Example:**\n\`\`\`python\n# Create a variable\nname = "Alice"\nage = 25\nis_student = True\n\n# Use the variable\nprint(f"{name} is {age} years old")\n\`\`\`\n\n\`\`\`javascript\n// Create variables\nconst name = "Alice";  // const = cannot change\nlet age = 25;          // let = can change\n\n// Use the variable\nconsole.log(\`\${name} is \${age} years old\`);\n\`\`\`\n\n**Best practices:**\n• Use descriptive names (like \`userAge\` instead of \`x\`)\n• Initialize variables before using them\n• Choose the right type (const vs let vs var in JS)\n\nWhat would you like to know about variables?`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // React-specific questions
  if (lowerMessage.includes('react') || lowerMessage.includes('component') || lowerMessage.includes('jsx')) {
    return {
      response: `React is a JavaScript library for building user interfaces! ⚛️\n\n**What is React?**\nReact lets you build websites using reusable pieces called "components". Think of components like LEGO blocks - you build small pieces and combine them to make bigger things.\n\n**Basic Component:**\n\`\`\`jsx\nfunction Welcome({ name }) {\n  return <h1>Hello, {name}!</h1>;\n}\n\n// Use it\n<Welcome name="Student" />\n\`\`\`\n\n**Key Concepts:**\n• **Components** - Reusable UI pieces\n• **Props** - Data passed to components\n• **State** - Data that can change over time\n• **JSX** - HTML-like syntax in JavaScript\n\n**Common Tips:**\n• Use \`className\` instead of \`class\` in JSX\n• Always provide \`key\` prop in lists\n• Start component names with capital letter\n\nNeed help with a specific React concept?`,
      detectedLanguage: queryLanguage,
      correctedCode: '',
    };
  }

  // Default helpful response
  const defaultResponses = {
    te: 'నమస్కారం! నేను మీ AI కోడింగ్ ట్యూటర్. ప్రోగ్రామింగ్ కాన్సెప్ట్‌లు, కోడ్ ఎర్రర్‌లు, డీబగ్‌గింగ్, లాజిక్ బిల్డింగ్ లో మీకు సహాయం చేయగలను. Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS మొదలైన వాటిలో సహాయం చేయగలను. మీ ప్రశ్నలు అడగండి!',
    ta: 'வணக்கம்! நான் உங்கள் AI குறியீட்டு வழிகாட்டி. நிரலாக்க கருத்துகள், குறியீட்டு பிழைகள், பிழைதிருத்தம், தர்க்க கட்டுமானம் ஆகியவற்றில் உதவ முடியும். Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS போன்றவற்றில் உதவ முடியும். உங்கள் கேள்விகளைக் கேளுங்கள்!',
    hi: 'नमस्ते! मैं आपका AI कोडिंग ट्यूटर हूं। प्रोग्रामिंग अवधारणाओं, कोड त्रुटियों, डिबगिंग, लॉजिक बिल्डिंग में मदद कर सकता हूं। Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS आदि में मदद कर सकता हूं। अपने प्रश्न पूछें!',
    ml: 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ AI കോഡിംഗ് ട്യൂട്ടർ ആണ്. പ്രോഗ്രാമിംഗ് ആശയങ്ങൾ, കോഡ് പിശകുകൾ, ഡീബഗ്ഗിംഗ്, ലോജിക് ബിൽഡിംഗ് എന്നിവയിൽ സഹായിക്കാം. Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS തുടങ്ങിയവയിൽ സഹായിക്കാം. നിങ്ങളുടെ ചോദ്യങ്ങൾ ചോദിക്കൂ!',
    kn: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ AI ಕೋಡಿಂಗ್ ಟ್ಯೂಟರ್. ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಕಲ್ಪನೆಗಳು, ಕೋಡ್ ದೋಷಗಳು, ಡೀಬಗ್ಗಿಂಗ್, ಲಾಜಿಕ್ ಬಿಲ್ಡಿಂಗ್‌ನಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಹುದು. Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS ಮೊದಲಾದವುಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಹುದು. ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ!',
    pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ AI ਕੋਡਿੰਗ ਟਿਊਟਰ ਹਾਂ। ਪ੍ਰੋਗਰਾਮਿੰਗ ਸੰਕਲਪਾਂ, ਕੋਡ ਗਲਤੀਆਂ, ਡੀਬਗਿੰਗ, ਲਾਜਿਕ ਬਿਲਡਿੰਗ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS ਵਰਗੀਆਂ ਚੀਜ਼ਾਂ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਆਪਣੇ ਸਵਾਲ ਪੁੱਛੋ!',
    bn: 'নমস্কার! আমি আপনার AI কোডিং টিউটর। প্রোগ্রামিং ধারণা, কোড ত্রুটি, ডিবাগিং, লজিক বিল্ডিং এ সাহায্য করতে পারি। Python, JavaScript, React, Node.js, MongoDB, SQL, HTML/CSS ইত্যাদিতে সাহায্য করতে পারি। আপনার প্রশ্ন জিজ্ঞাসা করুন!',
    en: `Hello! I'm CodeMentor.AI, your advanced AI coding assistant! 🚀\n\nI can help you with:\n• **Programming concepts** - Loops, functions, arrays, objects, and more\n• **Code errors** - Syntax errors, logical errors, runtime errors\n• **Debugging** - Step-by-step problem solving\n• **Logic building** - How to approach problems\n• **Frameworks** - React, Node.js, MongoDB, Express, etc.\n• **Algorithms & Data Structures** - Arrays, trees, sorting, searching\n\n**Supported languages:**\nPython • JavaScript • Java • C/C++ • React • SQL • HTML/CSS\n\n**I also speak:**\nEnglish • తెలుగు • தமிழ் • हिंदी • മലയാളം • ಕನ್ನಡ • ਪੰਜਾਬੀ • বাংলা\n\n**How to use:**\n1. Ask conceptual questions: "What is a loop?"\n2. Share code for debugging: Paste your code and I'll find errors\n3. Ask in any language: I understand multiple languages!\n\nWhat would you like to learn today? 💡`,
  };

  return {
    response: defaultResponses[queryLanguage] || defaultResponses.en,
    detectedLanguage: queryLanguage,
    correctedCode: '',
  };
};

// @route   POST /api/chat/message
// @desc    Send a chat message and get AI response
// @access  Public
exports.sendMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    // Validation
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        error: 'Message is required' 
      });
    }

    const userQuestion = message.trim();
    const timestamp = new Date();

    // Generate response
    const { response, detectedLanguage, correctedCode } = await generateChatResponse(userQuestion);

    // Save to database with structured format
    const chatMessage = new ChatMessage({
      userQuestion,
      response,
      detectedLanguage,
      correctedCode: correctedCode || '',
      timestamp,
      conversationId: conversationId || '',
      // Backward compatibility
      message: userQuestion,
    });

    await chatMessage.save();

    // Return structured JSON response as per specifications
    const structuredResponse = {
      userQuestion,
      detectedLanguage,
      response,
      correctedCode: correctedCode || undefined,
      timestamp: timestamp.toISOString(),
    };

    res.json({
      success: true,
      data: structuredResponse,
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process chat message',
      message: error.message 
    });
  }
};

// @route   GET /api/chat/history
// @desc    Get chat message history
// @access  Public
exports.getHistory = async (req, res) => {
  try {
    const conversationId = req.query.conversationId;
    const limit = parseInt(req.query.limit) || 50;

    const query = conversationId ? { conversationId } : {};

    const messages = await ChatMessage.find(query)
      .sort({ timestamp: -1 })
      .limit(limit);

    // Format response in structured JSON format
    const formattedMessages = messages.reverse().map(msg => ({
      userQuestion: msg.userQuestion || msg.message,
      detectedLanguage: msg.detectedLanguage,
      response: msg.response,
      correctedCode: msg.correctedCode || undefined,
      timestamp: msg.timestamp.toISOString(),
    }));

    res.json({
      success: true,
      count: formattedMessages.length,
      data: formattedMessages,
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch chat history',
      message: error.message 
    });
  }
};
