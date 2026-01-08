// Math Learning Game - Full Implementation with Real Components
// Integrates: Problem, Settings, AnswerValidator, ProgressTracker, AnalyticsEngine, AdaptiveLearning, Session, DataPersistence

class MathGameUI {
    constructor() {
        this.currentSection = 'game';
        this.timerInterval = null;
        this.problemStartTime = null;
        
        // Initialize real components
        this.initializeComponents();
        this.init();
    }

    initializeComponents() {
        // Initialize settings (loads from localStorage if available)
        this.settings = new Settings();
        
        // Initialize progress tracker (loads history from localStorage)
        this.progressTracker = new ProgressTracker();
        
        // Initialize analytics engine
        this.analyticsEngine = new AnalyticsEngine(this.progressTracker);
        
        // Initialize adaptive learning system
        this.adaptiveLearning = new AdaptiveLearningSystem();
        
        // Initialize problem generator with current settings
        this.problemGenerator = new ProblemGenerator(this.settings.getSettings());
        
        // Initialize session
        this.session = new Session(
            this.settings,
            this.progressTracker,
            this.adaptiveLearning,
            this.problemGenerator
        );
        
        // Set up callbacks
        this.session.onTimerUpdate = (time) => this.updateTimerDisplay(time);
        this.session.onProblemComplete = (result) => this.handleProblemComplete(result);
        this.session.onSessionEnd = (summary) => this.showSessionSummary(summary);
    }

    init() {
        this.renderApp();
        this.attachEventListeners();
        this.showSection('game');
    }

    renderApp() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <header class="header" role="banner">
                <nav class="nav-container" role="navigation" aria-label="Main navigation">
                    <div class="logo">🧮 Math Master</div>
                    <div class="nav-buttons" role="group" aria-label="Navigation buttons">
                        <button class="btn btn-primary active" data-section="game" aria-pressed="true" tabindex="0">Play Game</button>
                        <button class="btn btn-secondary" data-section="settings" aria-pressed="false" tabindex="0">Settings</button>
                        <button class="btn btn-accent" data-section="analytics" aria-pressed="false" tabindex="0">Analytics</button>
                    </div>
                </nav>
            </header>
            <main class="main-content" role="main">
                <div id="game-section" class="section" style="display: none;">
                    ${this.renderGameSection()}
                </div>
                <div id="settings-section" class="section" style="display: none;">
                    ${this.renderSettingsSection()}
                </div>
                <div id="analytics-section" class="section" style="display: none;">
                    ${this.renderAnalyticsSection()}
                </div>
            </main>
        `;
    }

    renderGameSection() {
        const problem = this.session.getCurrentProblem();
        const progress = this.session.getProgress();
        const elapsedTime = this.session.getElapsedTime() || 0;
        const operator = problem ? (problem.operation === 'multiplication' ? '×' : '÷') : '×';
        const problemText = problem ? `${problem.operand1} ${operator} ${problem.operand2} = ?` : 'Loading...';
        
        return `
            <h2 class="section-title">Math Practice</h2>
            <div class="game-container">
                <div class="session-info">
                    <div class="session-timer">
                        <span class="timer-icon" aria-hidden="true">⏱️</span>
                        <span class="timer-value" id="session-timer">${this.formatTime(elapsedTime)}</span>
                    </div>
                    <div class="session-score">
                        <span class="score-correct">✓ ${progress.correct}</span>
                        <span class="score-incorrect">✗ ${progress.incorrect}</span>
                    </div>
                    <button class="end-session-btn" id="end-session">End Session</button>
                </div>
                
                <div class="progress-container">
                    <div class="progress-label">
                        <span>Progress</span>
                        <span>${progress.current}/${progress.total}</span>
                    </div>
                    <div class="progress-bar" role="progressbar" aria-valuenow="${progress.current}" aria-valuemin="0" aria-valuemax="${progress.total}" aria-label="Session progress">
                        <div class="progress-fill" style="width: ${(progress.current / progress.total) * 100}%"></div>
                    </div>
                </div>
                
                <div class="problem-display" aria-live="polite" aria-atomic="true">
                    ${problemText}
                </div>
                
                <div class="answer-section">
                    <label for="answer-input" class="sr-only">Your answer</label>
                    <input type="number" class="answer-input" id="answer-input" 
                           placeholder="Your answer" inputmode="numeric" pattern="[0-9]*"
                           aria-label="Enter your answer" aria-describedby="answer-hint" tabindex="0">
                    <span id="answer-hint" class="sr-only">Type a number and press Enter or click Submit</span>
                    <button class="submit-btn btn-primary" id="submit-answer" aria-label="Submit answer" tabindex="0">Submit Answer</button>
                </div>
                
                <div class="feedback-area" id="feedback-area" aria-live="assertive" aria-atomic="true">
                    <div class="feedback-icon correct" style="display: none;">✓</div>
                    <div class="feedback-message">Enter your answer above!</div>
                </div>
                
                <div class="adaptive-indicator" id="adaptive-indicator">
                    ${this.renderAdaptiveIndicator()}
                </div>
            </div>
        `;
    }

    renderAdaptiveIndicator() {
        const practiceAreas = this.adaptiveLearning.getPracticeAreas();
        
        if (practiceAreas.length > 0) {
            return `
                <div class="practice-hint">
                    <span class="hint-icon">💡</span>
                    <span>Focus areas: ${practiceAreas.map(type => this.formatProblemType(type)).join(', ')}</span>
                </div>
            `;
        }
        return '<div class="practice-hint mastered"><span class="hint-icon">⭐</span><span>Great progress!</span></div>';
    }

    formatProblemType(type) {
        const parts = type.split('_');
        const op = parts[0] === 'mult' ? 'Multiplication' : 'Division';
        return `${op} (${parts[1]})`;
    }

    renderSettingsSection() {
        const settings = this.settings.getSettings();
        
        return `
            <h2 class="section-title">Game Settings</h2>
            <div class="settings-container">
                <div class="settings-panel">
                    <div class="settings-error" id="settings-error" style="display: none;"></div>
                    
                    <div class="settings-group">
                        <h3 class="settings-group-title">Multiplication Settings</h3>
                        <div class="slider-container">
                            <div class="slider-label">
                                <span>First Number (Max)</span>
                                <span class="slider-value" id="mult-op1-value">${settings.multiplication.maxOperand1}</span>
                            </div>
                            <input type="range" class="slider" id="mult-op1-slider" 
                                   min="1" max="20" value="${settings.multiplication.maxOperand1}">
                        </div>
                        <div class="slider-container">
                            <div class="slider-label">
                                <span>Second Number (Max)</span>
                                <span class="slider-value" id="mult-op2-value">${settings.multiplication.maxOperand2}</span>
                            </div>
                            <input type="range" class="slider" id="mult-op2-slider" 
                                   min="1" max="20" value="${settings.multiplication.maxOperand2}">
                        </div>
                    </div>
                    
                    <div class="settings-group">
                        <h3 class="settings-group-title">Division Settings</h3>
                        <div class="slider-container">
                            <div class="slider-label">
                                <span>Dividend (Max)</span>
                                <span class="slider-value" id="div-dividend-value">${settings.division.maxDividend}</span>
                            </div>
                            <input type="range" class="slider" id="div-dividend-slider" 
                                   min="10" max="200" value="${settings.division.maxDividend}">
                        </div>
                        <div class="slider-container">
                            <div class="slider-label">
                                <span>Divisor (Max)</span>
                                <span class="slider-value" id="div-divisor-value">${settings.division.maxDivisor}</span>
                            </div>
                            <input type="range" class="slider" id="div-divisor-slider" 
                                   min="1" max="20" value="${settings.division.maxDivisor}">
                        </div>
                    </div>
                    
                    <div class="settings-group">
                        <h3 class="settings-group-title">Session Settings</h3>
                        <div class="slider-container">
                            <div class="slider-label">
                                <span>Problems per Session</span>
                                <span class="slider-value" id="session-length-value">${settings.sessionLength}</span>
                            </div>
                            <input type="range" class="slider" id="session-length-slider" 
                                   min="5" max="50" value="${settings.sessionLength}">
                        </div>
                    </div>
                    
                    <div class="settings-actions">
                        <button class="save-btn btn-primary" id="save-settings">Save Settings</button>
                        <button class="reset-btn btn-secondary" id="reset-settings">Reset to Default</button>
                    </div>
                </div>
                
                <div class="preview-panel">
                    <h3 class="preview-title">Live Preview</h3>
                    <div class="preview-examples" id="preview-examples">
                        ${this.generatePreviewProblems()}
                    </div>
                    <div class="preview-note">
                        <small>Example problems based on your settings</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderAnalyticsSection() {
        const trends = this.analyticsEngine.calculateAccuracyTrends();
        const responseTimes = this.analyticsEngine.getAverageResponseTimes();
        const weakAreas = this.analyticsEngine.identifyWeakAreas();
        const summary = this.analyticsEngine.createProgressSummary();
        const chartData = this.analyticsEngine.generateAccuracyChart();
        
        return `
            <h2 class="section-title">Your Progress</h2>
            <div class="analytics-container">
                <div class="analytics-card">
                    <h3 class="analytics-title">Accuracy Trend</h3>
                    <div class="chart-container">
                        <div class="mock-chart">
                            ${chartData.datasets[0].data.map((accuracy, i) => 
                                `<div class="chart-bar" style="--bar-height: ${accuracy * 2}px; height: ${accuracy * 2}px;" data-value="${accuracy}%"></div>`
                            ).join('')}
                        </div>
                    </div>
                    <div class="chart-labels">
                        ${chartData.labels.map(label => `<span class="chart-label">${label}</span>`).join('')}
                    </div>
                    <div class="trend-indicator ${trends.trend === 'improving' ? 'up' : trends.trend === 'declining' ? 'down' : ''}">
                        <span class="trend-arrow">${trends.trend === 'improving' ? '↗' : trends.trend === 'declining' ? '↘' : '→'}</span>
                        <span>${trends.trend === 'improving' ? 'Improving!' : trends.trend === 'declining' ? 'Keep practicing!' : 'Stable'}</span>
                    </div>
                </div>
                
                <div class="analytics-card">
                    <h3 class="analytics-title">Overall Statistics</h3>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <span class="stat-value">${summary.overall.averageAccuracy}%</span>
                            <span class="stat-label">Accuracy</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value">${summary.overall.totalProblems}</span>
                            <span class="stat-label">Problems</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value">${(summary.overall.averageResponseTime / 1000).toFixed(1)}s</span>
                            <span class="stat-label">Avg Time</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value">${summary.overall.totalSessions}</span>
                            <span class="stat-label">Sessions</span>
                        </div>
                    </div>
                    <div class="progress-ring" style="margin-top: 2rem;">
                        <div class="progress-ring-circle" style="--progress-angle: ${summary.overall.averageAccuracy * 3.6}deg;">
                            <div class="progress-ring-text">${summary.overall.averageAccuracy}%</div>
                        </div>
                    </div>
                </div>
                
                <div class="analytics-card">
                    <h3 class="analytics-title">Response Times by Operation</h3>
                    <div class="operation-times">
                        <div class="operation-time-item multiplication">
                            <div class="operation-icon">✖️</div>
                            <div class="operation-details">
                                <span class="operation-name">Multiplication</span>
                                <span class="operation-time">${(responseTimes.multiplication.averageTime / 1000).toFixed(1)}s avg</span>
                                <span class="operation-count">${responseTimes.multiplication.count} problems</span>
                            </div>
                            <div class="time-bar-container">
                                <div class="time-bar" style="width: ${Math.min((responseTimes.multiplication.averageTime / 5000) * 100, 100)}%"></div>
                            </div>
                        </div>
                        <div class="operation-time-item division">
                            <div class="operation-icon">➗</div>
                            <div class="operation-details">
                                <span class="operation-name">Division</span>
                                <span class="operation-time">${(responseTimes.division.averageTime / 1000).toFixed(1)}s avg</span>
                                <span class="operation-count">${responseTimes.division.count} problems</span>
                            </div>
                            <div class="time-bar-container">
                                <div class="time-bar" style="width: ${Math.min((responseTimes.division.averageTime / 5000) * 100, 100)}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="analytics-card">
                    <h3 class="analytics-title">Problem Type Performance</h3>
                    <div class="problem-type-grid">
                        ${weakAreas.allAreas.map(area => `
                            <div class="problem-type-item ${area.accuracy < 80 ? 'needs-practice' : 'mastered'}">
                                <div class="type-name">${this.formatProblemType(area.type)}</div>
                                <div class="type-accuracy">${area.accuracy}%</div>
                                <div class="type-bar">
                                    <div class="type-bar-fill" style="width: ${area.accuracy}%"></div>
                                </div>
                                ${area.accuracy < 80 ? '<span class="practice-badge">Needs Practice</span>' : '<span class="mastery-badge">✓ Strong</span>'}
                            </div>
                        `).join('') || '<p>Complete some sessions to see your performance!</p>'}
                    </div>
                </div>
                
                <div class="analytics-card">
                    <h3 class="analytics-title">Achievements</h3>
                    <div class="achievements-container">
                        ${this.analyticsEngine.getAchievements().map(achievement => `
                            <div class="achievement-badge ${achievement.unlocked ? '' : 'locked'}">
                                <div class="achievement-icon">${achievement.icon}</div>
                                <div class="achievement-title">${achievement.title}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    generatePreviewProblems() {
        const settings = this.settings.getSettings();
        const problems = [];
        
        const multOp1 = Math.floor(Math.random() * settings.multiplication.maxOperand1) + 1;
        const multOp2 = Math.floor(Math.random() * settings.multiplication.maxOperand2) + 1;
        problems.push(`<div class="preview-problem multiplication">${multOp1} × ${multOp2} = ${multOp1 * multOp2}</div>`);
        
        const divisor = Math.floor(Math.random() * settings.division.maxDivisor) + 1;
        const quotient = Math.floor(Math.random() * 10) + 1;
        const dividend = Math.min(divisor * quotient, settings.division.maxDividend);
        problems.push(`<div class="preview-problem division">${dividend} ÷ ${divisor} = ${Math.floor(dividend / divisor)}</div>`);
        
        return problems.join('');
    }

    formatTime(ms) {
        if (!ms) return '0:00';
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    updateTimerDisplay(timeMs) {
        const timerEl = document.getElementById('session-timer');
        if (timerEl) {
            timerEl.textContent = this.formatTime(timeMs);
        }
    }

    handleProblemComplete(result) {
        // Update adaptive learning
        const problem = this.session.getCurrentProblem();
        if (problem) {
            this.adaptiveLearning.recordAttempt(problem, result.isCorrect);
        }
    }

    attachEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.dataset.section) {
                this.showSection(e.target.dataset.section);
            }
        });

        // Game interactions
        document.addEventListener('click', (e) => {
            if (e.target.id === 'submit-answer') {
                this.handleAnswerSubmit();
            }
            if (e.target.id === 'end-session') {
                this.handleEndSession();
            }
        });

        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'answer-input' && e.key === 'Enter') {
                this.handleAnswerSubmit();
            }
        });

        // Settings interactions
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('slider')) {
                this.handleSliderChange(e.target);
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.id === 'save-settings') {
                this.handleSaveSettings();
            }
            if (e.target.id === 'reset-settings') {
                this.handleResetSettings();
            }
        });
    }

    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-buttons .btn').forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
            if (btn.dataset.section === sectionName) {
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            }
        });

        // Show/hide sections
        document.querySelectorAll('.section').forEach(section => {
            section.style.display = 'none';
        });
        
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
            
            // Re-render section content
            if (sectionName === 'game') {
                targetSection.innerHTML = this.renderGameSection();
                if (!this.session.isSessionActive()) {
                    this.session.start();
                }
                document.getElementById('answer-input')?.focus();
            } else if (sectionName === 'analytics') {
                targetSection.innerHTML = this.renderAnalyticsSection();
            } else if (sectionName === 'settings') {
                targetSection.innerHTML = this.renderSettingsSection();
            }
        }

        this.currentSection = sectionName;
    }

    handleAnswerSubmit() {
        const input = document.getElementById('answer-input');
        const feedbackArea = document.getElementById('feedback-area');
        const userAnswer = input.value;
        const problem = this.session.getCurrentProblem();
        
        if (!problem) return;

        // Use AnswerValidator
        const validationResult = AnswerValidator.validate(problem, userAnswer);
        
        // Add visual feedback to input
        input.classList.remove('correct', 'incorrect');
        
        if (!validationResult.isValid) {
            feedbackArea.innerHTML = `
                <div class="feedback-icon incorrect">⚠️</div>
                <div class="feedback-message text-warning">${validationResult.feedback}</div>
            `;
            input.focus();
            return;
        }

        input.classList.add(validationResult.isCorrect ? 'correct' : 'incorrect');

        // Submit to session
        const result = this.session.submitAnswer(validationResult.userAnswer);
        
        // Show feedback
        feedbackArea.innerHTML = `
            <div class="feedback-icon ${validationResult.isCorrect ? 'correct' : 'incorrect'}">
                ${validationResult.isCorrect ? '✓' : '✗'}
            </div>
            <div class="feedback-message">
                ${validationResult.feedback}
            </div>
        `;

        // Update score display
        const progress = this.session.getProgress();
        const scoreCorrect = document.querySelector('.score-correct');
        const scoreIncorrect = document.querySelector('.score-incorrect');
        if (scoreCorrect) scoreCorrect.textContent = `✓ ${progress.correct}`;
        if (scoreIncorrect) scoreIncorrect.textContent = `✗ ${progress.incorrect}`;

        // Auto-proceed to next problem
        setTimeout(() => {
            if (this.session.isSessionActive()) {
                this.session.nextProblem();
                this.refreshGameSection();
            }
        }, 1500);
    }

    refreshGameSection() {
        const gameSection = document.getElementById('game-section');
        if (gameSection && this.currentSection === 'game') {
            gameSection.innerHTML = this.renderGameSection();
            document.getElementById('answer-input')?.focus();
        }
    }

    handleEndSession() {
        const summary = this.session.end();
        this.showSessionSummary(summary);
    }

    showSessionSummary(summary) {
        const modal = document.createElement('div');
        modal.className = 'session-summary-modal';
        modal.innerHTML = `
            <div class="session-summary-content">
                <h2 class="summary-title">🎉 Session Complete!</h2>
                <div class="summary-stats">
                    <div class="summary-stat">
                        <span class="summary-value">${summary.accuracy}%</span>
                        <span class="summary-label">Accuracy</span>
                    </div>
                    <div class="summary-stat">
                        <span class="summary-value">${summary.correctAnswers}/${summary.totalProblems}</span>
                        <span class="summary-label">Correct</span>
                    </div>
                    <div class="summary-stat">
                        <span class="summary-value">${(summary.averageResponseTime / 1000).toFixed(1)}s</span>
                        <span class="summary-label">Avg Time</span>
                    </div>
                    <div class="summary-stat">
                        <span class="summary-value">${summary.formattedDuration || this.formatTime(summary.duration)}</span>
                        <span class="summary-label">Duration</span>
                    </div>
                </div>
                <div class="summary-message">
                    ${summary.message}
                </div>
                <button class="btn btn-primary summary-close" id="close-summary">Start New Session</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.getElementById('close-summary').addEventListener('click', () => {
            document.body.removeChild(modal);
            this.startNewSession();
        });
    }

    startNewSession() {
        // Update problem generator with current settings
        this.problemGenerator.updateSettings(this.settings.getSettings());
        
        // Create new session
        this.session = new Session(
            this.settings,
            this.progressTracker,
            this.adaptiveLearning,
            this.problemGenerator
        );
        this.session.onTimerUpdate = (time) => this.updateTimerDisplay(time);
        this.session.onProblemComplete = (result) => this.handleProblemComplete(result);
        this.session.onSessionEnd = (summary) => this.showSessionSummary(summary);
        
        this.session.start();
        this.refreshGameSection();
    }

    handleSliderChange(slider) {
        const value = slider.value;
        const valueDisplay = document.getElementById(slider.id.replace('-slider', '-value'));
        if (valueDisplay) {
            valueDisplay.textContent = value;
        }

        // Update preview
        const previewContainer = document.getElementById('preview-examples');
        if (previewContainer) {
            // Temporarily update settings for preview
            const tempSettings = { ...this.settings.getSettings() };
            if (slider.id === 'mult-op1-slider') {
                tempSettings.multiplication.maxOperand1 = parseInt(value);
            } else if (slider.id === 'mult-op2-slider') {
                tempSettings.multiplication.maxOperand2 = parseInt(value);
            } else if (slider.id === 'div-dividend-slider') {
                tempSettings.division.maxDividend = parseInt(value);
            } else if (slider.id === 'div-divisor-slider') {
                tempSettings.division.maxDivisor = parseInt(value);
            }
            previewContainer.innerHTML = this.generatePreviewProblemsWithSettings(tempSettings);
        }
        
        // Clear any error messages
        const errorEl = document.getElementById('settings-error');
        if (errorEl) {
            errorEl.style.display = 'none';
        }
    }

    generatePreviewProblemsWithSettings(settings) {
        const problems = [];
        
        const multOp1 = Math.floor(Math.random() * settings.multiplication.maxOperand1) + 1;
        const multOp2 = Math.floor(Math.random() * settings.multiplication.maxOperand2) + 1;
        problems.push(`<div class="preview-problem multiplication">${multOp1} × ${multOp2} = ${multOp1 * multOp2}</div>`);
        
        const divisor = Math.floor(Math.random() * settings.division.maxDivisor) + 1;
        const quotient = Math.floor(Math.random() * 10) + 1;
        const dividend = Math.min(divisor * quotient, settings.division.maxDividend);
        problems.push(`<div class="preview-problem division">${dividend} ÷ ${divisor} = ${Math.floor(dividend / divisor)}</div>`);
        
        return problems.join('');
    }

    handleSaveSettings() {
        const errorEl = document.getElementById('settings-error');
        
        // Get values from sliders
        const newSettings = {
            multiplication: {
                maxOperand1: parseInt(document.getElementById('mult-op1-slider').value),
                maxOperand2: parseInt(document.getElementById('mult-op2-slider').value)
            },
            division: {
                maxDividend: parseInt(document.getElementById('div-dividend-slider').value),
                maxDivisor: parseInt(document.getElementById('div-divisor-slider').value)
            },
            sessionLength: parseInt(document.getElementById('session-length-slider').value)
        };
        
        // Validate settings
        const validation = Settings.validate(newSettings);
        
        if (!validation.isValid) {
            if (errorEl) {
                errorEl.innerHTML = validation.errors.map(e => `<div class="error-item">⚠️ ${e}</div>`).join('');
                errorEl.style.display = 'block';
            }
            return;
        }
        
        // Hide errors
        if (errorEl) {
            errorEl.style.display = 'none';
        }
        
        // Update and save settings
        this.settings.updateSettings(newSettings);
        const result = this.settings.saveSettings();
        
        if (result.success) {
            // Update problem generator
            this.problemGenerator.updateSettings(this.settings.getSettings());
            
            // Show save confirmation
            const confirmation = document.createElement('div');
            confirmation.className = 'save-confirmation';
            confirmation.innerHTML = '✓ Settings Saved Successfully!';
            document.body.appendChild(confirmation);

            setTimeout(() => {
                confirmation.classList.add('fade-out');
                setTimeout(() => {
                    if (document.body.contains(confirmation)) {
                        document.body.removeChild(confirmation);
                    }
                }, 500);
            }, 2000);
        }
    }

    handleResetSettings() {
        this.settings.resetToDefaults();
        this.settings.saveSettings();
        this.problemGenerator.updateSettings(this.settings.getSettings());
        
        // Re-render settings section
        document.getElementById('settings-section').innerHTML = this.renderSettingsSection();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mathGame = new MathGameUI();
});
