/**
 * Integration Tests
 * Tests for cross-component integration and end-to-end workflows
 */

const { Problem, ProblemGenerator } = require('../src/Problem');
const { Settings } = require('../src/Settings');
const { AnswerValidator } = require('../src/AnswerValidator');
const { ProgressTracker } = require('../src/ProgressTracker');
const { AnalyticsEngine } = require('../src/AnalyticsEngine');
const { AdaptiveLearningSystem } = require('../src/AdaptiveLearning');
const { Session } = require('../src/Session');
const { DataPersistence } = require('../src/DataPersistence');

describe('Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // End-to-end workflow tests
  describe('End-to-End Workflow Tests', () => {
    test('Complete session workflow', () => {
      // 1. Initialize all components
      const settings = new Settings();
      const progressTracker = new ProgressTracker();
      const adaptiveLearning = new AdaptiveLearningSystem();
      const analyticsEngine = new AnalyticsEngine(progressTracker);
      const session = new Session(settings, progressTracker, adaptiveLearning, null);
      
      // 2. Start session
      const sessionInfo = session.start();
      expect(sessionInfo.id).toBeDefined();
      expect(session.isSessionActive()).toBe(true);
      
      // 3. Answer some problems
      for (let i = 0; i < 5; i++) {
        const problem = session.getCurrentProblem();
        const isCorrect = i < 3; // 3 correct, 2 incorrect
        session.submitAnswer(isCorrect ? problem.answer : problem.answer + 1);
        if (i < 4) session.nextProblem();
      }
      
      // 4. End session
      const summary = session.end();
      expect(summary.totalProblems).toBe(5);
      expect(summary.correctAnswers).toBe(3);
      expect(summary.accuracy).toBe(60);
      
      // 5. Verify data persisted
      const history = progressTracker.getSessionHistory();
      expect(history.length).toBe(1);
      
      // 6. Verify analytics
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.data.length).toBe(1);
      expect(trends.data[0].accuracy).toBe(60);
    });

    test('Settings changes affect problem generation', () => {
      // 1. Create settings with small values
      const settings = new Settings();
      settings.updateSettings({
        multiplication: { maxOperand1: 5, maxOperand2: 5 },
        division: { maxDividend: 25, maxDivisor: 5 }
      });
      
      // 2. Create generator with these settings
      const generator = new ProblemGenerator(settings.getSettings());
      
      // 3. Generate problems and verify they respect settings
      for (let i = 0; i < 20; i++) {
        const multProblem = generator.generate('multiplication');
        expect(multProblem.operand1).toBeLessThanOrEqual(5);
        expect(multProblem.operand2).toBeLessThanOrEqual(5);
        
        const divProblem = generator.generate('division');
        expect(divProblem.operand1).toBeLessThanOrEqual(25);
        expect(divProblem.operand2).toBeLessThanOrEqual(5);
      }
    });

    test('Analytics data flow from problems to charts', () => {
      // 1. Create components
      const progressTracker = new ProgressTracker();
      const analyticsEngine = new AnalyticsEngine(progressTracker);
      
      // 2. Simulate multiple sessions with different accuracies
      const accuracies = [60, 70, 80, 90];
      
      accuracies.forEach(targetAccuracy => {
        progressTracker.startSession();
        const correctCount = targetAccuracy / 10;
        
        for (let i = 0; i < 10; i++) {
          const problem = new Problem(5, 6, 'multiplication');
          const isCorrect = i < correctCount;
          progressTracker.recordProblemAttempt(problem, isCorrect ? 30 : 25, 2000, isCorrect);
        }
        
        progressTracker.endSession();
      });
      
      // 3. Verify analytics
      const chartData = analyticsEngine.generateAccuracyChart();
      expect(chartData.datasets[0].data.length).toBe(4);
      expect(chartData.datasets[0].data).toEqual([60, 70, 80, 90]);
      
      // 4. Verify trend detection
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.trend).toBe('improving');
    });
  });

  // Cross-component integration tests
  describe('Cross-Component Integration Tests', () => {
    test('Game engine + Answer validation integration', () => {
      const generator = new ProblemGenerator();
      
      // Generate problem
      const problem = generator.generate('multiplication');
      
      // Validate correct answer
      const correctResult = AnswerValidator.validate(problem, problem.answer);
      expect(correctResult.isCorrect).toBe(true);
      expect(correctResult.feedbackType).toBe('success');
      
      // Validate incorrect answer
      const incorrectResult = AnswerValidator.validate(problem, problem.answer + 1);
      expect(incorrectResult.isCorrect).toBe(false);
      expect(incorrectResult.feedbackType).toBe('error');
    });

    test('Settings + Problem generation integration', () => {
      // 1. Create and modify settings
      const settings = new Settings();
      settings.updateSettings({
        multiplication: { maxOperand1: 3, maxOperand2: 3 }
      });
      settings.saveSettings();
      
      // 2. Load settings in new instance
      const loadedSettings = new Settings();
      const multSettings = loadedSettings.getMultiplicationSettings();
      
      // 3. Use loaded settings for generation
      const generator = new ProblemGenerator({
        multiplication: multSettings,
        division: loadedSettings.getDivisionSettings()
      });
      
      // 4. Verify problems respect loaded settings
      for (let i = 0; i < 10; i++) {
        const problem = generator.generate('multiplication');
        expect(problem.operand1).toBeLessThanOrEqual(3);
        expect(problem.operand2).toBeLessThanOrEqual(3);
      }
    });

    test('Progress tracker + Analytics integration', () => {
      const progressTracker = new ProgressTracker();
      const analyticsEngine = new AnalyticsEngine(progressTracker);
      
      // Record some data
      progressTracker.startSession();
      
      // Mix of multiplication and division
      const multProblem = new Problem(5, 6, 'multiplication');
      const divProblem = new Problem(20, 4, 'division');
      
      progressTracker.recordProblemAttempt(multProblem, 30, 2000, true);
      progressTracker.recordProblemAttempt(multProblem, 30, 2500, true);
      progressTracker.recordProblemAttempt(divProblem, 5, 3000, false);
      progressTracker.recordProblemAttempt(divProblem, 5, 3500, true);
      
      progressTracker.endSession();
      
      // Verify analytics can process the data
      const responseTimes = analyticsEngine.getAverageResponseTimes();
      expect(responseTimes.multiplication.averageTime).toBe(2250);
      expect(responseTimes.division.averageTime).toBe(3250);
      
      const weakAreas = analyticsEngine.identifyWeakAreas();
      expect(weakAreas.allAreas.length).toBeGreaterThan(0);
    });

    test('Adaptive learning + Session integration', () => {
      const settings = new Settings();
      const progressTracker = new ProgressTracker();
      const adaptiveLearning = new AdaptiveLearningSystem();
      const session = new Session(settings, progressTracker, adaptiveLearning, null);
      
      // Start session and answer incorrectly
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer + 1); // Wrong
      
      // Verify adaptive learning marked the type
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      const stats = adaptiveLearning.getStats(problemType);
      expect(stats.needsPractice).toBe(true);
      
      session.end();
    });

    test('Data persistence across components', () => {
      // 1. Create and save settings
      const settings = new Settings();
      settings.updateSettings({
        multiplication: { maxOperand1: 15, maxOperand2: 15 }
      });
      settings.saveSettings();
      
      // 2. Create and save progress
      const progressTracker = new ProgressTracker();
      progressTracker.startSession();
      progressTracker.recordProblemAttempt(
        new Problem(5, 6, 'multiplication'), 30, 2000, true
      );
      progressTracker.endSession();
      
      // 3. Create and save adaptive learning
      const adaptiveLearning = new AdaptiveLearningSystem();
      adaptiveLearning.recordAttempt(new Problem(5, 6, 'multiplication'), false);
      
      // 4. Verify all data persists
      const newSettings = new Settings();
      expect(newSettings.getMultiplicationSettings().maxOperand1).toBe(15);
      
      const newTracker = new ProgressTracker();
      expect(newTracker.getSessionHistory().length).toBe(1);
      
      const newAdaptive = new AdaptiveLearningSystem();
      expect(newAdaptive.getPracticeAreas().length).toBe(1);
    });
  });

  // Error handling integration
  describe('Error Handling Integration', () => {
    test('Corrupted settings fallback to defaults', () => {
      // Corrupt settings
      localStorage.setItem(Settings.STORAGE_KEY, 'invalid json');
      
      // Create new settings - should use defaults
      const settings = new Settings();
      expect(settings.getMultiplicationSettings().maxOperand1).toBe(10);
      
      // Should be able to save new valid settings
      settings.updateSettings({
        multiplication: { maxOperand1: 12 }
      });
      const result = settings.saveSettings();
      expect(result.success).toBe(true);
    });

    test('Invalid answer handling in session', () => {
      const settings = new Settings();
      const progressTracker = new ProgressTracker();
      const session = new Session(settings, progressTracker, null, null);
      
      session.start();
      
      // Submit invalid answer (null)
      const result = session.submitAnswer(null);
      
      // Should still record the attempt
      expect(result).not.toBeNull();
      expect(result.isCorrect).toBe(false);
      
      session.end();
    });

    test('Session recovery after component failure', () => {
      const settings = new Settings();
      const progressTracker = new ProgressTracker();
      const session = new Session(settings, progressTracker, null, null);
      
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      // Simulate "crash" by creating new tracker
      const newTracker = new ProgressTracker();
      
      // Previous session data should be preserved
      // (current session won't be saved until end, but historical data persists)
      expect(newTracker.getSessionHistory().length).toBe(0); // No completed sessions yet
      
      session.end();
      
      // Now it should be saved
      const finalTracker = new ProgressTracker();
      expect(finalTracker.getSessionHistory().length).toBe(1);
    });
  });

  // Performance integration
  describe('Performance Integration', () => {
    test('Large number of sessions handled correctly', () => {
      const progressTracker = new ProgressTracker();
      const analyticsEngine = new AnalyticsEngine(progressTracker);
      
      // Create 50 sessions
      for (let s = 0; s < 50; s++) {
        progressTracker.startSession();
        for (let p = 0; p < 10; p++) {
          progressTracker.recordProblemAttempt(
            new Problem(5, 6, 'multiplication'),
            30,
            2000,
            Math.random() > 0.3
          );
        }
        progressTracker.endSession();
      }
      
      // Analytics should still work
      const trends = analyticsEngine.calculateAccuracyTrends();
      expect(trends.data.length).toBe(50);
      
      const summary = analyticsEngine.createProgressSummary();
      expect(summary.overall.totalSessions).toBe(50);
      expect(summary.overall.totalProblems).toBe(500);
    });

    test('Rapid problem generation', () => {
      const generator = new ProblemGenerator();
      const problems = [];
      
      // Generate 1000 problems rapidly
      for (let i = 0; i < 1000; i++) {
        const operation = i % 2 === 0 ? 'multiplication' : 'division';
        problems.push(generator.generate(operation));
      }
      
      // All should be valid
      expect(problems.length).toBe(1000);
      problems.forEach(p => {
        expect(p.answer).toBeDefined();
        expect(Number.isInteger(p.answer)).toBe(true);
      });
    });
  });
});
