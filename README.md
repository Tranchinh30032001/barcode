# Barcode Reader – React Demo for iPad

A React.js (Vite) app that demonstrates smooth barcode and QR-code scanning on iPad using the device camera with **continuous autofocus**.

## Features

- 📷 **Live camera scanning** – uses `@zxing/browser` / `@zxing/library` for multi-format barcode decoding (EAN-13, CODE-128, QR Code, Data Matrix, and more)
- 🔭 **Autofocus** – applies `focusMode: 'continuous'`, `exposureMode: 'continuous'`, and `whiteBalanceMode: 'continuous'` via the MediaStream Image Capture API to keep barcodes sharp
- 📱 **iPad-optimised** – proper viewport meta tags, rear-camera preference, `playsInline` video, and touch-friendly controls
- 🔁 **Camera selection** – switch between front/rear cameras or pick any available camera
- 📋 **Scan history** – timestamped log of every scanned code with one-tap copy to clipboard
- 📊 **Sensitivity Test Plan** – structured test scenarios (distance, angle, lighting, barcode type, motion) with pass/fail/partial/skip tracking and JSON report export

## Getting Started

```bash
npm install
npm run dev
```

Open the URL on your iPad's Safari browser. Accept the camera permission prompt and press **▶ Start Scanning**.

## Project Structure

```
src/
  components/
    BarcodeScanner.jsx   # Camera viewport, scanning UI, controls
    BarcodeScanner.css
    ScanHistory.jsx      # Timestamped scan history with copy
    ScanHistory.css
    SensitivityTest.jsx  # 15-scenario test plan with scoring
    SensitivityTest.css
  hooks/
    useBarcodeScanner.js # Camera setup, autofocus, ZXing integration
  App.jsx                # Tab layout (Scanner | Sensitivity Test)
  App.css
  index.css
```

## Camera Sensitivity Test Plan

Navigate to the **📊 Sensitivity Test** tab to run the following test categories:

| Category | Scenarios |
|----------|-----------|
| **Distance** | Close (5–10 cm), Medium (15–30 cm), Far (50–80 cm) |
| **Angle** | Straight (0°), Tilted 30°, Tilted 45° |
| **Lighting** | Bright, Dim, Glare/Reflective |
| **Barcode type** | 1D (EAN/CODE-128), QR Code, Damaged/Partial |
| **Motion** | Static, Slow movement, Fast movement |

For each scenario:
1. Start the scanner on the **📷 Scanner** tab
2. Return to **📊 Sensitivity Test**
3. Expand the scenario, mark **Pass / Fail / Partial / Skip**, and add optional notes
4. Export a full JSON report with **⬇️ Export Report**

## Technology

- [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- [@zxing/browser](https://github.com/zxing-js/browser) & [@zxing/library](https://github.com/zxing-js/library) for barcode decoding
- [MediaDevices API](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices) for camera access and autofocus constraints
