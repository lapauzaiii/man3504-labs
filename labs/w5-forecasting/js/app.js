/**
 * MAN3504 Week 5: Forecasting Methods Lab
 * Qualitative Forecasting, Regression, and Method Selection
 */

// Analytics tracker
const analytics = new LabAnalytics('W5-Forecasting');

// ============================================
// Phase 1: Regression Calculator
// ============================================

function calculateRegression(months, trendStrength, baseDemand) {
  // Generate synthetic data matching Cowford Coffee cold brew scenario
  const data = [];
  for (let t = 1; t <= months; t++) {
    const noise = (Math.random() - 0.5) * 30; // ±15 unit variation
    const demand = baseDemand + trendStrength * t + noise;
    data.push({ t, demand: Math.round(demand) });
  }

  // Calculate regression statistics
  const n = data.length;
  const sumT = data.reduce((sum, d) => sum + d.t, 0);
  const sumD = data.reduce((sum, d) => sum + d.demand, 0);
  const sumTD = data.reduce((sum, d) => sum + d.t * d.demand, 0);
  const sumT2 = data.reduce((sum, d) => sum + d.t * d.t, 0);

  const tMean = sumT / n;
  const dMean = sumD / n;

  // Slope (b) and intercept (a)
  const b = (n * sumTD - sumT * sumD) / (n * sumT2 - sumT * sumT);
  const a = dMean - b * tMean;

  // R-squared
  const ssRes = data.reduce((sum, d) => {
    const predicted = a + b * d.t;
    return sum + Math.pow(d.demand - predicted, 2);
  }, 0);
  const ssTot = data.reduce((sum, d) => sum + Math.pow(d.demand - dMean, 2), 0);
  const rSquared = 1 - (ssRes / ssTot);

  // Forecast for next period
  const nextT = months + 1;
  const forecast = a + b * nextT;

  // Standard error
  const mse = ssRes / (n - 2);
  const stdError = Math.sqrt(mse);
  const ci95Upper = forecast + 1.96 * stdError;
  const ci95Lower = forecast - 1.96 * stdError;

  return {
    data,
    slope: MathUtils.round(b, 2),
    intercept: MathUtils.round(a, 2),
    rSquared: MathUtils.round(rSquared, 3),
    forecast: Math.round(forecast),
    ci95Upper: Math.round(ci95Upper),
    ci95Lower: Math.round(ci95Lower),
    stdError: MathUtils.round(stdError, 2),
    equation: `ŷ = ${MathUtils.round(a, 1)} + ${MathUtils.round(b, 2)}x`,
  };
}

function displayRegressionResults(result) {
  const container = DOMUtils.query('#regression-results');
  container.innerHTML = '';

  // Regression equation and fit
  const eqBox = DOMUtils.create('div', 'calculation-result');
  eqBox.innerHTML = `
    <strong>Regression Equation:</strong><br>
    ${result.equation}<br>
    <br>
    <strong>Regression Fit (R²):</strong> ${result.rSquared}<br>
    <strong>Interpretation:</strong> ${(result.rSquared * 100).toFixed(1)}% of the variation in cold brew demand is explained by the linear trend.
  `;
  container.appendChild(eqBox);

  // Forecast
  const forecastBox = DOMUtils.create('div', 'calculation-result');
  forecastBox.innerHTML = `
    <strong>Forecast for Month ${result.data.length + 1}:</strong> ${result.forecast} units<br>
    <strong>95% Confidence Interval:</strong> [${result.ci95Lower}, ${result.ci95Upper}] units<br>
    <br>
    <strong>Interpretation:</strong> Plan inventory for the range, not a single point. If actual demand falls outside this range, the underlying trend may have changed.
  `;
  container.appendChild(forecastBox);

  analytics.track('regression_calculated', {
    months: result.data.length,
    rSquared: result.rSquared,
    forecast: result.forecast,
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const calcBtn = DOMUtils.query('#calc-regression');
  if (calcBtn) {
    calcBtn.addEventListener('click', () => {
      const months = parseInt(DOMUtils.query('#months-input').value);
      const trend = parseInt(DOMUtils.query('#trend-strength').value);
      const base = parseInt(DOMUtils.query('#base-demand').value);
      const result = calculateRegression(months, trend, base);
      displayRegressionResults(result);
    });
  }
});

// ============================================
// Phase 1: Method Selection Scenarios
// ============================================

const scenarios = [
  {
    id: 'coffee-new-flavor',
    cowford: 'Coffee',
    question: 'Cowford Coffee is launching a new seasonal cold brew flavor with NO prior sales history. Which approach is most appropriate?',
    options: [
      'A. 3-month moving average of similar products',
      'B. Market survey of likely customers or sales force composite estimate',
      'C. Exponential smoothing of competitor data',
      'D. Trend projection from past 12 months',
    ],
    correct: 1,
    explanation:
      'With no sales history, quantitative time-series methods cannot work. Qualitative methods (market survey, sales force composite) are necessary to estimate initial demand from judgment and customer research.',
    concept: 'Qualitative vs. Quantitative',
  },
  {
    id: 'green-build-3year',
    cowford: 'Green Build',
    question:
      'Green Build needs a 3-year forecast for prefabricated modular housing demand—a long horizon with high technological and regulatory uncertainty. Only a small pool of in-house experts exists. Best method?',
    options: [
      'A. Delphi method with the small expert panel',
      'B. 12-month moving average of prototype sales',
      'C. Regression with regional construction growth',
      'D. Naive forecast (assume this year = next year)',
    ],
    correct: 0,
    explanation:
      'Delphi is ideal for long-horizon, highly uncertain forecasts using a small, geographically dispersed expert panel. It does not require in-person meetings and reduces groupthink through anonymity and iteration.',
    concept: 'Delphi Method',
  },
  {
    id: 'logistics-regression',
    cowford: 'Logistics',
    question:
      'Logistics runs a regression of monthly parcel volume against regional e-commerce growth rate and finds R² = 0.79. What does this mean?',
    options: [
      'A. The forecast is accurate 79% of the time',
      'B. About 79% of the variation in parcel volume is explained by e-commerce growth',
      'C. The regression proves that e-commerce growth CAUSES parcel volume increases',
      'D. The model will always outperform exponential smoothing',
    ],
    correct: 1,
    explanation:
      'R² = 0.79 means 79% of the observed variation in parcel volume is explained by the fitted model (e-commerce growth). It does NOT prove causation, and a high R² does not guarantee predictive accuracy in new contexts.',
    concept: 'Interpreting R²',
  },
  {
    id: 'medical-supply-contract',
    cowford: 'Medical Supply',
    question:
      'Medical Supply is forecasting demand for a contract renewal cycle—demand is largely set by contract terms, but account managers see real variation in how customers use products. Where should the forecasting focus?',
    options: [
      'A. Time-series moving average of historical invoices',
      'B. Sales force composite from account managers aware of customer usage patterns',
      'C. Naive method (last period = next period)',
      'D. Exponential smoothing of competitor pricing',
    ],
    correct: 1,
    explanation:
      'Sales force composite works best here. Account managers are closest to customers and see usage variation that contract terms alone do not capture. Their input captures the nuance quantitative methods miss.',
    concept: 'Sales Force Composite',
  },
  {
    id: 'bullwhip-effect',
    cowford: 'Brewery',
    question:
      'Brewery runs a weekend promotion offering deep discounts on craft beer. Suppliers see the spike and interpret it as permanent growth, doubling their orders. Which action would BEST limit the bullwhip effect?',
    options: [
      'A. Place even larger orders to protect inventory at every tier',
      'B. Share promotion plans and point-of-sale demand data across the supply chain',
      'C. Lengthen ordering cycles to reduce order frequency',
      'D. Hide true inventory levels from suppliers',
    ],
    correct: 1,
    explanation:
      'Transparency and data sharing are the antidote to the bullwhip effect. When suppliers see actual customer demand (not inflated order signals), they forecast accurately and avoid overproduction. This is the foundation of collaborative forecasting and VMI.',
    concept: 'Demand Management & Bullwhip Effect',
  },
];

function displayScenarios() {
  const container = DOMUtils.query('#scenario-container');
  if (!container) return;

  container.classList.add('flashcard-deck');

  scenarios.forEach((s, idx) => {
    let showingAnswer = false;
    const card = DOMUtils.create('button', 'flashcard');
    card.setAttribute('type', 'button');
    card.setAttribute('aria-label', `Scenario ${idx + 1}: ${s.cowford}. Click to show answer.`);

    const renderCard = () => {
      card.innerHTML = '';
      const surface = DOMUtils.create('div', 'flashcard-surface');

      const side = DOMUtils.create('div', 'flashcard-side');
      side.textContent = showingAnswer ? 'Answer' : 'Question';

      const title = DOMUtils.create('div', 'flashcard-title');
      title.textContent = `Scenario ${idx + 1}: ${s.cowford}`;

      const main = DOMUtils.create('div', 'flashcard-main');
      main.textContent = showingAnswer ? s.options[s.correct] : s.question;

      const detail = DOMUtils.create('div', 'flashcard-detail');
      if (showingAnswer) {
        detail.innerHTML = `
          <strong>Why:</strong> ${s.explanation}<br>
          <strong>Concept:</strong> ${s.concept}
        `;
      } else {
        const optList = DOMUtils.create('ul', 'answer-choice-list');
        s.options.forEach((opt) => {
          const item = DOMUtils.create('li', '');
          item.textContent = opt;
          optList.appendChild(item);
        });
        detail.appendChild(optList);
      }

      const prompt = DOMUtils.create('div', 'flashcard-prompt');
      prompt.textContent = showingAnswer ? 'Click to return to the question' : 'Click card to check your answer';

      surface.appendChild(side);
      surface.appendChild(title);
      surface.appendChild(main);
      surface.appendChild(detail);
      surface.appendChild(prompt);
      card.appendChild(surface);
    };

    card.addEventListener('click', () => {
      showingAnswer = !showingAnswer;
      card.setAttribute(
        'aria-label',
        showingAnswer
          ? `Scenario ${idx + 1}: ${s.cowford}. Answer shown. Click to return to question.`
          : `Scenario ${idx + 1}: ${s.cowford}. Click to show answer.`
      );
      renderCard();
      analytics.track('scenario_flashcard_toggled', {
        scenario: s.id,
        showingAnswer,
      });
    });

    renderCard();
    container.appendChild(card);
  });
}

// ============================================
// Phase 2: Practice cards (written for this lab; not drawn from W5.C)
// ============================================

const quizzes = [
  {
    id: 'q1',
    question: 'Cowford Green Build needs a five-year forecast of demand for net-zero homes, a market with no sales history. It asks eight outside experts for estimates over three anonymous rounds, sharing a summary between rounds. Which method is this?',
    type: 'multiple-choice',
    options: ['Delphi method', 'Jury of executive opinion', 'Market survey', 'Linear regression'],
    correctAnswer: 0,
    explanation: 'Anonymous, repeated rounds of expert input with feedback between rounds is the Delphi method. Anonymity keeps one strong voice from steering the group.',
  },
  {
    id: 'q2',
    question: 'Before launching an oat-milk cold brew, Cowford Coffee asks 400 customers in its cafés whether they would buy it at $5.50. Which method is this, and what is its main weakness?',
    type: 'multiple-choice',
    options: [
      'Sales force composite; salespeople are too optimistic',
      'Market survey; people do not always buy what they say they will',
      'Delphi method; it takes too many rounds',
      'Moving average; it lags the trend',
    ],
    correctAnswer: 1,
    explanation: 'Asking potential customers directly is a market survey. Stated intent tends to run higher than actual purchases, so treat the result as an upper bound.',
  },
  {
    id: 'q3',
    question: 'Cowford Logistics fits daily deliveries = 120 + 0.8 × (online orders the day before). Yesterday brought 500 online orders. How many deliveries does it forecast today?',
    type: 'multiple-choice',
    options: ['120', '400', '520', '620'],
    correctAnswer: 2,
    explanation: 'y = 120 + 0.8 × 500 = 120 + 400 = 520 deliveries.',
  },
  {
    id: 'q4',
    question: 'Cowford Coffee regresses daily iced drink sales on the day\'s high temperature (°F): sales = −150 + 6x. What does the 6 mean?',
    type: 'multiple-choice',
    options: [
      'About 6 more iced drinks are sold for each additional degree',
      'Sales are 6 when the temperature is zero',
      '6% of the variation in sales is explained',
      'The forecast is off by 6 drinks on average',
    ],
    correctAnswer: 0,
    explanation: 'The slope is the expected change in y for a one-unit increase in x. The intercept (−150) has no useful meaning here, because the data never include days near 0°F.',
  },
  {
    id: 'q5',
    question: 'A regression of Cowford Medical Supply\'s weekly orders on regional hospital admissions has R² = 0.64. Which statement is supported?',
    type: 'multiple-choice',
    options: [
      'Admissions cause 64% of orders',
      'The forecast will be right 64% of the time',
      'About 64% of the week-to-week variation in orders moves with admissions',
      'The slope is 0.64',
    ],
    correctAnswer: 2,
    explanation: 'R² is the share of variation in y explained by the model. It does not measure accuracy or prove causation.',
  },
];

function initializeQuizzes() {
  const container = DOMUtils.query('#quiz-container');
  if (!container) return;

  let currentIndex = 0;
  let showingAnswer = false;

  const renderQuizCard = () => {
    const q = quizzes[currentIndex];
    container.innerHTML = '';

    const card = DOMUtils.create('button', 'flashcard');
    card.setAttribute('type', 'button');
    card.setAttribute(
      'aria-label',
      showingAnswer
        ? `Question ${currentIndex + 1}. Answer shown. Click to return to question.`
        : `Question ${currentIndex + 1}. Click to show answer.`
    );

    const surface = DOMUtils.create('div', 'flashcard-surface');
    const side = DOMUtils.create('div', 'flashcard-side');
    side.textContent = showingAnswer ? 'Answer' : 'Question';

    const title = DOMUtils.create('div', 'flashcard-title');
    title.textContent = `Practice card ${currentIndex + 1} of ${quizzes.length}`;

    const main = DOMUtils.create('div', 'flashcard-main');
    main.textContent = showingAnswer ? q.options[q.correctAnswer] : q.question;

    const detail = DOMUtils.create('div', 'flashcard-detail');
    if (showingAnswer) {
      detail.textContent = q.explanation;
    } else {
      const choices = DOMUtils.create('ul', 'answer-choice-list');
      q.options.forEach((option) => {
        const item = DOMUtils.create('li', '');
        item.textContent = option;
        choices.appendChild(item);
      });
      detail.appendChild(choices);
    }

    const prompt = DOMUtils.create('div', 'flashcard-prompt');
    prompt.textContent = showingAnswer ? 'Click to return to the question' : 'Click card to flip to the answer';

    surface.appendChild(side);
    surface.appendChild(title);
    surface.appendChild(main);
    surface.appendChild(detail);
    surface.appendChild(prompt);
    card.appendChild(surface);

    card.addEventListener('click', () => {
      showingAnswer = !showingAnswer;
      analytics.track('quiz_answer_revealed', {
        question: q.id,
        showingAnswer,
      });
      renderQuizCard();
    });

    container.appendChild(card);

    const nav = DOMUtils.create('div', 'quiz-nav');
    const prevBtn = DOMUtils.create('button', 'btn btn-secondary');
    prevBtn.setAttribute('type', 'button');
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = currentIndex === 0;
    prevBtn.addEventListener('click', () => {
      currentIndex = Math.max(0, currentIndex - 1);
      showingAnswer = false;
      renderQuizCard();
    });

    const progress = DOMUtils.create('div', 'quiz-progress');
    progress.textContent = `${currentIndex + 1} / ${quizzes.length}`;

    const nextBtn = DOMUtils.create('button', 'btn btn-secondary');
    nextBtn.setAttribute('type', 'button');
    nextBtn.textContent = currentIndex === quizzes.length - 1 ? 'Start Over' : 'Next';
    nextBtn.addEventListener('click', () => {
      currentIndex = currentIndex === quizzes.length - 1 ? 0 : currentIndex + 1;
      showingAnswer = false;
      renderQuizCard();
    });

    nav.appendChild(prevBtn);
    nav.appendChild(progress);
    nav.appendChild(nextBtn);
    container.appendChild(nav);
  };

  renderQuizCard();
}

// ============================================
// Phase 3: Guided Diagnostic
// ============================================

const diagnosticSteps = [
  {
    step: 1,
    title: 'Assess the Forecast Context',
    description: 'Ask: Is this a new product, long horizon, or high uncertainty? Or is there good historical data?',
    example:
      'Cowford Coffee launching a new seasonal flavor = new product = no historical data = qualitative method required.',
  },
  {
    step: 2,
    title: 'Identify Available Data & Expertise',
    description: 'Do we have time-series history? Do we have subject-matter experts? Can we reach customers?',
    example:
      'Green Build (3-year strategic forecast): no long history, small expert panel available → Delphi is perfect.',
  },
  {
    step: 3,
    title: 'Check the Drivers of Demand',
    description: 'Is demand driven by an external variable (time, price, market size)? Can we measure it?',
    example:
      'Logistics (parcel volume vs. e-commerce growth): strong relationship + measurable driver → regression works well.',
  },
  {
    step: 4,
    title: 'Select the Method & Justify',
    description: 'Choose qualitative, time-series, or causal. Explain why it fits the context best.',
    example:
      'Medical Supply (contract renewal): account managers know customer usage patterns → sales force composite captures nuance moving averages would miss.',
  },
];

function initializeDiagnostic() {
  const container = DOMUtils.query('#diagnostic-container');
  if (!container) return;

  diagnosticSteps.forEach((s) => {
    const card = DOMUtils.create('div', 'card');
    card.style.marginBottom = 'var(--spacing-lg)';

    const header = DOMUtils.create('h4', 'card-header mb-md');
    header.innerHTML = `<span style="color: var(--unf-orange); font-weight: 600;">Step ${s.step}:</span> ${s.title}`;
    card.appendChild(header);

    const desc = DOMUtils.create('p', 'mb-md');
    desc.textContent = s.description;
    card.appendChild(desc);

    const exBox = DOMUtils.create('div', 'calculation-result');
    exBox.innerHTML = `<strong>Example:</strong> ${s.example}`;
    card.appendChild(exBox);

    container.appendChild(card);
  });
}

// ============================================
// Phase 4: Readiness Checklist
// ============================================

function initializeReadinessChecklist() {
  const checkboxes = Array.from(DOMUtils.queryAll('#readiness-checklist input[type="checkbox"]'));
  const resultDiv = DOMUtils.query('#readiness-result');

  const updateReadiness = () => {
    const checked = checkboxes.filter((c) => c.checked).length;
    const total = checkboxes.length;

    resultDiv.innerHTML = '';

    if (checked === total) {
      const alert = DOMUtils.create('div', 'alert alert-success');
      alert.innerHTML = `
        <strong>✓ Ready for W5.C & W5.D!</strong><br>
        You've mastered all readiness criteria. You are well-prepared for the concept check quiz and Cowford application assignment.
      `;
      resultDiv.appendChild(alert);
    } else if (checked >= 6) {
      const alert = DOMUtils.create('div', 'alert alert-warning');
      alert.innerHTML = `
        <strong>Almost there!</strong><br>
        You've checked ${checked}/${total} readiness items. Review the unchecked items before taking W5.C.
      `;
      resultDiv.appendChild(alert);
    } else if (checked >= 3) {
      const alert = DOMUtils.create('div', 'alert alert-info');
      alert.innerHTML = `
        <strong>Keep Going</strong><br>
        You've checked ${checked}/${total}. Revisit phases 1–3 to strengthen weaker areas, then check more boxes.
      `;
      resultDiv.appendChild(alert);
    }
  };

  checkboxes.forEach((c) => c.addEventListener('change', updateReadiness));
}

// ============================================
// Initialization on Page Load
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  displayScenarios();
  initializeQuizzes();
  initializeDiagnostic();
  initializeReadinessChecklist();

  // Auto-run first regression
  const months = parseInt(DOMUtils.query('#months-input').value);
  const trend = parseInt(DOMUtils.query('#trend-strength').value);
  const base = parseInt(DOMUtils.query('#base-demand').value);
  const result = calculateRegression(months, trend, base);
  displayRegressionResults(result);

  analytics.track('lab_loaded', { week: 5 });
});
