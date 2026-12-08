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
            <button type="button" id="exportJsonBtn" className="action-btn" aria-label="Ekspor skenario ke file JSON">Export JSON</button>
            <button type="button" id="copyJsonBtn" className="action-btn" aria-label="Salin JSON skenario ke clipboard">Salin JSON</button>
            <button type="button" id="importJsonBtn" className="action-btn" aria-label="Impor skenario dari file JSON">Import JSON</button>
            <button type="button" id="shareLinkBtn" className="action-btn" aria-label="Salin tautan skenario">Salin Link</button>
            <button type="button" id="copyPngBtn" className="action-btn" aria-label="Salin tangkapan layar 3D PNG">Salin Gambar</button>
            <button type="button" id="exportTxtBtn" className="action-btn" aria-label="Unduh ringkasan teks">Unduh Ringkasan</button>
            <button type="button" id="copyMdBtn" className="action-btn" aria-label="Salin ringkasan Markdown">Salin Markdown</button>
            <button type="button" id="exportCsvBtn" className="action-btn" aria-label="Ekspor daftar orang ke CSV">Export CSV</button>
            <button type="button" id="exportSvgBtn" className="action-btn" aria-label="Ekspor denah 2D ke SVG">Export SVG</button>
            <button type="button" id="resetAllBtn" className="room-preset-btn" aria-label="Reset semua pengaturan ke default" style={{ color: "#b91c1c", borderColor: "#dc2626", gridColumn: "1 / -1" }}>Reset Default</button>
            <input type="file" id="importJsonFile" accept=".json,application/json" style={{ display: "none" }} />
          </div>
          <div className="slot-row" style={{ paddingTop: "0.25rem" }}>
            <label htmlFor="transparentPngToggle">PNG Latar Transparan</label>
            <button type="button" id="transparentPngToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Ekspor PNG dengan latar transparan" title="Ekspor PNG latar transparan">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="slot-section">
            <div className="slot-row">
              <span>Slot Cepat 1 <span id="slotStatus1" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="1" title="Simpan ke Slot 1">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="1" title="Muat dari Slot 1">Muat</button>
                <button type="button" className="room-preset-btn slot-clear-btn" data-slot="1" title="Hapus Slot 1" aria-label="Hapus Slot 1">✕</button>
              </div>
            </div>
            <div className="slot-row">
              <span>Slot Cepat 2 <span id="slotStatus2" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="2" title="Simpan ke Slot 2">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="2" title="Muat dari Slot 2">Muat</button>
                <button type="button" className="room-preset-btn slot-clear-btn" data-slot="2" title="Hapus Slot 2" aria-label="Hapus Slot 2">✕</button>
              </div>
            </div>
            <div className="slot-row">
              <span>Slot Cepat 3 <span id="slotStatus3" className="slot-badge">Kosong</span></span>
              <div className="slot-btns">
                <button type="button" className="room-preset-btn slot-save-btn" data-slot="3" title="Simpan ke Slot 3">Simpan</button>
                <button type="button" className="room-preset-btn slot-load-btn" data-slot="3" title="Muat dari Slot 3">Muat</button>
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
