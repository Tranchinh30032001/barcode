import { useState, useCallback } from 'react';
import './ScanHistory.css';

export default function ScanHistory({ items }) {
  const [copied, setCopied] = useState(null);

  const handleCopy = useCallback(
    (text, index) => {
      navigator.clipboard?.writeText(text).then(() => {
        setCopied(index);
        setTimeout(() => setCopied(null), 1500);
      });
    },
    []
  );

  if (items.length === 0) {
    return (
      <div className="history-empty">
        <p>No scans yet. Point the camera at a barcode to start.</p>
      </div>
    );
  }

  return (
    <div className="history-container">
      <h3 className="history-title">Scan History ({items.length})</h3>
      <ul className="history-list">
        {items
          .slice()
          .reverse()
          .map((item, idx) => {
            const originalIdx = items.length - 1 - idx;
            return (
              <li key={originalIdx} className="history-item">
                <span className="history-format">{item.formatName}</span>
                <span className="history-text">{item.text}</span>
                <span className="history-time">{item.timestamp}</span>
                <button
                  className="history-copy"
                  onClick={() => handleCopy(item.text, originalIdx)}
                  title="Copy to clipboard"
                >
                  {copied === originalIdx ? '✅' : '📋'}
                </button>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
