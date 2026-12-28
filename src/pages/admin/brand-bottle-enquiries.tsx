import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, Card, Confirm } from "@/components/admin/ui";
import { CheckCircle2, Loader2, Mail, Phone, RefreshCw, Trash2 } from "lucide-react";

type EnquiryStatus = "new" | "contacted" | "closed";

interface BrandBottleEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  quantity: number;
  category: "premium" | "mineral";
  variantLabel: string;
  size: string;
  perBox: number;
  pricePerBox: number;
  brandName: string;
  labelColor: string;
  orientation: "upright" | "rotated";
  logoUrl?: string;
  logoFileName?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export default function BrandBottleEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<BrandBottleEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/brand-bottle-enquiries", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load brand bottle enquiries.");
      }
      setEnquiries(result.data);
    } catch (fetchError) {
      console.error("Failed to load brand bottle enquiries:", fetchError);
      setError(fetchError instanceof Error ? fetchError.message : "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchEnquiries();
  }, [fetchEnquiries]);

  const updateStatus = async (id: string, status: EnquiryStatus) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/brand-bottle-enquiries?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update status.");
      setEnquiries((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    } catch (updateError) {
      alert(updateError instanceof Error ? updateError.message : "Unable to update enquiry status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteEnquiry = async () => {
    if (!deleteId) return;
    try {
      const response = await fetch(`/api/brand-bottle-enquiries?id=${encodeURIComponent(deleteId)}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to delete enquiry.");
      setEnquiries((current) => current.filter((item) => item.id !== deleteId));
    } catch (deleteError) {
      alert(deleteError instanceof Error ? deleteError.message : "Unable to delete enquiry.");
    } finally {
      setDeleteId(null);
    }
  };

  const visibleEnquiries = filter === "all"
    ? enquiries
    : enquiries.filter((enquiry) => enquiry.status === filter);

  return (
    <AdminShell title="Brand Bottle Enquiries">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "new", "contacted", "closed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === status ? "bg-aqua text-aqua-foreground" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {status}
              {status !== "all" && ` (${enquiries.filter((item) => item.status === status).length})`}
            </button>
          ))}
        </div>
        <button
          onClick={() => void fetchEnquiries()}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          Loading enquiries…
        </div>
      )}
      {error && !loading && (
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-red-600">
          <p className="font-semibold">Could not load brand bottle enquiries</p>
          <p className="mt-1 text-sm">{error}</p>
          <button onClick={() => void fetchEnquiries()} className="mt-3 text-sm underline">Retry</button>
        </Card>
      )}
      {!loading && !error && visibleEnquiries.length === 0 && (
        <Card className="p-12 text-center text-slate-500">
          {filter === "all" ? "No brand bottle enquiries yet." : `No enquiries with status "${filter}".`}
        </Card>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {visibleEnquiries.map((enquiry) => (
            <Card key={enquiry.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-bold">{enquiry.name}</h3>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      enquiry.status === "new" ? "bg-amber-100 text-amber-700"
                        : enquiry.status === "contacted" ? "bg-sky-100 text-sky-700"
                          : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {enquiry.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{new Date(enquiry.createdAt).toLocaleString()}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-700">
                    <a href={`mailto:${enquiry.email}`} className="inline-flex items-center gap-1.5 hover:text-aqua-foreground">
                      <Mail className="h-3.5 w-3.5" />{enquiry.email}
                    </a>
                    <a href={`tel:${enquiry.phone}`} className="inline-flex items-center gap-1.5 hover:text-aqua-foreground">
                      <Phone className="h-3.5 w-3.5" />{enquiry.phone}
                    </a>
                    {enquiry.company && <span>{enquiry.company}</span>}
                  </div>
                  <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    <div className="font-semibold text-slate-900">
                      {enquiry.category === "premium" ? "Premium" : "Mineral water"} · {enquiry.variantLabel} · {enquiry.size}
                    </div>
                    <div className="mt-1">
                      Quantity: {enquiry.quantity} boxes ({enquiry.perBox} bottles/box) · ₹{enquiry.pricePerBox}/box
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span>Brand: {enquiry.brandName || (enquiry.logoUrl ? "Uploaded logo" : "Not specified")}</span>
                      <span className="inline-block h-4 w-4 rounded-full border border-slate-300" style={{ backgroundColor: enquiry.labelColor }} />
                      <span>Label · {enquiry.orientation === "upright" ? "Upright" : "Along label"}</span>
                    </div>
                    {enquiry.logoUrl && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <img src={enquiry.logoUrl} alt={enquiry.logoFileName || "Uploaded brand logo"} className="h-12 max-w-24 rounded border border-slate-200 bg-white object-contain p-1" />
                        <a href={enquiry.logoUrl} target="_blank" rel="noreferrer" className="text-aqua-foreground underline">
                          View logo{enquiry.logoFileName ? ` (${enquiry.logoFileName})` : ""}
                        </a>
                      </div>
                    )}
                    {enquiry.message && <p className="mt-2 whitespace-pre-wrap">{enquiry.message}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  {enquiry.status !== "contacted" && (
                    <Button variant="secondary" onClick={() => void updateStatus(enquiry.id, "contacted")} disabled={updatingId === enquiry.id}>
                      {updatingId === enquiry.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      Mark Contacted
                    </Button>
                  )}
                  {enquiry.status !== "closed" && (
                    <Button variant="secondary" onClick={() => void updateStatus(enquiry.id, "closed")} disabled={updatingId === enquiry.id}>
                      Close
                    </Button>
                  )}
                  <Button variant="danger" onClick={() => setDeleteId(enquiry.id)}>
                    <Trash2 className="h-3.5 w-3.5" />Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Confirm
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void deleteEnquiry()}
        message="Delete this brand bottle enquiry permanently?"
      />
    </AdminShell>
  );
}
