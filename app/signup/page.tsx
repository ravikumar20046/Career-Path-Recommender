// "use client";
// import { useState } from "react";
// import LoginHeader from "@/components/loginHeader";
// import LoginFooter from "@/components/loginFooter";
// import Link from "next/link";
// import { useSession } from "next-auth/react";
// import { useRouter } from "next/navigation";

// export default function Signup() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const router = useRouter();
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     if (!email.includes("@")) {
//       setError("Please enter a valid email.");
//       return;
//     }

//     if (password.length < 6) {
//       setError("Password must be at least 6 characters long.");
//       return;
//     }

//     const res = await fetch("/api/auth/signup", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ email, password })
//     });

//     if (res.ok) {
//       router.push("/");
//     } else {
//       const data = await res.json();
//       setError(data.message);
//     }
//   };

//   return (
//     <div className="bg-white min-h-screen flex flex-col">
//       <LoginHeader />
//       <main className="flex grow">
//         <div className="w-1/2 bg-gray-100 hidden md:block">
//           <img src="/linkedin.png" alt="" className="w-full" />
//         </div>
//         <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
//           <div className="max-w-md w-full">
//             <h2 className="text-3xl font-semibold mb-6">Create an account</h2>
//             <form onSubmit={handleSubmit} className="space-y-6">
//               <div>
//                 <label
//                   htmlFor="email"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Email Address
//                 </label>
//                 <input
//                   type="email"
//                   id="email"
//                   placeholder="Enter your email"
//                   className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#0277B5] focus:border-transparent"
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                 />
//               </div>
//               <div>
//                 <label
//                   htmlFor="password"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Password
//                 </label>
//                 <input
//                   type="password"
//                   id="password"
//                   placeholder="Enter your password"
//                   className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#0277B5] focus:border-transparent"
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />
//               </div>
//               <div className="flex items-center">
//                 <input
//                   type="checkbox"
//                   id="terms"
//                   className="form-checkbox h-4 w-4 text-[#0277B5] transition duration-150 ease-in-out"
//                   required
//                 />
//                 <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
//                   I accept the terms and privacy policy
//                 </label>
//               </div>
//               <button
//                 type="submit"
//                 className="w-full bg-[#0277B5] text-white py-2 rounded-md hover:bg-[#015b91] transition duration-300"
//               >
//                 Create Account
//               </button>
//               {error && <p className="text-red-500 text-sm">{error}</p>}
//             </form>
//             <p className="mt-6 text-center text-sm text-gray-600">
//               Already have an account?
//               <Link
//                 href="/signin"
//                 className="text-sm text-[#0277B5] hover:underline ml-2"
//               >
//                 Signin
//               </Link>
//             </p>
//           </div>
//         </div>
//       </main>
//       <LoginFooter />
//     </div>
//   );
// }

"use client";
import { useState } from "react";
import LoginHeader from "@/components/loginHeader";
import LoginFooter from "@/components/loginFooter";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate"); // default role
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Simple validation
    if (!email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (role === "candidate" && !phone.trim()) {
      setError("Phone number is required for candidates.");
      return;
    }
    if (role === "recruiter" && !companyName.trim()) {
      setError("Company name is required for recruiters.");
      return;
    }

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, role, name, phone, companyName }),
    });

    if (res.ok) {
      router.push("/");
    } else {
      try {
        const data = await res.json();
        setError(data.message || "An error occurred");
      } catch (error) {
        setError("An error occurred");
      }
    }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <LoginHeader />
      <main className="flex grow">
        <div className="w-1/2 bg-gray-100 hidden md:block">
          <img src="/linkedin.png" alt="LinkedIn" className="w-full" />
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
          <div className="max-w-md w-full">
            <h2 className="text-3xl font-semibold mb-6">Create an account</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your full name"
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  placeholder="Enter your password"
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="role"
                  className="block text-sm font-medium text-gray-700"
                >
                  I am a
                </label>
                <select
                  id="role"
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => setRole(e.target.value)}
                  value={role}
                >
                  <option value="candidate">Candidate</option>
                  <option value="recruiter">Recruiter</option>
                </select>
              </div>
              {/* Conditionally render extra fields */}
              {role === "candidate" && (
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Phone Number
                  </label>
                  <input
                    type="text"
                    id="phone"
                    placeholder="Enter your phone number"
                    className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              )}
              {role === "recruiter" && (
                <div>
                  <label
                    htmlFor="companyName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    placeholder="Enter your company name"
                    className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="terms"
                  className="form-checkbox h-4 w-4 text-[#0277B5] transition duration-150 ease-in-out"
                  required
                />
                <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                  I accept the terms and privacy policy
                </label>
              </div>
              <button
                type="submit"
                className="w-full bg-[#0277B5] text-white py-2 rounded-md hover:bg-[#015b91] transition duration-300"
              >
                Create Account
              </button>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>
            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?
              <Link
                href="/signin"
                className="text-sm text-[#0277B5] hover:underline ml-2"
              >
                Signin
              </Link>
            </p>
          </div>
        </div>
      </main>
      <LoginFooter />
    </div>
  );
}
