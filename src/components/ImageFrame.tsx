import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Trash2, Upload } from 'lucide-react';
import { uploadPortfolioImage } from '../utils/storage';

interface ImageFrameProps {
  src: string;
  alt: string;
  placeholderLabel: string;
  className?: string;
  editMode: boolean;
  onChangeImage?: (nextUrl: string) => void;
  onClick?: () => void;
}

export const ImageFrame: React.FC<ImageFrameProps> = ({
  src,
  alt,
  placeholderLabel,
  className = '',
  editMode,
  onChangeImage,
  onClick,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/') || !onChangeImage) return;
    try {
      const url = await uploadPortfolioImage(file);
      onChangeImage(url);
    } catch {
      // ignore
    }
  };

  const handleUrlPrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onChangeImage) return;
    const url = window.prompt('Nhập đường dẫn (URL) hình ảnh:', src.startsWith('http') ? src : '');
    if (url !== null) {
      onChangeImage(url.trim());
    }
  };

  return (
    <div
      className={`image-frame ${src ? 'has-image' : ''} ${editMode ? 'editable' : ''} ${
        dragActive ? 'drag-active' : ''
      } ${className}`}
      onClick={() => {
        if (editMode && !src && onChangeImage) {
          fileRef.current?.click();
        } else if (onClick) {
          onClick();
        }
      }}
      onDragOver={(e) => {
        if (!editMode || !onChangeImage) return;
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        if (!editMode || !onChangeImage) return;
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
          void handleFile(file);
        }
      }}
    >
      {src ? (
        <img src={src} alt={alt} />
      ) : (
        <div className="image-frame-placeholder">
          <ImageIcon size={24} strokeWidth={1.5} />
          <span className="image-frame-placeholder-label">{placeholderLabel}</span>
          <span className="image-frame-placeholder-sub">
            {editMode ? 'Nhấn để tải ảnh lên hoặc kéo thả' : 'Chưa có ảnh'}
          </span>
        </div>
      )}

      {editMode && onChangeImage && (
        <>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleFile(file);
              }
              e.target.value = '';
            }}
          />
          <div className="image-frame-overlay" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={13} /> Tải ảnh
            </button>
            <button type="button" className="btn btn-sm" onClick={handleUrlPrompt}>
              <Link2 size={13} /> URL
            </button>
            {src && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => onChangeImage('')}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
