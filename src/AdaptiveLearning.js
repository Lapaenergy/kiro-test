/**
 * AdaptiveLearningSystem class - Implements intelligent problem selection
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5
 */
class AdaptiveLearningSystem {
  static STORAGE_KEY = 'mathGame_adaptiveLearning';
  static MASTERY_THRESHOLD = 2; // Consecutive correct answers needed for mastery
  static PRACTICE_PRIORITY = 0.7; // 70% chance to select from practice areas

  constructor() {
    this.problemTypeStats = this.loadStats() || {};
  }

  /**
   * Get problem type identifier from a problem
   * @param {Object} problem - Problem object with operation and operands
   * @returns {string} Problem type identifier
   */
  static getProblemType(problem) {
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
   * Initialize stats for a problem type if not exists
   * @param {string} problemType - Problem type identifier
   */
  initProblemType(problemType) {
    if (!this.problemTypeStats[problemType]) {
      this.problemTypeStats[problemType] = {
        totalAttempts: 0,
        correctAttempts: 0,
        consecutiveCorrect: 0,
        needsPractice: false,
        lastAttemptTime: null
      };
    }
  }

  /**
   * Record a problem attempt and update stats (Req 7.1, 7.3)
   * @param {Object} problem - The problem that was attempted
   * @param {boolean} isCorrect - Whether the answer was correct
   */
  recordAttempt(problem, isCorrect) {
    const problemType = AdaptiveLearningSystem.getProblemType(problem);
    this.initProblemType(problemType);
    
    const stats = this.problemTypeStats[problemType];
    stats.totalAttempts++;
    stats.lastAttemptTime = Date.now();
    
    if (isCorrect) {
      stats.correctAttempts++;
      stats.consecutiveCorrect++;
      
      // Check for mastery (Req 7.3)
      if (stats.consecutiveCorrect >= AdaptiveLearningSystem.MASTERY_THRESHOLD) {
        stats.needsPractice = false;
      }
    } else {
      // Mark for practice on incorrect answer (Req 7.1)
      stats.consecutiveCorrect = 0;
      stats.needsPractice = true;
    }
    
    this.saveStats();
  }

  /**
   * Mark a problem type for additional practice (Req 7.1)
   * @param {string} problemType - Problem type identifier
   */
  markProblemTypeForPractice(problemType) {
    this.initProblemType(problemType);
    this.problemTypeStats[problemType].needsPractice = true;
    this.problemTypeStats[problemType].consecutiveCorrect = 0;
    this.saveStats();
  }

  /**
   * Check if a problem type is mastered (Req 7.3)
   * @param {string} problemType - Problem type identifier
   * @returns {boolean} True if mastered
   */
  checkMasteryStatus(problemType) {
    if (!this.problemTypeStats[problemType]) {
      return false;
    }
    return !this.problemTypeStats[problemType].needsPractice && 
           this.problemTypeStats[problemType].consecutiveCorrect >= AdaptiveLearningSystem.MASTERY_THRESHOLD;
  }

  /**
   * Get all problem types that need practice (Req 7.1, 7.4)
   * @returns {string[]} Array of problem types needing practice
   */
  getPracticeAreas() {
    return Object.entries(this.problemTypeStats)
      .filter(([_, stats]) => stats.needsPractice)
      .map(([type, _]) => type);
  }

  /**
   * Get all mastered problem types
   * @returns {string[]} Array of mastered problem types
   */
  getMasteredTypes() {
    return Object.entries(this.problemTypeStats)
      .filter(([_, stats]) => !stats.needsPractice && stats.consecutiveCorrect >= AdaptiveLearningSystem.MASTERY_THRESHOLD)
      .map(([type, _]) => type);
  }

  /**
   * Get stats for a specific problem type (Req 7.4)
   * @param {string} problemType - Problem type identifier
   * @returns {Object|null} Stats for the problem type
   */
  getStats(problemType) {
    return this.problemTypeStats[problemType] || null;
  }

  /**
   * Get all stats (Req 7.4)
   * @returns {Object} All problem type stats
   */
  getAllStats() {
    return { ...this.problemTypeStats };
  }

  /**
   * Get stats separated by operation type (Req 7.4)
   * @returns {Object} Stats grouped by multiplication and division
   */
  getStatsByOperation() {
    const result = {
      multiplication: {},
      division: {}
    };
    
    for (const [type, stats] of Object.entries(this.problemTypeStats)) {
      if (type.startsWith('mult_')) {
        result.multiplication[type] = { ...stats };
      } else if (type.startsWith('div_')) {
        result.division[type] = { ...stats };
      }
    }
    
    return result;
  }

  /**
   * Select next problem type based on adaptive learning (Req 7.2, 7.5)
   * @param {string[]} availableTypes - Array of available problem types
   * @returns {string} Selected problem type
   */
  selectNextProblemType(availableTypes) {
    if (!availableTypes || availableTypes.length === 0) {
      return null;
    }
    
    // Get practice areas that are available
    const practiceAreas = this.getPracticeAreas();
    const availablePracticeAreas = availableTypes.filter(type => practiceAreas.includes(type));
    
    // If there are practice areas available, prioritize them (Req 7.2, 7.5)
    if (availablePracticeAreas.length > 0) {
      // 70% chance to select from practice areas
      if (Math.random() < AdaptiveLearningSystem.PRACTICE_PRIORITY) {
        return availablePracticeAreas[Math.floor(Math.random() * availablePracticeAreas.length)];
      }
    }
    
    // Otherwise, select randomly from all available types
    return availableTypes[Math.floor(Math.random() * availableTypes.length)];
  }

  /**
   * Calculate accuracy for a problem type
   * @param {string} problemType - Problem type identifier
   * @returns {number} Accuracy as a percentage (0-100)
   */
  getAccuracy(problemType) {
    const stats = this.problemTypeStats[problemType];
    if (!stats || stats.totalAttempts === 0) {
      return 0;
    }
    return (stats.correctAttempts / stats.totalAttempts) * 100;
  }

  /**
   * Get overall accuracy across all problem types
   * @returns {number} Overall accuracy as a percentage
   */
  getOverallAccuracy() {
    let totalAttempts = 0;
    let totalCorrect = 0;
    
    for (const stats of Object.values(this.problemTypeStats)) {
      totalAttempts += stats.totalAttempts;
      totalCorrect += stats.correctAttempts;
    }
    
    if (totalAttempts === 0) return 0;
    return (totalCorrect / totalAttempts) * 100;
  }

  /**
   * Reset consecutive correct counter for a problem type
   * @param {string} problemType - Problem type identifier
   */
  resetMasteryCounter(problemType) {
    if (this.problemTypeStats[problemType]) {
      this.problemTypeStats[problemType].consecutiveCorrect = 0;
      this.saveStats();
    }
  }

  /**
   * Record consecutive correct answers for a problem type
   * @param {string} problemType - Problem type identifier
   */
  recordConsecutiveCorrect(problemType) {
    this.initProblemType(problemType);
    this.problemTypeStats[problemType].consecutiveCorrect++;
    
    if (this.problemTypeStats[problemType].consecutiveCorrect >= AdaptiveLearningSystem.MASTERY_THRESHOLD) {
      this.problemTypeStats[problemType].needsPractice = false;
    }
    
    this.saveStats();
  }

  /**
   * Save stats to localStorage (Req 6.1)
   */
  saveStats() {
    try {
      localStorage.setItem(
        AdaptiveLearningSystem.STORAGE_KEY, 
        JSON.stringify(this.problemTypeStats)
      );
    } catch (error) {
      console.error('Failed to save adaptive learning stats:', error);
    }
  }

  /**
   * Load stats from localStorage (Req 6.3)
   * @returns {Object|null} Loaded stats or null
   */
  loadStats() {
    try {
      const stored = localStorage.getItem(AdaptiveLearningSystem.STORAGE_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to load adaptive learning stats:', error);
      return null;
    }
  }

  /**
   * Reset all adaptive learning data
   */
  reset() {
    this.problemTypeStats = {};
    this.saveStats();
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AdaptiveLearningSystem };
}
