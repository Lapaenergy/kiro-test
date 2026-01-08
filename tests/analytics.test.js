/**
 * Progress Analytics Tests (TC-4.x)
 * Tests for Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6
 */

const { ProgressTracker } = require('../src/ProgressTracker');
const { AnalyticsEngine } = require('../src/AnalyticsEngine');

describe('Progress Analytics (TC-4.x)', () => {
  let progressTracker;
  let analyticsEngine;

  beforeEach(() => {
    localStorage.clear();
    progressTracker = new ProgressTracker();
    analyticsEngine = new AnalyticsEngine(progressTracker);
  });

  // Helper to create a mock problem
  const createProblem = (operand1, operand2, operation) => ({
    operand1,
    operand2,
    operation,
    answer: operation === 'multiplication' ? operand1 * operand2 : operand1 / operand2
  });

  // Helper to simulate a complete session
  const simulateSession = (correctCount, totalCount, operation = 'multiplication') => {
    progressTracker.startSession();
    for (let i = 0; i < totalCount; i++) {
      const problem = createProblem(5, 6, operation);
      const isCorrect = i < correctCount;
      progressTracker.recordProblemAttempt(problem, isCorrect ? 30 : 25, 2000 + i * 100, isCorrect);
    }
    return progressTracker.endSession();
  };

  // TC-4.1: Record Accuracy Rates
  describe('TC-4.1: Record Accuracy Rates', () => {
    test('TC-4.1.1: Verify accuracy calculated correctly (80%)', () => {
      const { summary } = simulateSession(8, 10);
      expect(summary.accuracy).toBe(80);
    });

    test('TC-4.1.2: Verify accuracy stored per session', () => {
      simulateSession(8, 10);
      simulateSession(6, 10);
      
      const sessions = progressTracker.getSessionHistory();
      expect(sessions.length).toBe(2);
      
      const summaries = sessions.map(s => progressTracker.getSessionSummary(s));
      expect(summaries[0].accuracy).toBe(80);
      expect(summaries[1].accuracy).toBe(60);
    });

    test('TC-4.1.3: Verify 100% accuracy', () => {
      const { summary } = simulateSession(10, 10);
      expect(summary.accuracy).toBe(100);
    });

    test('TC-4.1.4: Verify 0% accuracy', () => {
      const { summary } = simulateSession(0, 10);
      expect(summary.accuracy).toBe(0);
    });
  });

  // TC-4.2: Record Response Times
  describe('TC-4.2: Record Response Times', () => {
    test('TC-4.2.1: Verify response time recorded', () => {
      progressTracker.startSession();
      const problem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(problem, 30, 2500, true);
      
      const session = progressTracker.getCurrentSession();
      expect(session.problems[0].responseTime).toBe(2500);
    });

    test('TC-4.2.2: Verify average response time calculated', () => {
      progressTracker.startSession();
      const problem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(problem, 30, 2000, true);
      progressTracker.recordProblemAttempt(problem, 30, 3000, true);
      progressTracker.recordProblemAttempt(problem, 30, 4000, true);
      
      const { summary } = progressTracker.endSession();
      expect(summary.averageResponseTime).toBe(3000);
    });

    test('TC-4.2.3: Verify time recorded accurately', () => {
      progressTracker.startSession();
      const problem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(problem, 30, 5000, true);
      
      const session = progressTracker.getCurrentSession();
      expect(session.problems[0].responseTime).toBe(5000);
    });
  });

  // TC-4.3: Display Accuracy Trends
  describe('TC-4.3: Display Accuracy Trends', () => {
    test('TC-4.3.1: Verify trend data generated', () => {
      simulateSession(8, 10);
      simulateSession(7, 10);
      
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.data.length).toBe(2);
      expect(trends.data[0].accuracy).toBe(80);
      expect(trends.data[1].accuracy).toBe(70);
    });

    test('TC-4.3.2: Verify trend shows improvement', () => {
      simulateSession(5, 10); // 50%
      simulateSession(6, 10); // 60%
      simulateSession(7, 10); // 70%
      simulateSession(8, 10); // 80%
      simulateSession(9, 10); // 90%
      
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.trend).toBe('improving');
      expect(trends.improvement).toBeGreaterThan(0);
    });

    test('TC-4.3.3: Verify trend shows decline', () => {
      simulateSession(9, 10); // 90%
      simulateSession(8, 10); // 80%
      simulateSession(7, 10); // 70%
      simulateSession(6, 10); // 60%
      simulateSession(5, 10); // 50%
      
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.trend).toBe('declining');
      expect(trends.improvement).toBeLessThan(0);
    });

    test('TC-4.3.4: Verify multiple sessions shown', () => {
      for (let i = 0; i < 5; i++) {
        simulateSession(7, 10);
      }
      
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.data.length).toBe(5);
    });
  });

  // TC-4.4: Show Average Response Times by Operation
  describe('TC-4.4: Show Average Response Times by Operation', () => {
    test('TC-4.4.1: Verify multiplication avg time shown', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(multProblem, 30, 3000, true);
      progressTracker.endSession();
      
      const stats = analyticsEngine.getAverageResponseTimes();
      expect(stats.multiplication.averageTime).toBe(2500);
    });

    test('TC-4.4.2: Verify division avg time shown', () => {
      progressTracker.startSession();
      const divProblem = createProblem(20, 4, 'division');
      progressTracker.recordProblemAttempt(divProblem, 5, 3000, true);
      progressTracker.recordProblemAttempt(divProblem, 5, 4000, true);
      progressTracker.endSession();
      
      const stats = analyticsEngine.getAverageResponseTimes();
      expect(stats.division.averageTime).toBe(3500);
    });

    test('TC-4.4.3: Verify times are separate', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(divProblem, 5, 4000, true);
      progressTracker.endSession();
      
      const stats = analyticsEngine.getAverageResponseTimes();
      expect(stats.multiplication.averageTime).not.toBe(stats.division.averageTime);
    });

    test('TC-4.4.4: Verify problem count shown', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.endSession();
      
      const stats = analyticsEngine.getAverageResponseTimes();
      expect(stats.multiplication.problemCount).toBe(3);
    });
  });

  // TC-4.5: Identify Low Accuracy Problem Types
  describe('TC-4.5: Identify Low Accuracy Problem Types', () => {
    test('TC-4.5.1: Verify weak areas highlighted', () => {
      progressTracker.startSession();
      const divProblem = createProblem(20, 4, 'division');
      // 2 correct, 8 incorrect = 20% accuracy
      for (let i = 0; i < 10; i++) {
        progressTracker.recordProblemAttempt(divProblem, i < 2 ? 5 : 10, 2000, i < 2);
      }
      progressTracker.endSession();
      
      const areas = analyticsEngine.identifyWeakAreas();
      expect(areas.weakAreas.length).toBeGreaterThan(0);
      expect(areas.weakAreas[0].status).toBe('needsPractice');
    });

    test('TC-4.5.2: Verify strong areas shown', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      // 9 correct, 1 incorrect = 90% accuracy
      for (let i = 0; i < 10; i++) {
        progressTracker.recordProblemAttempt(multProblem, i < 9 ? 30 : 25, 2000, i < 9);
      }
      progressTracker.endSession();
      
      const areas = analyticsEngine.identifyWeakAreas();
      expect(areas.strongAreas.length).toBeGreaterThan(0);
      expect(areas.strongAreas[0].status).toBe('strong');
    });

    test('TC-4.5.3: Verify accuracy by problem type', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      // Mult: 8/10 = 80%
      for (let i = 0; i < 10; i++) {
        progressTracker.recordProblemAttempt(multProblem, 30, 2000, i < 8);
      }
      // Div: 5/10 = 50%
      for (let i = 0; i < 10; i++) {
        progressTracker.recordProblemAttempt(divProblem, 5, 2000, i < 5);
      }
      progressTracker.endSession();
      
      const areas = analyticsEngine.identifyWeakAreas();
      expect(areas.allAreas.length).toBe(2);
    });

    test('TC-4.5.4: Verify threshold for weak area (< 80%)', () => {
      progressTracker.startSession();
      const problem = createProblem(5, 6, 'multiplication');
      // 7/10 = 70% (below 80% threshold)
      for (let i = 0; i < 10; i++) {
        progressTracker.recordProblemAttempt(problem, 30, 2000, i < 7);
      }
      progressTracker.endSession();
      
      const areas = analyticsEngine.identifyWeakAreas();
      expect(areas.hasWeakAreas).toBe(true);
    });
  });

  // TC-4.6: Clear Visual Formats
  describe('TC-4.6: Clear Visual Formats', () => {
    test('TC-4.6.1: Verify chart data generated with colors', () => {
      simulateSession(8, 10);
      simulateSession(6, 10);
      
      const chartData = analyticsEngine.generateAccuracyChart();
      expect(chartData.datasets[0].backgroundColor).toBeDefined();
      expect(chartData.datasets[0].backgroundColor.length).toBe(2);
    });

    test('TC-4.6.2: Verify progress summary generated', () => {
      simulateSession(8, 10);
      
      const summary = analyticsEngine.createProgressSummary();
      expect(summary.overall).toBeDefined();
      expect(summary.overall.overallAccuracy).toBe(80);
    });

    test('TC-4.6.3: Verify stats grid data available', () => {
      simulateSession(8, 10);
      
      const summary = analyticsEngine.createProgressSummary();
      expect(summary.overall.totalSessions).toBe(1);
      expect(summary.overall.totalProblems).toBe(10);
    });

    test('TC-4.6.4: Verify response time chart data', () => {
      progressTracker.startSession();
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(divProblem, 5, 3000, true);
      progressTracker.endSession();
      
      const chartData = analyticsEngine.generateResponseTimeChart();
      expect(chartData.labels).toContain('Multiplication');
      expect(chartData.labels).toContain('Division');
      expect(chartData.datasets[0].data.length).toBe(2);
    });
  });

  // Additional Tests
  describe('Additional Analytics Tests', () => {
    test('Empty session history returns appropriate defaults', () => {
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.trend).toBe('none');
      expect(trends.data).toEqual([]);
    });

    test('Session comparison returns recent sessions', () => {
      for (let i = 0; i < 7; i++) {
        simulateSession(7, 10);
      }
      
      const comparison = analyticsEngine.getSessionComparison(5);
      expect(comparison.length).toBe(5);
    });

    test('Achievements are earned correctly', () => {
      simulateSession(9, 10);
      
      const achievements = analyticsEngine.getAchievements();
      expect(achievements.some(a => a.id === 'first_session')).toBe(true);
    });

    test('Duration formatting works correctly', () => {
      expect(analyticsEngine.formatDuration(0)).toBe('0:00');
      expect(analyticsEngine.formatDuration(60000)).toBe('1:00');
      expect(analyticsEngine.formatDuration(90000)).toBe('1:30');
      expect(analyticsEngine.formatDuration(125000)).toBe('2:05');
    });

    test('Overall stats calculated correctly', () => {
      simulateSession(8, 10);
      simulateSession(6, 10);
      
      const overall = progressTracker.getOverallStats();
      expect(overall.totalSessions).toBe(2);
      expect(overall.totalProblems).toBe(20);
      expect(overall.totalCorrect).toBe(14);
      expect(overall.overallAccuracy).toBe(70);
    });

    test('Data persists to localStorage', () => {
      simulateSession(8, 10);
      
      const newTracker = new ProgressTracker();
      expect(newTracker.getSessionHistory().length).toBe(1);
    });

    test('Clear progress removes all data', () => {
      simulateSession(8, 10);
      progressTracker.clearProgress();
      
      expect(progressTracker.getSessionHistory().length).toBe(0);
    });
  });
});
