import React, { useState } from "react";

// ── Enum values — must stay in sync with submit_registration.php ──────────────
const INSTITUTION_TYPES = [
  "Hospital",
  "Health Centre",
  "Dispensary",
  "Nursing Home",
  "Medical College",
  "Other",
] as const;

const FEE_CATEGORIES = [
  "CHAK Member",
  "Non-Member",
  "Student/Intern",
  "Sponsor/Exhibitor",
] as const;

const PAYMENT_METHODS = [
  "M-Pesa",
  "Bank Transfer/EFT",
  "Cheque",
  "Cash",
] as const;

const TITLES = ["Dr.", "Prof.", "Rev.", "Eng.", "Mr.", "Mrs.", "Ms."] as const;

type InstitutionType = (typeof INSTITUTION_TYPES)[number];
type FeeCategory = (typeof FEE_CATEGORIES)[number];
type PaymentMethod = (typeof PAYMENT_METHODS)[number];
type Title = (typeof TITLES)[number];

export type RegistrationPayload = {
  certifiedByHead: boolean;
  representativeName: string;
  designation: string;
  title: Title | "";
  institutionName: string;
  institutionType: InstitutionType | "";
  address: string;
  mobileNo: string;
  facilityEmail: string;
  personalEmail: string;
  hasExhibitionMaterials: boolean;
  exhibitionDescription: string;
  requiresAccommodation: boolean;
  hasSpecialNeeds: boolean;
  specialNeedsDetails: string;
  feeCategory: FeeCategory | "";
  paymentMethod: PaymentMethod | "";
};

const INITIAL_FORM: RegistrationPayload = {
  certifiedByHead: false,
  representativeName: "",
  designation: "",
  title: "",
  institutionName: "",
  institutionType: "",
  address: "",
  mobileNo: "",
  facilityEmail: "",
  personalEmail: "",
  hasExhibitionMaterials: false,
  exhibitionDescription: "",
  requiresAccommodation: false,
  hasSpecialNeeds: false,
  specialNeedsDetails: "",
  feeCategory: "",
  paymentMethod: "",
};

export default function Registrations() {
  const [formData, setFormData] = useState<RegistrationPayload>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  // ── Field helpers ───────────────────────────────────────────────────────────
  const set = (field: keyof RegistrationPayload, value: string | boolean) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      set(name as keyof RegistrationPayload, (e.target as HTMLInputElement).checked);
    } else {
      set(name as keyof RegistrationPayload, value);
    }
  };

  // ── Client-side validation ──────────────────────────────────────────────────
  function validate(): string | null {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.certifiedByHead)
      return "You must certify that this submission is authorised by the head of your institution.";
    if (!formData.title) return "Title is required.";
    if (!formData.representativeName.trim()) return "Representative name is required.";
    if (!formData.designation.trim()) return "Designation is required.";
    if (!formData.institutionName.trim()) return "Institution name is required.";
    if (!formData.institutionType) return "Institution type is required.";
    if (!formData.mobileNo.trim()) return "Mobile number is required.";
    if (!formData.facilityEmail.trim()) return "Facility email is required.";
    if (!emailRe.test(formData.facilityEmail)) return "Facility email is not valid.";
    if (formData.personalEmail && !emailRe.test(formData.personalEmail))
      return "Personal email is not valid.";
    if (formData.hasExhibitionMaterials && !formData.exhibitionDescription.trim())
      return "Please describe your exhibition materials.";
    if (formData.hasSpecialNeeds && !formData.specialNeedsDetails.trim())
      return "Please describe your special needs.";
    if (!formData.feeCategory) return "Fee category is required.";
    if (!formData.paymentMethod) return "Payment method is required.";
    return null;
  }

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/data/submit_registration.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error ?? "Submission failed. Please try again.");
        return;
      }

      setSuccessId(result.id);
      setFormData(INITIAL_FORM);
    } catch (err) {
      console.error(err);
      setError("A network error occurred. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (successId !== null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <img
            src="/chak-claims-form/CHAKlogo.png"
            alt="CHAK"
            className="mx-auto mb-4 w-20 h-20 object-contain"
          />
          <h2 className="text-2xl font-bold text-green-700 mb-2">Registration Submitted!</h2>
          <p className="text-gray-600 mb-1">
            Your registration has been received successfully.
          </p>
          <p className="text-sm text-gray-400 mb-6">Reference ID: {successId}</p>
          <button
            onClick={() => setSuccessId(null)}
            className="bg-blue-700 text-white px-6 py-2 rounded hover:bg-blue-800"
          >
            Register Another
          </button>
        </div>
      </div>
    );
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-3xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <img
            src="/chak-claims-form/CHAKlogo.png"
            alt="CHAK"
            className="mx-auto mb-3 w-24 h-24 object-contain"
          />
          <h1 className="text-2xl font-bold text-blue-800">
            AHC Registration Form
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Annual Health Conference — CHAK
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ── Section: Representative details ── */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-700 uppercase tracking-wide border-b pb-1 w-full">
              Representative Details
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Title *</label>
                <select
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="border rounded p-2 w-full"
                >
                  <option value="">Select</option>
                  {TITLES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Full Name *</label>
                <input
                  name="representativeName"
                  value={formData.representativeName}
                  onChange={handleChange}
                  placeholder="Full name of representative"
                  className="border rounded p-2 w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Designation *</label>
              <input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="e.g. CEO, Medical Director"
                className="border rounded p-2 w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Mobile Number *</label>
                <input
                  name="mobileNo"
                  value={formData.mobileNo}
                  onChange={handleChange}
                  placeholder="+254 7XX XXX XXX"
                  className="border rounded p-2 w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Personal Email</label>
                <input
                  type="email"
                  name="personalEmail"
                  value={formData.personalEmail}
                  onChange={handleChange}
                  placeholder="personal@example.com"
                  className="border rounded p-2 w-full"
                />
              </div>
            </div>
          </fieldset>

          {/* ── Section: Institution details ── */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-700 uppercase tracking-wide border-b pb-1 w-full">
              Institution Details
            </legend>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Institution Name *</label>
              <input
                name="institutionName"
                value={formData.institutionName}
                onChange={handleChange}
                placeholder="Name of your institution"
                className="border rounded p-2 w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Institution Type *</label>
                <select
                  name="institutionType"
                  value={formData.institutionType}
                  onChange={handleChange}
                  className="border rounded p-2 w-full"
                >
                  <option value="">Select type</option>
                  {INSTITUTION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Facility Email *</label>
                <input
                  type="email"
                  name="facilityEmail"
                  value={formData.facilityEmail}
                  onChange={handleChange}
                  placeholder="facility@example.com"
                  className="border rounded p-2 w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Address</label>
              <input
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Physical / postal address (optional)"
                className="border rounded p-2 w-full"
              />
            </div>
          </fieldset>

          {/* ── Section: Conference logistics ── */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-700 uppercase tracking-wide border-b pb-1 w-full">
              Conference Logistics
            </legend>

            {/* Exhibition materials */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="hasExhibitionMaterials"
                  checked={formData.hasExhibitionMaterials}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">
                  We will bring exhibition / display materials
                </span>
              </label>
              {formData.hasExhibitionMaterials && (
                <textarea
                  name="exhibitionDescription"
                  value={formData.exhibitionDescription}
                  onChange={handleChange}
                  placeholder="Briefly describe your exhibition materials (size, type, stand requirements…)"
                  className="border rounded p-2 w-full mt-2 h-24"
                />
              )}
            </div>

            {/* Accommodation */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="requiresAccommodation"
                  checked={formData.requiresAccommodation}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">
                  I require conference accommodation
                </span>
              </label>
            </div>

            {/* Special needs */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="hasSpecialNeeds"
                  checked={formData.hasSpecialNeeds}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">
                  I have special needs / accessibility requirements
                </span>
              </label>
              {formData.hasSpecialNeeds && (
                <textarea
                  name="specialNeedsDetails"
                  value={formData.specialNeedsDetails}
                  onChange={handleChange}
                  placeholder="Please describe your requirements so we can make the necessary arrangements"
                  className="border rounded p-2 w-full mt-2 h-20"
                />
              )}
            </div>
          </fieldset>

          {/* ── Section: Payment ── */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-700 uppercase tracking-wide border-b pb-1 w-full">
              Payment
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Fee Category *</label>
                <select
                  name="feeCategory"
                  value={formData.feeCategory}
                  onChange={handleChange}
                  className="border rounded p-2 w-full"
                >
                  <option value="">Select category</option>
                  {FEE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Payment Method *</label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="border rounded p-2 w-full"
                >
                  <option value="">Select method</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* ── Certification ── */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="certifiedByHead"
                checked={formData.certifiedByHead}
                onChange={handleChange}
                className="w-4 h-4 mt-0.5 flex-shrink-0"
              />
              <span className="text-sm text-gray-700">
                I certify that this registration has been authorised by the head of my institution
                and that all information provided is accurate and complete. *
              </span>
            </label>
          </div>

          {/* ── Error message ── */}
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* ── Actions ── */}
          <div className="flex justify-between items-center pt-2">
            <a
              href="/chak-claims-form/dashboard"
              className="bg-gray-200 text-gray-700 px-5 py-2 rounded hover:bg-gray-300"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-700 text-white px-8 py-2 rounded hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? "Submitting…" : "Submit Registration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
