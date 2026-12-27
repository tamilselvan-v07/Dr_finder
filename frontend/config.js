/* ==========================================================================
   Dr_finder (MedPulse TN) — Frontend Runtime Environment Config
   Production URLs below point to the deployed Render backend & signaling services.
   NEVER place secrets, API keys, or passwords in this file.
   ========================================================================== */
(function () {
  var host = window.location.hostname || '';
  var isLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    window.location.protocol === 'file:';

  if (isLocal) {
    window.MEDPULSE_API_BASE_URL = window.MEDPULSE_API_BASE_URL || 'http://localhost:8080/api/v1';
    window.MEDPULSE_SIGNALING_URL = window.MEDPULSE_SIGNALING_URL || 'ws://localhost:8081';
  } else {
    window.MEDPULSE_API_BASE_URL = window.MEDPULSE_API_BASE_URL || 'https://dr-finder-backend.onrender.com/api/v1';
    window.MEDPULSE_SIGNALING_URL = window.MEDPULSE_SIGNALING_URL || 'wss://dr-finder-signaling.onrender.com';
  }
})();
