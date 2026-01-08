/**
 * Edge Case and Boundary Tests (TC-EDGE)
 * Tests for edge cases across all requirements
 */

const { Problem, ProblemGenerator } = require('../src/Problem');
const { Settings } = require('../src/Settings');
const { AnswerValidator } = require('../src/AnswerValidator');
const { ProgressTracker } = require('../src/ProgressTracker');
const { Session } = require('../src/Session');

describe('Edge Cases and Boundary Tests (TC-EDGE)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // TC-EDGE-1: Minimum settings (all 1s)
  test('TC-EDGE-1: Minimum settings (all 1s)', () => {
    const generator = new ProblemGenerator({
      multiplication: { maxOperand1: 1, maxOperand2: 1 },
      division: { maxDividend: 1, maxDivisor: 1 }
    });
    
    // Generate multiplication problem
    const multProblem = generator.generate('multiplication');
    expect(multProblem.operand1).toBe(1);
    expect(multProblem.operand2).toBe(1);
    expect(multProblem.answer).toBe(1);
    
    // Generate division problem
    const divProblem = generator.generate('division');
    expect(divProblem.operand1).toBe(1);
    expect(divProblem.operand2).toBe(1);
    expect(divProblem.answer).toBe(1);
  });

  // TC-EDGE-2: Maximum settings
  test('TC-EDGE-2: Maximum settings', () => {
    const generator = new ProblemGenerator({
      multiplication: { maxOperand1: 20, maxOperand2: 20 },
      division: { maxDividend: 200, maxDivisor: 20 }
    });
    
    // Generate multiple problems and verify they're within bounds
    for (let i = 0; i < 20; i++) {
      const multProblem = generator.generate('multiplication');
      expect(multProblem.operand1).toBeLessThanOrEqual(20);
      expect(multProblem.operand2).toBeLessThanOrEqual(20);
      
      const divProblem = generator.generate('division');
      expect(divProblem.operand1).toBeLessThanOrEqual(200);
      expect(divProblem.operand2).toBeLessThanOrEqual(20);
    }
  });

  // TC-EDGE-3: Very fast answer
  test('TC-EDGE-3: Very fast answer (< 1 second)', () => {
    const tracker = new ProgressTracker();
    tracker.startSession();
    
    const problem = new Problem(5, 6, 'multiplication');
    const fastResponseTime = 500; // 0.5 seconds
    
    tracker.recordProblemAttempt(problem, 30, fastResponseTime, true);
    
    const session = tracker.getCurrentSession();
    expect(session.problems[0].responseTime).toBe(500);
  });

  // TC-EDGE-4: Very slow answer
  test('TC-EDGE-4: Very slow answer (60+ seconds)', () => {
    const tracker = new ProgressTracker();
    tracker.startSession();
    
    const problem = new Problem(5, 6, 'multiplication');
    const slowResponseTime = 60000; // 60 seconds
    
    tracker.recordProblemAttempt(problem, 30, slowResponseTime, true);
    
    const session = tracker.getCurrentSession();
    expect(session.problems[0].responseTime).toBe(60000);
  });

  // TC-EDGE-5: Empty session
  test('TC-EDGE-5: Empty session (end immediately)', () => {
    const settings = new Settings();
    const tracker = new ProgressTracker();
    const session = new Session(settings, tracker, null, null);
    
    session.start();
    const summary = session.end();
    
    expect(summary.totalProblems).toBe(0);
    expect(summary.accuracy).toBe(0);
    expect(summary.correctAnswers).toBe(0);
  });

  // TC-EDGE-6: Single problem session
  test('TC-EDGE-6: Single problem session', () => {
    const settings = new Settings();
    settings.updateSettings({ sessionLength: 1 });
    
    const tracker = new ProgressTracker();
    const session = new Session(settings, tracker, null, null);
    session.sessionLength = 1;
    
    session.start();
    const problem = session.getCurrentProblem();
    session.submitAnswer(problem.answer);
    
    const summary = session.end();
    expect(summary.totalProblems).toBe(1);
    expect(summary.accuracy).toBe(100);
  });

  // TC-EDGE-7: Large answer
  test('TC-EDGE-7: Large answer (20 × 20 = 400)', () => {
    const problem = new Problem(20, 20, 'multiplication');
    expect(problem.answer).toBe(400);
    
    const result = AnswerValidator.validate(problem, 400);
    expect(result.isCorrect).toBe(true);
  });

  // TC-EDGE-8: Negative number input
  test('TC-EDGE-8: Negative number input', () => {
    const problem = new Problem(5, 6, 'multiplication');
    
    // Negative numbers should be valid input but incorrect answer
    const result = AnswerValidator.validate(problem, -5);
    expect(result.isValid).toBe(true);
    expect(result.isCorrect).toBe(false);
  });

  // TC-EDGE-9: Decimal input
  test('TC-EDGE-9: Decimal input', () => {
    const problem = new Problem(5, 6, 'multiplication');
    
    // Decimal input is parsed as integer (parseInt truncates), so 30.5 becomes 30
    // which is the correct answer for 5 × 6
    const result = AnswerValidator.validate(problem, 30.5);
    expect(result.isValid).toBe(true);
    expect(result.isCorrect).toBe(true); // 30.5 truncates to 30
    
    // Test with a decimal that would be wrong when truncated
    const wrongResult = AnswerValidator.validate(problem, 29.9);
    expect(wrongResult.isValid).toBe(true);
    expect(wrongResult.isCorrect).toBe(false); // 29.9 truncates to 29, which is wrong
  });

  // TC-EDGE-10: Rapid submissions
  test('TC-EDGE-10: Rapid submissions', () => {
    const tracker = new ProgressTracker();
    tracker.startSession();
    
    const problem = new Problem(5, 6, 'multiplication');
    
    // Simulate rapid submissions
    for (let i = 0; i < 10; i++) {
      tracker.recordProblemAttempt(problem, 30, 100, true);
    }
    
    const session = tracker.getCurrentSession();
    expect(session.problems.length).toBe(10);
    expect(session.totalCorrect).toBe(10);
  });

  // Additional edge cases
  describe('Additional Edge Cases', () => {
    test('Zero as answer (0 × 5 = 0)', () => {
      const problem = new Problem(0, 5, 'multiplication');
      expect(problem.answer).toBe(0);
      
      const result = AnswerValidator.validate(problem, 0);
      expect(result.isCorrect).toBe(true);
    });

    test('Division resulting in 1', () => {
      const problem = new Problem(5, 5, 'division');
      expect(problem.answer).toBe(1);
      
      const result = AnswerValidator.validate(problem, 1);
      expect(result.isCorrect).toBe(true);
    });

    test('Very large multiplication', () => {
      const problem = new Problem(99, 99, 'multiplication');
      expect(problem.answer).toBe(9801);
      
      const result = AnswerValidator.validate(problem, 9801);
      expect(result.isCorrect).toBe(true);
    });

    test('Settings with equal dividend and divisor', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 10, maxOperand2: 10 },
        division: { maxDividend: 10, maxDivisor: 10 }
      });
      expect(result.isValid).toBe(true);
    });

    test('Empty string input', () => {
      const problem = new Problem(5, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, '');
      expect(result.isValid).toBe(false);
    });

    test('Whitespace only input', () => {
      const problem = new Problem(5, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, '   ');
      expect(result.isValid).toBe(false);
    });

    test('String number input', () => {
      const problem = new Problem(5, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, '30');
      expect(result.isCorrect).toBe(true);
    });

    test('Multiple sessions accumulate correctly', () => {
      const tracker = new ProgressTracker();
      
      // Session 1
      tracker.startSession();
      tracker.recordProblemAttempt(new Problem(5, 6, 'multiplication'), 30, 2000, true);
      tracker.endSession();
      
      // Session 2
      tracker.startSession();
      tracker.recordProblemAttempt(new Problem(7, 8, 'multiplication'), 56, 2000, true);
      tracker.endSession();
      
      const overall = tracker.getOverallStats();
      expect(overall.totalSessions).toBe(2);
      expect(overall.totalProblems).toBe(2);
    });

    test('Session with all incorrect answers', () => {
      const settings = new Settings();
      const tracker = new ProgressTracker();
      const session = new Session(settings, tracker, null, null);
      
      session.start();
      
      // Answer 3 problems incorrectly
      for (let i = 0; i < 3; i++) {
        const problem = session.getCurrentProblem();
        session.submitAnswer(problem.answer + 1); // Wrong answer
        session.nextProblem();
      }
      
      const summary = session.end();
      expect(summary.accuracy).toBe(0);
      expect(summary.incorrectAnswers).toBe(3);
    });

    test('Problem type classification edge cases', () => {
      // Single digit
      const p1 = new Problem(9, 9, 'multiplication');
      expect(p1.problemType).toBe('mult_1digit_1digit');
      
      // Boundary (10 is 2-digit)
      const p2 = new Problem(10, 10, 'multiplication');
      expect(p2.problemType).toBe('mult_2digit_2digit');
      
      // Mixed
      const p3 = new Problem(9, 10, 'multiplication');
      expect(p3.problemType).toBe('mult_1digit_2digit');
    });
  });
});
