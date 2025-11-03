import { useEffect, useState } from "react";
import api from "../api/axios";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

type ConflictForm = {
  id: number;
  name: string;
  committee: string;
  meeting_agenda: string;
  disclosures: string;
  signature?: string;
  pdf_path?: string;
  date_submitted: string;
  created_at: string;
};

export default function ConflictFormAdmin() {
  const [forms, setForms] = useState<ConflictForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ConflictForm | null>(null);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const res = await api.get(`${API_BASE_URL}/conflictform`);
        setForms(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchForms();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-blue-800 mb-6">
          Conflict of Interest Forms – Admin
        </h1>

        {forms.length === 0 ? (
          <p className="text-gray-600">No conflict forms submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse rounded-lg overflow-hidden shadow-sm">
              <thead className="bg-blue-600 text-white text-sm">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Committee</th>
                  <th className="px-4 py-3 text-left">Agenda</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {forms.map((f) => (
                  <tr key={f.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{f.name}</td>
                    <td className="px-4 py-3">{f.committee}</td>
                    <td className="px-4 py-3">{f.meeting_agenda}</td>
                    <td className="px-4 py-3">
                      {new Date(f.date_submitted).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center flex gap-3 justify-center">
                      <button
                        onClick={() => setSelected(f)}
                        className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 text-sm"
                      >
                        View
                      </button>
                      {f.pdf_path && (
                        <a
                          href={`${API_BASE_URL}/conflictform/pdf/${f.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm"
                        >
                          PDF
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for viewing details */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-lg w-full p-6 relative">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>

            <h2 className="text-xl font-semibold mb-4 text-blue-700">
              Conflict of Interest Form
            </h2>

            <div className="space-y-3 text-sm">
              <div>
                <strong className="text-gray-700">Name:</strong>{" "}
                {selected.name}
              </div>
              <div>
                <strong className="text-gray-700">Committee:</strong>{" "}
                {selected.committee}
              </div>
              <div>
                <strong className="text-gray-700">Meeting Agenda:</strong>{" "}
                {selected.meeting_agenda}
              </div>
              <div>
                <strong className="text-gray-700">Disclosures:</strong>{" "}
                {selected.disclosures || "—"}
              </div>
              <div>
                <strong className="text-gray-700">Submitted on:</strong>{" "}
                {new Date(selected.date_submitted).toLocaleDateString()}
              </div>
              {selected.signature && (
                <div>
                  <strong className="text-gray-700">Signature:</strong>
                  <div className="mt-1">
                    <img
                      src={`${API_BASE_URL}/uploads/${selected.signature}`}
                      alt="Signature"
                      className="h-20 object-contain border p-1"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelected(null)}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded text-sm"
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
