import React, { useState, useEffect, useRef } from 'react';
import './ActivityVisualizer.css';

/**
 * ============================================================
 * Activity Selection Visualizer — University Timetable Edition
 * ============================================================
 * Shows a real sample university timetable as a Gantt chart and
 * animates the Greedy Activity Selection Algorithm step-by-step.
 *
 * X-axis  : Clock time  08:00 → 17:00
 * Y-axis  : Each candidate class (Subject + Faculty + Room)
 * Bar colour:
 *   🟢 Selected   — chosen by the algorithm (no conflict)
 *   🔴 Rejected   — overlaps with an already-selected class
 *   🟡 Evaluating — currently being considered
 *   🔵 Pending    — not yet processed
 *
 * Algorithm: sort by end-time, greedily pick non-overlapping.
 * Time complexity: O(n log n)
 * ============================================================
 */

// ── Time helpers ─────────────────────────────────────────────
// We work in fractional hours from 08:00.
// e.g. 08:00 → 0,  09:00 → 1,  13:30 → 5.5,  17:00 → 9
const AXIS_START = 8;   // 08:00
const AXIS_END   = 17;  // 17:00

const hhmm = (h) => {
  const hh = Math.floor(h) + AXIS_START;
  const mm = Math.round((h % 1) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

// ── Sample timetable activities ───────────────────────────────
// Each entry = one candidate class slot.
// start/end are hours offset from 08:00 (so 0=8AM, 1=9AM, etc.)
// These represent a realistic Monday schedule for CS dept.
const SAMPLE_ACTIVITIES = [
  // id            subject                  faculty              room    start  end   sem  dept
  { id: 'DS-A101', subject: 'Data Structures',     faculty: 'Dr. Rajesh',  room: 'A101', start: 0,   end: 1,   sem: 1, dept: 'CS' },
  { id: 'AL-A102', subject: 'Algorithms',          faculty: 'Prof. Priya', room: 'A102', start: 1,   end: 2,   sem: 1, dept: 'CS' },
  { id: 'OS-B201', subject: 'Operating Systems',   faculty: 'Dr. Rajesh',  room: 'B201', start: 1,   end: 2,   sem: 2, dept: 'CS' },
  { id: 'DB-A103', subject: 'Database Mgmt',       faculty: 'Dr. Amit',    room: 'A103', start: 2,   end: 3,   sem: 2, dept: 'CS' },
  { id: 'MA-B202', subject: 'Eng. Mathematics',    faculty: 'Dr. Sunita',  room: 'B202', start: 0,   end: 2,   sem: 1, dept: 'MATH' },
  { id: 'CN-A101', subject: 'Computer Networks',   faculty: 'Prof. Priya', room: 'A101', start: 3,   end: 4,   sem: 3, dept: 'CS' },
  { id: 'SE-B201', subject: 'Software Engg',       faculty: 'Dr. Amit',    room: 'B201', start: 3,   end: 4,   sem: 3, dept: 'CS' },
  { id: 'PL-L101', subject: 'Programming Lab',     faculty: 'Prof. Priya', room: 'L101', start: 2,   end: 4,   sem: 1, dept: 'CS' },
  { id: 'DM-B202', subject: 'Discrete Maths',      faculty: 'Dr. Sunita',  room: 'B202', start: 3,   end: 4,   sem: 2, dept: 'MATH' },
  { id: 'OS-A102', subject: 'Operating Systems',   faculty: 'Dr. Rajesh',  room: 'A102', start: 4,   end: 5,   sem: 2, dept: 'CS' },
  { id: 'DB-L102', subject: 'DBMS Lab',            faculty: 'Dr. Amit',    room: 'L102', start: 5,   end: 7,   sem: 2, dept: 'CS' },
  { id: 'CN-B201', subject: 'Computer Networks',   faculty: 'Prof. Priya', room: 'B201', start: 5,   end: 6,   sem: 3, dept: 'CS' },
  { id: 'SE-A103', subject: 'Software Engg',       faculty: 'Dr. Amit',    room: 'A103', start: 6,   end: 7,   sem: 3, dept: 'CS' },
  { id: 'DS-B202', subject: 'Data Structures',     faculty: 'Dr. Rajesh',  room: 'B202', start: 7,   end: 8,   sem: 1, dept: 'CS' },
  { id: 'AL-A101', subject: 'Algorithms',          faculty: 'Prof. Priya', room: 'A101', start: 7,   end: 8,   sem: 1, dept: 'CS' },
  { id: 'MA-A103', subject: 'Eng. Mathematics',    faculty: 'Dr. Sunita',  room: 'A103', start: 6,   end: 8,   sem: 1, dept: 'MATH' },
];

// Dept → accent colour (for bar tinting)
const DEPT_ACCENT = {
  CS:   '#3b82f6',
  MATH: '#8b5cf6',
  PHY:  '#06b6d4',
  ECE:  '#f59e0b',
};

// ── Algorithm state colours ───────────────────────────────────
const STATE_COLORS = {
  selected:   { bar: '#22c55e', text: '#fff',     border: '#16a34a' },
  rejected:   { bar: '#ef4444', text: '#fff',     border: '#dc2626' },
  evaluating: { bar: '#f59e0b', text: '#0d1b2e',  border: '#d97706' },
  pending:    { bar: '#1e3a5f', text: '#93c5fd',  border: '#2d5a8e' },
};

// ── Sort by end time (greedy criterion) ───────────────────────
const sortByEndTime = (acts) =>
  [...acts].sort((a, b) => a.end !== b.end ? a.end - b.end : a.start - b.start);

// ── Run full algorithm, capture every step ────────────────────
const runAlgorithm = (activities) => {
  const sorted = sortByEndTime(activities);
  const steps  = [];

  steps.push({
    states:         Object.fromEntries(sorted.map(a => [a.id, 'pending'])),
    currentId:      null,
    lastFinishTime: null,
    selectedIds:    [],
    description:    `${sorted.length} class slots sorted by finish time. Starting greedy selection…`,
    step:           0,
  });

  const selected = [];
  let lastFinish = -Infinity;

  sorted.forEach((act, idx) => {
    const prevStates    = { ...steps[steps.length - 1].states };
    const evalStates    = { ...prevStates, [act.id]: 'evaluating' };
    const isCompatible  = act.start >= lastFinish;

    const timeLabel = `${hhmm(act.start)}–${hhmm(act.end)}`;
    const lastLabel = lastFinish === -Infinity ? '08:00' : hhmm(lastFinish);

    const desc = isCompatible
      ? `✅ SELECT  ${act.subject} (${timeLabel})  —  starts ${hhmm(act.start)} ≥ last finish ${lastLabel}`
      : `❌ REJECT  ${act.subject} (${timeLabel})  —  starts ${hhmm(act.start)} < last finish ${lastLabel}  [overlap]`;

    // Evaluating frame
    steps.push({
      states: evalStates,
      currentId: act.id,
      lastFinishTime: lastFinish === -Infinity ? null : lastFinish,
      selectedIds: [...selected],
      description: desc,
      step: idx + 1,
      isCompatible,
    });

    // Resolved frame
    if (isCompatible) {
      selected.push(act.id);
      lastFinish = act.end;
      evalStates[act.id] = 'selected';
    } else {
      evalStates[act.id] = 'rejected';
    }

    steps.push({
      states: { ...evalStates },
      currentId: act.id,
      lastFinishTime: lastFinish === -Infinity ? null : lastFinish,
      selectedIds: [...selected],
      description: desc,
      step: idx + 1,
      isCompatible,
      resolved: true,
    });
  });

  // Done frame
  steps.push({
    states: { ...steps[steps.length - 1].states },
    currentId: null,
    lastFinishTime: lastFinish === -Infinity ? null : lastFinish,
    selectedIds: [...selected],
    description: `🎉 Done! Scheduled ${selected.length} clash-free classes out of ${sorted.length} candidates.`,
    step: sorted.length + 1,
    done: true,
  });

  return { steps, sorted };
};

// ── Tooltip component ─────────────────────────────────────────
const Tooltip = ({ act, visible, x, y }) => {
  if (!visible) return null;
  return (
    <div className="av__tooltip" style={{ left: x, top: y }}>
      <div className="av__tooltip-subject">{act.subject}</div>
      <div className="av__tooltip-row">👨‍🏫 {act.faculty}</div>
      <div className="av__tooltip-row">🏫 Room {act.room}</div>
      <div className="av__tooltip-row">🕐 {hhmm(act.start)} – {hhmm(act.end)}</div>
      <div className="av__tooltip-row">📚 Sem {act.sem} · {act.dept}</div>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────
const ActivityVisualizer = () => {
  const [activities]                  = useState(SAMPLE_ACTIVITIES);
  const [steps, setSteps]             = useState([]);
  const [sorted, setSorted]           = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying]         = useState(false);
  const [speed, setSpeed]             = useState(700);
  const [activeDay, setActiveDay]     = useState('MON');
  const [tooltip, setTooltip]         = useState({ visible: false, act: null, x: 0, y: 0 });
  const intervalRef = useRef(null);

  // Recompute whenever activities change
  useEffect(() => {
    const { steps: s, sorted: sr } = runAlgorithm(activities);
    setSteps(s);
    setSorted(sr);
    setCurrentStep(0);
    setPlaying(false);
  }, [activities]);

  // Auto-play ticker
  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= steps.length - 1) { setPlaying(false); return prev; }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, steps.length, speed]);

  const state = steps[currentStep] || { states: {}, selectedIds: [], description: '' };

  // X-axis: 0 → 9 hours (08:00–17:00)
  const totalHours = AXIS_END - AXIS_START;   // 9
  const toPercent  = (h) => (h / totalHours) * 100;
  const hourTicks  = Array.from({ length: totalHours + 1 }, (_, i) => i); // 0..9

  const handlePlayPause = () => setPlaying(p => !p);
  const handleReset     = () => { setCurrentStep(0); setPlaying(false); };
  const handleStepFwd   = () => setCurrentStep(p => Math.min(p + 1, steps.length - 1));
  const handleStepBack  = () => setCurrentStep(p => Math.max(p - 1, 0));

  const showTooltip = (e, act) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parent = e.currentTarget.closest('.av__chart').getBoundingClientRect();
    setTooltip({
      visible: true,
      act,
      x: rect.left - parent.left + rect.width / 2,
      y: rect.top  - parent.top  - 8,
    });
  };
  const hideTooltip = () => setTooltip(t => ({ ...t, visible: false }));

  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

  return (
    <div className="av">

      {/* ── Header ── */}
      <div className="av__header">
        <div className="av__title-row">
          <span className="av__title">
            Activity Selection <span className="av__title-accent">Visualizer</span>
            <span className="av__title-sub"> — Sample University Timetable</span>
          </span>
        </div>
        <div className="av__chrome">
          <span className="av__dot av__dot--red" />
          <span className="av__dot av__dot--yellow" />
          <span className="av__dot av__dot--green" />
          <span className="av__chrome-label">timetable.svg — Greedy Step-through · Monday Schedule · CS Department</span>
        </div>
      </div>

      {/* ── Day tabs ── */}
      <div className="av__day-tabs">
        {DAYS.map(d => (
          <button
            key={d}
            className={`av__day-tab ${activeDay === d ? 'av__day-tab--active' : ''}`}
            onClick={() => { setActiveDay(d); handleReset(); }}
          >
            {d}
          </button>
        ))}
        <span className="av__day-note">
          (All days use the same sample data for demo purposes)
        </span>
      </div>

      {/* ── Main Chart ── */}
      <div className="av__chart">
        <Tooltip {...tooltip} />

        <div className="av__rows">
          {sorted.map((act) => {
            const s         = state.states[act.id] || 'pending';
            const color     = STATE_COLORS[s];
            const deptColor = DEPT_ACCENT[act.dept] || '#3b82f6';
            const left      = toPercent(act.start);
            const width     = toPercent(act.end - act.start);
            const isCurrent = state.currentId === act.id;

            // Blend state colour with dept accent for selected bars
            const barBg = s === 'selected'
              ? `linear-gradient(135deg, ${color.bar} 0%, ${deptColor}cc 100%)`
              : color.bar;

            return (
              <div key={act.id} className="av__row">
                {/* Y-axis: subject name */}
                <div className="av__row-label" title={`${act.subject} · ${act.faculty}`}>
                  <span className="av__row-subject">{act.subject}</span>
                  <span className="av__row-meta">{act.room}</span>
                </div>

                {/* Timeline track */}
                <div className="av__track">
                  {/* Vertical hour grid lines */}
                  {hourTicks.map(t => (
                    <div key={t} className="av__grid-line"
                      style={{ left: `${toPercent(t)}%` }} />
                  ))}

                  {/* Lunch break shading 12:00–13:00 = hours 4–5 */}
                  <div className="av__lunch-shade"
                    style={{ left: `${toPercent(4)}%`, width: `${toPercent(1)}%` }} />

                  {/* Last finish time marker */}
                  {state.lastFinishTime !== null && (
                    <div className="av__finish-marker"
                      style={{ left: `${toPercent(state.lastFinishTime)}%` }} />
                  )}

                  {/* Activity bar */}
                  <div
                    className={`av__bar ${isCurrent ? 'av__bar--pulse' : ''} ${s === 'rejected' ? 'av__bar--rejected' : ''}`}
                    style={{
                      left:        `${left}%`,
                      width:       `${width}%`,
                      background:  barBg,
                      borderColor: s === 'selected' ? deptColor : color.border,
                      color:       color.text,
                    }}
                    onMouseEnter={e => showTooltip(e, act)}
                    onMouseLeave={hideTooltip}
                  >
                    <span className="av__bar-id">{act.subject.split(' ')[0]}</span>
                    <span className="av__bar-room">{act.room}</span>
                    <span className="av__bar-time">{hhmm(act.start)}–{hhmm(act.end)}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* X-axis hour labels */}
          <div className="av__xaxis">
            <div className="av__row-label av__row-label--axis"></div>
            <div className="av__track av__track--axis">
              {hourTicks.map(t => (
                <div key={t} className="av__tick"
                  style={{ left: `${toPercent(t)}%` }}>
                  {hhmm(t)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="av__legend">
        {[
          { s: 'selected',   label: 'Selected (Scheduled)' },
          { s: 'rejected',   label: 'Rejected (Overlap)' },
          { s: 'evaluating', label: 'Currently Evaluating' },
          { s: 'pending',    label: 'Pending' },
        ].map(({ s, label }) => (
          <div key={s} className="av__legend-item">
            <span className="av__legend-dot"
              style={{ background: STATE_COLORS[s].bar, border: `2px solid ${STATE_COLORS[s].border}` }} />
            <span className="av__legend-label">{label}</span>
          </div>
        ))}
        <div className="av__legend-item">
          <span className="av__legend-marker">|</span>
          <span className="av__legend-label">Last finish time</span>
        </div>
        <div className="av__legend-item">
          <span className="av__legend-lunch" />
          <span className="av__legend-label">Lunch break</span>
        </div>
      </div>

      {/* ── Step description ── */}
      <div className={`av__description
        ${state.done            ? 'av__description--done'   : ''}
        ${state.isCompatible === false ? 'av__description--reject' : ''}
        ${state.isCompatible === true  ? 'av__description--select' : ''}`}>
        {state.description || 'Press ▶ Play or ⏩ Step to begin the greedy selection.'}
      </div>

      {/* ── Controls ── */}
      <div className="av__controls">
        <div className="av__controls-left">
          <button className="av__ctrl-btn" onClick={handleReset} title="Reset to start">⏮</button>
          <button className="av__ctrl-btn" onClick={handleStepBack} disabled={currentStep === 0} title="Step back">⏪</button>
          <button className="av__ctrl-btn av__ctrl-btn--play" onClick={handlePlayPause}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button className="av__ctrl-btn" onClick={handleStepFwd} disabled={currentStep >= steps.length - 1} title="Step forward">⏩</button>
        </div>

        <div className="av__controls-right">
          <label className="av__speed-label">Speed</label>
          <input type="range" className="av__speed-slider"
            min="150" max="2000" step="50"
            value={speed} onChange={e => setSpeed(Number(e.target.value))} />
          <span className="av__speed-val">{(speed / 1000).toFixed(2)}s</span>
          <span className="av__step-counter">Step {currentStep} / {steps.length - 1}</span>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="av__progress-track">
        <div className="av__progress-fill"
          style={{ width: `${(currentStep / Math.max(steps.length - 1, 1)) * 100}%` }} />
      </div>

      {/* ── Sorted chips ── */}
      <div className="av__sorted">
        <div className="av__sorted-label">CLASS SLOTS SORTED BY FINISH TIME ↑</div>
        <div className="av__sorted-chips">
          {sorted.map((act) => {
            const s     = state.states[act.id] || 'pending';
            const color = STATE_COLORS[s];
            return (
              <span key={act.id} className="av__chip"
                style={{
                  background:  color.bar + '28',
                  borderColor: color.border,
                  color:       s === 'pending' ? '#93c5fd' : color.bar,
                }}
                title={`${act.subject} · ${act.faculty} · ${act.room}`}
              >
                {act.subject.split(' ').map(w => w[0]).join('')}
                <span className="av__chip-time">{hhmm(act.start)}–{hhmm(act.end)}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* ── Final stats (shown when done) ── */}
      {state.done && (
        <div className="av__stats">
          <div className="av__stat">
            <div className="av__stat-val" style={{ color: '#22c55e' }}>{state.selectedIds.length}</div>
            <div className="av__stat-label">Scheduled</div>
          </div>
          <div className="av__stat">
            <div className="av__stat-val" style={{ color: '#ef4444' }}>
              {activities.length - state.selectedIds.length}
            </div>
            <div className="av__stat-label">Rejected</div>
          </div>
          <div className="av__stat">
            <div className="av__stat-val" style={{ color: '#f59e0b' }}>{activities.length}</div>
            <div className="av__stat-label">Candidates</div>
          </div>
          <div className="av__stat">
            <div className="av__stat-val" style={{ color: '#60a5fa' }}>
              {Math.round((state.selectedIds.length / activities.length) * 100)}%
            </div>
            <div className="av__stat-label">Utilisation</div>
          </div>
          <div className="av__stat">
            <div className="av__stat-val" style={{ color: '#a78bfa' }}>O(n log n)</div>
            <div className="av__stat-label">Complexity</div>
          </div>
        </div>
      )}

      {/* ── Selected schedule table (shown when done) ── */}
      {state.done && state.selectedIds.length > 0 && (
        <div className="av__schedule-table">
          <div className="av__schedule-title">📅 Final Scheduled Classes</div>
          <div className="av__schedule-grid">
            <div className="av__schedule-head">Time</div>
            <div className="av__schedule-head">Subject</div>
            <div className="av__schedule-head">Faculty</div>
            <div className="av__schedule-head">Room</div>
            <div className="av__schedule-head">Sem</div>
            {state.selectedIds.map(id => {
              const act = activities.find(a => a.id === id);
              if (!act) return null;
              return (
                <React.Fragment key={id}>
                  <div className="av__schedule-cell av__schedule-cell--time">
                    {hhmm(act.start)} – {hhmm(act.end)}
                  </div>
                  <div className="av__schedule-cell av__schedule-cell--subject">{act.subject}</div>
                  <div className="av__schedule-cell">{act.faculty}</div>
                  <div className="av__schedule-cell">
                    <span className="av__room-badge">{act.room}</span>
                  </div>
                  <div className="av__schedule-cell">
                    <span className="av__sem-badge">Sem {act.sem}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityVisualizer;
