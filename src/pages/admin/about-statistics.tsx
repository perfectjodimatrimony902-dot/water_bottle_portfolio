import { useState, useEffect } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card, Button, Input, Field } from "@/components/admin/ui";
import { Loader2, Plus, Trash2, Check, X, Edit2, Award } from "lucide-react";
import { toast } from "sonner";

// Available icons from lucide-react
const AVAILABLE_ICONS = [
  "Sparkles",
  "Leaf",
  "Users",
  "Award",
  "Building",
  "Globe",
  "Calendar",
  "Factory",
  "Target",
  "Zap",
  "Shield",
  "CheckCircle2",
  "Star",
  "TrendingUp",
  "Briefcase",
] as const;

interface Statistic {
  _id?: string;
  icon: string;
  number: string;
  suffix: string;
  label: string;
  displayOrder: number;
  isActive: boolean;
}

export default function AdminAboutStatisticsPage() {
  const [statistics, setStatistics] = useState<Statistic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<Statistic, '_id'>>({
    icon: "Sparkles",
    number: "",
    suffix: "+",
    label: "",
    displayOrder: 0,
    isActive: true,
  });

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/about-statistics");
      const data = await res.json();
      if (data.success) {
        setStatistics(data.data);
      } else {
        setError(data.message || "Failed to fetch statistics");
      }
    } catch (err) {
      console.error("Error fetching statistics:", err);
      setError("Failed to fetch statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const resetForm = () => {
    setFormData({
      icon: "Sparkles",
      number: "",
      suffix: "+",
      label: "",
      displayOrder: statistics.length,
      isActive: true,
    });
    setEditingId(null);
  };

  const handleEdit = (statistic: Statistic) => {
    setFormData({
      icon: statistic.icon,
      number: statistic.number,
      suffix: statistic.suffix,
      label: statistic.label,
      displayOrder: statistic.displayOrder,
      isActive: statistic.isActive,
    });
    setEditingId(statistic._id || null);
  };

  const handleSave = async () => {
    // Validation
    if (!formData.number.trim()) {
      toast.error("Number is required");
      return;
    }
    if (!formData.label.trim()) {
      toast.error("Label is required");
      return;
    }
    if (formData.number.length > 50) {
      toast.error("Number cannot exceed 50 characters");
      return;
    }
    if (formData.label.length > 100) {
      toast.error("Label cannot exceed 100 characters");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const res = await fetch("/api/about-statistics", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { ...formData, id: editingId } : formData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success(editingId ? "Statistic updated successfully" : "Statistic added successfully");
        await fetchStatistics();
        resetForm();
      } else {
        setError(data.message || "Failed to save statistic");
        toast.error(data.message || "Failed to save statistic");
      }
    } catch (err) {
      console.error("Error saving statistic:", err);
      setError("Failed to save statistic");
      toast.error("Failed to save statistic");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this statistic?")) return;

    try {
      const res = await fetch(`/api/about-statistics?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Statistic deleted successfully");
        await fetchStatistics();
        if (editingId === id) resetForm();
      } else {
        toast.error(data.message || "Failed to delete statistic");
      }
    } catch (err) {
      console.error("Error deleting statistic:", err);
      toast.error("Failed to delete statistic");
    }
  };

  const handleToggleActive = async (statistic: Statistic) => {
    try {
      const res = await fetch("/api/about-statistics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: statistic._id,
          ...statistic,
          isActive: !statistic.isActive,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Statistic status updated");
        await fetchStatistics();
      } else {
        toast.error(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update status");
    }
  };

  return (
    <AdminShell title="About Statistics">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Info Card */}
      <Card className="p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-blue-50 p-3 text-[#0752a6]">
            <Award className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">About This Section</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Manage the statistics displayed on the About Us page. Each statistic shows an icon, number, and label.
              Only active statistics will be displayed on the frontend, sorted by display order.
            </p>
          </div>
        </div>
      </Card>

      {/* Add/Edit Form */}
      <Card className="p-6 mb-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {editingId ? "Edit Statistic" : "Add New Statistic"}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Icon">
            <select
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0752a6]"
            >
              {AVAILABLE_ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Number">
            <Input
              type="text"
              value={formData.number}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              placeholder="e.g., 250"
              maxLength={50}
            />
          </Field>

          <Field label="Suffix">
            <Input
              type="text"
              value={formData.suffix}
              onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
              placeholder="e.g., +, M+, %"
              maxLength={10}
            />
          </Field>

          <Field label="Label">
            <Input
              type="text"
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="e.g., Projects"
              maxLength={100}
            />
          </Field>

          <Field label="Display Order">
            <Input
              type="number"
              value={formData.displayOrder}
              onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
          </Field>

          <Field label="Active Status">
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                className={`w-12 h-6 rounded-full transition-colors ${
                  formData.isActive ? "bg-[#18a5df]" : "bg-slate-300"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    formData.isActive ? "translate-x-6" : "translate-x-0.5"
                  }`}
                />
              </button>
              <span className="text-sm text-slate-600">
                {formData.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </Field>
        </div>

        <div className="flex gap-3 mt-6">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : editingId ? (
              "Update Statistic"
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add Statistic
              </>
            )}
          </Button>
          {editingId && (
            <Button variant="secondary" onClick={resetForm} disabled={saving}>
              <X className="h-4 w-4" /> Cancel
            </Button>
          )}
        </div>
      </Card>

      {/* Statistics List */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#0752a6]" /> Loading statistics...
        </div>
      ) : (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Current Statistics ({statistics.length})
          </h3>
          {statistics.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No statistics added yet.</p>
          ) : (
            <div className="space-y-3">
              {statistics
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((statistic) => (
                  <div
                    key={statistic._id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      statistic.isActive
                        ? "border-slate-200 bg-white"
                        : "border-slate-200 bg-slate-50 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-[#0752a6]/10 flex items-center justify-center text-[#0752a6]">
                        <span className="text-xs font-bold">{statistic.icon}</span>
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800">
                          {statistic.number}{statistic.suffix} - {statistic.label}
                        </div>
                        <div className="text-xs text-slate-500">
                          Order: {statistic.displayOrder} • {statistic.isActive ? "Active" : "Inactive"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleActive(statistic)}
                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        title={statistic.isActive ? "Deactivate" : "Activate"}
                      >
                        {statistic.isActive ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-slate-400" />
                        )}
                      </button>
                      <button
                        onClick={() => handleEdit(statistic)}
                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4 text-[#0752a6]" />
                      </button>
                      <button
                        onClick={() => handleDelete(statistic._id!)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </Card>
      )}
    </AdminShell>
  );
}
