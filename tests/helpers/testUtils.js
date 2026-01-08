// Test utilities and helpers for Math Learning Game

/**
 * Generate a random multiplication problem within limits
 */
function generateMockMultiplicationProblem(maxOp1 = 10, maxOp2 = 10) {
  const op1 = Math.floor(Math.random() * maxOp1) + 1;
  const op2 = Math.floor(Math.random() * maxOp2) + 1;
  return {
    operand1: op1,
    operand2: op2,
    operation: 'multiplication',
    answer: op1 * op2,
    problemType: `mult_${op1 < 10 ? '1digit' : '2digit'}_${op2 < 10 ? '1digit' : '2digit'}`,
    timestamp: Date.now()
  };
}

/**
 * Generate a random division problem with whole number quotient
 */
function generateMockDivisionProblem(maxDividend = 100, maxDivisor = 10) {
  const divisor = Math.floor(Math.random() * maxDivisor) + 1;
  const quotient = Math.floor(Math.random() * 10) + 1;
  const dividend = Math.min(divisor * quotient, maxDividend);
  return {
    operand1: dividend,
    operand2: divisor,
    operation: 'division',
    answer: Math.floor(dividend / divisor),
    problemType: `div_${dividend < 10 ? '1digit' : '2digit'}_${divisor < 10 ? '1digit' : '2digit'}`,
    timestamp: Date.now()
  };
}

/**
 * Generate mock session data
 */
function generateMockSession(options = {}) {
  const defaults = {
    totalProblems: 10,
    correctCount: 7,
    startTime: Date.now() - 300000, // 5 minutes ago
    responseTimes: []
  };
  const config = { ...defaults, ...options };
  
  // Generate response times if not provided
  if (config.responseTimes.length === 0) {
    for (let i = 0; i < config.totalProblems; i++) {
      config.responseTimes.push(Math.random() * 5 + 1); // 1-6 seconds
    }
  }
  
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    startTime: config.startTime,
    endTime: Date.now(),
    problems: [],
    totalCorrect: config.correctCount,
    totalAttempts: config.totalProblems,
    averageResponseTime: config.responseTimes.reduce((a, b) => a + b, 0) / config.responseTimes.length,
    responseTimes: config.responseTimes
  };
}

/**
 * Generate mock settings
 */
function generateMockSettings(overrides = {}) {
  return {
    multiplication: {
      maxOperand1: overrides.multOp1 || 10,
      maxOperand2: overrides.multOp2 || 10
    },
    division: {
      maxDividend: overrides.dividend || 100,
      maxDivisor: overrides.divisor || 10
    },
    sessionLength: overrides.sessionLength || 10
  };
}

/**
 * Generate mock analytics data
 */
function generateMockAnalytics(sessionCount = 5) {
  const sessions = [];
  for (let i = 0; i < sessionCount; i++) {
    sessions.push({
      date: new Date(Date.now() - (sessionCount - i) * 86400000).toISOString().split('T')[0],
      accuracy: Math.floor(Math.random() * 30) + 70, // 70-100%
      problems: Math.floor(Math.random() * 20) + 10,
      avgResponseTime: Math.random() * 3 + 2 // 2-5 seconds
    });
  }
  return {
    sessions,
    responseTimesByOperation: {
      multiplication: { avg: 3.2, count: 65 },
      division: { avg: 4.1, count: 60 }
    },
    accuracyByProblemType: {
      'mult_1digit_1digit': 92,
      'mult_1digit_2digit': 78,
      'div_2digit_1digit': 88,
      'div_2digit_2digit': 65
    },
    overallStats: {
      totalProblems: 125,
      totalCorrect: 112,
      averageAccuracy: 90,
      averageResponseTime: 3.4
    }
  };
}

/**
 * Create a mock DOM element
 */
function createMockElement(tag, attributes = {}, content = '') {
  const element = document.createElement(tag);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
  element.innerHTML = content;
  return element;
}

/**
 * Setup mock app container
 */
function setupMockAppContainer() {
  document.body.innerHTML = '<div id="app"></div>';
  return document.getElementById('app');
}

module.exports = {
  generateMockMultiplicationProblem,
  generateMockDivisionProblem,
  generateMockSession,
  generateMockSettings,
  generateMockAnalytics,
  createMockElement,
  setupMockAppContainer
};