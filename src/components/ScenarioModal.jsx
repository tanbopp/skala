export default function ScenarioModal() {
  return (
    <div id="scenarioModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="scenarioModalTitle">
      <div className="modal-card">
        <div className="modal-header">
          <span id="scenarioModalTitle" className="modal-title">Skenario</span>
          <button type="button" id="closeScenarioModalBtn" className="modal-close" aria-label="Tutup">✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <p style={{ fontSize: "0.82rem", color: "#525252", lineHeight: "1.45" }}>Simpan atau muat ulang seluruh pengaturan ruangan, kelompok warna, dan daftar nama.</p>
          <div className="scenario-actions">
            <button type="button" id="exportJsonBtn" className="action-btn">Export JSON</button>
            <button type="button" id="importJsonBtn" className="action-btn">Import JSON</button>
            <button type="button" id="shareLinkBtn" className="action-btn">Salin Link</button>
            <button type="button" id="copyPngBtn" className="action-btn">Salin Gambar</button>
            <button type="button" id="resetAllBtn" className="room-preset-btn" style={{ color: "#b91c1c", borderColor: "#dc2626", gridColumn: "1 / -1" }}>Reset Default</button>
            <input type="file" id="importJsonFile" accept=".json,application/json" style={{ display: "none" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
