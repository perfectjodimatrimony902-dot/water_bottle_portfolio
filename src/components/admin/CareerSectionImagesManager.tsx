import { useState, useEffect, useRef } from 'react';
import { Card, Button, Modal, Confirm, Field, Input } from '@/components/admin/ui';
import { Upload, X, Loader2, Image as ImageIcon, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export interface CareerManagedImage {
  _id: string;
  image: string;
  imagePublicId?: string;
  title?: string;
  displayOrder?: number;
}

interface CareerSectionImagesManagerProps {
  title: string;
  description: string;
  fetchUrl: string;
  createUrl: string;
  deleteUrl: (id: string) => string;
  extraPayload?: Record<string, unknown>;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new globalThis.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_WIDTH = 1920;
        const MAX_HEIGHT = 1080;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Failed to load image for compression'));
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Reusable admin image manager for Career page sections (upload, preview, list, delete).
 */
export default function CareerSectionImagesManager({
  title,
  description,
  fetchUrl,
  createUrl,
  deleteUrl,
  extraPayload,
}: CareerSectionImagesManagerProps) {
  const [images, setImages] = useState<CareerManagedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageTitle, setImageTitle] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const res = await fetch(fetchUrl);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setImages(data.data);
      } else {
        toast.error(data.message || 'Failed to fetch images');
      }
    } catch {
      toast.error('Failed to fetch images');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [fetchUrl]);

  const resetUploadForm = () => {
    setSelectedFile(null);
    setPreviewImage(null);
    setImageTitle('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewImage(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Invalid file type. Please upload JPG, JPEG, PNG, or WebP images.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('File size exceeds 10MB limit.');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      toast.error('Please select an image to upload.');
      return;
    }

    try {
      setSaving(true);
      setUploading(true);

      const base64 = await compressImageToBase64(selectedFile);
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: base64,
          fileName: selectedFile.name,
          mimeType: selectedFile.type,
        }),
      });
      const uploadData = await uploadRes.json();

      if (!uploadData.success || !uploadData.filePath) {
        throw new Error(uploadData.message || 'Image upload failed');
      }

      const saveRes = await fetch(createUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(extraPayload || {}),
          image: uploadData.filePath,
          imagePublicId: uploadData.publicId,
          title: imageTitle.trim(),
          displayOrder: images.length,
        }),
      });
      const saveData = await saveRes.json();

      if (!saveData.success) {
        throw new Error(saveData.message || 'Failed to save image');
      }

      toast.success('Image uploaded successfully');
      setShowUploadModal(false);
      resetUploadForm();
      await fetchImages();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(deleteUrl(id), { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Image deleted successfully');
        setDeleteId(null);
        await fetchImages();
      } else {
        toast.error(data.message || 'Failed to delete image');
      }
    } catch {
      toast.error('Failed to delete image');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        </div>
        <Button
          onClick={() => {
            resetUploadForm();
            setShowUploadModal(true);
          }}
        >
          <Plus className="h-4 w-4" /> Upload Image
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
        </div>
      ) : images.length === 0 ? (
        <Card className="p-8 text-center">
          <ImageIcon className="h-14 w-14 mx-auto text-slate-300 mb-3" />
          <p className="text-slate-600 font-medium">No custom images uploaded yet</p>
          <p className="text-slate-400 text-sm mt-1">
            Upload images here to manage what appears on the Careers page.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((item) => (
            <Card key={item._id} className="overflow-hidden p-0">
              <div className="relative aspect-video bg-slate-100">
                <img
                  src={item.image}
                  alt={item.title || title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setDeleteId(item._id)}
                  className="absolute top-2 right-2 p-2 rounded-lg bg-red-600/90 text-white hover:bg-red-700 transition-colors shadow"
                  title="Delete image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {item.title && (
                <div className="px-3 py-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-700 truncate">{item.title}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={showUploadModal}
        onClose={() => {
          if (!saving) {
            setShowUploadModal(false);
            resetUploadForm();
          }
        }}
        title={`Upload Image — ${title}`}
      >
        <div className="space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file) handleFileSelect(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-[#0752a6] transition-colors bg-slate-50"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
              className="hidden"
            />
            {previewImage ? (
              <div className="relative">
                <img
                  src={previewImage}
                  alt="Preview"
                  className="max-h-56 mx-auto rounded-lg object-contain"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetUploadForm();
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-10 w-10 mx-auto text-slate-400" />
                <p className="text-sm font-medium text-slate-700">
                  Click or drag & drop an image here
                </p>
                <p className="text-xs text-slate-400">JPG, JPEG, PNG, or WebP (max 10MB)</p>
              </div>
            )}
          </div>

          <Field label="Title / Caption (Optional)">
            <Input
              value={imageTitle}
              onChange={(e) => setImageTitle(e.target.value)}
              placeholder="e.g. Team Collaboration"
            />
          </Field>

          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setShowUploadModal(false);
                resetUploadForm();
              }}
              disabled={saving}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadSubmit}
              disabled={saving || !selectedFile}
              className="flex-1"
            >
              {uploading || saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                </>
              ) : (
                'Upload & Save'
              )}
            </Button>
          </div>
        </div>
      </Modal>

      <Confirm
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) handleDelete(deleteId);
        }}
        message="Delete this image? This will also remove it from Cloudinary and cannot be undone."
      />
    </div>
  );
}
