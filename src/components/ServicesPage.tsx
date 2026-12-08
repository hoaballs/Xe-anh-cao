import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ServiceItem, SiteSettings } from '../types';
import { EditableText } from './EditableText';
import { generateId } from '../utils/storage';

interface ServicesPageProps {
  site: SiteSettings;
  services: ServiceItem[];
  editMode: boolean;
  onUpdateSite: (patch: Partial<SiteSettings>) => void;
  onUpdateServices: (next: ServiceItem[]) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  site,
  services,
  editMode,
  onUpdateSite,
  onUpdateServices,
}) => {
  const updateService = (id: string, patch: Partial<ServiceItem>) => {
    onUpdateServices(services.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addService = () => {
    onUpdateServices([
      ...services,
      {
        id: generateId('srv'),
        title: 'Dịch vụ mới',
        description: 'Mô tả ngắn về gói dịch vụ quay chụp và thời gian bàn giao.',
      },
    ]);
  };

  const removeService = (id: string) => {
    onUpdateServices(services.filter((s) => s.id !== id));
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <EditableText
            value={site.servicesSectionTitle}
            onChange={(v) => onUpdateSite({ servicesSectionTitle: v })}
            editMode={editMode}
            as="h1"
            className="section-title"
          />
        </div>
        {editMode && (
          <button type="button" className="btn btn-primary" onClick={addService}>
            <Plus size={14} /> Thêm dịch vụ
          </button>
        )}
      </div>

      <EditableText
        value={site.servicesSectionIntro}
        onChange={(v) => onUpdateSite({ servicesSectionIntro: v })}
        editMode={editMode}
        as="p"
        multiline
        className="hero-tagline"
      />

      <div className="services-grid">
        {services.map((service, idx) => (
          <div key={service.id} className="service-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div className="service-num">{String(idx + 1).padStart(2, '0')}</div>
              {editMode && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  style={{ padding: '2px 6px' }}
                  onClick={() => removeService(service.id)}
                  title="Xóa dịch vụ"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
            <EditableText
              value={service.title}
              onChange={(v) => updateService(service.id, { title: v })}
              editMode={editMode}
              as="h2"
              className="service-title"
            />
            <EditableText
              value={service.description}
              onChange={(v) => updateService(service.id, { description: v })}
              editMode={editMode}
              as="p"
              className="service-desc"
              multiline
            />
          </div>
        ))}
      </div>

      <table className="contact-table">
        <tbody>
          <tr>
            <td>Điện thoại</td>
            <td>
              <EditableText
                value={site.phone}
                onChange={(v) => onUpdateSite({ phone: v })}
                editMode={editMode}
              />
            </td>
          </tr>
          <tr>
            <td>Email</td>
            <td>
              <EditableText
                value={site.email}
                onChange={(v) => onUpdateSite({ email: v })}
                editMode={editMode}
              />
            </td>
          </tr>
          <tr>
            <td>Studio</td>
            <td>
              <EditableText
                value={site.address}
                onChange={(v) => onUpdateSite({ address: v })}
                editMode={editMode}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
};
