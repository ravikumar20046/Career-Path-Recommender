"use client";
import { Loader2, Mail, MessageSquareMore, Linkedin } from "lucide-react";
import { useState, useEffect, useMemo } from "react";

const RecruiterProfilesPage = () => {
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [filters, setFilters] = useState({ department: "", skills: "" });
  const [loading, setLoading] = useState(true);

  // Fetch all profiles once
  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recruiter/profiles");
      const data = await res.json();
      setAllProfiles(data.profiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  // Client-side filtering
  const filteredProfiles = useMemo(() => {
    return allProfiles.filter((profile) => {
      const matchesDept = filters.department
        ? profile.department === filters.department
        : true;
      let matchesSkills = true;
      if (filters.skills) {
        const searchSkill = filters.skills.toLowerCase();
        matchesSkills =
          profile.skills &&
          profile.skills.some((skill: string) =>
            skill.toLowerCase().includes(searchSkill)
          );
      }
      return matchesDept && matchesSkills;
    });
  }, [allProfiles, filters]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // Helper: Clean phone number for WhatsApp URL (only digits)
  const sanitizePhone = (phone: string) => phone.replace(/[^0-9]/g, "");

  return (
    <div className="flex">
      {/* Sidebar Filters */}
      <div className="w-1/4 bg-gray-100 p-6">
        <h2 className="text-xl font-semibold mb-4">Filters</h2>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Department</label>
          <select
            name="department"
            className="w-full p-2 border border-gray-300 rounded-md"
            onChange={handleFilterChange}
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Sales">Sales</option>
            <option value="HR">HR</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Skills</label>
          <input
            type="text"
            name="skills"
            placeholder="Search skills..."
            className="w-full p-2 border border-gray-300 rounded-md"
            onChange={handleFilterChange}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h1 className="text-3xl font-semibold mb-6">Candidate Profiles</h1>
        {loading ? (
          <div className="flex items-center justify-center h-screen">
            <Loader2 className="animate-spin h-10 w-10 text-blue-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {filteredProfiles.map((profile) => (
              <div
                key={profile.id}
                className="bg-white p-6 rounded-md shadow-md border border-gray-200"
              >
                <h2 className="text-2xl font-bold mb-2">{profile.fullName}</h2>
                <p className="text-gray-700 mb-2">
                  <strong>Department:</strong> {profile.department || "N/A"}
                </p>
                {profile.certifications && (
                  <p className="text-gray-700 mb-2">
                    <strong>Certifications:</strong> {profile.certifications}
                  </p>
                )}
                {/* Additional attribute: Academic Achievements */}
                {profile.academicAchievements && (
                  <p className="text-gray-700 mb-2">
                    <strong>Achievements:</strong>{" "}
                    {profile.academicAchievements}
                  </p>
                )}
                {/* Additional attribute: Internships */}
                {profile.internships && (
                  <p className="text-gray-700 mb-2">
                    <strong>Internships:</strong> {profile.internships}
                  </p>
                )}
                {/* Additional attribute: Extracurricular Activities */}
                {/* {profile.extracurricular && (
                  <p className="text-gray-700 mb-2">
                    <strong>Extracurriculars:</strong> {profile.extracurricular}
                  </p>
                )} */}
                {/* Additional attribute: Professional Interests */}
                {/* {profile.professionalInterests && (
                  <p className="text-gray-700 mb-2">
                    <strong>Interests:</strong> {profile.professionalInterests}
                  </p>
                )} */}
                {/* Display skills as badges */}
                <div className="flex flex-wrap mb-2">
                  {profile.skills &&
                    profile.skills.map((skill: string, index: number) => (
                      <span
                        key={index}
                        className="inline-block bg-blue-500 text-white rounded-full px-3 py-1 text-sm font-semibold mr-2 mb-2"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
                {/* Contact icons */}
                <div className="flex space-x-4 mt-4">
                  {profile.user.email && (
                    <a href={`mailto:${profile.user.email}`} title="Email">
                      <Mail className="h-6 w-6 text-blue-500" />
                    </a>
                  )}
                  {profile.phone && (
                    <a
                      href={`https://wa.me/+91${sanitizePhone(profile.phone)}`}
                      title="WhatsApp"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquareMore className="h-6 w-6 text-green-500" />
                    </a>
                  )}
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      title="LinkedIn"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Linkedin className="h-6 w-6 text-blue-700" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            {filteredProfiles.length === 0 && (
              <div>No profiles match the selected filters.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecruiterProfilesPage;
