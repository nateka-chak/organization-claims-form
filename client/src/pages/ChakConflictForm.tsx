import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

export default function ChakConflictForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    committee: "",
    meeting_agenda: "",
    disclosures: ["", "", "", ""],
    date_submitted: "",
  });

  const [signature, setSignature] = useState<File | null>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  // Inside useEffect
useEffect(() => {
  const storedUser = localStorage.getItem("conflict_user");
  if (!storedUser) {
    navigate("/conflict-login");
  } else {
    const parsed = JSON.parse(storedUser);
    setUser(parsed);
    setForm((prev) => ({ ...prev, name: parsed.name }));
  }
}, [navigate]);

// Logout function
const handleLogout = () => {
  localStorage.removeItem("conflict_user");
  navigate("/conflict-login");
};


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDisclosureChange = (i: number, val: string) => {
    const updated = [...form.disclosures];
    updated[i] = val;
    setForm({ ...form, disclosures: updated });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setSignature(e.target.files[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("name", form.name);
      data.append("committee", form.committee);
      data.append("meeting_agenda", form.meeting_agenda);
      data.append("disclosures", JSON.stringify(form.disclosures));
      data.append("date_submitted", form.date_submitted);
      if (signature) data.append("signature", signature);

      await api.post(`${API_BASE_URL}/conflictform`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Conflict of Interest form submitted successfully!");
      window.location.href = "/chak-claims-form/dashboard";
    } catch (err) {
      console.error(err);
      alert("Error submitting form.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8 relative">
          <img
            src="/chak-claims-form/CHAKlogo.png"
            alt="CHAK"
            className="mx-auto mb-3 w-28 h-28 object-contain"
          />
          <h1 className="text-2xl font-bold text-blue-800">
            CHRISTIAN HEALTH ASSOCIATION OF KENYA
          </h1>
          <p className="mt-2 text-lg font-semibold text-gray-700">
            CONFLICT OF INTEREST DISCLOSURE FORM
          </p>

          {/* ✅ Logout button */}
          <button
            onClick={handleLogout}
            className="absolute top-0 right-0 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
          >
            Logout
          </button>
        </header>

        {/* Intro text */}
        <p className="text-sm text-gray-700 mb-4">
          <strong>THIS FORM</strong> should indicate whether one has a personal,
          economic, or business interest(s) that may give rise to a real or
          apparent conflict of interest with CHAK.
        </p>
        <p className="text-sm text-gray-700 mb-4">
          <strong>THIS DECLARATION</strong> applies, to the best of my knowledge,
          to all members of my immediate family (spouse, domestic partner,
          children, siblings, and parents). In the event facts change in the
          future that may create an apparent or potential conflict of interest,
          I agree to notify CHAK in writing.
        </p>
        <p className="text-sm text-gray-700 mb-4">
          I have read and understood the Policy on{" "}
          <strong>Conflict of Interest</strong>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Agenda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Governance Meeting Agenda
            </label>
            <input
              name="meeting_agenda"
              value={form.meeting_agenda}
              onChange={handleChange}
              placeholder="Agenda of Meeting"
              className="border p-3 rounded w-full"
            />
          </div>

          {/* Declarations */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <h2 className="font-semibold text-blue-700 mb-3">I declare that:</h2>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-2">
              <li>
                Neither I nor my family have a personal or financial interest or
                business relationship which competes with or conflicts with the
                interest of CHAK.
              </li>
              <li>
                Neither I nor my family are or have been an employee, officer,
                director, board member, shareholder, or trustee of an
                organization doing business with or affiliated with CHAK.
              </li>
              <li>
                Neither I nor my family receive/have received financial benefits
                from any enterprise (excluding less than 5% ownership in traded
                securities) which is or has been doing business with or is a
                competitor of CHAK.
              </li>
              <li>
                Neither I nor my family have received any payments or gifts,
                monetary or non-monetary, from entities, suppliers, donors, or
                agencies of CHAK.
              </li>
              <li>
                Neither I nor my family have any interest in any legal
                proceedings involving CHAK.
              </li>
              <li>
                Neither I nor my family have any interest in the Agenda of this
                meeting.
              </li>
            </ul>
          </div>

          {/* Except as disclosed */}
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">
              Except as disclosed below:
            </h3>
            {[0, 1, 2, 3].map((i) => (
              <input
                key={i}
                type="text"
                value={form.disclosures[i]}
                onChange={(e) => handleDisclosureChange(i, e.target.value)}
                placeholder={`Disclosure ${i + 1}`}
                className="border p-2 rounded w-full mb-2"
              />
            ))}
          </div>

          {/* Certification */}
          <p className="text-sm text-gray-700">
            I understand that this information will be held by the Secretariat
            for a period of five years. I also understand that, upon completion,
            this form will be available to anyone upon a formal request.
          </p>
          <p className="text-sm text-gray-700">
            I hereby certify that the information set forth above is true and
            complete to the best of my knowledge.
          </p>

          {/* Name / Committee / Date / Signature */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                name="name"
                value={form.name}
                readOnly
                placeholder="Name"
                className="border p-3 rounded w-full bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                Logged in as {user?.email}
              </p>
            </div>

            <input
              name="committee"
              value={form.committee}
              onChange={handleChange}
              placeholder="EXCO/Trustees/Committee"
              className="border p-3 rounded w-full"
            />
            <input
              type="date"
              name="date_submitted"
              value={form.date_submitted}
              onChange={handleChange}
              className="border p-3 rounded w-full"
            />
            <div>
              <label className="block text-sm mb-1">Signature (image):</label>
              <input
                type="file"
                onChange={handleFile}
                accept="image/*"
                className="w-full"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-between mt-6">
            <a
              href="/chak-claims-form/dashboard"
              className="bg-gray-300 px-5 py-2 rounded hover:bg-gray-400"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Submit Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
