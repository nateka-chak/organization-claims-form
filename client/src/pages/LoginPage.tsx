// src/pages/LoginPage.tsx
import React, { useState } from "react";

type User = {
  email: string;
  password: string;
  name: string;
};

// ✅ List of allowed users
const USERS: User[] = [
  { name: "Christine N. Kimotho", email: "njerikimotho@gmail.com", password: "0001" },
  { name: "Joel Jamhuri", email: "ceo@pceakikuyuhospital.org", password: "0002" },
  { name: "James Maina", email: "mainajks4@gmail.com", password: "0003" },
  { name: "George Opundo", email: "opundog@gmail.com", password: "0004" },
  { name: "Jane Kathurima", email: "jkathurima65@gmail.com", password: "0005" },
  { name: "James Gituanja", email: "jameskgituanja@gmail.com", password: "0006" },
  { name: "Kiprono Lang'at", email: "kipronolangat@gmail.com", password: "0007" },
  { name: "Maureen Njoki", email: "mnjoki@chak.or.ke", password: "0008" },
  { name: "Mrs. Ruth Nabie", email: "ruthnabie@gmail.com", password: "0009" },
  { name: "Doris Mwarey", email: "dmwarey@yahoo.com", password: "0010" },
  { name: "Purity Mbabu Advocate", email: "pkmbabuadvoc@gmail.com", password: "0011" },
  { name: "Erick Lang'at", email: "kipronolangat@gmail.com", password: "0012" },
  { name: "Rev Samson Musyimi", email: "samlym2006@gmail.com", password: "0013" },
  { name: "Dr. Chrisostim Barasa", email: "cbarasa@chak.or.ke", password: "0014" },
  { name: "Ms. Christine Kimotho", email: "njerikimotho@gmail.com", password: "0015" },
  { name: "Mr. Jack Odhiambo", email: "jodhiambo@chak.or.ke", password: "0016" },
  { name: "Wonder Awuor", email: "wawuor@chak.or.ke", password: "0017" },
  { name: "Rt. Rev. Charles Asilutwa", email: "ckascan@yahoo.com", password: "0018" },
  { name: "Mr. Erick Lang'at", email: "elangat@litein-hospital.org", password: "0019" },
  { name: "Mr Joel Jamhuri", email: "ceo@pceakikuyuhospital.org", password: "0020" },
  { name: "Doris Mwarey", email: "dmwarey@yahoo.com", password: "0021" },
  { name: "Purity Mbabu", email: "pkmbabuadvoc@gmail.com", password: "0022" },
  // Optional: approver & checker can also access
  { name: "Approver", email: "jodhiambo@chak.or.ke", password: "4488" },
  { name: "Checker/Finance", email: "daisy@chak.or.ke", password: "6688" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (foundUser) {
      localStorage.setItem("chak_user", JSON.stringify(foundUser));
      // ✅ Force redirect directly to the claim form route
      window.location.href = "/chak-claims-form/claims/new";
    } else {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white shadow-md rounded-2xl p-8 max-w-sm w-full">
        <h2 className="text-2xl font-bold text-center text-blue-800 mb-6">
          CHAK Claim Login
        </h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded p-3"
            required
          />
          <input
            type="password"
            placeholder="Password (e.g., 0001)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded p-3"
            required
          />
          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <button
            type="submit"
            onClick={() => {
              // ✅ optional extra safety: if already logged in, go to form
              const user = localStorage.getItem("chak_user");
              if (user) window.location.href = "/chak-claims-form/claims/new";
            }}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
