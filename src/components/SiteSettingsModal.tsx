import React, { useRef, useState } from 'react';
import { Download, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { PortfolioData, SiteSettings } from '../types';
import { generateId } from '../utils/storage';

interface SiteSettingsModalProps {
  site: SiteSettings;
  fullData: PortfolioData;
  onSaveSite: (next: SiteSettings) => void;
  onImportData: (imported: PortfolioData) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

export const SiteSettingsModal: React.FC<SiteSettingsModalProps> = ({
  site,
  fullData,
  onSaveSite,
  onImportData,
  onResetDefault,
  onClose,
}) => {
  const [draft, setDraft] = useState<SiteSettings>(() => structuredClone(site));
  const importRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(fullData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xe-va-ong-kinh-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as PortfolioData;
        if (!parsed.site || !Array.isArray(parsed.projects) || !Array.isArray(parsed.team)) {
          window.alert('Tệp JSON không đúng định dạng portfolio.');
          return;
        }
        onImportData(parsed);
        onClose();
      } catch {
        window.alert('Không thể đọc tệp JSON.');
      }
    };
    reader.readAsText(file);
  };

  const addSocial = () => {
    setDraft((prev) => ({
      ...prev,
      socialLinks: [
        ...prev.socialLinks,
        { id: generateId('soc'), label: 'FACEBOOK', url: 'https://facebook.com' },
      ],
    }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Cài đặt chung website</h2>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Đầu trang — Trái</label>
              <input
                className="form-input"
                value={draft.mastheadLeft}
                onChange={(e) => setDraft({ ...draft, mastheadLeft: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Đầu trang — Giữa</label>
              <input
                className="form-input"
                value={draft.mastheadCenter}
                onChange={(e) => setDraft({ ...draft, mastheadCenter: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Đầu trang — Phải</label>
              <input
                className="form-input"
                value={draft.mastheadRight}
                onChange={(e) => setDraft({ ...draft, mastheadRight: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Màu nhấn chủ đạo (Accent)</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={draft.accentColor}
                  onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                  style={{ width: '42px', height: '38px', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer' }}
                />
                <input
                  className="form-input"
                  value={draft.accentColor}
                  onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field full">
              <label className="form-label">Tên thương hiệu / Studio</label>
              <input
                className="form-input"
                value={draft.brandName}
                onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label">Mô tả ngắn dưới tên thương hiệu</label>
              <textarea
                className="form-textarea"
                value={draft.brandTagline}
                onChange={(e) => setDraft({ ...draft, brandTagline: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label">Chân trang — Trái</label>
              <input
                className="form-input"
                value={draft.footerLeft}
                onChange={(e) => setDraft({ ...draft, footerLeft: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label className="form-label">Liên kết mạng xã hội (Chân trang)</label>
                <button type="button" className="btn btn-sm" onClick={addSocial}>
                  <Plus size={12} /> Thêm liên kết
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                {draft.socialLinks.map((soc) => (
                  <div key={soc.id} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      className="form-input"
                      style={{ width: '160px' }}
                      value={soc.label}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          socialLinks: prev.socialLinks.map((s) =>
                            s.id === soc.id ? { ...s, label: e.target.value.toUpperCase() } : s
                          ),
                        }))
                      }
                      placeholder="Tên kênh"
                    />
                    <input
                      className="form-input"
                      style={{ flex: 1 }}
                      value={soc.url}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          socialLinks: prev.socialLinks.map((s) =>
                            s.id === soc.id ? { ...s, url: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          socialLinks: prev.socialLinks.filter((s) => s.id !== soc.id),
                        }))
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '4px 0' }} />

          {/* Backup / Restore */}
          <div>
            <div className="form-label" style={{ marginBottom: '8px' }}>
              Sao lưu &amp; khôi phục dữ liệu website
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={handleExport}>
                <Download size={13} /> Xuất dữ liệu JSON
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => importRef.current?.click()}
              >
                <Upload size={13} /> Nhập dữ liệu JSON
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImportFile(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => {
                  if (
                    window.confirm(
                      'Khôi phục toàn bộ nội dung về bản portfolio gốc ban đầu? Mọi chỉnh sửa hiện tại sẽ bị thay thế.'
                    )
                  ) {
                    onResetDefault();
                    onClose();
                  }
                }}
              >
                <RotateCcw size={13} /> Khôi phục mặc định
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSaveSite(draft);
              onClose();
            }}
          >
            Lưu cài đặt
          </button>
        </div>
      </div>
    </div>
  );
};
