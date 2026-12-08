import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { TeamMember } from '../types';
import { EditableText } from './EditableText';
import { ImageFrame } from './ImageFrame';
import { generateId } from '../utils/storage';

interface TeamPageProps {
  sectionTitle: string;
  sectionSubtitle: string;
  onChangeSectionTitle: (v: string) => void;
  onChangeSectionSubtitle: (v: string) => void;
  team: TeamMember[];
  editMode: boolean;
  onUpdateTeam: (nextTeam: TeamMember[]) => void;
  onNotify: (msg: string) => void;
}

export const TeamPage: React.FC<TeamPageProps> = ({
  sectionTitle,
  sectionSubtitle,
  onChangeSectionTitle,
  onChangeSectionSubtitle,
  team,
  editMode,
  onUpdateTeam,
  onNotify,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const draggedIdRef = useRef<string | null>(null);

  const canDrag = editMode;

  const moveMemberByIndex = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= team.length ||
      toIndex >= team.length
    ) {
      return;
    }
    const next = [...team];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onUpdateTeam(next);
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (!canDrag) return;
    draggedIdRef.current = id;
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    if (!canDrag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const sourceId = draggedIdRef.current || draggedId;
    if (sourceId && sourceId !== targetId && dragOverId !== targetId) {
      setDragOverId(targetId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId =
      draggedIdRef.current || draggedId || e.dataTransfer.getData('text/plain');
    draggedIdRef.current = null;
    setDraggedId(null);
    setDragOverId(null);
    if (!sourceId || sourceId === targetId) return;

    const fromIndex = team.findIndex((m) => m.id === sourceId);
    const toIndex = team.findIndex((m) => m.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    moveMemberByIndex(fromIndex, toIndex);
    onNotify(
      `Đã cập nhật vị trí "${team[fromIndex].name}" sang vị trí ${String(toIndex + 1).padStart(
        2,
        '0'
      )}`
    );
  };

  const handleDragEnd = () => {
    draggedIdRef.current = null;
    setDraggedId(null);
    setDragOverId(null);
  };

  const updateMember = (id: string, patch: Partial<TeamMember>) => {
    onUpdateTeam(team.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const addMember = () => {
    const newMember: TeamMember = {
      id: generateId('tm'),
      name: 'Thành viên mới',
      role: 'Vai trò / Chức danh',
      sinceYear: `TỪ ${new Date().getFullYear()}`,
      bio: 'Giới thiệu ngắn về kinh nghiệm và công việc phụ trách tại studio.',
      avatar: '',
    };
    onUpdateTeam([...team, newMember]);
    onNotify('Đã thêm thành viên mới vào cuối danh sách');
  };

  const deleteMember = (member: TeamMember) => {
    if (!window.confirm(`Xóa thành viên "${member.name}" khỏi đội ngũ?`)) return;
    onUpdateTeam(team.filter((m) => m.id !== member.id));
    onNotify(`Đã xóa ${member.name}`);
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <EditableText
            value={sectionTitle}
            onChange={onChangeSectionTitle}
            editMode={editMode}
            as="h1"
            className="section-title"
          />
          <EditableText
            value={sectionSubtitle}
            onChange={onChangeSectionSubtitle}
            editMode={editMode}
            as="p"
            className="section-subtitle"
            multiline
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {editMode && (
            <button type="button" className="btn btn-primary" onClick={addMember}>
              <Plus size={14} /> Thêm thành viên
            </button>
          )}
        </div>
      </div>

      {canDrag && (
        <div className="team-reorder-banner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <GripVertical size={16} color="var(--accent)" />
            <strong>Kéo thả để sắp xếp thứ tự đội ngũ:</strong> Giữ và kéo bất kỳ thẻ thành viên
            nào sang vị trí mong muốn. Số thứ tự (01, 02, 03...) sẽ tự động cập nhật lần lượt.
          </span>
        </div>
      )}

      <div className="team-grid">
        {team.map((member, index) => {
          const seqNumber = String(index + 1).padStart(2, '0');
          const isDragging = draggedId === member.id;
          const isDragOver = dragOverId === member.id && draggedId !== member.id;

          return (
            <article
              key={member.id}
              draggable={canDrag}
              onDragStart={(e) => handleDragStart(e, member.id)}
              onDragOver={(e) => handleDragOver(e, member.id)}
              onDrop={(e) => handleDrop(e, member.id)}
              onDragEnd={handleDragEnd}
              className={`team-card ${canDrag ? 'draggable' : ''} ${
                isDragging ? 'dragging' : ''
              } ${isDragOver ? 'drag-over' : ''}`}
            >
              {canDrag && (
                <div className="team-drag-handle">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                    <GripVertical size={14} color="var(--accent)" />
                    Vị trí {seqNumber}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '2px 5px' }}
                      disabled={index === 0}
                      title="Di chuyển lên trước"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveMemberByIndex(index, index - 1);
                      }}
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '2px 5px' }}
                      disabled={index === team.length - 1}
                      title="Di chuyển xuống sau"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveMemberByIndex(index, index + 1);
                      }}
                    >
                      <ArrowRight size={12} />
                    </button>
                    {editMode && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        style={{ padding: '2px 5px' }}
                        title="Xóa thành viên"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMember(member);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="team-card-inner">
                <ImageFrame
                  src={member.avatar}
                  alt={member.name}
                  placeholderLabel="Ảnh chân dung"
                  className="team-avatar-frame"
                  editMode={editMode}
                  onChangeImage={(url) => updateMember(member.id, { avatar: url })}
                />

                <div className="team-card-body">
                  <div className="eyebrow">
                    <span>{seqNumber}</span>
                    <span>·</span>
                    <EditableText
                      value={member.sinceYear}
                      onChange={(v) => updateMember(member.id, { sinceYear: v.toUpperCase() })}
                      editMode={editMode}
                    />
                  </div>

                  <EditableText
                    value={member.name}
                    onChange={(v) => updateMember(member.id, { name: v })}
                    editMode={editMode}
                    as="h2"
                    className="team-name"
                  />

                  <EditableText
                    value={member.role}
                    onChange={(v) => updateMember(member.id, { role: v })}
                    editMode={editMode}
                    as="p"
                    className="team-role"
                  />

                  <EditableText
                    value={member.bio}
                    onChange={(v) => updateMember(member.id, { bio: v })}
                    editMode={editMode}
                    as="p"
                    className="team-bio"
                    multiline
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
