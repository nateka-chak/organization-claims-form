// src/pages/ClaimForm/ClaimForm.tsx
import React, { useMemo, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import api from "../../api/axios";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

type Form = {
  claimant_name: string;
  date_from?: string;
  date_to?: string;
  nature_of_meeting?: string;
  mobile_no?: string;
  travel_from?: string;
  travel_to?: string;
  travel_kms?: number;
  travel_rate?: number;
  meeting_cost?: number;
  night_out_days?: number;
  quarterly_airtime_allowance?: number;
  airtime_period_from?: string;
  airtime_period_to?: string;
  received_name?: string;
  received_date?: string;
};

export default function ClaimForm() {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue } = useForm<Form>({
    defaultValues: {
      travel_rate: 50,
      travel_kms: 0,
      meeting_cost: 12000,
      night_out_days: 0,
      quarterly_airtime_allowance: 0,
    },
  });

  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [receipts, setReceipts] = useState<FileList | null>(null);
  const [sigReceivedPreview, setSigReceivedPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const travel_kms = Number(watch("travel_kms") || 0);
  const travel_rate = Number(watch("travel_rate") || 50);
  const meeting_cost = Number(watch("meeting_cost") || 12000);
  const night_out_days = Number(watch("night_out_days") || 0);
  const quarterly_airtime_allowance = Number(watch("quarterly_airtime_allowance") || 0);

  const night_out_allowance = useMemo(() => night_out_days * 6000, [night_out_days]);
  const travelSubtotal = useMemo(
    () => travel_kms * 2 * travel_rate,
    [travel_kms, travel_rate]
  );
  const total = useMemo(
    () =>
      travelSubtotal +
      meeting_cost +
      night_out_allowance +
      quarterly_airtime_allowance,
    [travelSubtotal, meeting_cost, night_out_allowance, quarterly_airtime_allowance]
  );

  // ✅ Check login
  useEffect(() => {
    const storedUser = localStorage.getItem("chak_user");
    if (!storedUser) {
      navigate("/login");
    } else {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setValue("claimant_name", parsed.name);
    }
  }, [navigate, setValue]);

  const handleLogout = () => {
    localStorage.removeItem("chak_user");
    navigate("/login");
  };

  const onReceiptsChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setReceipts(e.target.files);

  const onSigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setSigReceivedPreview(url);
  };

  const onSubmit = async (data: Form) => {
    try {
      setLoading(true);
      const formData = new FormData();

      formData.append("claimant_name", data.claimant_name);
      formData.append("date_from", data.date_from || "");
      formData.append("date_to", data.date_to || "");
      formData.append("nature_of_meeting", data.nature_of_meeting || "");
      formData.append("mobile_no", data.mobile_no || "");
      formData.append("travel_from", data.travel_from || "");
      formData.append("travel_to", data.travel_to || "");
      formData.append("travel_kms", String(data.travel_kms ?? 0));
      formData.append("travel_rate", String(data.travel_rate ?? 50));
      formData.append("meeting_cost", String(data.meeting_cost ?? 12000));
      formData.append("night_out_days", String(data.night_out_days ?? 0));
      formData.append("quarterly_airtime_allowance", String(data.quarterly_airtime_allowance ?? 0));
      formData.append("airtime_period_from", data.airtime_period_from || "");
      formData.append("airtime_period_to", data.airtime_period_to || "");
      formData.append("received_name", data.received_name || "");
      formData.append("received_date", data.received_date || "");

      if (receipts?.length) {
        Array.from(receipts).forEach((file) => {
          formData.append("receipts", file);
        });
      }

      const sigReceivedEl = document.getElementById("signature_received") as HTMLInputElement | null;
      if (sigReceivedEl?.files?.[0])
        formData.append("signature_received", sigReceivedEl.files[0]);

      const res = await api.post(`${API_BASE_URL}/claims`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      alert(
        `Claim submitted successfully! Reference: ${
          res.data.claimNumber || res.data.id || "N/A"
        }`
      );
      window.location.href = "/chak-claims-form/dashboard";
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      console.error("Submit error:", axiosError?.response?.data ?? axiosError.message);
      alert("Something went wrong while submitting your claim.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-4xl mx-auto">
        <header className="text-center mb-8 relative">
          <img
            src="/chak-claims-form/CHAKlogo.png"
            alt="CHAK"
            className="mx-auto mb-3 w-30 h-30 object-contain"
          />
          <h1 className="text-2xl font-bold text-blue-800">
            CHRISTIAN HEALTH ASSOCIATION OF KENYA
          </h1>
          <p className="text-gray-700 mt-1 font-medium">
            CLAIM FOR EXPENSES EXCO AND TRUSTEES
          </p>

          {/* ✅ Logout button */}
          <button
            onClick={handleLogout}
            className="absolute top-0 right-0 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
          >
            Logout
          </button>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Top block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <input
                {...register("claimant_name", { required: true })}
                placeholder="NAME"
                className="border rounded p-3 w-full bg-gray-100"
                readOnly
              />
              <p className="text-xs text-gray-500 mt-1">
                Logged in as {user?.email}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                {...register("date_from")}
                className="border rounded p-3 w-full"
              />
              <input
                type="date"
                {...register("date_to")}
                className="border rounded p-3 w-full"
              />
            </div>

            <input
              {...register("nature_of_meeting")}
              placeholder="NATURE OF MEETING"
              className="border rounded p-3 md:col-span-2"
            />

            <input
              {...register("mobile_no")}
              placeholder="MOBILE NO."
              className="border rounded p-3 md:col-span-2"
            />
          </div>

          {/* EXPENSES */}
          <div>
            <h2 className="text-xl font-semibold text-blue-700 mb-3">EXPENSES</h2>

            <div className="bg-gray-50 border rounded p-4 space-y-4">
              <h3 className="font-medium mb-2">1. Travel Claim (Motor Vehicle)</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                <input
                  {...register("travel_from")}
                  placeholder="Travel from"
                  className="border rounded p-2 w-full"
                />
                <input
                  {...register("travel_to")}
                  placeholder="To"
                  className="border rounded p-2 w-full"
                />
                <input
                  type="number"
                  {...register("travel_kms", { valueAsNumber: true })}
                  placeholder="Kms covered (to & from)"
                  className="border rounded p-2 w-full"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-center">
                <input
                  type="number"
                  {...register("travel_rate", { valueAsNumber: true })}
                  placeholder="@ Rate per km (KES)"
                  className="border rounded p-2 w-full"
                />
                <input
                  value={travelSubtotal.toFixed(2)}
                  readOnly
                  className="border rounded p-2 w-full bg-white"
                  placeholder="Subtotal (KES)"
                />
              </div>

              <div className="flex justify-between items-center">
                <span>Meeting Cost:</span>
                <span className="font-semibold text-gray-800">
                  Ksh {meeting_cost.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="number"
                  {...register("night_out_days", { valueAsNumber: true })}
                  placeholder="Night Out Days"
                  className="border rounded p-2 w-full"
                />
                <input
                  value={night_out_allowance.toFixed(2)}
                  readOnly
                  className="border rounded p-2 w-full bg-white"
                  placeholder="@ 6,000 per day"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  {...register("airtime_period_from")}
                  placeholder="Airtime period from"
                  className="border rounded p-2"
                />
                <input
                  {...register("airtime_period_to")}
                  placeholder="to"
                  className="border rounded p-2"
                />
                <input
                  type="number"
                  {...register("quarterly_airtime_allowance", { valueAsNumber: true })}
                  placeholder="Ksh"
                  className="border rounded p-2"
                />
              </div>

              <div className="text-right font-semibold text-green-600 mt-3">
                TOTAL Ksh {total.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <h3 className="text-lg font-semibold text-blue-700 mb-2">
              Attachments / Receipts
            </h3>
            <div className="bg-white border rounded p-4">
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={onReceiptsChange}
              />
              {receipts && (
                <ul className="mt-2 text-sm text-gray-700">
                  {Array.from(receipts).map((f, i) => (
                    <li key={i}>📎 {f.name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Certification */}
          <div>
            <h3 className="text-lg font-semibold text-blue-700 mb-2">
              Certification
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              I certify that the details given above are true and no other claims
              will be made for these expenses.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded p-3">
                <div className="text-sm font-medium mb-2">Received by</div>
                <input
                  {...register("received_name")}
                  placeholder="Name"
                  className="border rounded p-2 w-full mb-2"
                />
                <input
                  type="date"
                  {...register("received_date")}
                  className="border rounded p-2 w-full mb-2"
                />
                <label className="block text-sm mb-2">Signature (image)</label>
                <input
                  id="signature_received"
                  type="file"
                  accept="image/*"
                  onChange={onSigChange}
                  className="mb-2"
                />
                {sigReceivedPreview && (
                  <img
                    src={sigReceivedPreview}
                    alt="sig received"
                    className="h-20 object-contain"
                  />
                )}
              </div>

              <div className="border rounded p-3">
                <div className="text-sm font-medium mb-2">Checked by</div>
                <div className="text-xs text-gray-500">
                  To be filled by checker
                </div>
              </div>

              <div className="border rounded p-3">
                <div className="text-sm font-medium mb-2">Approved by</div>
                <div className="text-xs text-gray-500">
                  To be filled by approver
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <a
              href="/chak-claims-form/dashboard"
              className="bg-gray-300 px-5 py-2 rounded hover:bg-gray-400"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              {loading ? "Submitting..." : "Submit Claim"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
