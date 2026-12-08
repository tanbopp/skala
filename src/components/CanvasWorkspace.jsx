export default function CanvasWorkspace() {
  return (
    <main id="canvas-container" aria-label="Kanvas simulasi 3D">
      <div id="personLabelsLayer" className="person-labels-layer"></div>
      <div id="roomDimLabelL" className="person-head-label dim-label"><span className="label-person-name dim-label-text"></span></div>
      <div id="roomDimLabelW" className="person-head-label dim-label"><span className="label-person-name dim-label-text"></span></div>
      <div id="heightTooltip" className="height-tooltip">1.580 mm</div>
      <div id="inlineNameBox" className="inline-name-box">
        <input type="text" id="inlineNameInput" placeholder="Ketik nama..." maxLength={40} autoComplete="off" spellCheck={false} />
      </div>
      <div className="canvas-help-action">
        <button type="button" id="helpBtn" className="action-btn icon-action-btn" title="Bantuan & Pintasan Keyboard (?)" aria-label="Bantuan">?</button>
      </div>
      <div className="canvas-quick-actions">
        <button type="button" id="fullscreenBtn" className="action-btn icon-action-btn" title="Layar Penuh (F)" aria-label="Layar Penuh">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 3 21 3 21 9"/>
            <polyline points="9 21 3 21 3 15"/>
            <line x1="21" y1="3" x2="14" y2="10"/>
            <line x1="3" y1="21" x2="10" y2="14"/>
          </svg>
        </button>
        <button type="button" id="resetCameraBtn" className="action-btn icon-action-btn" title="Reset Kamera (R)" aria-label="Reset Kamera">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
          </svg>
        </button>
        <button type="button" id="scenarioBtn" className="action-btn icon-action-btn" title="Skenario (Export / Import)" aria-label="Skenario">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="12" y1="18" x2="12" y2="12"/>
            <line x1="9" y1="15" x2="15" y2="15"/>
          </svg>
        </button>
        <button type="button" id="exportPngBtn" className="action-btn icon-action-btn" title="Unduh PNG" aria-label="Unduh PNG">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </button>
        <svg id="axisGizmo" className="axis-gizmo" viewBox="-32 -32 64 64" role="img" aria-label="Navigasi sudut kamera 3D" title="Klik sumbu X/Y/Z atau tengah (Isometrik)">
          <line id="axisLineX" x1="0" y1="0" x2="20" y2="0" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round"/>
          <line id="axisLineY" x1="0" y1="0" x2="0" y2="-20" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round"/>
          <line id="axisLineZ" x1="0" y1="0" x2="-14" y2="14" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round"/>
          <g id="axisNodeX" className="axis-node">
            <circle className="axis-dot" cx="20" cy="0" r="6.5" fill="#dc2626"/>
            <text x="20" y="3" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">X</text>
          </g>
          <g id="axisNodeY" className="axis-node">
            <circle className="axis-dot" cx="0" cy="-20" r="6.5" fill="#16a34a"/>
            <text x="0" y="-17" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">Y</text>
          </g>
          <g id="axisNodeZ" className="axis-node">
            <circle className="axis-dot" cx="-14" cy="14" r="6.5" fill="#2563eb"/>
            <text x="-14" y="17" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">Z</text>
          </g>
          <circle id="axisCenter" cx="0" cy="0" r="4.5" fill="#1a1a1a" stroke="#ffffff" strokeWidth="1.5"/>
        </svg>
      </div>
      <button type="button" id="exitZenBtn" className="exit-zen-btn" title="Tampilkan UI (H)" aria-label="Tutup mode presentasi">Tampilkan UI (H)</button>
    </main>
  );
}
