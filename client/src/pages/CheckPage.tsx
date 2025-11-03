// src/pages/CheckPage.tsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { printClaim, downloadClaimPdf } from "../utils/claimPrint";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

type Claim = {
  id: string | number;
  claimant_name: string;
  travel_fromto?: string;
  travel_kms?: number;
  travel_rate?: number;
  meeting_cost?: number;
  night_out_allowance?: number;
  total?: number;
  status?: string; // submitted | checked | approved | paid
  received_name?: string;
  received_date?: string;
  signature_received?: string;
  checked_name?: string;
  checked_date?: string;
  signature_checked?: string;
  approved_name?: string;
  approved_date?: string;
  signature_approved?: string;
  createdAt?: string;
};

export default function CheckPage() {
  const [isAuth, setIsAuth] = useState(false);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Claim | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // login creds (hardcoded)
  const USERNAME = "daisy@chak.or.ke";
  const PASSWORD = "6688";

  useEffect(() => {
    if (isAuth) fetchClaims();
    // eslint-disable-next-line
  }, [isAuth]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      // fetch submitted and approved (checker needs to see both)
      const res = await api.get(`${API_BASE_URL}/claims?status=submitted,approved,paid`);
      setClaims(res.data || []);
    } catch (e) {
      console.error(e);
      alert("Failed to fetch claims");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (evt: React.FormEvent) => {
    evt.preventDefault();
    const form = evt.target as HTMLFormElement;
    const formData = new FormData(form);
    const username = String(formData.get("username") || "");
    const password = String(formData.get("password") || "");

    if (username === USERNAME && password === PASSWORD) {
      setIsAuth(true);
    } else {
      alert("Invalid check credentials");
    }
  };

  const openDetail = (c: Claim) => {
    setSelected(c);
    setModalOpen(true);
  };

  const markChecked = async (claimId: string | number) => {
    if (!confirm("Mark this claim as checked and send to approver?")) return;
    try {
      await api.patch(`${API_BASE_URL}/claims/${claimId}/check`, {
        checked_name: "Checked User",
        checked_date: new Date().toISOString().split("T")[0],
      });
      alert("Claim marked as checked and forwarded to approver.");
      fetchClaims();
    } catch (e) {
      console.error(e);
      alert("Failed to check claim");
    }
  };

  const markPaid = async (claimId: string | number) => {
    if (!confirm("Mark this claim as PAID?")) return;
    try {
      await api.patch(`${API_BASE_URL}/claims/${claimId}/pay`, {
        paid_by: "Checked User",
        paid_date: new Date().toISOString().split("T")[0],
      });
      alert("Claim marked as paid.");
      fetchClaims();
    } catch (e) {
      console.error(e);
      alert("Failed to mark paid");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {!isAuth ? (
        <div className="max-w-md mx-auto bg-white p-8 rounded shadow">
          <h2 className="text-xl font-semibold mb-4 text-blue-700">
            Checker Login
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              name="username"
              placeholder="Username"
              className="border p-2 rounded w-full"
              defaultValue="Check"
            />
            <input
              name="password"
              placeholder="Password"
              className="border p-2 rounded w-full"
              defaultValue=""
            />
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                use username: <strong>youremail@chak.or.ke</strong> password:{" "}
                <strong>four numbers assigned</strong>
              </div>
              <button className="bg-blue-600 text-white px-4 py-2 rounded">
                Login
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Checker Dashboard</h1>
            <div>
              <a
                href="/chak-claims-form/dashboard"
                className="text-sm text-blue-600 mr-4"
              >
                Back to Dashboard
              </a>
              <button
                onClick={() => {
                  setIsAuth(false);
                }}
                className="text-sm bg-gray-200 px-3 py-1 rounded"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="bg-white shadow rounded p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Submitted Claims</h2>
              <div className="text-sm text-gray-500">
                {loading ? "Loading..." : `${claims.length} result(s)`}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-sm text-gray-600">
                    <th className="py-2">#</th>
                    <th>Claimant</th>
                    <th>Dates</th>
                    <th>Total (KES)</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((c, i) => (
                    <tr key={String(c.id)} className="border-t">
                      <td className="py-3 text-sm">{i + 1}</td>
                      <td className="py-3">{c.claimant_name}</td>
                      <td className="py-3 text-sm">{c.travel_fromto || "—"}</td>
                      <td className="py-3 text-sm">
                        {Number(
                          c.total ??
                            Number(c.travel_kms || 0) *
                              Number(c.travel_rate || 0) +
                              Number(c.meeting_cost || 0) +
                              Number(c.night_out_allowance || 0)
                        ).toFixed(2)}
                      </td>

                      <td className="py-3 text-sm">
                        {c.status || "submitted"}
                      </td>
                      <td className="py-3 text-right">

                        <div className="inline-flex gap-2">
        <button
          onClick={() => openDetail(c)}
          className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded text-sm"
        >
          Preview
        </button>

        {c.status === "submitted" && (
          <button
            onClick={() => markChecked(c.id)}
            className="px-3 py-1 bg-green-600 text-white rounded text-sm"
          >
            Send to Approver
          </button>
        )}

        {c.status === "approved" && (
          <button
            onClick={() => markPaid(c.id)}
            className="px-3 py-1 bg-yellow-500 text-white rounded text-sm"
          >
            Mark Paid
          </button>
        )}

        {c.status === "paid" && (
          <>
            <button
              className="px-3 py-1 bg-black text-white rounded text-sm"
              disabled
            >
              Paid
            </button>
            <button
              onClick={() => printClaim(c)}
              className="px-3 py-1 bg-gray-800 text-white rounded text-sm"
            >
              Print
            </button>
            <button
              onClick={() => downloadClaimPdf(c)}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
            >
              Download PDF
            </button>
          </>
        )}
      </div>
                      </td>
                    </tr>
                  ))}
                  {claims.length === 0 && !loading && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-gray-500"
                      >
                        No submitted claims.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Claim Preview</h3>
              <div>
                <button
                  onClick={() => {
                    setModalOpen(false);
                    setSelected(null);
                  }}
                  className="text-gray-600"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <strong>Claimant:</strong> {selected.claimant_name}
              </div>
              <div>
                <strong>Travel route:</strong> {selected.travel_fromto || "—"}
              </div>
              <div>
                <strong>Received by:</strong> {selected.received_name} on{" "}
                {selected.received_date}
              </div>
              <div>
                <strong>Travel kms:</strong> {selected.travel_kms} @{" "}
                {selected.travel_rate} per km
              </div>
              <div>
                <strong>Meeting cost:</strong> {selected.meeting_cost}
              </div>
              <div>
                <strong>Night out allowance:</strong>{" "}
                {selected.night_out_allowance}
              </div>
              <div>
                <strong>Status:</strong> {selected.status}
              </div>
              <div className="mt-3">
                <a
                  href={`/chak-claims-form/claims/${selected.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-600"
                >
                  Open claim page
                </a>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setModalOpen(false);
                  setSelected(null);
                }}
                className="px-4 py-2 bg-gray-100 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
