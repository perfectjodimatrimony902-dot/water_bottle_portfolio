import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Pencil, Plus, Trash2, Loader2, Check, X } from "lucide-react";

type BottleProduct = {
  _id: string;
  category: "premium" | "mineral";
  variantLabel: string;
  size: string;
  perBox: number;
  pricePerBox: number;
  mrp: number;
  capColor: string;
  accentColor: string;
  displayOrder: number;
  isActive: boolean;
};

const EMPTY_FORM = {
  category: "premium" as "premium" | "mineral",
  variantLabel: "",
  size: "1L",
  perBox: 12,
  pricePerBox: 180,
  mrp: 20,
  capColor: "#0752a6",
  accentColor: "#0752a6",
  displayOrder: 0,
  isActive: true,
};

export default function AdminBottlesPage() {
  const [bottles, setBottles] = useState<BottleProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadBottles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bottles?includeInactive=true", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setBottles(data.data);
      } else {
        setError(data.message || "Failed to load bottles");
      }
    } catch {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBottles();
  }, []);

  const flashSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: bottles.length + 1 });
    setShowForm(true);
    setError(null);
  };

  const openEdit = (b: BottleProduct) => {
    setEditingId(b._id);
    setForm({
      category: b.category,
      variantLabel: b.variantLabel,
      size: b.size,
      perBox: b.perBox,
      pricePerBox: b.pricePerBox,
      mrp: b.mrp ?? 0,
      capColor: b.capColor || "#0752a6",
      accentColor: b.accentColor || "#0752a6",
      displayOrder: b.displayOrder ?? 0,
      isActive: b.isActive,
    });
    setShowForm(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId ? `/api/bottles/${editingId}` : "/api/bottles";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save bottle");
      }
      setShowForm(false);
      setEditingId(null);
      await loadBottles();
      flashSuccess(editingId ? "Bottle updated." : "Bottle added.");
    } catch (err: any) {
      setError(err?.message || "Failed to save bottle");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b: BottleProduct) => {
    try {
      const res = await fetch(`/api/bottles/${b._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !b.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setBottles((prev) =>
          prev.map((item) => (item._id === b._id ? { ...item, isActive: !b.isActive } : item))
        );
      }
    } catch {
      setError("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this bottle option?")) return;
    try {
      const res = await fetch(`/api/bottles/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete");
      }
      setBottles((prev) => prev.filter((item) => item._id !== id));
      flashSuccess("Bottle deleted.");
    } catch (err: any) {
      setError(err?.message || "Failed to delete bottle");
    }
  };

  const costPerBottle =
    form.perBox > 0 ? (Number(form.pricePerBox) / Number(form.perBox)).toFixed(2) : "0.00";

  return (
    <AdminShell title="Bottles & Pricing">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-600">
              Manage the bottle options, sizes, and box pricing shown on the{" "}
              <a
                href="/brand-your-bottle"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0752a6] underline"
              >
                Brand your bottle
              </a>{" "}
              page.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0752a6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#04356e]"
          >
            <Plus className="h-4 w-4" /> Add Bottle
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Add / Edit Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Bottle & Pricing" : "Add New Bottle"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as "premium" | "mineral" })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="premium">Premium bottles</option>
                  <option value="mineral">Mineral water</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Variant Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.variantLabel}
                  onChange={(e) => setForm({ ...form, variantLabel: e.target.value })}
                  placeholder="e.g., Classic Navy, Royal Blue"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Size *
                </label>
                <input
                  type="text"
                  required
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  placeholder="e.g., 1L, 500ml, 250ml"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Bottles per Box *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.perBox}
                  onChange={(e) => setForm({ ...form, perBox: Number(e.target.value) })}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Rate per Box (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.pricePerBox}
                  onChange={(e) => setForm({ ...form, pricePerBox: Number(e.target.value) })}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="mt-1 text-xs text-slate-500">
                  Cost per bottle: <strong>₹{costPerBottle}</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  MRP per Bottle (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Cap Colour
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={form.capColor}
                    onChange={(e) => setForm({ ...form, capColor: e.target.value })}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-300"
                  />
                  <input
                    type="text"
                    value={form.capColor}
                    onChange={(e) => setForm({ ...form, capColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Label Accent Colour
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-300"
                  />
                  <input
                    type="text"
                    value={form.accentColor}
                    onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Display Order
                </label>
                <input
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#0752a6]"
                />
                Show on website (Active)
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0752a6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#04356e] disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {editingId ? "Update Bottle" : "Save Bottle"}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading bottles…
            </div>
          ) : bottles.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No bottles found. Click &ldquo;Add Bottle&rdquo; to create one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Variant</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Per Box</th>
                    <th className="px-4 py-3">Rate / Box</th>
                    <th className="px-4 py-3">Cost / Bottle</th>
                    <th className="px-4 py-3">MRP</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bottles.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-slate-500">{b.displayOrder}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            b.category === "premium"
                              ? "bg-[#e8f3ff] text-[#0752a6]"
                              : "bg-cyan-50 text-cyan-800"
                          }`}
                        >
                          {b.category === "premium" ? "Premium" : "Mineral"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full border border-slate-300"
                            style={{ backgroundColor: b.capColor }}
                          />
                          {b.variantLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3">{b.size}</td>
                      <td className="px-4 py-3">{b.perBox}</td>
                      <td className="px-4 py-3 font-semibold text-[#0752a6]">
                        ₹{b.pricePerBox}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        ₹{b.perBox > 0 ? (b.pricePerBox / b.perBox).toFixed(2) : "0.00"}
                      </td>
                      <td className="px-4 py-3">{b.mrp ? `₹${b.mrp}` : "—"}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleActive(b)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            b.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {b.isActive ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(b)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-[#e8f3ff] hover:text-[#0752a6]"
                            aria-label="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(b._id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
