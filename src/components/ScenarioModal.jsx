export default function ScenarioModal() {
  return (
    <div id="scenarioModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="scenarioModalTitle">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <span id="scenarioModalTitle" className="modal-title">Skenario</span>
          <button type="button" id="closeScenarioModalBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <p style={{ fontSize: "0.82rem", color: "#525252", lineHeight: "1.45" }}>Simpan, ekspor, atau muat ulang skenario.</p>
          <div className="scenario-actions">
            <button type="button" id="exportJsonBtn" className="action-btn">Export JSON</button>
            <button type="button" id="copyJsonBtn" className="action-btn">Salin JSON</button>
            <button type="button" id="importJsonBtn" className="action-btn">Import JSON</button>
            <button type="button" id="shareLinkBtn" className="action-btn">Salin Link</button>
            <button type="button" id="copyPngBtn" className="action-btn">Salin Gambar</button>
            <button type="button" id="exportTxtBtn" className="action-btn">Unduh Ringkasan</button>
            <button type="button" id="copyMdBtn" className="action-btn">Salin Markdown</button>
            <button type="button" id="exportCsvBtn" className="action-btn">Export CSV</button>
            <button type="button" id="exportSvgBtn" className="action-btn">Export SVG</button>
            <button type="button" id="resetAllBtn" className="room-preset-btn" style={{ color: "#b91c1c", borderColor: "#dc2626", gridColumn: "1 / -1" }}>Reset Default</button>
            <input type="file" id="importJsonFile" accept=".json,application/json" style={{ display: "none" }} />
          </div>
          <div className="slot-row" style={{ paddingTop: "0.25rem" }}>
            <label htmlFor="transparentPngToggle">PNG Latar Transparan</label>
            <button type="button" id="transparentPngToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Ekspor PNG dengan latar transparan">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="slot-section">
            <div className="slot-row">
              <span>Slot Cepat 1 <span id="slotStatus1" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="1">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="1">Muat</button>
                <button type="button" className="room-preset-btn slot-clear-btn" data-slot="1" title="Hapus Slot 1" aria-label="Hapus Slot 1">✕</button>
              </div>
            </div>
            <div className="slot-row">
              <span>Slot Cepat 2 <span id="slotStatus2" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="2">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="2">Muat</button>
                <button type="button" className="room-preset-btn slot-clear-btn" data-slot="2" title="Hapus Slot 2" aria-label="Hapus Slot 2">✕</button>
              </div>
            </div>
            <div className="slot-row">
              <span>Slot Cepat 3 <span id="slotStatus3" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="3">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="3">Muat</button>
                <button type="button" className="room-preset-btn slot-clear-btn" data-slot="3" title="Hapus Slot 3" aria-label="Hapus Slot 3">✕</button>
              </div>
            </div>
          </div>
          <div className="last-saved-row">
            <span className="autosave-dot" aria-hidden="true"></span>
            <span id="lastSavedLabel">Tersimpan otomatis</span>
          </div>
        </div>
      </div>
    </div>
  );
}
