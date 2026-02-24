import { useRef, useCallback, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

const DEFAULT_HINTS = new Map();

export function useBarcodeScanner() {
  const readerRef = useRef(null);
  const streamRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);

  const getReader = useCallback(() => {
    if (!readerRef.current) {
      readerRef.current = new BrowserMultiFormatReader(DEFAULT_HINTS, {
        // 150 ms between attempts keeps CPU low while still feeling responsive;
        // 500 ms after a successful read prevents duplicate entries in history.
        delayBetweenScanAttempts: 150,
        delayBetweenScanSuccess: 500,
      });
    }
    return readerRef.current;
  }, []);

  const buildConstraints = useCallback((deviceId, facingMode) => {
    const videoConstraints = deviceId
      ? { deviceId: { exact: deviceId } }
      : { facingMode };

    return {
      video: {
        ...videoConstraints,
        // Autofocus constraints for iPad and modern browsers
        focusMode: 'continuous',
        advanced: [{ focusMode: 'continuous' }],
      },
      audio: false,
    };
  }, []);

  const applyAutofocus = useCallback(async (stream) => {
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) return;

    const capabilities = videoTrack.getCapabilities?.() || {};
    const settings = {};

    if (capabilities.focusMode?.includes('continuous')) {
      settings.focusMode = 'continuous';
    }
    if (capabilities.exposureMode?.includes('continuous')) {
      settings.exposureMode = 'continuous';
    }
    if (capabilities.whiteBalanceMode?.includes('continuous')) {
      settings.whiteBalanceMode = 'continuous';
    }

    if (Object.keys(settings).length > 0) {
      try {
        await videoTrack.applyConstraints({ advanced: [settings] });
      } catch {
        // Some browsers silently ignore unsupported constraints
      }
    }
  }, []);

  const startScanning = useCallback(
    async (videoElement, deviceId, facingMode, onResult) => {
      setError(null);
      const reader = getReader();

      try {
        const constraints = buildConstraints(deviceId, facingMode);
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        await applyAutofocus(stream);

        videoElement.srcObject = stream;
        await videoElement.play();

        setIsScanning(true);

        reader.decodeFromStream(stream, videoElement, (result, err) => {
          if (result) {
            onResult({ text: result.getText(), format: result.getBarcodeFormat() });
          } else if (err && !(err instanceof NotFoundException)) {
            console.error('Decode error:', err);
          }
        });
      } catch (err) {
        setError(err.message || 'Camera access failed');
        setIsScanning(false);
      }
    },
    [getReader, buildConstraints, applyAutofocus]
  );

  const stopScanning = useCallback(() => {
    if (readerRef.current) {
      readerRef.current.reset();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const getCameraInfo = useCallback(() => {
    if (!streamRef.current) return null;
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return null;
    return {
      settings: track.getSettings(),
      capabilities: track.getCapabilities?.() || {},
    };
  }, []);

  return { isScanning, error, startScanning, stopScanning, getCameraInfo };
}
