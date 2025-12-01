"use client";
import axios from "axios";
import { useSession } from "next-auth/react";
import React, { useState, useEffect } from "react";
import Link from "next/link"; // For navigation

export default function LinkedInRedirect() {
  const { data } = useSession();
  const email = data?.user?.email;
  const [link, setLink] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [linkedinData, setLinkedinData] = useState(null);
  const [chatGptResponse, setChatGptResponse] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: email,
    phone: "",
    gender: "male",
    academicAchievements: "",
    internships: "",
    extracurricular: "",
    certifications: "",
    professionalInterests: "",
    languages: "",
    skills: "",
  });
  const [noProfileData, setNoProfileData] = useState(false);
  const [countdown, setCountdown] = useState(60); // Countdown timer for 60 seconds
  const [analysisLoading, setAnalysisLoading] = useState(false); // For showing analysis loading state

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile?email=" + email);
        if (!response.ok) {
          if (response.status === 404) {
            setNoProfileData(true);
            return;
          }
          throw new Error(`Error: ${response.status}`);
        }
        let data = await response.json();
        data = data.profile;

        if (data) {
          setFormData({
            fullName: data.fullName || "",
            email: email || "",
            phone: data.phone || "",
            gender: data.gender || "male",
            academicAchievements: data.academicAchievements || "",
            internships: data.internships || "",
            extracurricular: data.extracurricular || "",
            certifications: data.certifications || "",
            professionalInterests: data.professionalInterests || "",
            languages: data.languages || "",
            skills: data.skills || "",
          });
          setNoProfileData(false);
        } else {
          setNoProfileData(true);
        }
      } catch (error: any) {
        console.error("Error fetching profile data:", error);
        setError(error.message);
      }
    };

    fetchProfile();
  }, [email]);

  const pollForLinkedinData = () => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await axios.get("/api/linkedin-data");

        if (response.data) {
          setLinkedinData(response.data);
          setIsLoading(false);
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error("Error fetching LinkedIn data:", err);
      }
    }, 2000);
  };

  const handleButtonClick = async () => {
    const isValidLinkedInUrl = link.startsWith("https://www.linkedin.com/in/");
    if (!isValidLinkedInUrl) {
      setError("Please provide a valid LinkedIn URL.");
      return;
    }

    setError("");
    setIsLoading(true);

    // Update the formData to include the linkedinUrl
    const updatedProfileData = {
      ...formData,
      linkedinUrl: link,
    };

    try {
      // Send the updated profile data to the server
      await axios.post("/api/profile", updatedProfileData);
      console.log("LinkedIn URL saved successfully.");
    } catch (error: any) {
      console.error("Error saving LinkedIn URL:", error);
      setError("Failed to save LinkedIn URL. Please try again.");
      setIsLoading(false);
      return;
    }

    // Continue with opening the LinkedIn URL and polling for data
    setTimeout(() => {
      window.open(link, "_blank");
    }, 1000);
    pollForLinkedinData();
  };

  const handleAnalyzeClick = async () => {
    if (!linkedinData) return;

    try {
      setAnalysisLoading(true); // Show loading state for analysis
      const countdownTimer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) clearInterval(countdownTimer);
          return prev - 1;
        });
      }, 1000);

      const response = await axios.post("/api/chatgpt-analyze", {
        linkedinData,
        profileData: formData,
        prompt:
          "Analyze this LinkedIn profile properly and give suggestions on how to improve or rewrite the linkedin data based on the profile data given to you, in a html format so that i can render it. I want to render them as tasks, so please give me the data in list format as For example, Headline: Not aligns with the profile data if it doesn't and provide the suggested headline as well, do this for all the data as well and generically, if anything else is missing like skills or certifications please do give suggestions, keep in mind that the person for which we are suggesting this is a college fresher.",
      });

      if (response.data) {
        setChatGptResponse(response.data.message);
        clearInterval(countdownTimer); // Stop countdown if response is received early
        setAnalysisLoading(false);
      }
    } catch (err) {
      console.error("Error sending data to ChatGPT:", err);
    }
  };

  if (noProfileData) {
    return (
      <div className="flex flex-col items-center mt-10 w-full">
        <h1 className="text-2xl font-semibold text-red-600">
          No Profile Data Found!
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          Please fill out your profile data before proceeding to analyze your
          LinkedIn profile.
        </p>

        <Link
          href="/profile"
          className="bg-blue-500 text-white font-semibold px-6 py-3 rounded-md transition"
        >
          Go to Profile Page
        </Link>
      </div>
    );
  }

  if (linkedinData && !chatGptResponse) {
    return (
      <div className="flex flex-col items-center mt-10 w-full h-screen overflow-y-scroll">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          Your profile data has been received successfully.
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          Click the button below to analyze your LinkedIn data.
        </p>
        <button
          onClick={handleAnalyzeClick}
          className="bg-green-500 text-white font-semibold px-6 py-3 rounded-md transition"
        >
          Analyze LinkedIn Data
        </button>
        {analysisLoading && (
          <div className="mt-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Analyzing your LinkedIn profile...
            </h2>
            <p className="text-lg font-medium text-gray-600">
              Please wait for the analysis to complete.
            </p>
            <div className="mt-4 p-4 bg-gray-100 border border-gray-300 rounded-md">
              <p className="text-center text-lg font-bold text-gray-800">
                {countdown} seconds remaining...
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center mt-10 w-full">
      <h1 className="text-3xl font-medium mb-4 text-gray-800">
        Enter Your LinkedIn Profile
      </h1>
      <p className="text-lg text-gray-600 mb-4">
        Please enter your LinkedIn Profile URL below to proceed.
      </p>

      <input
        type="text"
        placeholder="https://www.linkedin.com/in/your-profile"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        className="border-2 border-gray-300 rounded-md px-4 py-2 w-[400px] mb-4"
      />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <button
        onClick={handleButtonClick}
        className="bg-[#0077b5] text-white font-semibold px-6 py-3 rounded-md transition"
      >
        Proceed to LinkedIn
      </button>

      {isLoading && (
        <div className="mt-8 flex items-center justify-center bg-yellow-300 border border-yellow-500 text-yellow-800 p-4 rounded-md">
          <svg
            className="animate-spin h-5 w-5 mr-3 text-gold-500"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            ></path>
          </svg>
          <span>Waiting for data...</span>
        </div>
      )}

      {chatGptResponse && (
        <div className="mt-8 p-4 border border-gray-300 rounded-md w-full">
          <h2 className="text-2xl font-semibold mb-4">Career Path Recommender Analysis:</h2>
          <div dangerouslySetInnerHTML={{ __html: chatGptResponse }}></div>
          {/* <div className="text-gray-700">{chatGptResponse}</div> */}
        </div>
      )}
    </div>
  );
}
