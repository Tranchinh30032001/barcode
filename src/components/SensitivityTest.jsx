import { useState, useCallback } from 'react';
import './SensitivityTest.css';

const TEST_SCENARIOS = [
  {
    id: 'distance_close',
    label: 'Close Range (5–10 cm)',
    description: 'Hold the barcode very close to the camera.',
    icon: '🔍',
  },
  {
    id: 'distance_medium',
    label: 'Medium Range (15–30 cm)',
    description: 'Standard reading distance for most scanners.',
    icon: '📏',
  },
  {
    id: 'distance_far',
    label: 'Far Range (50–80 cm)',
    description: 'Long distance reading capability.',
    icon: '🔭',
  },
  {
    id: 'angle_straight',
    label: 'Straight (0°)',
    description: 'Camera facing barcode directly.',
    icon: '⬛',
  },
  {
    id: 'angle_tilt30',
    label: 'Tilted 30°',
    description: 'Slight angle, common in real-world scenarios.',
    icon: '↗️',
  },
  {
    id: 'angle_tilt45',
    label: 'Tilted 45°',
    description: 'Significant angle tilt.',
    icon: '↗️',
  },
  {
    id: 'light_bright',
    label: 'Bright Light',
    description: 'Well-lit environment (office, outdoors).',
    icon: '☀️',
  },
  {
    id: 'light_dim',
    label: 'Dim Light',
    description: 'Low-light conditions.',
    icon: '🌙',
  },
  {
    id: 'light_glare',
    label: 'With Glare',
    description: 'Reflective or glossy barcode surface.',
    icon: '✨',
  },
  {
    id: 'barcode_1d',
    label: '1D Barcode (EAN/CODE128)',
    description: 'Standard linear barcodes.',
    icon: '▦',
  },
  {
    id: 'barcode_qr',
    label: 'QR Code',
    description: '2D QR Code at various sizes.',
    icon: '⬛',
  },
  {
    id: 'barcode_damaged',
    label: 'Damaged / Partial',
    description: 'Slightly torn or smudged barcode.',
    icon: '📄',
  },
  {
    id: 'motion_static',
    label: 'Static Barcode',
    description: 'Barcode held perfectly still.',
    icon: '🧱',
  },
  {
    id: 'motion_slow',
    label: 'Slow Movement',
    description: 'Gently moving the barcode or iPad.',
    icon: '🐢',
  },
  {
    id: 'motion_fast',
    label: 'Fast Movement',
    description: 'Quickly sweeping the barcode.',
    icon: '⚡',
  },
];

const RESULT_OPTIONS = [
  { value: 'pass', label: '✅ Pass', color: '#4caf50' },
  { value: 'fail', label: '❌ Fail', color: '#f44336' },
  { value: 'partial', label: '⚠️ Partial', color: '#ff9800' },
  { value: 'skip', label: '⏭️ Skip', color: '#9e9e9e' },
];

export default function SensitivityTest() {
  const [results, setResults] = useState({});
  const [notes, setNotes] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [exported, setExported] = useState(false);

  const setResult = useCallback((id, value) => {
    setResults((prev) => ({ ...prev, [id]: value }));
  }, []);

  const setNote = useCallback((id, text) => {
    setNotes((prev) => ({ ...prev, [id]: text }));
  }, []);

  const toggleExpand = useCallback((id) => {
    setExpanded((prev) => (prev === id ? null : id));
  }, []);

  const passCount = Object.values(results).filter((r) => r === 'pass').length;
  const totalTested = Object.values(results).filter((r) => r !== 'skip' && r !== undefined).length;
  const score = totalTested > 0 ? Math.round((passCount / totalTested) * 100) : null;

  const handleExport = useCallback(() => {
    const report = {
      timestamp: new Date().toISOString(),
      score: score !== null ? `${score}%` : 'N/A',
      passCount,
      totalTested,
      scenarios: TEST_SCENARIOS.map((s) => ({
        id: s.id,
        label: s.label,
        result: results[s.id] || 'pending',
        notes: notes[s.id] || '',
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode-sensitivity-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  }, [results, notes, score, passCount, totalTested]);

  const handleReset = useCallback(() => {
    setResults({});
    setNotes({});
    setExpanded(null);
  }, []);

  return (
    <div className="sensitivity-container">
      <div className="sensitivity-header">
        <h2 className="sensitivity-title">📊 Camera Sensitivity Test Plan</h2>
        <p className="sensitivity-subtitle">
          Run each scenario while the scanner is active and mark the result.
        </p>
      </div>

      {score !== null && (
        <div className="sensitivity-score">
          <span className="score-value">{score}%</span>
          <span className="score-label">
            Pass Rate ({passCount}/{totalTested} tested)
          </span>
          <div className="score-bar">
            <div className="score-fill" style={{ width: `${score}%` }} />
          </div>
        </div>
      )}

      <div className="scenario-list">
        {TEST_SCENARIOS.map((scenario) => {
          const result = results[scenario.id];
          const note = notes[scenario.id] || '';
          const isOpen = expanded === scenario.id;

          return (
            <div
              key={scenario.id}
              className={`scenario-card ${result ? `result-${result}` : ''}`}
            >
              <div
                className="scenario-header"
                role="button"
                tabIndex={0}
                onClick={() => toggleExpand(scenario.id)}
                onKeyDown={(e) => e.key === 'Enter' && toggleExpand(scenario.id)}
              >
                <span className="scenario-icon">{scenario.icon}</span>
                <div className="scenario-info">
                  <strong>{scenario.label}</strong>
                  <span>{scenario.description}</span>
                </div>
                <span className="scenario-chevron">{isOpen ? '▲' : '▼'}</span>
              </div>

              {isOpen && (
                <div className="scenario-body">
                  <div className="result-buttons">
                    {RESULT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        className={`result-btn ${result === opt.value ? 'active' : ''}`}
                        style={result === opt.value ? { borderColor: opt.color, color: opt.color } : {}}
                        onClick={() => setResult(scenario.id, opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="scenario-notes"
                    placeholder="Notes (optional)…"
                    value={note}
                    onChange={(e) => setNote(scenario.id, e.target.value)}
                    rows={2}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="sensitivity-actions">
        <button className="btn-action btn-export" onClick={handleExport}>
          {exported ? '✅ Exported!' : '⬇️ Export Report'}
        </button>
        <button className="btn-action btn-reset" onClick={handleReset}>
          🔄 Reset
        </button>
      </div>
    </div>
  );
}
