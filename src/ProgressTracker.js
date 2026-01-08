/**
 * ProgressTracker class - Records and manages performance data
 * Requirements: 4.1, 4.2, 6.1, 6.3, 6.4
 */
class ProgressTracker {
  static STORAGE_KEY = 'mathGame_progress';

  constructor() {
    this.sessions = [];
    this.currentSession = null;
    this.loadProgress();
  }

  /**
   * Start a new session (Req 5.1)
   * @returns {Object} New session object
   */
  startSession() {
    this.currentSession = {
      id: this.generateSessionId(),
      startTime: Date.now(),
      endTime: null,
      problems: [],
      totalCorrect: 0,
      totalAttempts: 0,
      duration: 0
    };
    return this.currentSession;
  }

  /**
   * Generate unique session ID
   * @returns {string} Unique session ID
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Record a problem attempt (Req 4.1, 4.2, 6.1)
   * @param {Object} problem - The problem attempted
   * @param {number} userAnswer - User's answer
   * @param {number} responseTime - Time taken in milliseconds
   * @param {boolean} isCorrect - Whether answer was correct
   */
  recordProblemAttempt(problem, userAnswer, responseTime, isCorrect) {
    if (!this.currentSession) {
      this.startSession();
    }

    const attempt = {
      problem: {
        operand1: problem.operand1,
        operand2: problem.operand2,
        operation: problem.operation,
        answer: problem.answer
      },
      userAnswer,
      responseTime,
      isCorrect,
      timestamp: Date.now()
    };

    this.currentSession.problems.push(attempt);
    this.currentSession.totalAttempts++;
    
    if (isCorrect) {
      this.currentSession.totalCorrect++;
    }

    // Persist immediately (Req 6.1)
    this.saveProgress();
  }

  /**
   * End current session and save (Req 5.3, 5.4)
   * @returns {Object} Session summary
   */
  endSession() {
    if (!this.currentSession) {
      return null;
    }

    this.currentSession.endTime = Date.now();
    this.currentSession.duration = this.currentSession.endTime - this.currentSession.startTime;
    
    // Calculate session stats
    const summary = this.getSessionSummary(this.currentSession);
    
    // Add to sessions history
    this.sessions.push({ ...this.currentSession });
    
    // Save and clear current session
    this.saveProgress();
    const completedSession = this.currentSession;
    this.currentSession = null;
    
    return { session: completedSession, summary };
  }

  /**
   * Get session summary (Req 5.5)
   * @param {Object} session - Session to summarize
   * @returns {Object} Session summary
   */
  getSessionSummary(session) {
    const totalAttempts = session.totalAttempts || 0;
    const totalCorrect = session.totalCorrect || 0;
    const accuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;
    
    const responseTimes = session.problems.map(p => p.responseTime);
    const avgResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 0;

    return {
      sessionId: session.id,
      totalProblems: totalAttempts,
      correctAnswers: totalCorrect,
      incorrectAnswers: totalAttempts - totalCorrect,
      accuracy: Math.round(accuracy * 10) / 10,
      averageResponseTime: Math.round(avgResponseTime),
      duration: session.duration || 0,
      startTime: session.startTime,
      endTime: session.endTime
    };
  }

  /**
   * Get current session
   * @returns {Object|null} Current session
   */
  getCurrentSession() {
    return this.currentSession;
  }

  /**
   * Get all session history (Req 6.4)
   * @returns {Array} Array of sessions
   */
  getSessionHistory() {
    return [...this.sessions];
  }

  /**
   * Get accuracy by problem type (Req 4.1)
   * @returns {Object} Accuracy stats by problem type
   */
  getAccuracyByProblemType() {
    const stats = {};
    
    for (const session of this.sessions) {
      for (const attempt of session.problems) {
        const type = this.getProblemType(attempt.problem);
        
        if (!stats[type]) {
          stats[type] = { correct: 0, total: 0 };
        }
        
        stats[type].total++;
        if (attempt.isCorrect) {
          stats[type].correct++;
        }
      }
    }
    
    // Calculate percentages
    const result = {};
    for (const [type, data] of Object.entries(stats)) {
      result[type] = {
        accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0,
        correct: data.correct,
        total: data.total
      };
    }
    
    return result;
  }

  /**
   * Get response time stats (Req 4.2, 4.4)
   * @returns {Object} Response time statistics
   */
  getResponseTimeStats() {
    const byOperation = {
      multiplication: { times: [], count: 0 },
      division: { times: [], count: 0 }
    };
    
    for (const session of this.sessions) {
      for (const attempt of session.problems) {
        const op = attempt.problem.operation;
        if (byOperation[op]) {
          byOperation[op].times.push(attempt.responseTime);
          byOperation[op].count++;
        }
      }
    }
    
    const result = {};
    for (const [op, data] of Object.entries(byOperation)) {
      const avg = data.times.length > 0 
        ? data.times.reduce((a, b) => a + b, 0) / data.times.length 
        : 0;
      result[op] = {
        averageTime: Math.round(avg),
        problemCount: data.count,
        minTime: data.times.length > 0 ? Math.min(...data.times) : 0,
        maxTime: data.times.length > 0 ? Math.max(...data.times) : 0
      };
    }
    
    return result;
  }

  /**
   * Get problem type identifier
   * @param {Object} problem - Problem object
   * @returns {string} Problem type
   */
  getProblemType(problem) {
    const operation = problem.operation;
    if (operation === 'multiplication') {
      const digit1 = problem.operand1 >= 10 ? '2digit' : '1digit';
      const digit2 = problem.operand2 >= 10 ? '2digit' : '1digit';
      return `mult_${digit1}_${digit2}`;
    } else {
      const dividendDigits = problem.operand1 >= 100 ? '3digit' : (problem.operand1 >= 10 ? '2digit' : '1digit');
      const divisorDigits = problem.operand2 >= 10 ? '2digit' : '1digit';
      return `div_${dividendDigits}_${divisorDigits}`;
    }
  }

  /**
   * Get overall stats
   * @returns {Object} Overall statistics
   */
  getOverallStats() {
    let totalProblems = 0;
    let totalCorrect = 0;
    let totalTime = 0;
    
    for (const session of this.sessions) {
      totalProblems += session.totalAttempts;
      totalCorrect += session.totalCorrect;
      for (const attempt of session.problems) {
        totalTime += attempt.responseTime;
      }
    }
    
    return {
      totalSessions: this.sessions.length,
      totalProblems,
      totalCorrect,
      overallAccuracy: totalProblems > 0 ? (totalCorrect / totalProblems) * 100 : 0,
      averageResponseTime: totalProblems > 0 ? totalTime / totalProblems : 0
    };
  }

  /**
   * Save progress to localStorage (Req 6.1)
   */
  saveProgress() {
    try {
      const data = {
        sessions: this.sessions,
        currentSession: this.currentSession
      };
      localStorage.setItem(ProgressTracker.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  }

  /**
   * Load progress from localStorage (Req 6.3)
   */
  loadProgress() {
    try {
      const stored = localStorage.getItem(ProgressTracker.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        this.sessions = data.sessions || [];
        // Don't restore current session - start fresh
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
      this.sessions = [];
    }
  }

  /**
   * Clear all progress data
   */
  clearProgress() {
    this.sessions = [];
    this.currentSession = null;
    localStorage.removeItem(ProgressTracker.STORAGE_KEY);
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ProgressTracker };
}
