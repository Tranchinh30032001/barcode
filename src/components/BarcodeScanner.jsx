import { useEffect, useRef, useState, useCallback } from 'react';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import './BarcodeScanner.css';

const BARCODE_FORMAT_NAMES = {
  0: 'AZTEC',
  1: 'CODABAR',
  2: 'CODE_39',
  3: 'CODE_93',
  4: 'CODE_128',
  5: 'DATA_MATRIX',
  6: 'EAN_8',
  7: 'EAN_13',
  8: 'ITF',
  9: 'MAXICODE',
  10: 'PDF_417',
  11: 'QR_CODE',
  12: 'RSS_14',
  13: 'RSS_EXPANDED',
  14: 'UPC_A',
  15: 'UPC_E',
  16: 'UPC_EAN_EXTENSION',
};

export default function BarcodeScanner({ onScan }) {
  const videoRef = useRef(null);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [lastResult, setLastResult] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');
  const { isScanning, error, startScanning, stopScanning, getCameraInfo } =
    useBarcodeScanner();
  const [cameraInfo, setCameraInfo] = useState(null);

  useEffect(() => {
    async function loadCameras() {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter((d) => d.kind === 'videoinput');
        setCameras(videoDevices);
        if (videoDevices.length > 0) {
          // Prefer rear camera on mobile/iPad
          const rear = videoDevices.find(
            (d) =>
              d.label.toLowerCase().includes('back') ||
              d.label.toLowerCase().includes('rear') ||
              d.label.toLowerCase().includes('environment')
          );
          setSelectedCamera(rear?.deviceId || videoDevices[0].deviceId);
        }
      } catch {
        // Will be caught when starting scan
      }
    }
    loadCameras();
  }, []);

  const handleResult = useCallback(
    (result) => {
      const enriched = {
        ...result,
        formatName: BARCODE_FORMAT_NAMES[result.format] || `FORMAT_${result.format}`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setLastResult(enriched);
      onScan?.(enriched);
    },
    [onScan]
  );

  const handleStart = useCallback(async () => {
    if (!videoRef.current) return;
    await startScanning(videoRef.current, selectedCamera || undefined, facingMode, handleResult);
    setTimeout(() => {
      setCameraInfo(getCameraInfo());
    }, 1000);
  }, [startScanning, selectedCamera, facingMode, handleResult, getCameraInfo]);

  const handleStop = useCallback(() => {
    stopScanning();
    setCameraInfo(null);
  }, [stopScanning]);

  const toggleFacingMode = useCallback(() => {
    if (isScanning) handleStop();
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  }, [isScanning, handleStop]);

  return (
    <div className="scanner-container">
      <div className="scanner-viewport">
        <video ref={videoRef} className="scanner-video" playsInline muted />
        {isScanning && (
          <div className="scanner-overlay">
            <div className="scanner-frame">
              <span className="scanner-line" />
            </div>
          </div>
        )}
        {!isScanning && (
          <div className="scanner-placeholder">
            <span>📷</span>
            <p>Camera inactive</p>
          </div>
        )}
      </div>

      {error && <p className="scanner-error">⚠️ {error}</p>}

      {lastResult && (
        <div className="scanner-result">
          <strong>✅ Scanned:</strong>
          <span className="result-text">{lastResult.text}</span>
          <span className="result-format">{lastResult.formatName}</span>
          <span className="result-time">{lastResult.timestamp}</span>
        </div>
      )}

      <div className="scanner-controls">
        {cameras.length > 1 && (
          <select
            value={selectedCamera}
            onChange={(e) => {
              if (isScanning) handleStop();
              setSelectedCamera(e.target.value);
            }}
            className="camera-select"
          >
            {cameras.map((cam, i) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label || `Camera ${i + 1}`}
              </option>
            ))}
          </select>
        )}

        <button onClick={toggleFacingMode} className="btn btn-secondary">
          {facingMode === 'environment' ? '🤳 Front' : '📷 Rear'}
        </button>

        {!isScanning ? (
          <button onClick={handleStart} className="btn btn-primary">
            ▶ Start Scanning
          </button>
        ) : (
          <button onClick={handleStop} className="btn btn-danger">
            ⏹ Stop
          </button>
        )}
      </div>

      {cameraInfo && (
        <details className="camera-info">
          <summary>Camera Info</summary>
          <pre>{JSON.stringify(cameraInfo.settings, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}
