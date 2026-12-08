export default function PersonDetailModal() {
  return (
    <div id="personDetailModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="personDetailTitle">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <span id="personDetailTitle" className="modal-title">Orang #1</span>
          <button type="button" id="closePersonDetailBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
        </div>
        <div className="modal-grid">
          <div className="input-group full-row">
            <label htmlFor="personNameInput">Nama</label>
            <input type="text" id="personNameInput" className="group-name-input" placeholder="Opsional (mis. Budi)" maxLength={40} autoComplete="off" spellCheck={false} />
          </div>
          <div className="input-group full-row">
            <label htmlFor="personGroupSelect">Kelompok</label>
            <select id="personGroupSelect"></select>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" id="savePersonDetailBtn" className="action-btn">Selesai</button>
        </div>
      </div>
    </div>
  );
}
