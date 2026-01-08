/**
 * Problem class - Represents a math problem
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */
class Problem {
  constructor(operand1, operand2, operation) {
    this.operand1 = operand1;
    this.operand2 = operand2;
    this.operation = operation; // 'multiplication' or 'division'
    this.answer = this.calculateAnswer();
    this.problemType = this.generateProblemType();
    this.timestamp = Date.now();
  }

  /**
   * Calculate the correct answer based on operation
   */
  calculateAnswer() {
    if (this.operation === 'multiplication') {
      return this.operand1 * this.operand2;
    } else if (this.operation === 'division') {
      return Math.floor(this.operand1 / this.operand2);
    }
    throw new Error(`Unknown operation: ${this.operation}`);
  }

  /**
   * Generate problem type identifier for tracking
   * e.g., "mult_1digit_1digit", "div_2digit_1digit"
   */
  generateProblemType() {
    const prefix = this.operation === 'multiplication' ? 'mult' : 'div';
    const digits1 = this.operand1.toString().length === 1 ? '1digit' : '2digit';
    const digits2 = this.operand2.toString().length === 1 ? '1digit' : '2digit';
    return `${prefix}_${digits1}_${digits2}`;
  }

  /**
   * Format problem for display (Req 1.5)
   */
  toString() {
    const operator = this.operation === 'multiplication' ? '×' : '÷';
    return `${this.operand1} ${operator} ${this.operand2} = ?`;
  }

  /**
   * Validate a user's answer (Req 3.1)
   */
  validateAnswer(userAnswer) {
    const parsed = parseInt(userAnswer, 10);
    if (isNaN(parsed)) {
      return { isValid: false, isCorrect: false, message: 'Please enter a valid number' };
    }
    const isCorrect = parsed === this.answer;
    return {
      isValid: true,
      isCorrect,
      message: isCorrect ? 'Correct!' : `Incorrect. The answer is ${this.answer}`
    };
  }
}

/**
 * ProblemGenerator - Generates math problems based on settings
 * Requirements: 1.1, 1.2, 1.3, 1.4
 */
class ProblemGenerator {
  constructor(settings) {
    this.settings = settings || {
      multiplication: { maxOperand1: 10, maxOperand2: 10 },
      division: { maxDividend: 100, maxDivisor: 10 }
    };
  }

  /**
   * Update settings
   */
  updateSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  /**
   * Generate a multiplication problem (Req 1.1, 1.4)
   */
  generateMultiplication() {
    const { maxOperand1, maxOperand2 } = this.settings.multiplication;
    const op1 = Math.floor(Math.random() * maxOperand1) + 1;
    const op2 = Math.floor(Math.random() * maxOperand2) + 1;
    return new Problem(op1, op2, 'multiplication');
  }

  /**
   * Generate a division problem with whole number quotient (Req 1.2, 1.3, 1.4)
   */
  generateDivision() {
    const { maxDividend, maxDivisor } = this.settings.division;
    // Ensure whole number quotient by generating divisor and quotient first
    const divisor = Math.floor(Math.random() * maxDivisor) + 1;
    const maxQuotient = Math.floor(maxDividend / divisor);
    const quotient = Math.floor(Math.random() * Math.max(1, maxQuotient)) + 1;
    const dividend = divisor * quotient;
    
    // Ensure dividend doesn't exceed max
    if (dividend > maxDividend) {
      return this.generateDivision(); // Retry
    }
    
    return new Problem(dividend, divisor, 'division');
  }

  /**
   * Generate a random problem (either multiplication or division)
   */
  generateRandom() {
    return Math.random() < 0.5 ? this.generateMultiplication() : this.generateDivision();
  }

  /**
   * Generate a problem of specific type
   */
  generate(operation) {
    if (operation === 'multiplication') {
      return this.generateMultiplication();
    } else if (operation === 'division') {
      return this.generateDivision();
    }
    return this.generateRandom();
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Problem, ProblemGenerator };
}