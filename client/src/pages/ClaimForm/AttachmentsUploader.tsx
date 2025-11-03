import React, { useState } from "react";
import api from "../../api/axios";

export default function AttachmentsUploader({ claimId }: { claimId: number }) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFiles(e.target.files);

  const onUpload = async () => {
    if (!files) return alert("Please select files first.");
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      setLoading(true);
      await api.post(`/claims/${claimId}/attachments`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Files uploaded successfully!");
      setFiles(null);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-6">
      <h3 className="text-xl font-semibold text-blue-700 mb-4">
        Upload Supporting Receipts
      </h3>

      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative w-full">
          <input
            type="file"
            multiple
            onChange={onChange}
            id="fileUpload"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <label
            htmlFor="fileUpload"
            className="border border-gray-300 bg-gray-50 hover:bg-gray-100 rounded-lg p-3 w-full text-center cursor-pointer transition"
          >
            {files && files.length > 0
              ? `${files.length} file(s) selected`
              : "Click to select files"}
          </label>
        </div>

        <button
          onClick={onUpload}
          disabled={loading}
          className={`px-6 py-2 rounded-lg shadow transition ${
            loading
              ? "bg-gray-400 text-white cursor-not-allowed"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {files && (
        <ul className="mt-4 text-sm text-gray-600">
          {Array.from(files).map((file, idx) => (
            <li key={idx}>📄 {file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
