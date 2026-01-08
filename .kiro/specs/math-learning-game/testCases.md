# Test Cases Document: Math Learning Game

## Overview

This document contains comprehensive test cases covering all requirements from the requirements.md document. Test cases are organized by requirement and include both functional tests and edge cases.

---

## Requirement 1: Problem Generation

### TC-1.1: Multiplication Problem Generation
**Requirement:** 1.1 - Generate multiplication problems using randomly selected factors

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-1.1.1 | Verify multiplication problems are generated | Game session started | 1. Start new session 2. Observe problem displayed | Multiplication problem displayed in format "X × Y = ?" |
| TC-1.1.2 | Verify factors are randomly selected | Game session active | 1. Complete 10 problems 2. Record all factors | Factors vary across problems (not all identical) |
| TC-1.1.3 | Verify multiplication symbol displayed | Problem generated | 1. View multiplication problem | Problem shows "×" operator |

### TC-1.2: Division Problem Generation
**Requirement:** 1.2 - Generate division problems using randomly selected dividends and divisors

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-1.2.1 | Verify division problems are generated | Game session started | 1. Start session 2. Play until division problem appears | Division problem displayed in format "X ÷ Y = ?" |
| TC-1.2.2 | Verify dividends and divisors are random | Game session active | 1. Complete 10 division problems 2. Record values | Values vary across problems |
| TC-1.2.3 | Verify division symbol displayed | Division problem generated | 1. View division problem | Problem shows "÷" operator |

### TC-1.3: Whole Number Quotients
**Requirement:** 1.3 - Division problems result in whole number quotients

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-1.3.1 | Verify quotient is whole number | Division problem displayed | 1. Calculate dividend ÷ divisor manually | Result is a whole number (no decimals) |
| TC-1.3.2 | Verify 100 division problems have whole quotients | Game session | 1. Generate 100 division problems 2. Verify each quotient | All 100 quotients are whole numbers |
| TC-1.3.3 | Edge case: Small divisor | Settings: divisor max = 2 | 1. Generate division problems | All quotients are whole numbers |


### TC-1.4: Respect Maximum Value Settings
**Requirement:** 1.4 - Respect maximum value settings for each digit position

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-1.4.1 | Verify multiplication respects max operand 1 | Settings: maxOperand1 = 5 | 1. Generate 20 multiplication problems | All first operands ≤ 5 |
| TC-1.4.2 | Verify multiplication respects max operand 2 | Settings: maxOperand2 = 10 | 1. Generate 20 multiplication problems | All second operands ≤ 10 |
| TC-1.4.3 | Verify division respects max dividend | Settings: maxDividend = 50 | 1. Generate 20 division problems | All dividends ≤ 50 |
| TC-1.4.4 | Verify division respects max divisor | Settings: maxDivisor = 5 | 1. Generate 20 division problems | All divisors ≤ 5 |
| TC-1.4.5 | Edge case: Minimum settings | All max values = 1 | 1. Generate problems | Problems generated within limits |

### TC-1.5: Clear Readable Format
**Requirement:** 1.5 - Present problems in clear, readable format

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-1.5.1 | Verify large font size | Problem displayed | 1. Inspect problem display | Font size is large (≥ 3rem) |
| TC-1.5.2 | Verify clear operator symbols | Problem displayed | 1. View problem | Operators (× ÷) clearly visible |
| TC-1.5.3 | Verify centered display | Problem displayed | 1. View problem position | Problem centered on screen |
| TC-1.5.4 | Verify contrast ratio | Problem displayed | 1. Check text/background contrast | Sufficient contrast for readability |

---

## Requirement 2: Settings Configuration

### TC-2.1: Display Maximum Value Options
**Requirement:** 2.1 - Display options for maximum values for each digit position

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-2.1.1 | Verify multiplication settings displayed | Navigate to Settings | 1. Click Settings button | Max operand 1 and 2 sliders visible |
| TC-2.1.2 | Verify division settings displayed | Navigate to Settings | 1. Click Settings button | Max dividend and divisor sliders visible |
| TC-2.1.3 | Verify current values shown | Navigate to Settings | 1. View slider values | Current max values displayed next to sliders |
| TC-2.1.4 | Verify live preview updates | Settings page open | 1. Adjust slider 2. View preview | Preview problems update with new settings |

### TC-2.2: Validate Positive Integers
**Requirement:** 2.2 - Validate that values are positive integers

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-2.2.1 | Verify slider minimum is 1 | Settings page | 1. Try to set slider below 1 | Slider stops at minimum value (1) |
| TC-2.2.2 | Verify only integers allowed | Settings page | 1. Adjust slider | Only whole numbers selectable |
| TC-2.2.3 | Verify zero not allowed | Settings page | 1. Attempt to set value to 0 | Value cannot be set to 0 |


### TC-2.3: Persist Configuration
**Requirement:** 2.3 - Persist configuration for future sessions

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-2.3.1 | Verify save button works | Settings modified | 1. Change settings 2. Click Save | Confirmation message displayed |
| TC-2.3.2 | Verify settings persist after save | Settings saved | 1. Save settings 2. Navigate away 3. Return to Settings | Saved values still displayed |
| TC-2.3.3 | Verify settings persist after page reload | Settings saved | 1. Save settings 2. Reload page 3. Check Settings | Saved values restored |

### TC-2.4: Separate Controls for Operations
**Requirement:** 2.4 - Provide separate maximum value controls for multiplication and division

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-2.4.1 | Verify separate multiplication controls | Settings page | 1. View multiplication section | Separate sliders for operand 1 and 2 |
| TC-2.4.2 | Verify separate division controls | Settings page | 1. View division section | Separate sliders for dividend and divisor |
| TC-2.4.3 | Verify independence of controls | Settings page | 1. Change multiplication settings | Division settings unchanged |

### TC-2.5: Error Messages for Invalid Settings
**Requirement:** 2.5 - Display clear error messages and prevent saving

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-2.5.1 | Verify error for dividend < divisor | Settings page | 1. Set dividend < divisor 2. Click Save | Error message displayed, save prevented |
| TC-2.5.2 | Verify error message is clear | Invalid settings | 1. Trigger validation error | Error message explains the issue |
| TC-2.5.3 | Verify error clears on valid input | Error displayed | 1. Correct the invalid setting | Error message disappears |

---

## Requirement 3: Answer Validation

### TC-3.1: Validate Against Correct Solution
**Requirement:** 3.1 - Validate answer against correct solution

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-3.1.1 | Verify correct answer accepted | Problem: 5 × 6 = ? | 1. Enter 30 2. Submit | Answer marked as correct |
| TC-3.1.2 | Verify incorrect answer rejected | Problem: 5 × 6 = ? | 1. Enter 25 2. Submit | Answer marked as incorrect |
| TC-3.1.3 | Verify division validation | Problem: 20 ÷ 4 = ? | 1. Enter 5 2. Submit | Answer marked as correct |
| TC-3.1.4 | Edge case: Answer is 0 | Problem: 0 × 5 = ? | 1. Enter 0 2. Submit | Answer marked as correct |

### TC-3.2: Positive Feedback for Correct Answers
**Requirement:** 3.2 - Provide positive feedback and proceed to next problem

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-3.2.1 | Verify positive feedback displayed | Correct answer submitted | 1. Submit correct answer | Positive message shown (e.g., "Excellent!") |
| TC-3.2.2 | Verify green visual indicator | Correct answer submitted | 1. Submit correct answer | Green checkmark or highlight displayed |
| TC-3.2.3 | Verify auto-proceed to next problem | Correct answer submitted | 1. Submit correct answer 2. Wait | New problem displayed automatically |
| TC-3.2.4 | Verify feedback animation | Correct answer submitted | 1. Submit correct answer | Animated feedback (bounce/pulse) |


### TC-3.3: Display Correct Answer for Incorrect Response
**Requirement:** 3.3 - Display correct answer and allow player to continue

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-3.3.1 | Verify correct answer shown | Incorrect answer submitted | 1. Submit wrong answer | Message shows "The answer is X" |
| TC-3.3.2 | Verify red visual indicator | Incorrect answer submitted | 1. Submit wrong answer | Red X or highlight displayed |
| TC-3.3.3 | Verify player can continue | Incorrect answer submitted | 1. Submit wrong answer 2. Wait | Next problem displayed, game continues |
| TC-3.3.4 | Verify shake animation | Incorrect answer submitted | 1. Submit wrong answer | Input field shakes |

### TC-3.4: Accept Only Numeric Input
**Requirement:** 3.4 - Accept only numeric input for answers

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-3.4.1 | Verify numeric input accepted | Answer input focused | 1. Type "42" | Numbers appear in input |
| TC-3.4.2 | Verify letters rejected | Answer input focused | 1. Type "abc" | Letters not entered or filtered |
| TC-3.4.3 | Verify special characters rejected | Answer input focused | 1. Type "!@#" | Special characters not entered |
| TC-3.4.4 | Verify input type is number | Answer input | 1. Inspect input element | Input type="number" |

### TC-3.5: Prompt for Valid Numeric Input
**Requirement:** 3.5 - Prompt for valid numeric input when non-numeric submitted

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-3.5.1 | Verify prompt for empty input | Empty answer field | 1. Click Submit with empty field | Message: "Please enter a number" |
| TC-3.5.2 | Verify prompt for whitespace | Whitespace in field | 1. Enter spaces 2. Submit | Prompt for valid input |
| TC-3.5.3 | Verify input field retains focus | Invalid input submitted | 1. Submit invalid input | Input field remains focused |

---

## Requirement 4: Progress Analytics

### TC-4.1: Record Accuracy Rates
**Requirement:** 4.1 - Record accuracy rates for each session

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.1.1 | Verify accuracy calculated correctly | 8/10 correct answers | 1. Complete session 2. View summary | Accuracy shows 80% |
| TC-4.1.2 | Verify accuracy stored per session | Multiple sessions completed | 1. View Analytics | Each session shows individual accuracy |
| TC-4.1.3 | Verify 100% accuracy | All answers correct | 1. Complete perfect session | Accuracy shows 100% |
| TC-4.1.4 | Verify 0% accuracy | All answers incorrect | 1. Complete session with all wrong | Accuracy shows 0% |

### TC-4.2: Record Response Times
**Requirement:** 4.2 - Record response times for each problem

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.2.1 | Verify response time recorded | Problem answered | 1. Answer problem 2. View feedback | Response time displayed |
| TC-4.2.2 | Verify average response time calculated | Session completed | 1. Complete session 2. View summary | Average response time shown |
| TC-4.2.3 | Verify time starts on problem display | New problem shown | 1. Note time 2. Answer after 5s | Response time ≈ 5 seconds |


### TC-4.3: Display Accuracy Trends
**Requirement:** 4.3 - Display accuracy trends over multiple sessions

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.3.1 | Verify trend chart displayed | Multiple sessions completed | 1. Navigate to Analytics | Bar/line chart showing accuracy over time |
| TC-4.3.2 | Verify trend shows improvement | Improving accuracy | 1. View trend chart | Upward trend indicator displayed |
| TC-4.3.3 | Verify trend shows decline | Declining accuracy | 1. View trend chart | Downward trend indicator displayed |
| TC-4.3.4 | Verify multiple sessions shown | 5+ sessions completed | 1. View Analytics | All sessions represented in chart |

### TC-4.4: Show Average Response Times by Operation
**Requirement:** 4.4 - Show average response times by operation type

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.4.1 | Verify multiplication avg time shown | Analytics page | 1. View response times section | Multiplication average time displayed |
| TC-4.4.2 | Verify division avg time shown | Analytics page | 1. View response times section | Division average time displayed |
| TC-4.4.3 | Verify times are separate | Both operations practiced | 1. Compare times | Different averages for mult vs div |
| TC-4.4.4 | Verify problem count shown | Analytics page | 1. View response times | Number of problems per operation shown |

### TC-4.5: Identify Low Accuracy Problem Types
**Requirement:** 4.5 - Identify problem types with lower accuracy rates

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.5.1 | Verify weak areas highlighted | Low accuracy on division | 1. View Analytics | Division marked as "Needs Practice" |
| TC-4.5.2 | Verify strong areas shown | High accuracy on mult | 1. View Analytics | Multiplication marked as "Strong" |
| TC-4.5.3 | Verify accuracy by problem type | Multiple problem types | 1. View problem type breakdown | Each type shows individual accuracy |
| TC-4.5.4 | Verify threshold for weak area | Accuracy < 80% | 1. View Analytics | Types below 80% marked for practice |

### TC-4.6: Clear Visual Formats
**Requirement:** 4.6 - Present data in clear, visual formats

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-4.6.1 | Verify charts are colorful | Analytics page | 1. View charts | Charts use distinct, bright colors |
| TC-4.6.2 | Verify progress ring displayed | Analytics page | 1. View overall stats | Circular progress indicator shown |
| TC-4.6.3 | Verify stats grid layout | Analytics page | 1. View statistics | Stats organized in clear grid |
| TC-4.6.4 | Verify animations present | Analytics page | 1. Load Analytics | Charts animate on load |

---

## Requirement 5: Session Management

### TC-5.1: Begin New Session on Start
**Requirement:** 5.1 - Begin new session when player starts game

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-5.1.1 | Verify session starts on page load | Fresh page load | 1. Load application | New session initialized, timer at 0:00 |
| TC-5.1.2 | Verify session ID generated | Session started | 1. Check session data | Unique session ID created |
| TC-5.1.3 | Verify progress reset | New session | 1. Start new session | Progress shows 0/10 |
| TC-5.1.4 | Verify score reset | New session | 1. Start new session | Correct/incorrect counts at 0 |


### TC-5.2: Auto-Present Next Problem
**Requirement:** 5.2 - Automatically present next problem after completion

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-5.2.1 | Verify auto-advance after correct | Correct answer submitted | 1. Submit correct answer 2. Wait 2 seconds | New problem displayed automatically |
| TC-5.2.2 | Verify auto-advance after incorrect | Incorrect answer submitted | 1. Submit wrong answer 2. Wait 2 seconds | New problem displayed automatically |
| TC-5.2.3 | Verify progress increments | Problem completed | 1. Complete problem | Progress counter increases by 1 |
| TC-5.2.4 | Verify input cleared | New problem displayed | 1. Complete problem 2. View input | Answer input field is empty |

### TC-5.3: Save Progress on Session End
**Requirement:** 5.3 - Save all progress data when session ends

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-5.3.1 | Verify End Session button works | Session in progress | 1. Click "End Session" | Session ends, summary displayed |
| TC-5.3.2 | Verify data saved on end | Session ended | 1. End session 2. Check Analytics | Session data appears in history |
| TC-5.3.3 | Verify auto-end at session limit | Progress at 10/10 | 1. Complete final problem | Session automatically ends |

### TC-5.4: Track Session Duration
**Requirement:** 5.4 - Track duration of each session

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-5.4.1 | Verify timer displayed | Game section active | 1. View game interface | Timer visible showing elapsed time |
| TC-5.4.2 | Verify timer increments | Session in progress | 1. Wait 10 seconds | Timer shows ~0:10 |
| TC-5.4.3 | Verify duration in summary | Session ended | 1. End session 2. View summary | Duration displayed in summary |
| TC-5.4.4 | Verify timer format | Timer running | 1. View timer | Format is MM:SS |

### TC-5.5: Display Session Summary
**Requirement:** 5.5 - Display performance summary when session ends

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-5.5.1 | Verify summary modal appears | Session ended | 1. End session | Summary modal displayed |
| TC-5.5.2 | Verify accuracy in summary | Session ended | 1. View summary | Accuracy percentage shown |
| TC-5.5.3 | Verify correct/incorrect count | Session ended | 1. View summary | Correct and incorrect counts shown |
| TC-5.5.4 | Verify duration in summary | Session ended | 1. View summary | Session duration displayed |
| TC-5.5.5 | Verify avg response time | Session ended | 1. View summary | Average response time shown |
| TC-5.5.6 | Verify encouraging message | Session ended | 1. View summary | Appropriate message based on performance |
| TC-5.5.7 | Verify "Start New Session" button | Summary displayed | 1. Click button | New session begins, modal closes |

---

## Requirement 6: Data Persistence

### TC-6.1: Persist Performance Data Immediately
**Requirement:** 6.1 - Persist all performance data immediately

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-6.1.1 | Verify data saved after each problem | Problem completed | 1. Complete problem 2. Check storage | Problem data saved to localStorage |
| TC-6.1.2 | Verify no data loss on crash | Mid-session | 1. Complete 5 problems 2. Simulate crash 3. Reload | Previous data preserved |

### TC-6.2: Save Settings Immediately
**Requirement:** 6.2 - Save configuration changes immediately

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-6.2.1 | Verify settings saved on click | Settings modified | 1. Change settings 2. Click Save | Settings saved to localStorage |
| TC-6.2.2 | Verify confirmation shown | Settings saved | 1. Save settings | "Settings Saved" confirmation appears |


### TC-6.3: Load Previous Settings and Progress
**Requirement:** 6.3 - Load previous settings and progress on return

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-6.3.1 | Verify settings loaded on start | Settings previously saved | 1. Reload page 2. Check Settings | Previous settings restored |
| TC-6.3.2 | Verify progress data loaded | Previous sessions exist | 1. Reload page 2. Check Analytics | Historical data displayed |

### TC-6.4: Maintain Historical Data
**Requirement:** 6.4 - Maintain historical data for analytics

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-6.4.1 | Verify multiple sessions stored | 5 sessions completed | 1. View Analytics | All 5 sessions in history |
| TC-6.4.2 | Verify data accumulates | New session completed | 1. Complete session 2. Check Analytics | New session added to existing data |

### TC-6.5: Data Corruption Recovery
**Requirement:** 6.5 - Notify player and provide recovery options if corruption detected

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-6.5.1 | Verify corruption detection | Corrupted localStorage | 1. Corrupt data manually 2. Reload | Error notification displayed |
| TC-6.5.2 | Verify recovery option | Corruption detected | 1. View error message | "Reset to defaults" option available |
| TC-6.5.3 | Verify graceful degradation | Storage unavailable | 1. Disable localStorage 2. Use app | App functions with defaults |

---

## Requirement 7: Adaptive Learning

### TC-7.1: Mark Incorrect Problem Types for Practice
**Requirement:** 7.1 - Mark problem type for additional practice when answered incorrectly

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-7.1.1 | Verify problem type marked | Incorrect answer on mult_1digit | 1. Answer incorrectly | Problem type flagged for practice |
| TC-7.1.2 | Verify practice indicator shown | Problem type needs practice | 1. View game interface | "Focus areas" hint displayed |
| TC-7.1.3 | Verify multiple types can be marked | Multiple incorrect types | 1. Miss different types | All incorrect types marked |

### TC-7.2: Increase Frequency of Weak Areas
**Requirement:** 7.2 - Increase frequency of difficult problem types

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-7.2.1 | Verify weak areas appear more often | Division marked for practice | 1. Generate 20 problems | Division appears >50% of time |
| TC-7.2.2 | Verify priority selection | Multiple weak areas | 1. Generate problems | Weak areas prioritized (70% chance) |

### TC-7.3: Mastery After Consecutive Correct
**Requirement:** 7.3 - Consider problem type mastered after 2 consecutive correct answers

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-7.3.1 | Verify mastery after 2 correct | Problem type needs practice | 1. Answer correctly twice | Problem type no longer marked for practice |
| TC-7.3.2 | Verify counter resets on incorrect | 1 consecutive correct | 1. Answer incorrectly | Counter resets to 0 |
| TC-7.3.3 | Verify non-consecutive doesn't count | Correct, incorrect, correct | 1. Answer pattern | Still needs practice (not consecutive) |


### TC-7.4: Track Problem Types Separately
**Requirement:** 7.4 - Track problem types separately for multiplication and division

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-7.4.1 | Verify separate tracking | Both operations used | 1. View adaptive data | Separate stats for mult and div |
| TC-7.4.2 | Verify mult mastery independent | Mult mastered, div not | 1. Check status | Mult shows mastered, div shows practice |
| TC-7.4.3 | Verify problem type granularity | Different digit combinations | 1. View stats | Separate tracking for 1digit, 2digit |

### TC-7.5: Prioritize Practice Areas in Generation
**Requirement:** 7.5 - Prioritize problem types needing practice over mastered types

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-7.5.1 | Verify practice types selected first | Division needs practice | 1. Generate 10 problems | Majority are division |
| TC-7.5.2 | Verify mastered types still appear | All types mastered | 1. Generate problems | Problems still generated (random) |
| TC-7.5.3 | Verify 70% priority rule | Practice areas exist | 1. Generate 100 problems | ~70% from practice areas |

---

## Requirement 8: User Interface

### TC-8.1: Large Readable Text for Problems
**Requirement:** 8.1 - Present problems in large, readable text

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-8.1.1 | Verify font size | Problem displayed | 1. Inspect CSS | Font size ≥ 3rem (48px) |
| TC-8.1.2 | Verify readability on mobile | Mobile viewport | 1. View on mobile | Text remains readable |
| TC-8.1.3 | Verify high contrast | Problem displayed | 1. Check contrast | White text on colored background |
| TC-8.1.4 | Verify kid-friendly font | Problem displayed | 1. View font | Friendly, clear font (Comic Sans or similar) |

### TC-8.2: Clear Navigation
**Requirement:** 8.2 - Provide clear navigation between game, settings, and analytics

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-8.2.1 | Verify navigation buttons visible | Any page | 1. View header | Game, Settings, Analytics buttons visible |
| TC-8.2.2 | Verify navigation works | Any page | 1. Click each nav button | Correct section displayed |
| TC-8.2.3 | Verify active state | Section selected | 1. Click nav button | Active button highlighted |
| TC-8.2.4 | Verify navigation on mobile | Mobile viewport | 1. View navigation | Buttons accessible and usable |

### TC-8.3: Visual Indicators for Answers
**Requirement:** 8.3 - Provide visual indicators for correct and incorrect answers

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-8.3.1 | Verify green for correct | Correct answer | 1. Submit correct answer | Green checkmark/highlight shown |
| TC-8.3.2 | Verify red for incorrect | Incorrect answer | 1. Submit wrong answer | Red X/highlight shown |
| TC-8.3.3 | Verify animation on correct | Correct answer | 1. Submit correct answer | Pulse/bounce animation plays |
| TC-8.3.4 | Verify animation on incorrect | Incorrect answer | 1. Submit wrong answer | Shake animation plays |
| TC-8.3.5 | Verify icon visibility | Answer submitted | 1. View feedback | Icons large and clear |


### TC-8.4: Charts and Graphs for Analytics
**Requirement:** 8.4 - Use charts and graphs for easy comprehension

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-8.4.1 | Verify accuracy chart displayed | Analytics page | 1. View Analytics | Bar chart showing accuracy trend |
| TC-8.4.2 | Verify progress ring displayed | Analytics page | 1. View overall stats | Circular progress indicator |
| TC-8.4.3 | Verify charts are animated | Analytics page | 1. Load Analytics | Charts animate on display |
| TC-8.4.4 | Verify chart labels | Analytics page | 1. View charts | Data values labeled clearly |
| TC-8.4.5 | Verify colorful design | Analytics page | 1. View charts | Bright, engaging colors used |

### TC-8.5: Consistent Visual Design
**Requirement:** 8.5 - Maintain consistent visual design across all sections

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-8.5.1 | Verify consistent color scheme | All sections | 1. Navigate through all sections | Same color palette throughout |
| TC-8.5.2 | Verify consistent typography | All sections | 1. View all sections | Same fonts used everywhere |
| TC-8.5.3 | Verify consistent button styles | All sections | 1. View buttons | Same button styling throughout |
| TC-8.5.4 | Verify consistent spacing | All sections | 1. View layouts | Consistent padding/margins |
| TC-8.5.5 | Verify consistent card design | All sections | 1. View cards/panels | Same card styling throughout |
| TC-8.5.6 | Verify header consistency | All sections | 1. Navigate sections | Header remains consistent |

---

## Edge Cases and Boundary Tests

### TC-EDGE: Edge Case Tests

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-EDGE-1 | Minimum settings (all 1s) | Settings: all max = 1 | 1. Generate problems | Problems: 1×1=1, 1÷1=1 |
| TC-EDGE-2 | Maximum settings | Settings: all max = 20/200 | 1. Generate problems | Large problems generated correctly |
| TC-EDGE-3 | Very fast answer | Problem displayed | 1. Answer in <1 second | Response time recorded correctly |
| TC-EDGE-4 | Very slow answer | Problem displayed | 1. Answer after 60 seconds | Response time recorded correctly |
| TC-EDGE-5 | Empty session | Session started | 1. End session immediately | Summary shows 0 problems, 0% accuracy |
| TC-EDGE-6 | Single problem session | Session length = 1 | 1. Complete 1 problem | Session ends, summary shown |
| TC-EDGE-7 | Large answer | Problem: 20×20=400 | 1. Enter 400 | Answer accepted and validated |
| TC-EDGE-8 | Negative number input | Answer input | 1. Enter -5 | Handled appropriately (rejected or accepted based on design) |
| TC-EDGE-9 | Decimal input | Answer input | 1. Enter 3.5 | Handled appropriately |
| TC-EDGE-10 | Rapid submissions | Multiple problems | 1. Submit answers rapidly | All answers processed correctly |

---

## Accessibility Tests

### TC-A11Y: Accessibility Tests

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-A11Y-1 | Keyboard navigation | Any page | 1. Navigate using Tab key | All interactive elements focusable |
| TC-A11Y-2 | Focus indicators | Any page | 1. Tab through elements | Clear focus outline visible |
| TC-A11Y-3 | Screen reader compatibility | Any page | 1. Use screen reader | Content announced correctly |
| TC-A11Y-4 | Color contrast | All pages | 1. Check contrast ratios | WCAG AA compliant (4.5:1 minimum) |
| TC-A11Y-5 | Reduced motion support | Prefers-reduced-motion | 1. Enable reduced motion 2. View app | Animations disabled/reduced |
| TC-A11Y-6 | High contrast mode | High contrast enabled | 1. View app | Content remains visible and usable |
| TC-A11Y-7 | Touch targets | Mobile device | 1. Tap buttons | Buttons large enough (44x44px minimum) |

---

## Performance Tests

### TC-PERF: Performance Tests

| Test ID | Description | Preconditions | Steps | Expected Result |
|---------|-------------|---------------|-------|-----------------|
| TC-PERF-1 | Page load time | Fresh load | 1. Load application | Page loads in <3 seconds |
| TC-PERF-2 | Problem generation speed | Session active | 1. Complete problem | New problem appears in <500ms |
| TC-PERF-3 | Animation smoothness | Any animation | 1. Trigger animation | Animation runs at 60fps |
| TC-PERF-4 | Large data handling | 100+ sessions | 1. View Analytics | Page loads without lag |
| TC-PERF-5 | Memory usage | Extended session | 1. Play for 30 minutes | No memory leaks |

---

## Summary

| Requirement | Test Cases | Coverage |
|-------------|------------|----------|
| Req 1: Problem Generation | TC-1.1 to TC-1.5 | 15 tests |
| Req 2: Settings Configuration | TC-2.1 to TC-2.5 | 14 tests |
| Req 3: Answer Validation | TC-3.1 to TC-3.5 | 16 tests |
| Req 4: Progress Analytics | TC-4.1 to TC-4.6 | 18 tests |
| Req 5: Session Management | TC-5.1 to TC-5.5 | 18 tests |
| Req 6: Data Persistence | TC-6.1 to TC-6.5 | 9 tests |
| Req 7: Adaptive Learning | TC-7.1 to TC-7.5 | 14 tests |
| Req 8: User Interface | TC-8.1 to TC-8.5 | 20 tests |
| Edge Cases | TC-EDGE | 10 tests |
| Accessibility | TC-A11Y | 7 tests |
| Performance | TC-PERF | 5 tests |
| **Total** | | **146 tests** |