"use client";
import { Save, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
// Import shadcn select components (adjust the path as needed)
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PersonalData() {
  const { data: session } = useSession();
  const email = session?.user?.email || ""; // Ensure email is always a string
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
    // We'll store skills as a comma separated string in the form
    skills: "",
    department: "", // New field for user's department via select
    linkedinUrl: "", // Ensure we capture linkedinUrl
    visibleToRecruiters: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile data from the API on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile?email=" + email);
        if (!response.ok) {
          console.warn(`Error fetching data: ${response.status}`);
        } else {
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
              // If skills is an array, join it to a comma-separated string
              skills: Array.isArray(data.skills)
                ? data.skills.join(", ")
                : data.skills || "",
              department: data.department || "",
              linkedinUrl: data.linkedinUrl || "",
              visibleToRecruiters: data.visibleToRecruiters || false,
            });
          }
        }
      } catch (error: any) {
        console.error("Error fetching profile data:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (email) fetchProfile();
  }, [email]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handler for shadcn Select (for department)
  const handleDepartmentChange = (value: string) => {
    setFormData({ ...formData, department: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Convert skills from comma separated string to an array of trimmed values
    const updatedData = {
      ...formData,
      skills: formData.skills.split(",").map((s) => s.trim()),
    };
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const result = await response.json();
      console.log("Profile saved:", result);
      toast.success("Profile saved successfully!");
    } catch (error) {
      console.error("Failed to save profile:", error);
      toast.error("Failed to save profile. Please try again.");
    }
  };

  const toggleVisibility = async () => {
    // Only allow visibility toggle if linkedinUrl is present
    if (!formData.linkedinUrl) {
      toast.error("Please analyze your LinkedIn first!");
      return;
    }
    try {
      const response = await fetch("/api/profile/visibility", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, visible: !formData.visibleToRecruiters }),
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const result = await response.json();
      console.log("Visibility updated:", result);
      setFormData((prev) => ({
        ...prev,
        visibleToRecruiters: result.profile.visibleToRecruiters,
      }));
      toast.success("Profile visibility updated!");
    } catch (error) {
      console.error("Error updating visibility:", error);
      toast.error("Failed to update profile visibility. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin h-10 w-10 text-blue-500" />
      </div>
    );
  }

  return (
    <div className="pt-5">
      <div className="px-5 flex justify-end mb-4 items-center">
        <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex flex-col">
            <Label
              htmlFor="recruiter-visibility"
              className="text-sm font-medium"
            >
              Recruiter Visibility
            </Label>
            <span className="text-xs text-slate-500">
              {formData.visibleToRecruiters
                ? "Your profile is currently visible to recruiters"
                : "Your profile is currently hidden from recruiters"}
            </span>
          </div>
          <Switch
            id="recruiter-visibility"
            checked={formData.visibleToRecruiters}
            onCheckedChange={toggleVisibility}
            className="data-[state=checked]:bg-[#0077b5]"
          />
        </div>
      </div>
      <div className="bg-white w-full mx-auto rounded-md p-6 shadow">
        <h2 className="text-3xl font-semibold mb-6 text-gray-800">
          Your Profile Information
        </h2>
        <p className="mb-8 text-gray-600">
          Please provide accurate information to enhance your LinkedIn profile.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="px-5 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {/* Full Name */}
            <div className="flex flex-col">
              <label
                htmlFor="fullName"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                id="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Email */}
            <div className="flex flex-col">
              <label
                htmlFor="email"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col">
              <label
                htmlFor="phone"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                id="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Gender */}
            <div className="flex flex-col">
              <label className="mb-2 text-[16px] font-medium text-gray-700 text-left">
                Gender
              </label>
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={formData.gender === "male"}
                    onChange={handleChange}
                    className="form-radio text-blue-500 focus:ring-blue-500"
                    required
                  />
                  <span className="text-gray-700">Male</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={formData.gender === "female"}
                    onChange={handleChange}
                    className="form-radio text-blue-500 focus:ring-blue-500"
                    required
                  />
                  <span className="text-gray-700">Female</span>
                </label>
              </div>
            </div>

            {/* Academic Achievements */}
            <div className="flex flex-col">
              <label
                htmlFor="academicAchievements"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Academic Achievements
              </label>
              <textarea
                name="academicAchievements"
                id="academicAchievements"
                value={formData.academicAchievements}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Internships */}
            <div className="flex flex-col">
              <label
                htmlFor="internships"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Internships/Work Experience
              </label>
              <textarea
                name="internships"
                id="internships"
                value={formData.internships}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Extracurricular */}
            <div className="flex flex-col">
              <label
                htmlFor="extracurricular"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Extracurricular Activities
              </label>
              <textarea
                name="extracurricular"
                id="extracurricular"
                value={formData.extracurricular}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Certifications */}
            <div className="flex flex-col">
              <label
                htmlFor="certifications"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Certifications and Courses
              </label>
              <textarea
                name="certifications"
                id="certifications"
                value={formData.certifications}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Professional Interests */}
            <div className="flex flex-col">
              <label
                htmlFor="professionalInterests"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Professional Interests
              </label>
              <textarea
                name="professionalInterests"
                id="professionalInterests"
                value={formData.professionalInterests}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Languages */}
            <div className="flex flex-col">
              <label
                htmlFor="languages"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Languages Known
              </label>
              <textarea
                name="languages"
                id="languages"
                value={formData.languages}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              ></textarea>
            </div>

            {/* Skills */}
            <div className="flex flex-col">
              <label
                htmlFor="skills"
                className="mb-2 text-[16px] font-medium text-gray-700 text-left"
              >
                Skills & Programming Languages
              </label>
              <textarea
                name="skills"
                id="skills"
                value={formData.skills}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
                placeholder="Separate skills by comma (e.g., JavaScript, React, Node.js)"
              ></textarea>
            </div>

            {/* Department - Using shadcn Select */}
            <div className="flex flex-col">
              <label className="mb-2 text-[16px] font-medium text-gray-700 text-left">
                Department
              </label>
              <Select
                onValueChange={handleDepartmentChange}
                value={formData.department}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Engineering">Engineering</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="px-5 flex justify-center mt-10">
            <button
              type="submit"
              className="bg-[#0277b5] text-white py-3 w-full rounded-md hover:bg-[#015a8e] transition duration-300 text-lg flex justify-center items-center space-x-3"
            >
              <span>Save & Next</span>
              <Save className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
