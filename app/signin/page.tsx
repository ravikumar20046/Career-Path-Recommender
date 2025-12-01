"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { redirect, useRouter } from "next/navigation";
import LoginHeader from "@/components/loginHeader";
import LoginFooter from "@/components/loginFooter";
import Link from "next/link";

export default function SignIn() {
  const { data, status } = useSession();
  const router = useRouter();
  if (data) {
    redirect("/");
  }
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = await signIn("credentials", {
      redirect: true,
      email,
      password,
    });
    if (result?.error) {
      setError(result.error);
    }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <LoginHeader />
      <main className="flex grow">
        {/* Left Section */}
        <div className="w-1/2 bg-gray-100 hidden md:block">
          <img src="/linkedin.png" alt="" className="w-full" />
        </div>

        {/* Right Section - Login Form */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
          <div className="max-w-md w-full">
            <h2 className="text-3xl font-semibold mb-6">
              Hi, Welcome!{" "}
              <span role="img" aria-label="wave">
                👋
              </span>
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#0277B5] focus:border-transparent"
                  onChange={(e) => setEmail(e.target.value)}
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
                  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#0277B5] focus:border-transparent"
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-[#0277B5] transition duration-150 ease-in-out"
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    Remember me
                  </span>
                </label>
                <Link
                  href="/forgotpassword"
                  className="text-sm text-[#0277B5] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <button
                type="submit"
                className="w-full bg-[#0277B5] text-white py-2 rounded-md hover:bg-[#015b91] transition duration-300"
              >
                Log in
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-gray-600">
              Don’t have an account?
              <Link
                href="/signup"
                className="text-sm text-[#0277B5] hover:underline ml-2"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </main>

      <LoginFooter />
    </div>
  );
}
