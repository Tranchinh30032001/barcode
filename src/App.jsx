import { useState, useCallback } from 'react';
import BarcodeScanner from './components/BarcodeScanner';
import ScanHistory from './components/ScanHistory';
import SensitivityTest from './components/SensitivityTest';
import './App.css';

const TABS = [
  { id: 'scanner', label: '📷 Scanner' },
  { id: 'test', label: '📊 Sensitivity Test' },
];

function App() {
  const [activeTab, setActiveTab] = useState('scanner');
  const [history, setHistory] = useState([]);

  const handleScan = useCallback((result) => {
    setHistory((prev) => [...prev, result]);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔲 Barcode Reader</h1>
        <p>iPad-optimised barcode scanner with autofocus</p>
      </header>

      <nav className="tab-bar">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'scanner' && (
          <div className="scanner-tab">
            <BarcodeScanner onScan={handleScan} />
            <ScanHistory items={history} />
          </div>
        )}
        {activeTab === 'test' && <SensitivityTest />}
      </main>
    </div>
  );
}

export default App;
