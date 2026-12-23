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
      <div class="sandbox-presets">
        <button type="button" class="sandbox-preset-btn" data-sd-preset="safe">${isTr ? 'Normal Sürüş' : 'Safe Drive'}</button>
        <button type="button" class="sandbox-preset-btn" data-sd-preset="yawn">${isTr ? 'Esneme Senaryosu' : 'Yawn Alert'}</button>
        <button type="button" class="sandbox-preset-btn" data-sd-preset="drowsy">${isTr ? 'Uyuklama (Kritik)' : 'Drowsy (Critical)'}</button>
        <button type="button" class="sandbox-preset-btn is-reset" data-sd-preset="reset">${isTr ? '↺ Sıfırla' : '↺ Reset'}</button>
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
    container.querySelectorAll('[data-sd-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.sdPreset;
        if (preset === 'yawn') { earEl.value = '0.26'; marEl.value = '0.68'; pitchEl.value = '6'; }
        else if (preset === 'drowsy') { earEl.value = '0.16'; marEl.value = '0.32'; pitchEl.value = '26'; }
        else { earEl.value = '0.29'; marEl.value = '0.24'; pitchEl.value = '4'; }
        update();
      });
    });
    update();
  }
});

registerSandbox('software-health-technical-debt-analyzer', {
  render: (isTr) => `
    <div class="sandbox-panel" data-sandbox="tech-debt">
      <div class="sandbox-header">
        <div>
          <span class="sandbox-badge">ML RISK SCORING SANDBOX</span>
          <h4>${isTr ? 'Modül Teknik Borç & Refactoring Öncelik Hesaplayıcısı' : 'Module Technical Debt & Refactoring Priority Estimator'}</h4>
        </div>
        <span class="sandbox-status-pill" data-td-state>LOW RISK</span>
      </div>
      <div class="sandbox-controls">
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Döngüsel Karmaşıklık (Radon CC)' : 'Cyclomatic Complexity (Radon CC)'}</span><strong data-td-val="cc">8</strong></div>
          <input type="range" min="1" max="40" step="1" value="8" data-td-input="cc">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? '90 Günlük Commit Değişimi (Churn)' : '90-Day Commit Churn'}</span><strong data-td-val="churn">12</strong></div>
          <input type="range" min="1" max="60" step="1" value="12" data-td-input="churn">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Satır Sayısı (SLOC)' : 'Source Lines (SLOC)'}</span><strong data-td-val="sloc">240</strong></div>
          <input type="range" min="40" max="1200" step="20" value="240" data-td-input="sloc">
        </label>
      </div>
      <div class="sandbox-gauge-row">
        <div class="sandbox-gauge-bar"><div class="sandbox-gauge-fill" data-td-bar style="width:28%"></div></div>
        <strong class="sandbox-score" data-td-score>28 / 100</strong>
      </div>
      <pre class="sandbox-terminal" data-td-cli>$ debt-analyzer scan --module core_engine.py
> Maintainability Index: 74.2 (Healthy) · Action: Monitor</pre>
    </div>`,
  bind: (container, isTr) => {
    const ccEl = container.querySelector('[data-td-input="cc"]');
    const churnEl = container.querySelector('[data-td-input="churn"]');
    const slocEl = container.querySelector('[data-td-input="sloc"]');
    const stateEl = container.querySelector('[data-td-state]');
    const barEl = container.querySelector('[data-td-bar]');
    const scoreEl = container.querySelector('[data-td-score]');
    const cliEl = container.querySelector('[data-td-cli]');

    const update = () => {
      const cc = parseInt(ccEl.value, 10);
      const churn = parseInt(churnEl.value, 10);
      const sloc = parseInt(slocEl.value, 10);
      container.querySelector('[data-td-val="cc"]').textContent = cc;
      container.querySelector('[data-td-val="churn"]').textContent = churn;
      container.querySelector('[data-td-val="sloc"]').textContent = sloc;

      const score = Math.min(99, Math.round(cc * 1.45 + churn * 0.72 + (sloc / 1200) * 18));
      const level = score >= 70 ? 'critical' : score >= 42 ? 'warn' : 'safe';
      const mi = Math.max(12, Math.round(100 - score * 0.78));

      stateEl.dataset.level = level;
      stateEl.textContent = score >= 70
        ? (isTr ? 'KRİTİK BORÇ' : 'HIGH DEBT')
        : score >= 42
          ? (isTr ? 'ORTA RİSK' : 'MODERATE')
          : (isTr ? 'SAĞLIKLI' : 'HEALTHY');

      barEl.style.width = `${score}%`;
      barEl.dataset.level = level;
      scoreEl.textContent = `${score} / 100`;

      const action = score >= 70
        ? (isTr ? 'Acil Refactor: Fonksiyonları böl & test ekle' : 'Immediate Refactor: Split functions & add tests')
        : score >= 42
          ? (isTr ? 'Sprint içi karmaşıklık azaltma önerilir' : 'Schedule complexity reduction in next sprint')
          : (isTr ? 'Sürdürülebilir modül · İzlemeye devam' : 'Maintainable module · Continue monitoring');
      cliEl.textContent = `$ debt-analyzer scan --cc ${cc} --churn ${churn} --sloc ${sloc}\n> Risk Score: ${score}% | MI: ${mi} | ${action}`;
    };

    [ccEl, churnEl, slocEl].forEach((input) => input?.addEventListener('input', update));
    update();
  }
});

registerSandbox('hospital-ai-no-show-risk-analysis', {
  render: (isTr) => `
    <div class="sandbox-panel" data-sandbox="hospital-ai">
      <div class="sandbox-header">
        <div>
          <span class="sandbox-badge">LIGHTGBM INFERENCE SANDBOX</span>
          <h4>${isTr ? 'Randevuya Gelmeme (No-Show) Risk Simülatörü' : 'Appointment No-Show Risk Simulator'}</h4>
        </div>
        <span class="sandbox-status-pill" data-ha-state>LOW RISK</span>
      </div>
      <div class="sandbox-controls">
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Randevu Bekleme Süresi (Gün)' : 'Lead Time (Days)'}</span><strong data-ha-val="days">7</strong></div>
          <input type="range" min="0" max="45" step="1" value="7" data-ha-input="days">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Önceki Gelmeme Sayısı' : 'Prior No-Shows'}</span><strong data-ha-val="prior">0</strong></div>
          <input type="range" min="0" max="5" step="1" value="0" data-ha-input="prior">
        </label>
        <label class="sandbox-toggle-row">
          <input type="checkbox" checked data-ha-input="sms">
          <span>${isTr ? 'SMS Hatırlatma Aktif' : 'SMS Reminder Enabled'}</span>
        </label>
      </div>
      <div class="sandbox-gauge-row">
        <div class="sandbox-gauge-bar"><div class="sandbox-gauge-fill" data-ha-bar style="width:18%"></div></div>
        <strong class="sandbox-score" data-ha-score>18%</strong>
      </div>
      <pre class="sandbox-terminal" data-ha-out>[LightGBM] P(no_show) = 0.18 · Action: Standard confirmation queue</pre>
    </div>`,
  bind: (container, isTr) => {
    const daysEl = container.querySelector('[data-ha-input="days"]');
    const priorEl = container.querySelector('[data-ha-input="prior"]');
    const smsEl = container.querySelector('[data-ha-input="sms"]');
    const stateEl = container.querySelector('[data-ha-state]');
    const barEl = container.querySelector('[data-ha-bar]');
    const scoreEl = container.querySelector('[data-ha-score]');
    const outEl = container.querySelector('[data-ha-out]');

    const update = () => {
      const days = parseInt(daysEl.value, 10);
      const prior = parseInt(priorEl.value, 10);
      const sms = smsEl.checked;
      container.querySelector('[data-ha-val="days"]').textContent = days;
      container.querySelector('[data-ha-val="prior"]').textContent = prior;

      const raw = 10 + days * 0.95 + prior * 14 - (sms ? 11 : 0);
      const risk = Math.max(5, Math.min(95, Math.round(raw)));
      const level = risk >= 60 ? 'critical' : risk >= 35 ? 'warn' : 'safe';

      stateEl.dataset.level = level;
      stateEl.textContent = risk >= 60
        ? (isTr ? 'YÜKSEK RİSK' : 'HIGH RISK')
        : risk >= 35
          ? (isTr ? 'ORTA RİSK' : 'MEDIUM RISK')
          : (isTr ? 'DÜŞÜK RİSK' : 'LOW RISK');
      barEl.style.width = `${risk}%`;
      barEl.dataset.level = level;
      scoreEl.textContent = `${risk}%`;

      const rec = risk >= 60
        ? (isTr ? 'Öneri: Telefonla teyit + yedek hasta slotu hazırla' : 'Action: Phone confirmation + standby slot')
        : risk >= 35
          ? (isTr ? 'Öneri: 24 saat kala çift SMS hatırlatması' : 'Action: Send 24h follow-up reminder')
          : (isTr ? 'Öneri: Standart randevu akışı' : 'Action: Standard confirmation queue');
      outEl.textContent = `[LightGBM] P(no_show) = ${(risk / 100).toFixed(2)} | SMS=${sms ? 'ON' : 'OFF'}\n> ${rec}`;
    };

    [daysEl, priorEl, smsEl].forEach((input) => input?.addEventListener('input', update));
    update();
  }
});

registerSandbox('coin-detection-currency-prototype', {
  render: (isTr) => `
    <div class="sandbox-panel" data-sandbox="coin-vision">
      <div class="sandbox-header">
        <div>
          <span class="sandbox-badge">OPENCV HOUGH &amp; COLOR SANDBOX</span>
          <h4>${isTr ? 'Hough Circle Eşik & Madeni Para Sınıflandırma Simülatörü' : 'Hough Circle Threshold & Coin Classification Simulator'}</h4>
        </div>
        <span class="sandbox-status-pill" data-cv-state>BALANCED</span>
      </div>
      <div class="sandbox-controls">
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Hough Param2 (Çember Eşiği)' : 'Hough Param2 (Circle Threshold)'}</span><strong data-cv-val="param2">38</strong></div>
          <input type="range" min="18" max="65" step="1" value="38" data-cv-input="param2">
        </label>
        <label class="sandbox-slider">
          <div class="sandbox-slider-head"><span>${isTr ? 'Median Blur Çekirdeği (ksize)' : 'Median Blur Kernel (ksize)'}</span><strong data-cv-val="blur">5 px</strong></div>
          <input type="range" min="3" max="11" step="2" value="5" data-cv-input="blur">
        </label>
      </div>
      <div class="sandbox-hardware-row">
        <div class="hw-indicator" data-cv-ind><i aria-hidden="true"></i><span>${isTr ? 'TESPİT' : 'DETECTED'}: <strong data-cv-count>6</strong></span></div>
        <div class="hw-lcd" data-cv-total>EST: 4.50 TL / 2.00 EUR</div>
      </div>
      <pre class="sandbox-terminal" data-cv-out>[OpenCV] cv2.HoughCircles(param2=38, blur=5) -> 6 circles · Noise: Low</pre>
    </div>`,
  bind: (container, isTr) => {
    const p2El = container.querySelector('[data-cv-input="param2"]');
    const blurEl = container.querySelector('[data-cv-input="blur"]');
    const stateEl = container.querySelector('[data-cv-state]');
    const indEl = container.querySelector('[data-cv-ind]');
    const countEl = container.querySelector('[data-cv-count]');
    const totalEl = container.querySelector('[data-cv-total]');
    const outEl = container.querySelector('[data-cv-out]');

    const update = () => {
      const p2 = parseInt(p2El.value, 10);
      const blur = parseInt(blurEl.value, 10);
      container.querySelector('[data-cv-val="param2"]').textContent = p2;
      container.querySelector('[data-cv-val="blur"]').textContent = `${blur} px`;

      const detected = Math.max(2, Math.min(12, Math.round(11 - (p2 - 18) * 0.16 - (blur - 3) * 0.25)));
      const noisy = p2 < 27;
      const strict = p2 > 50;
      const level = noisy ? 'critical' : strict ? 'warn' : 'safe';

      stateEl.dataset.level = level;
      indEl.dataset.level = level;
      stateEl.textContent = noisy
        ? (isTr ? 'GÜRÜLTÜ RİSKİ' : 'FALSE POSITIVES')
        : strict
          ? (isTr ? 'EKSİK TESPİT' : 'UNDER-DETECT')
          : (isTr ? 'DENGELİ' : 'OPTIMAL');

      countEl.textContent = `${detected} ${isTr ? 'Adet' : 'Coins'}`;
      const tlSum = (detected * 0.75).toFixed(2);
      const eurSum = (Math.max(1, Math.floor(detected / 3)) * 1.0).toFixed(2);
      totalEl.textContent = `EST: ${tlSum} TL / ${eurSum} EUR`;
      outEl.textContent = `[OpenCV] cv2.medianBlur(k=${blur}) -> HoughCircles(param2=${p2}) -> ${detected} ROI\n> Heuristic Color Mask: ${noisy ? 'Over-sensitive (adjust param2 up)' : strict ? 'Strict filter (some coins skipped)' : 'Clean circular ROI segmentation'}`;
    };

    [p2El, blurEl].forEach((input) => input?.addEventListener('input', update));
    update();
  }
});
