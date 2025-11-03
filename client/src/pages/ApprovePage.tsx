// src/pages/ApprovePage.tsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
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
  status?: string;
  approved_name?: string;
  approved_date?: string;
};

export default function ApprovePage() {
  const [isAuth, setIsAuth] = useState(false);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Claim | null>(null);

  const USERNAME = "jodhiambo@chak.or.ke";
  const PASSWORD = "4488";

  useEffect(() => {
    if (isAuth) fetchCheckedClaims();
    // eslint-disable-next-line
  }, [isAuth]);

  const fetchCheckedClaims = async () => {
    try {
      setLoading(true);
      const res = await api.get(`${API_BASE_URL}/claims?status=checked`);
      setClaims(res.data || []);
    } catch (e) {
      console.error(e);
      alert("Failed to fetch claims for approval");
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
      alert("Invalid approver credentials");
    }
  };

  const approve = async (claimId: string | number) => {
    if (!confirm("Approve this claim? It will become printable for finance."))
      return;
    try {
      await api.patch(`${API_BASE_URL}/claims/${claimId}/approve`, {
        approved_name: "Approver User",
        approved_date: new Date().toISOString().split("T")[0],
      });
      alert("Claim approved.");
      fetchCheckedClaims();
    } catch (e) {
      console.error(e);
      alert("Failed to approve");
    }
  };

const printClaim = (c: Claim) => {
  const logoUrl = "/chak-claims-form/CHAKlogo.png"; // ensure this is in /public folder
  const total = Number(
    c.total ??
      (Number(c.travel_kms || 0) * Number(c.travel_rate || 0) +
        Number(c.meeting_cost || 0) +
        Number(c.night_out_allowance || 0))
  ).toFixed(2);

  const html = `
    <html>
    <head>
      <title>Claim ${c.id}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h1, h2 { text-align: center; color: #0B61A4; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        td, th { border: 1px solid #ddd; padding: 8px; }
        .logo { text-align: center; margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <div class="logo"><img src="${logoUrl}" alt="CHAK Logo" height="100"/></div>
      <h1>CHAK Travel Claim</h1>
      <h2>Claim #${c.id}</h2>
      <p><strong>Claimant:</strong> ${c.claimant_name}</p>
      <p><strong>Travel route:</strong> ${c.travel_fromto || ""}</p>
      <table>
        <tr><th>Travel kms</th><td>${c.travel_kms ?? 0}</td></tr>
        <tr><th>Rate per km</th><td>${c.travel_rate ?? 0}</td></tr>
        <tr><th>Meeting cost</th><td>${c.meeting_cost ?? 0}</td></tr>
        <tr><th>Night out allowance</th><td>${c.night_out_allowance ?? 0}</td></tr>
        <tr><th><strong>Total</strong></th><td><strong>${total}</strong></td></tr>
      </table>
    </body>
    </html>
  `;

  const w = window.open("", "_blank");
  w?.document.write(html);
  w?.document.close();
  w?.focus();
  setTimeout(() => w?.print(), 500);
};


  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {!isAuth ? (
        <div className="max-w-md mx-auto bg-white p-8 rounded shadow">
          <h2 className="text-xl font-semibold mb-4 text-blue-700">
            Approver Login
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              name="username"
              placeholder="Username"
              className="border p-2 rounded w-full"
              defaultValue="Approve"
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
                <strong>"four numbers assigned"</strong>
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
            <h1 className="text-2xl font-bold">Approver Dashboard</h1>
            <div>
              <a
                href="/chak-claims-form/dashboard"
                className="text-sm text-blue-600 mr-4"
              >
                Dashboard
              </a>
              <button
                onClick={() => setIsAuth(false)}
                className="text-sm bg-gray-200 px-3 py-1 rounded"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="bg-white shadow rounded p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Claims Awaiting Approval</h2>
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
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((c, i) => (
                    <tr key={String(c.id)} className="border-t">
                      <td className="py-3 text-sm">{i + 1}</td>
                      <td className="py-3">{c.claimant_name}</td>
                      <td className="py-3 text-sm">
                        {c.travel_fromto || "—"}
                      </td>
                      <td className="py-3 text-sm">
                        {Number(
                          c.total ??
                            Number(c.travel_kms || 0) *
                              Number(c.travel_rate || 0) +
                              Number(c.meeting_cost || 0) +
                              Number(c.night_out_allowance || 0)
                        ).toFixed(2)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => setSelected(c)}
                            className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded text-sm"
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => approve(c.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => printClaim(c)}
                            className="px-3 py-1 bg-gray-800 text-white rounded text-sm"
                          >
                            Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {claims.length === 0 && !loading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-gray-500"
                      >
                        No claims to approve.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected preview modal */}
          {selected && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
              <div className="bg-white rounded-lg max-w-3xl w-full p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold">Claim Preview</h3>
                  <div>
                    <button
                      onClick={() => setSelected(null)}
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
                    <strong>Travel kms:</strong> {selected.travel_kms}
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
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    onClick={() => setSelected(null)}
                    className="px-4 py-2 bg-gray-100 rounded"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      if (selected) printClaim(selected);
                    }}
                    className="px-4 py-2 bg-gray-800 text-white rounded"
                  >
                    Print
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
