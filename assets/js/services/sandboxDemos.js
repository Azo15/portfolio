const SANDBOX_REGISTRY = new Map();

export function registerSandbox(projectId, builder) {
  SANDBOX_REGISTRY.set(projectId, builder);
}

export function hasSandboxDemo(projectId) {
  return SANDBOX_REGISTRY.has(projectId);
}

export function renderSandboxDemo(projectId, lang = 'en') {
  const builder = SANDBOX_REGISTRY.get(projectId);
  if (!builder) return '';
  return builder.render(lang === 'tr');
}

export function bindSandboxDemo(container, projectId, lang = 'en') {
  const builder = SANDBOX_REGISTRY.get(projectId);
  if (!container || !builder?.bind) return;
  builder.bind(container, lang === 'tr');
}

registerSandbox('smart-driver-monitoring-system', {
  render: (isTr) => `
    <div class="sandbox-panel" data-sandbox="smart-driver">
      <div class="sandbox-header">
        <div>
          <span class="sandbox-badge">LIVE HARDWARE / CV SIMULATOR</span>
          <h4>${isTr ? 'EAR / MAR Yorgunluk & Arduino Seri Protokol Simülatörü' : 'EAR / MAR Fatigue & Arduino Serial Protocol Simulator'}</h4>
        </div>
        <span class="sandbox-status-pill" data-sd-state>NORMAL</span>
      </div>
      <div class="sandbox-controls">
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>EAR (Eye Aspect Ratio)</span><strong data-sd-val="ear">0.29</strong></div>
          <input type="range" min="0.12" max="0.38" step="0.01" value="0.29" data-sd-input="ear">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>MAR (Mouth Aspect Ratio)</span><strong data-sd-val="mar">0.24</strong></div>
          <input type="range" min="0.10" max="0.85" step="0.01" value="0.24" data-sd-input="mar">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Baş Eğimi (Pitch°)' : 'Head Pitch (°)'}</span><strong data-sd-val="pitch">4°</strong></div>
          <input type="range" min="0" max="35" step="1" value="4" data-sd-input="pitch">
        </label>
      </div>
      <div class="sandbox-hardware-row">
        <div class="hw-indicator" data-sd-led><i aria-hidden="true"></i><span>RGB LED: <strong data-sd-led-text>GREEN</strong></span></div>
        <div class="hw-indicator" data-sd-buzzer><i aria-hidden="true"></i><span>BUZZER: <strong data-sd-buzzer-text>OFF</strong></span></div>
        <div class="hw-lcd" data-sd-lcd>LCD 16x2: STATUS OK</div>
      </div>
      <pre class="sandbox-terminal" data-sd-serial>[PY_CV] MediaPipe FaceMesh 468pts · EAR=0.29 MAR=0.24
[PYSERIAL -> COM3 @9600] CMD:0 (SAFE_DRIVE)</pre>
    </div>`,
  bind: (container, isTr) => {
    const earEl = container.querySelector('[data-sd-input="ear"]');
    const marEl = container.querySelector('[data-sd-input="mar"]');
    const pitchEl = container.querySelector('[data-sd-input="pitch"]');
    const stateEl = container.querySelector('[data-sd-state]');
    const ledEl = container.querySelector('[data-sd-led]');
    const ledText = container.querySelector('[data-sd-led-text]');
    const buzzerEl = container.querySelector('[data-sd-buzzer]');
    const buzzerText = container.querySelector('[data-sd-buzzer-text]');
    const lcdEl = container.querySelector('[data-sd-lcd]');
    const serialEl = container.querySelector('[data-sd-serial]');

    const update = () => {
      const ear = parseFloat(earEl.value);
      const mar = parseFloat(marEl.value);
      const pitch = parseInt(pitchEl.value, 10);

      container.querySelector('[data-sd-val="ear"]').textContent = ear.toFixed(2);
      container.querySelector('[data-sd-val="mar"]').textContent = mar.toFixed(2);
      container.querySelector('[data-sd-val="pitch"]').textContent = `${pitch}°`;

      const drowsy = ear < 0.21 || pitch >= 22;
      const yawning = mar > 0.58;
      const level = drowsy ? 'critical' : yawning ? 'warn' : 'safe';

      stateEl.dataset.level = level;
      stateEl.textContent = drowsy
        ? (isTr ? 'KRİTİK UYARI' : 'CRITICAL ALERT')
        : yawning
          ? (isTr ? 'ESNEME TESPİTİ' : 'YAWN WARNING')
          : (isTr ? 'NORMAL SÜRÜŞ' : 'SAFE DRIVE');

      ledEl.dataset.level = level;
      buzzerEl.dataset.active = String(drowsy);
      ledText.textContent = drowsy ? 'RED BLINK' : yawning ? 'AMBER' : 'GREEN';
      buzzerText.textContent = drowsy ? 'ACTIVE (2.4kHz)' : 'OFF';
      lcdEl.textContent = drowsy
        ? 'LCD 16x2: ! WAKE UP !'
        : yawning
          ? 'LCD 16x2: TAKE A BREAK'
          : 'LCD 16x2: STATUS OK';

      const cmd = drowsy ? 'CMD:2 (ALERT_BUZZER_ON)' : yawning ? 'CMD:1 (WARN_LED_AMBER)' : 'CMD:0 (SAFE_DRIVE)';
      serialEl.textContent = `[PY_CV] FaceMesh 468pts · EAR=${ear.toFixed(2)} MAR=${mar.toFixed(2)} PITCH=${pitch}°\n[PYSERIAL -> COM3 @9600] ${cmd}`;
    };

    [earEl, marEl, pitchEl].forEach((input) => input?.addEventListener('input', update));
    update();
  }
});
