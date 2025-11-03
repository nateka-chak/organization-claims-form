// src/pages/Dashboard.tsx
export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl p-6 sm:p-8 shadow-lg">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {/* Logo + Title */}
          <div className="flex items-center gap-3">
            <img
              src="/chak-claims-form/CHAKlogo.png"
              alt="CHAK"
              className="w-30 h-30 sm:w-30 sm:h-30 object-contain"
            />
            <h1 className="text-l sm:text-xl lg:text-2xl font-bold text-blue-700">
              Digital Forms
            </h1>
          </div>
        </header>

        <section>
          {/* Actions */}
          <h2 className="text-lg sm:text-xl font-semibold text-blue-700 mb-4">
            Claim For Expenses
          </h2>
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-start">
            <a
              className="bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base"
              href="/chak-claims-form/claims/new"
            >
              Claim For Expenses EXCO And Trustees
            </a>
            <a
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base"
              href="/chak-claims-form/check"
            >
              Finance
            </a>
            <a
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base"
              href="/chak-claims-form/approve"
            >
              Approver
            </a>
          </div>
          {/* Body */}
        <div className="text-gray-700 leading-relaxed text-sm sm:text-base mb-8">
          <p>
            This dashboard links to the Claim Form, Checker, Approver, and other related CHAK forms.
            Use the checker and approver logins to progress claims through the workflow.
          </p>
        </div>
        </section>

        

        {/* Other Forms Section */}
        <section className="mt-6 border-t pt-6">
          <h2 className="text-lg sm:text-xl font-semibold text-blue-700 mb-4">
            Other Forms
          </h2>
          <div className="flex flex-wrap gap-3">
            <a
              href="http://197.232.14.151:9988/chak-internship-form/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-lg font-semibold"
            >
              CHAK Internship Form
            </a>
            <a
              href="/chak-claims-form/board-issues"
              className="bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-800"
            >
              MHUs Board Issues Submission
            </a>
            <a
              className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base"
              href="/chak-claims-form/conflictform"
            >
              Conflict of Interest Form
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
