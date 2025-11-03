import React, { useState } from "react";
import { useForm } from "react-hook-form";
import api from "../api/axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

type BoardIssueForm = {
  representative_name: string;
  mhu_name: string;
  meeting_date: string;
  issue_description: string;
  category: string;
  recommended_action: string;
  urgency: string;
};

export default function BoardIssuesForm() {
  const { register, handleSubmit } = useForm<BoardIssueForm>();
  const [attachments, setAttachments] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => setAttachments(e.target.files);

  const onSubmit = async (data: BoardIssueForm) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("representative_name", data.representative_name);
      formData.append("mhu_name", data.mhu_name);
      formData.append("meeting_date", data.meeting_date);
      formData.append("issue_description", data.issue_description);
      formData.append("category", data.category);
      formData.append("recommended_action", data.recommended_action);
      formData.append("urgency", data.urgency);

      if (attachments?.length) {
        Array.from(attachments).forEach((file) => {
          formData.append("attachments", file);
        });
      }

      await api.post(`${API_BASE_URL}/board-issues`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Board issue submitted successfully!");
      window.location.href = "/chak-claims-form/dashboard";
    } catch (err) {
      console.error(err);
      alert("Failed to submit the issue. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-3xl mx-auto">
        <header className="text-center mb-6">
          <img src="/chak-claims-form/CHAKlogo.png" alt="CHAK" className="mx-auto mb-3 w-24 h-24 object-contain" />
          <h1 className="text-2xl font-bold text-blue-800">MHUs Board Issues Submission – CHAK SMT</h1>
          <p className="text-gray-600 mt-1">Submit critical issues discussed at MHU Board meetings for SMT attention.</p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <input {...register("representative_name", { required: true })} placeholder="Board Representative Name" className="border rounded p-3 w-full" />

          <div>
            <label className="block text-sm text-gray-600 mb-1">MHU Name</label>
            <select {...register("mhu_name", { required: true })} className="border rounded p-3 w-full">
              <option value="">Select MHU</option>
              <option value="PCEA Kikuyu">PCEA Kikuyu</option>
              <option value="Tenwek">Tenwek</option>
              <option value="Maua Methodist">Maua Methodist</option>
              <option value="PCEA Chogoria">PCEA Chogoria</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Date of Meeting</label>
            <input type="date" {...register("meeting_date", { required: true })} className="border rounded p-3 w-full" />
          </div>

          <textarea {...register("issue_description", { required: true })} placeholder="Critical Issue Identified (Describe in detail)" className="border rounded p-3 w-full h-28" />

          <div>
            <label className="block text-sm text-gray-600 mb-1">Category of Issue</label>
            <select {...register("category", { required: true })} className="border rounded p-3 w-full">
              <option value="">Select Category</option>
              <option value="Finance">Finance</option>
              <option value="Policy / Governance">Policy / Governance</option>
              <option value="Operations / Administration">Operations / Administration</option>
              <option value="Clinical / Medical">Clinical / Medical</option>
              <option value="Strategic / Partnership">Strategic / Partnership</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <textarea {...register("recommended_action", { required: true })} placeholder="Recommended CHAK Action" className="border rounded p-3 w-full h-20" />

          <div>
            <label className="block text-sm text-gray-600 mb-1">Urgency Level</label>
            <div className="flex flex-col gap-2">
              <label><input type="radio" value="High" {...register("urgency", { required: true })} /> High (Requires immediate attention)</label>
              <label><input type="radio" value="Medium" {...register("urgency", { required: true })} /> Medium (Discuss at next SMT meeting)</label>
              <label><input type="radio" value="Low" {...register("urgency", { required: true })} /> Low (Can be monitored)</label>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Attachments (optional)</label>
            <input type="file" accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf,.jpg,.png,.mp4,.mp3" onChange={onFileChange} />
            {attachments && <p className="text-sm mt-1 text-gray-600">File selected: {attachments[0]?.name}</p>}
          </div>

          <div className="flex justify-between mt-6">
            <a href="/chak-claims-form/dashboard" className="bg-gray-300 px-5 py-2 rounded hover:bg-gray-400">Cancel</a>
            <button type="submit" disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
              {loading ? "Submitting..." : "Submit Issue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
