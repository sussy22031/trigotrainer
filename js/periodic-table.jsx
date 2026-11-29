import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { periodicElements } from './data/periodic-elements.js';
import '../css/styles.css';
import '../css/math-drills.css';
import '../css/periodic-table.css';

const initialQuestion = { element: periodicElements[0], mode: 'name' };
const modes = [
  { value: 'name', label: 'Name from atomic number' },
  { value: 'symbol', label: 'Name from symbol' },
  { value: 'number', label: 'Atomic number from name' },
];

function chooseQuestion(minimum, maximum, previous) {
  const candidates = periodicElements.filter((element) => element.atomicNumber >= minimum && element.atomicNumber <= maximum);
  const alternatives = candidates.filter((element) => element.atomicNumber !== previous);
  const pool = alternatives.length ? alternatives : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

function normalizeAnswer(value) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function SpeedrunPanel() {
  return (
    <aside className="race-panel shared-race-panel" aria-label="Speedrun mode">
      <div className="race-top">
        <div><p className="eyebrow">Optional mode</p><h2>Speedrun</h2></div>
        <button className="race-toggle" type="button" aria-pressed="false"><span className="race-indicator"></span><span className="race-toggle-label">Off</span><kbd>M</kbd></button>
      </div>
      <div className="race-clock"><span className="panel-label">Current question</span><strong className="race-timer">00:00</strong></div>
      <div className="race-records">
        <div className="record-row"><span>Personal best</span><strong className="race-best">--</strong></div>
        <div className="record-row"><span>Average</span><strong className="race-average">--</strong></div>
      </div>
      <div className="run-history"><div className="history-heading"><span className="panel-label">Solved times</span><span className="race-count">0</span></div><ol className="race-history"><li className="empty-history">No runs yet</li></ol></div>
      <div className="key-guide"><span className="panel-label">Keyboard</span><div><kbd>M</kbd><span>toggle speedrun</span><kbd>Enter</kbd><span>check answer</span></div></div>
    </aside>
  );
}

function PeriodicTableTrainer() {
  const [minimum, setMinimum] = useState('1');
  const [maximum, setMaximum] = useState('118');
  const [mode, setMode] = useState('name');
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState({ text: '', className: '' });
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [locked, setLocked] = useState(false);
  const advanceTimer = useRef(null);

  useEffect(() => {
    import('./racing-mode.js');
    return () => window.clearTimeout(advanceTimer.current);
  }, []);

  const low = Number(minimum);
  const high = Number(maximum);
  const validRange = Number.isInteger(low) && Number.isInteger(high) && low >= 1 && high <= periodicElements.length && low <= high;
  const availableElements = validRange
    ? periodicElements.filter((element) => element.atomicNumber >= low && element.atomicNumber <= high)
    : [];
  const expected = mode === 'number' ? String(question.element.atomicNumber) : question.element.name;

  function nextQuestion(nextMode = mode, nextMinimum = minimum, nextMaximum = maximum) {
    const min = Number(nextMinimum);
    const max = Number(nextMaximum);
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max > 118 || min > max) return;
    window.clearTimeout(advanceTimer.current);
    setQuestion({ element: chooseQuestion(min, max, question.element.atomicNumber), mode: nextMode });
    setAnswer('');
    setFeedback({ text: '', className: '' });
    setLocked(false);
    setRound((value) => value + 1);
  }

  function changeRange(setter, value, nextMinimum, nextMaximum) {
    setter(value);
    if (Number.isInteger(Number(nextMinimum)) && Number.isInteger(Number(nextMaximum)) && Number(nextMinimum) >= 1 && Number(nextMaximum) <= 118 && Number(nextMinimum) <= Number(nextMaximum)) {
      nextQuestion(mode, nextMinimum, nextMaximum);
    }
  }

  function checkAnswer(event) {
    event.preventDefault();
    if (locked || !validRange) return;

    const submitted = normalizeAnswer(answer);
    const accepted = mode === 'number'
      ? submitted === expected
      : [question.element.name, ...question.element.aliases].some((name) => normalizeAnswer(name) === submitted);
    setAnswered((value) => value + 1);

    if (accepted) {
      setScore((value) => value + 1);
      setStreak((value) => value + 1);
      setLocked(true);
      setFeedback({ text: `Correct — ${question.element.atomicNumber} ${question.element.symbol}, ${question.element.name}.`, className: 'good' });
      advanceTimer.current = window.setTimeout(() => nextQuestion(), 550);
    } else {
      setStreak(0);
      setFeedback({ text: `Not quite — ${question.element.atomicNumber} ${question.element.symbol} is ${question.element.name}.`, className: 'bad' });
    }
  }

  const questionText = mode === 'name'
    ? `Which element has atomic number ${question.element.atomicNumber}?`
    : mode === 'symbol'
      ? `What element uses the symbol ${question.element.symbol}?`
      : `What is the atomic number of ${question.element.name}?`;

  return (
    <div className="shell periodic-shell">
      <header><a className="brand" href="../index.html"><span className="brand-mark chemistry-mark">C</span><span>chemistry practice</span></a><span className="session">practice / element memory</span></header>
      <main className="view">
        <div className="game-header"><div><p className="eyebrow chemistry-eyebrow">Chemistry / periodic table</p><h1>Know your elements.</h1></div><a className="back-button" href="../index.html">← Menu</a></div>
        <nav className="math-nav" aria-label="More chemistry practice">
          <a href="alkane-naming.html">Alkane naming</a>
          <a href="skeletal-naming.html">Skeletal naming</a>
          <a href="hydrocarbon-isomerism.html">Hydrocarbon isomerism</a>
          <a aria-current="page" href="periodic-table.html">Element memory</a>
        </nav>
        <div className="math-drill-layout periodic-layout">
          <section className="trainer math-trainer periodic-trainer" aria-label="Periodic table memorisation practice">
            <div className="trainer-top"><span className="status"><span className="status-dot"></span> all 118 elements</span><span id="round-label">round {String(round).padStart(2, '0')}</span></div>
            <div className="math-content">
              <div className="element-settings">
                <label className="mode-picker" htmlFor="question-mode">Quiz mode
                  <select id="question-mode" value={mode} onChange={(event) => {
                    setMode(event.target.value);
                    nextQuestion(event.target.value);
                  }}>
                    {modes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </label>
                <label className="ncr-number-setting" htmlFor="atomic-min">Atomic number from
                  <input id="atomic-min" type="number" min="1" max="118" value={minimum} onChange={(event) => changeRange(setMinimum, event.target.value, event.target.value, maximum)} />
                </label>
                <label className="ncr-number-setting" htmlFor="atomic-max">Atomic number to
                  <input id="atomic-max" type="number" min="1" max="118" value={maximum} onChange={(event) => changeRange(setMaximum, event.target.value, minimum, event.target.value)} />
                </label>
              </div>
              <p className="prompt-label">Recall the element</p>
              <div className="math-question periodic-question" id="question" aria-live="polite">
                <span>{questionText}</span>
                {mode === 'number' && <span className="element-symbol-hint">{question.element.symbol}</span>}
              </div>
              <form id="answer-form" className="math-answer-form" onSubmit={checkAnswer}>
                <label className="visually-hidden" htmlFor="element-answer">Your answer</label>
                <input id="element-answer" type="text" autoComplete="off" autoCapitalize="off" spellCheck="false" placeholder={mode === 'number' ? 'Enter an atomic number' : 'Enter an element name'} value={answer} onChange={(event) => setAnswer(event.target.value)} disabled={locked || !validRange} required />
                <button className="answer-submit" type="submit" disabled={locked || !validRange}>Check <kbd>Enter</kbd></button>
                <button className="small-button" type="button" onClick={() => nextQuestion()} disabled={locked || !validRange}>Skip</button>
              </form>
              <div className={`math-feedback periodic-feedback ${feedback.className}`} id="math-feedback" aria-live="polite">{feedback.text}</div>
              {!validRange && <p className="range-error" role="alert">Choose a whole-number range from 1 to 118, with the start no greater than the end.</p>}
              <p className="range-summary">{availableElements.length} {availableElements.length === 1 ? 'element' : 'elements'} in this range</p>
            </div>
            <div className="stats">
              <div className="stat"><span className="stat-value">{score}</span><span className="stat-name">correct</span></div>
              <div className="stat"><span className="stat-value">{streak}</span><span className="stat-name">streak</span></div>
              <div className="stat"><span className="stat-value">{answered ? Math.round((score / answered) * 100) : 0}%</span><span className="stat-name">accuracy</span></div>
            </div>
          </section>
          <SpeedrunPanel />
        </div>
        <details className="element-reference">
          <summary>Element reference <span>{validRange ? `${low}–${high}` : 'Set a valid range'}</span></summary>
          <div className="element-reference-grid">
            {availableElements.map((element) => (
              <div className="element-reference-card" key={element.atomicNumber}>
                <span className="reference-number">{element.atomicNumber}</span>
                <strong>{element.symbol}</strong>
                <span>{element.name}</span>
              </div>
            ))}
          </div>
        </details>
      </main>
      <footer><span>118 elements / atomic numbers 1–118</span><span>choose a range, recall, repeat</span></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<PeriodicTableTrainer />);
