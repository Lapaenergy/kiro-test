/**
 * Session Management Tests (TC-5.x)
 * Tests for Requirements 5.1, 5.2, 5.3, 5.4, 5.5
 */

const { Session } = require('../src/Session');
const { ProgressTracker } = require('../src/ProgressTracker');
const { AdaptiveLearningSystem } = require('../src/AdaptiveLearning');
const { Settings } = require('../src/Settings');

describe('Session Management (TC-5.x)', () => {
  let session;
  let settings;
  let progressTracker;
  let adaptiveLearning;

  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
    
    settings = new Settings();
    progressTracker = new ProgressTracker();
    adaptiveLearning = new AdaptiveLearningSystem();
    session = new Session(settings, progressTracker, adaptiveLearning, null);
  });

  afterEach(() => {
    jest.useRealTimers();
    if (session && session.isSessionActive()) {
      session.end();
    }
  });

  // TC-5.1: Begin New Session on Start
  describe('TC-5.1: Begin New Session on Start', () => {
    test('TC-5.1.1: Verify session starts with timer at 0', () => {
      const result = session.start();
      
      expect(result).toBeDefined();
      expect(session.getElapsedTime()).toBe(0);
      expect(session.getFormattedTime()).toBe('0:00');
    });

    test('TC-5.1.2: Verify session ID generated', () => {
      const result = session.start();
      
      expect(result.id).toBeDefined();
      expect(result.id).toMatch(/^session_\d+_[a-z0-9]+$/);
    });

    test('TC-5.1.3: Verify progress reset (0/10)', () => {
      session.start();
      
      const progress = session.getProgress();
      expect(progress.current).toBe(0);
      expect(progress.total).toBe(10);
    });

    test('TC-5.1.4: Verify score reset', () => {
      session.start();
      
      const progress = session.getProgress();
      expect(progress.correct).toBe(0);
      expect(progress.incorrect).toBe(0);
    });
  });

  // TC-5.2: Auto-Present Next Problem
  describe('TC-5.2: Auto-Present Next Problem', () => {
    test('TC-5.2.1: Verify auto-advance after correct answer', () => {
      session.start();
      const problem = session.getCurrentProblem();
      
      session.submitAnswer(problem.answer);
      
      // Advance timers for auto-advance
      jest.advanceTimersByTime(Session.AUTO_ADVANCE_DELAY);
      
      // Should be able to get next problem
      const nextProblem = session.nextProblem();
      expect(nextProblem).toBeDefined();
    });

    test('TC-5.2.2: Verify auto-advance after incorrect answer', () => {
      session.start();
      const problem = session.getCurrentProblem();
      
      session.submitAnswer(problem.answer + 1); // Wrong answer
      
      jest.advanceTimersByTime(Session.AUTO_ADVANCE_DELAY);
      
      const nextProblem = session.nextProblem();
      expect(nextProblem).toBeDefined();
    });

    test('TC-5.2.3: Verify progress increments', () => {
      session.start();
      const problem = session.getCurrentProblem();
      
      session.submitAnswer(problem.answer);
      
      const progress = session.getProgress();
      expect(progress.current).toBe(1);
    });

    test('TC-5.2.4: Verify input cleared (new problem generated)', () => {
      session.start();
      const firstProblem = session.getCurrentProblem();
      
      session.submitAnswer(firstProblem.answer);
      session.nextProblem();
      
      const secondProblem = session.getCurrentProblem();
      // New problem should be generated (may or may not be different)
      expect(secondProblem).toBeDefined();
    });
  });

  // TC-5.3: Save Progress on Session End
  describe('TC-5.3: Save Progress on Session End', () => {
    test('TC-5.3.1: Verify End Session works', () => {
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      
      expect(summary).toBeDefined();
      expect(session.isSessionActive()).toBe(false);
    });

    test('TC-5.3.2: Verify data saved on end', () => {
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      session.end();
      
      const history = progressTracker.getSessionHistory();
      expect(history.length).toBe(1);
    });

    test('TC-5.3.3: Verify auto-end at session limit', () => {
      // Create session with length 2
      settings.updateSettings({ sessionLength: 2 });
      session = new Session(settings, progressTracker, adaptiveLearning, null);
      session.sessionLength = 2;
      
      session.start();
      
      // Answer first problem
      let problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      session.nextProblem();
      
      // Answer second problem (should trigger auto-end)
      problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      // Advance timer for auto-end
      jest.advanceTimersByTime(Session.AUTO_ADVANCE_DELAY + 100);
      
      expect(session.isSessionActive()).toBe(false);
    });
  });

  // TC-5.4: Track Session Duration
  describe('TC-5.4: Track Session Duration', () => {
    test('TC-5.4.1: Verify timer displayed (starts at 0:00)', () => {
      session.start();
      expect(session.getFormattedTime()).toBe('0:00');
    });

    test('TC-5.4.2: Verify timer increments', () => {
      session.start();
      
      // Advance 10 seconds
      jest.advanceTimersByTime(10000);
      
      expect(session.getElapsedTime()).toBeGreaterThanOrEqual(10000);
    });

    test('TC-5.4.3: Verify duration in summary', () => {
      session.start();
      
      // Simulate some time passing
      jest.advanceTimersByTime(30000);
      
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      expect(summary.duration).toBeGreaterThan(0);
      expect(summary.formattedDuration).toBeDefined();
    });

    test('TC-5.4.4: Verify timer format (MM:SS)', () => {
      session.start();
      
      // Advance 90 seconds (1:30)
      jest.advanceTimersByTime(90000);
      
      const formatted = session.getFormattedTime();
      expect(formatted).toMatch(/^\d+:\d{2}$/);
    });
  });

  // TC-5.5: Display Session Summary
  describe('TC-5.5: Display Session Summary', () => {
    test('TC-5.5.1: Verify summary generated on end', () => {
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      
      expect(summary).toBeDefined();
      expect(summary.sessionId).toBeDefined();
    });

    test('TC-5.5.2: Verify accuracy in summary', () => {
      session.start();
      
      // Answer 2 problems: 1 correct, 1 incorrect
      let problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer); // Correct
      session.nextProblem();
      
      problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer + 1); // Incorrect
      
      const summary = session.end();
      expect(summary.accuracy).toBe(50);
    });

    test('TC-5.5.3: Verify correct/incorrect count', () => {
      session.start();
      
      let problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer); // Correct
      session.nextProblem();
      
      problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer + 1); // Incorrect
      
      const summary = session.end();
      expect(summary.correctAnswers).toBe(1);
      expect(summary.incorrectAnswers).toBe(1);
    });

    test('TC-5.5.4: Verify duration in summary', () => {
      session.start();
      jest.advanceTimersByTime(5000);
      
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      expect(summary.duration).toBeGreaterThan(0);
    });

    test('TC-5.5.5: Verify avg response time', () => {
      session.start();
      
      const problem = session.getCurrentProblem();
      jest.advanceTimersByTime(2000);
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      expect(summary.averageResponseTime).toBeGreaterThan(0);
    });

    test('TC-5.5.6: Verify encouraging message', () => {
      session.start();
      
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      const summary = session.end();
      expect(summary.message).toBeDefined();
      expect(typeof summary.message).toBe('string');
    });

    test('TC-5.5.7: Verify new session can start after end', () => {
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      session.end();
      
      // Start new session
      const newSession = new Session(settings, progressTracker, adaptiveLearning, null);
      const result = newSession.start();
      
      expect(result).toBeDefined();
      expect(newSession.isSessionActive()).toBe(true);
      
      newSession.end();
    });
  });

  // Additional Tests
  describe('Additional Session Tests', () => {
    test('Encouraging messages vary by accuracy', () => {
      // Test different accuracy levels
      expect(session.getEncouragingMessage(95)).toContain('superstar');
      expect(session.getEncouragingMessage(85)).toContain('Great');
      expect(session.getEncouragingMessage(75)).toContain('progress');
      expect(session.getEncouragingMessage(65)).toContain('Practice');
      expect(session.getEncouragingMessage(50)).toContain('practicing');
    });

    test('Format duration works correctly', () => {
      expect(session.formatDuration(0)).toBe('0:00');
      expect(session.formatDuration(60000)).toBe('1:00');
      expect(session.formatDuration(90000)).toBe('1:30');
      expect(session.formatDuration(125000)).toBe('2:05');
    });

    test('Submit answer returns correct result', () => {
      session.start();
      const problem = session.getCurrentProblem();
      
      const result = session.submitAnswer(problem.answer);
      
      expect(result.isCorrect).toBe(true);
      expect(result.correctAnswer).toBe(problem.answer);
      expect(result.responseTime).toBeGreaterThanOrEqual(0);
    });

    test('Submit wrong answer returns incorrect result', () => {
      session.start();
      const problem = session.getCurrentProblem();
      
      const result = session.submitAnswer(problem.answer + 1);
      
      expect(result.isCorrect).toBe(false);
    });

    test('Cannot submit answer when session not active', () => {
      const result = session.submitAnswer(42);
      expect(result).toBeNull();
    });

    test('Timer callback is called', () => {
      const callback = jest.fn();
      session.setTimerCallback(callback);
      
      session.start();
      jest.advanceTimersByTime(2000);
      
      expect(callback).toHaveBeenCalled();
    });

    test('Session end callback is called', () => {
      const callback = jest.fn();
      session.setSessionEndCallback(callback);
      
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      session.end();
      
      expect(callback).toHaveBeenCalled();
    });

    test('Problem complete callback is called', () => {
      const callback = jest.fn();
      session.setProblemCompleteCallback(callback);
      
      session.start();
      const problem = session.getCurrentProblem();
      session.submitAnswer(problem.answer);
      
      expect(callback).toHaveBeenCalled();
    });
  });
});
