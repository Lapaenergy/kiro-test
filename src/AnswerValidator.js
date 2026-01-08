/**
 * AnswerValidator - Validates user answers
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */
class AnswerValidator {
  /**
   * Validate if input is numeric (Req 3.4)
   */
  static isNumeric(value) {
    if (value === null || value === undefined || value === '') {
      return false;
    }
    const trimmed = String(value).trim();
    if (trimmed === '') {
      return false;
    }
    const num = Number(trimmed);
    return !isNaN(num) && isFinite(num);
  }

  /**
   * Parse numeric input
   */
  static parseAnswer(value) {
    if (!this.isNumeric(value)) {
      return null;
    }
    return parseInt(String(value).trim(), 10);
  }

  /**
   * Validate answer against problem (Req 3.1)
   * Returns validation result with feedback
   */
  static validate(problem, userAnswer) {
    // Check for empty/whitespace input (Req 3.5)
    if (userAnswer === null || userAnswer === undefined || String(userAnswer).trim() === '') {
      return {
        isValid: false,
        isCorrect: false,
        userAnswer: null,
        correctAnswer: problem.answer,
        feedback: 'Please enter a number!',
        feedbackType: 'warning'
      };
    }

    // Check for non-numeric input (Req 3.4, 3.5)
    if (!this.isNumeric(userAnswer)) {
      return {
        isValid: false,
        isCorrect: false,
        userAnswer: userAnswer,
        correctAnswer: problem.answer,
        feedback: 'Please enter a valid number!',
        feedbackType: 'warning'
      };
    }

    const parsedAnswer = this.parseAnswer(userAnswer);
    const isCorrect = parsedAnswer === problem.answer;

    // Correct answer (Req 3.2)
    if (isCorrect) {
      return {
        isValid: true,
        isCorrect: true,
        userAnswer: parsedAnswer,
        correctAnswer: problem.answer,
        feedback: 'Excellent! Well done!',
        feedbackType: 'success'
      };
    }

    // Incorrect answer (Req 3.3)
    return {
      isValid: true,
      isCorrect: false,
      userAnswer: parsedAnswer,
      correctAnswer: problem.answer,
      feedback: `Not quite. The answer is ${problem.answer}`,
      feedbackType: 'error'
    };
  }

  /**
   * Generate feedback message based on result
   */
  static getFeedbackMessage(result) {
    return {
      message: result.feedback,
      type: result.feedbackType,
      showCorrectAnswer: !result.isCorrect && result.isValid
    };
  }

  /**
   * Get encouraging messages for correct answers
   */
  static getEncouragingMessage() {
    const messages = [
      'Excellent! Well done!',
      'Great job!',
      'Perfect!',
      'You got it!',
      'Awesome!',
      'Fantastic!',
      'Keep it up!',
      'Brilliant!'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AnswerValidator };
}