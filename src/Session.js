/**
 * Session class - Manages game sessions
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */
class Session {
  static AUTO_ADVANCE_DELAY = 1500; // ms delay before auto-advancing

  constructor(settings, progressTracker, adaptiveLearning, problemGenerator) {
    this.settings = settings;
    this.progressTracker = progressTracker;
    this.adaptiveLearning = adaptiveLearning;
    this.problemGenerator = problemGenerator;
    
    this.id = null;
    this.startTime = null;
    this.endTime = null;
    this.currentProblem = null;
    this.problemStartTime = null;
    this.problemIndex = 0;
    this.sessionLength = settings?.getSessionLength() || 10;
    this.isActive = false;
    this.results = [];
    
    // Timer tracking
    this.timerInterval = null;
    this.elapsedTime = 0;
    this.onTimerUpdate = null;
    this.onSessionEnd = null;
    this.onProblemComplete = null;
  }

  /**
   * Generate unique session ID
   * @returns {string} Unique session ID
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Start a new session (Req 5.1)
   * @returns {Object} Session info
   */
  start() {
    this.id = this.generateSessionId();
    this.startTime = Date.now();
    this.endTime = null;
    this.problemIndex = 0;
    this.results = [];
    this.isActive = true;
    this.elapsedTime = 0;
    
    // Start progress tracking
    if (this.progressTracker) {
      this.progressTracker.startSession();
    }
    
    // Start timer (Req 5.4)
    this.startTimer();
    
    // Generate first problem
    this.nextProblem();
    
    return {
      id: this.id,
      startTime: this.startTime,
      sessionLength: this.sessionLength,
      currentProblem: this.currentProblem
    };
  }

  /**
   * Start session timer (Req 5.4)
   */
  startTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    
    this.timerInterval = setInterval(() => {
      this.elapsedTime = Date.now() - this.startTime;
      if (this.onTimerUpdate) {
        this.onTimerUpdate(this.elapsedTime);
      }
    }, 1000);
  }

  /**
   * Stop session timer
   */
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /**
   * Get formatted elapsed time (Req 5.4)
   * @returns {string} Formatted time (MM:SS)
   */
  getFormattedTime() {
    const totalSeconds = Math.floor(this.elapsedTime / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Get elapsed time in milliseconds
   * @returns {number} Elapsed time
   */
  getElapsedTime() {
    return this.elapsedTime;
  }

  /**
   * Generate next problem (Req 5.2)
   * @returns {Object|null} Next problem or null if session complete
   */
  nextProblem() {
    if (!this.isActive || this.problemIndex >= this.sessionLength) {
      return null;
    }
    
    // Generate problem using adaptive learning if available
    let operation = Math.random() < 0.5 ? 'multiplication' : 'division';
    
    if (this.adaptiveLearning && this.problemGenerator) {
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit'];
      const selectedType = this.adaptiveLearning.selectNextProblemType(availableTypes);
      if (selectedType && selectedType.startsWith('div')) {
        operation = 'division';
      } else {
        operation = 'multiplication';
      }
    }
    
    // Generate problem
    if (this.problemGenerator) {
      this.currentProblem = this.problemGenerator.generate(operation);
    } else {
      // Fallback simple problem generation
      this.currentProblem = this.generateSimpleProblem(operation);
    }
    
    this.problemStartTime = Date.now();
    
    return this.currentProblem;
  }

  /**
   * Generate a simple problem (fallback)
   * @param {string} operation - 'multiplication' or 'division'
   * @returns {Object} Problem object
   */
  generateSimpleProblem(operation) {
    const maxValue = 10;
    
    if (operation === 'multiplication') {
      const operand1 = Math.floor(Math.random() * maxValue) + 1;
      const operand2 = Math.floor(Math.random() * maxValue) + 1;
      return {
        operand1,
        operand2,
        operation,
        answer: operand1 * operand2
      };
    } else {
      const divisor = Math.floor(Math.random() * maxValue) + 1;
      const quotient = Math.floor(Math.random() * maxValue) + 1;
      const dividend = divisor * quotient;
      return {
        operand1: dividend,
        operand2: divisor,
        operation,
        answer: quotient
      };
    }
  }

  /**
   * Submit answer for current problem
   * @param {number} answer - User's answer
   * @returns {Object} Result with isCorrect, correctAnswer, responseTime
   */
  submitAnswer(answer) {
    if (!this.isActive || !this.currentProblem) {
      return null;
    }
    
    const responseTime = Date.now() - this.problemStartTime;
    const isCorrect = answer === this.currentProblem.answer;
    
    const result = {
      problem: { ...this.currentProblem },
      userAnswer: answer,
      correctAnswer: this.currentProblem.answer,
      isCorrect,
      responseTime,
      problemIndex: this.problemIndex
    };
    
    this.results.push(result);
    
    // Record in progress tracker (Req 6.1)
    if (this.progressTracker) {
      this.progressTracker.recordProblemAttempt(
        this.currentProblem,
        answer,
        responseTime,
        isCorrect
      );
    }
    
    // Update adaptive learning
    if (this.adaptiveLearning) {
      this.adaptiveLearning.recordAttempt(this.currentProblem, isCorrect);
    }
    
    this.problemIndex++;
    
    // Notify problem complete
    if (this.onProblemComplete) {
      this.onProblemComplete(result);
    }
    
    // Check if session is complete (Req 5.3)
    if (this.problemIndex >= this.sessionLength) {
      // Auto-end session
      setTimeout(() => this.end(), Session.AUTO_ADVANCE_DELAY);
    }
    
    return result;
  }

  /**
   * Auto-advance to next problem (Req 5.2)
   * @param {Function} callback - Called when next problem is ready
   */
  autoAdvance(callback) {
    if (!this.isActive || this.problemIndex >= this.sessionLength) {
      return;
    }
    
    setTimeout(() => {
      const problem = this.nextProblem();
      if (callback) {
        callback(problem);
      }
    }, Session.AUTO_ADVANCE_DELAY);
  }

  /**
   * End session and save progress (Req 5.3, 5.5)
   * @returns {Object} Session summary
   */
  end() {
    if (!this.isActive) {
      return null;
    }
    
    this.isActive = false;
    this.endTime = Date.now();
    this.stopTimer();
    
    // End progress tracking session
    let progressSummary = null;
    if (this.progressTracker) {
      const result = this.progressTracker.endSession();
      progressSummary = result?.summary;
    }
    
    // Generate session summary (Req 5.5)
    const summary = this.generateSummary();
    
    // Notify session end
    if (this.onSessionEnd) {
      this.onSessionEnd(summary);
    }
    
    return summary;
  }

  /**
   * Generate session summary (Req 5.5)
   * @returns {Object} Session summary
   */
  generateSummary() {
    const totalProblems = this.results.length;
    const correctAnswers = this.results.filter(r => r.isCorrect).length;
    const incorrectAnswers = totalProblems - correctAnswers;
    const accuracy = totalProblems > 0 ? (correctAnswers / totalProblems) * 100 : 0;
    
    const responseTimes = this.results.map(r => r.responseTime);
    const avgResponseTime = responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;
    
    const duration = this.endTime ? this.endTime - this.startTime : this.elapsedTime;
    
    // Generate encouraging message based on performance
    let message = this.getEncouragingMessage(accuracy);
    
    return {
      sessionId: this.id,
      totalProblems,
      correctAnswers,
      incorrectAnswers,
      accuracy: Math.round(accuracy * 10) / 10,
      averageResponseTime: Math.round(avgResponseTime),
      duration,
      formattedDuration: this.formatDuration(duration),
      startTime: this.startTime,
      endTime: this.endTime,
      message,
      results: this.results
    };
  }

  /**
   * Get encouraging message based on accuracy (Req 5.5)
   * @param {number} accuracy - Accuracy percentage
   * @returns {string} Encouraging message
   */
  getEncouragingMessage(accuracy) {
    if (accuracy >= 90) {
      return "Outstanding! You're a math superstar! 🌟";
    } else if (accuracy >= 80) {
      return "Great job! Keep up the excellent work! 🎉";
    } else if (accuracy >= 70) {
      return "Good effort! You're making progress! 👍";
    } else if (accuracy >= 60) {
      return "Nice try! Practice makes perfect! 💪";
    } else {
      return "Keep practicing! You'll get better! 🚀";
    }
  }

  /**
   * Format duration in human-readable format
   * @param {number} ms - Duration in milliseconds
   * @returns {string} Formatted duration
   */
  formatDuration(ms) {
    if (!ms) return '0:00';
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  /**
   * Get current progress
   * @returns {Object} Progress info
   */
  getProgress() {
    return {
      current: this.problemIndex,
      total: this.sessionLength,
      correct: this.results.filter(r => r.isCorrect).length,
      incorrect: this.results.filter(r => !r.isCorrect).length
    };
  }

  /**
   * Check if session is active
   * @returns {boolean} True if active
   */
  isSessionActive() {
    return this.isActive;
  }

  /**
   * Get current problem
   * @returns {Object|null} Current problem
   */
  getCurrentProblem() {
    return this.currentProblem;
  }

  /**
   * Set callback for timer updates
   * @param {Function} callback - Timer update callback
   */
  setTimerCallback(callback) {
    this.onTimerUpdate = callback;
  }

  /**
   * Set callback for session end
   * @param {Function} callback - Session end callback
   */
  setSessionEndCallback(callback) {
    this.onSessionEnd = callback;
  }

  /**
   * Set callback for problem complete
   * @param {Function} callback - Problem complete callback
   */
  setProblemCompleteCallback(callback) {
    this.onProblemComplete = callback;
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Session };
}
