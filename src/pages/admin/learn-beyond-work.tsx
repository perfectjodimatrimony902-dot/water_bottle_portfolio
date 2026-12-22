import { useState, useEffect, useRef } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card, Button, Modal, Confirm } from "@/components/admin/ui";
import {
  Upload,
  X,
  Loader2,
  Image as ImageIconLucide,
  Trash2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

interface LearnBeyondWorkImage {
  _id: string;
  image: string;
  imagePublicId: string;
  title?: string;
  displayOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

export default function AdminLearnBeyondWorkPage() {
  const [images, setImages] = useState<LearnBeyondWorkImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageTitle, setImageTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/learn-beyond-work");
      const data = await res.json();
      if (data.success) {
        setImages(data.data);
      } else {
        setError(data.message || "Failed to fetch images");
      }
    } catch (err) {
      console.error("Error fetching Learn Beyond Work images:", err);
      setError("Failed to fetch images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewImage(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload JPG, JPEG, PNG, or WebP images.");
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    handleFileSelect(file);
  };

  const uploadFile = async (file: File): Promise<{ url: string; publicId: string }> => {
    setUploading(true);
    setUploadProgress(0);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new globalThis.Image();
          img.src = event.target?.result as string;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            let width = img.width;
            let height = img.height;
            const MAX_WIDTH = 1920;
            const MAX_HEIGHT = 1080;
            
            if (width > height) {
              if (width > MAX_WIDTH) {
                height = Math.round((height * MAX_WIDTH) / width);
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width = Math.round((width * MAX_HEIGHT) / height);
                height = MAX_HEIGHT;
              }
            }
            
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
          };
          img.onerror = () => reject(new Error("Failed to load image for compression"));
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });

      setUploadProgress(30);

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file: base64,
          fileName: file.name,
          mimeType: file.type,
        }),
      });

      setUploadProgress(90);
      let data;
      try {
        data = await res.json();
      } catch (e) {
        throw new Error(`Server returned ${res.status} ${res.statusText}`);
      }
      setUploadProgress(100);

      if (!res.ok) {
         throw new Error(data?.message || `Upload failed with status ${res.status}`);
      }

      if (data.success) {
        return { url: data.filePath, publicId: data.publicId };
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const saveImage = async () => {
    if (!selectedFile) {
      toast.error("Please select an image to upload.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const uploadResult = await uploadFile(selectedFile);

      const res = await fetch("/api/learn-beyond-work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: uploadResult.url,
          imagePublicId: uploadResult.publicId,
          title: imageTitle,
          displayOrder: images.length,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Image uploaded successfully.");
        await fetchImages();
        resetForm();
        setShowUploadModal(false);
      } else {
        setError(data.message || "Failed to save image");
        toast.error(data.message || "Failed to save image");
      }
    } catch (err: any) {
      console.error("Error saving image:", err);
      setError(err.message || "Failed to save image");
      toast.error(err.message || "Failed to save image");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/learn-beyond-work?id=${deleteId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Image deleted successfully.");
        await fetchImages();
        setDeleteId(null);
      } else {
        setError(data.message || "Failed to delete image");
        toast.error(data.message || "Failed to delete image");
      }
    } catch (err) {
      console.error("Error deleting image:", err);
      setError("Failed to delete image");
      toast.error("Failed to delete image");
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewImage(null);
    setImageTitle("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <AdminShell title="Learn Beyond Work">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Info Card */}
      <Card className="p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-blue-50 p-3 text-[#0B5FA5]">
            <ImageIconLucide className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Learn Beyond Work Gallery</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Upload images for the "Learn Beyond Work" section on the Careers page. These images showcase your workplace culture, learning sessions, and team activities.
            </p>
          </div>
          <Button onClick={() => { resetForm(); setShowUploadModal(true); }}>
            <Plus className="h-4 w-4" /> Add Image
          </Button>
        </div>
      </Card>

      {/* Gallery Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1a5276]" /> Loading images...
        </div>
      ) : images.length === 0 ? (
        <Card className="p-12 text-center">
          <ImageIconLucide className="h-16 w-16 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No Images Uploaded Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
            Upload images to replace default images in the "Learn Beyond Work" section on the Careers page.
          </p>
          <Button onClick={() => { resetForm(); setShowUploadModal(true); }}>
            <Plus className="h-4 w-4" /> Add First Image
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((img) => (
            <Card key={img._id} className="overflow-hidden group relative">
              <div className="relative h-64 w-full bg-slate-100 overflow-hidden">
                <img
                  src={img.image}
                  alt={img.title || "Learn Beyond Work"}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteId(img._id)}
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </div>
              </div>
              {img.title && (
                <div className="p-3 bg-white border-t border-slate-100 text-sm font-medium text-slate-700">
                  {img.title}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={showUploadModal}
        onClose={() => {
          if (!uploading && !saving) {
            setShowUploadModal(false);
            resetForm();
          }
        }}
        title="Add Image to Learn Beyond Work"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Image Title / Label (Optional)
            </label>
            <input
              type="text"
              value={imageTitle}
              onChange={(e) => setImageTitle(e.target.value)}
              placeholder="e.g. Work Environment, Team Collaboration"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0B5FA5] focus:outline-none"
            />
          </div>

          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              previewImage ? "border-slate-300 bg-slate-50" : "border-slate-300 hover:border-[#0B5FA5] hover:bg-slate-50"
            }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
          >
            {uploading ? (
              <div className="space-y-3 py-4">
                <Loader2 className="h-10 w-10 mx-auto animate-spin text-[#0B5FA5]" />
                <p className="text-sm text-slate-600">Uploading image… {uploadProgress}%</p>
                <div className="w-full bg-slate-200 rounded-full h-2 max-w-md mx-auto">
                  <div
                    className="bg-[#0B5FA5] h-2 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : previewImage ? (
              <div className="space-y-4">
                <div className="relative mx-auto max-w-md max-h-64 overflow-hidden rounded-lg">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg border border-slate-200"
                  />
                </div>
                <div className="flex justify-center gap-3">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={resetForm}
                  >
                    <X className="h-4 w-4" /> Remove
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4" /> Change Image
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 py-6">
                <ImageIconLucide className="h-12 w-12 mx-auto text-slate-300" />
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Drag and drop an image, or click to browse
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    JPG, JPEG, PNG, or WebP (max 10MB)
                  </p>
                </div>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" /> Select Image
                </Button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button
              variant="secondary"
              onClick={() => {
                setShowUploadModal(false);
                resetForm();
              }}
              disabled={saving || uploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={saveImage}
              disabled={saving || uploading || !selectedFile}
              className="flex-1"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : (
                "Upload Image"
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Confirm
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this image? It will be permanently removed from Cloudinary and the Careers page."
      />
    </AdminShell>
  );
}
