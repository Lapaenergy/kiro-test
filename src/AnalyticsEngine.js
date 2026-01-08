/**
 * AnalyticsEngine class - Processes and presents performance data
 * Requirements: 4.3, 4.4, 4.5, 4.6
 */
class AnalyticsEngine {
  static WEAK_AREA_THRESHOLD = 80; // Below 80% accuracy is considered weak

  constructor(progressTracker) {
    this.progressTracker = progressTracker;
  }

  /**
   * Calculate accuracy trends over sessions (Req 4.3)
   * @returns {Object} Trend data
   */
  calculateAccuracyTrends() {
    const sessions = this.progressTracker.getSessionHistory();
    
    if (sessions.length === 0) {
      return { trend: 'none', data: [], improvement: 0 };
    }

    const accuracyData = sessions.map((session, index) => {
      const accuracy = session.totalAttempts > 0 
        ? (session.totalCorrect / session.totalAttempts) * 100 
        : 0;
      return {
        sessionIndex: index + 1,
        sessionId: session.id,
        accuracy: Math.round(accuracy * 10) / 10,
        date: new Date(session.startTime).toLocaleDateString(),
        timestamp: session.startTime
      };
    });

    // Calculate trend
    let trend = 'stable';
    let improvement = 0;
    
    if (accuracyData.length >= 2) {
      const recentAccuracy = accuracyData.slice(-3).map(d => d.accuracy);
      const earlierAccuracy = accuracyData.slice(0, Math.min(3, accuracyData.length - 1)).map(d => d.accuracy);
      
      const recentAvg = recentAccuracy.reduce((a, b) => a + b, 0) / recentAccuracy.length;
      const earlierAvg = earlierAccuracy.reduce((a, b) => a + b, 0) / earlierAccuracy.length;
      
      improvement = recentAvg - earlierAvg;
      
      if (improvement > 5) {
        trend = 'improving';
      } else if (improvement < -5) {
        trend = 'declining';
      }
    }

    return {
      trend,
      improvement: Math.round(improvement * 10) / 10,
      data: accuracyData,
      latestAccuracy: accuracyData.length > 0 ? accuracyData[accuracyData.length - 1].accuracy : 0
    };
  }

  /**
   * Get average response times by operation (Req 4.4)
   * @returns {Object} Response time data by operation
   */
  getAverageResponseTimes() {
    return this.progressTracker.getResponseTimeStats();
  }

  /**
   * Identify weak areas (Req 4.5)
   * @returns {Object} Weak and strong areas
   */
  identifyWeakAreas() {
    const accuracyByType = this.progressTracker.getAccuracyByProblemType();
    
    const weakAreas = [];
    const strongAreas = [];
    const allAreas = [];
    
    for (const [type, stats] of Object.entries(accuracyByType)) {
      const area = {
        type,
        accuracy: Math.round(stats.accuracy * 10) / 10,
        correct: stats.correct,
        total: stats.total,
        status: stats.accuracy >= AnalyticsEngine.WEAK_AREA_THRESHOLD ? 'strong' : 'needsPractice'
      };
      
      allAreas.push(area);
      
      if (stats.accuracy < AnalyticsEngine.WEAK_AREA_THRESHOLD) {
        weakAreas.push(area);
      } else {
        strongAreas.push(area);
      }
    }
    
    // Sort by accuracy (weakest first for weak areas)
    weakAreas.sort((a, b) => a.accuracy - b.accuracy);
    strongAreas.sort((a, b) => b.accuracy - a.accuracy);
    
    return {
      weakAreas,
      strongAreas,
      allAreas,
      hasWeakAreas: weakAreas.length > 0
    };
  }

  /**
   * Generate accuracy chart data (Req 4.6)
   * @returns {Object} Chart-ready data
   */
  generateAccuracyChart() {
    const trends = this.calculateAccuracyTrends();
    
    return {
      labels: trends.data.map(d => d.date),
      datasets: [{
        label: 'Accuracy %',
        data: trends.data.map(d => d.accuracy),
        backgroundColor: trends.data.map(d => 
          d.accuracy >= 80 ? '#4CAF50' : d.accuracy >= 60 ? '#FFC107' : '#F44336'
        ),
        borderColor: '#2196F3',
        borderWidth: 2
      }],
      trend: trends.trend,
      improvement: trends.improvement
    };
  }

  /**
   * Generate response time chart data (Req 4.6)
   * @returns {Object} Chart-ready data
   */
  generateResponseTimeChart() {
    const stats = this.getAverageResponseTimes();
    
    return {
      labels: ['Multiplication', 'Division'],
      datasets: [{
        label: 'Average Response Time (ms)',
        data: [
          stats.multiplication?.averageTime || 0,
          stats.division?.averageTime || 0
        ],
        backgroundColor: ['#FF6384', '#36A2EB'],
        borderWidth: 1
      }],
      details: stats
    };
  }

  /**
   * Create progress summary (Req 4.6)
   * @returns {Object} Progress summary
   */
  createProgressSummary() {
    const overall = this.progressTracker.getOverallStats();
    const trends = this.calculateAccuracyTrends();
    const weakAreas = this.identifyWeakAreas();
    const responseTimes = this.getAverageResponseTimes();
    
    return {
      overall: {
        totalSessions: overall.totalSessions,
        totalProblems: overall.totalProblems,
        overallAccuracy: Math.round(overall.overallAccuracy * 10) / 10,
        averageResponseTime: Math.round(overall.averageResponseTime)
      },
      trend: {
        direction: trends.trend,
        improvement: trends.improvement,
        latestAccuracy: trends.latestAccuracy
      },
      areas: {
        weak: weakAreas.weakAreas.map(a => a.type),
        strong: weakAreas.strongAreas.map(a => a.type),
        details: weakAreas.allAreas
      },
      responseTimes: {
        multiplication: responseTimes.multiplication?.averageTime || 0,
        division: responseTimes.division?.averageTime || 0
      }
    };
  }

  /**
   * Get session comparison data
   * @param {number} count - Number of recent sessions to compare
   * @returns {Array} Session comparison data
   */
  getSessionComparison(count = 5) {
    const sessions = this.progressTracker.getSessionHistory();
    const recentSessions = sessions.slice(-count);
    
    return recentSessions.map(session => {
      const summary = this.progressTracker.getSessionSummary(session);
      return {
        ...summary,
        date: new Date(session.startTime).toLocaleDateString(),
        formattedDuration: this.formatDuration(session.duration)
      };
    });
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
   * Get achievement badges based on performance
   * @returns {Array} Earned achievements
   */
  getAchievements() {
    const overall = this.progressTracker.getOverallStats();
    const achievements = [];
    
    // Session milestones
    if (overall.totalSessions >= 1) {
      achievements.push({ id: 'first_session', name: 'First Steps', description: 'Complete your first session' });
    }
    if (overall.totalSessions >= 5) {
      achievements.push({ id: 'five_sessions', name: 'Getting Started', description: 'Complete 5 sessions' });
    }
    if (overall.totalSessions >= 10) {
      achievements.push({ id: 'ten_sessions', name: 'Dedicated Learner', description: 'Complete 10 sessions' });
    }
    
    // Problem milestones
    if (overall.totalProblems >= 50) {
      achievements.push({ id: 'fifty_problems', name: 'Problem Solver', description: 'Solve 50 problems' });
    }
    if (overall.totalProblems >= 100) {
      achievements.push({ id: 'hundred_problems', name: 'Math Enthusiast', description: 'Solve 100 problems' });
    }
    
    // Accuracy achievements
    if (overall.overallAccuracy >= 90) {
      achievements.push({ id: 'high_accuracy', name: 'Sharp Mind', description: 'Achieve 90% overall accuracy' });
    }
    if (overall.overallAccuracy >= 95) {
      achievements.push({ id: 'excellent_accuracy', name: 'Math Master', description: 'Achieve 95% overall accuracy' });
    }
    
    return achievements;
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AnalyticsEngine };
}
