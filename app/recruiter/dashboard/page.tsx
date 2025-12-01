"use client";
import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle, Search, Star, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Candidate {
  id: number;
  name: string;
  position: string;
  keySkills: string[];
  professionalInterests?: string;
  matchScore: number;
  aiInsight: string;
  linkedinUrl?: string;
  applicationId: number;
}

interface Job {
  id: number;
  title: string;
  department?: string;
  location?: string;
  postedAt: string;
}

export default function RecruiterDashboard() {
  const { data: session } = useSession();
  const recruiterUserId = Number(session?.user?.id) || 1;

  const [metrics, setMetrics] = useState<any>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Candidate search filters
  const [candidateFilters, setCandidateFilters] = useState({
    department: "",
    professionalInterests: "",
  });

  // Sample analytics data: candidate counts by department
  const sampleAnalyticsData = [
    { department: "Engineering", candidates: 20 },
    { department: "Marketing", candidates: 8 },
    { department: "Sales", candidates: 5 },
    { department: "HR", candidates: 3 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const metricsRes = await fetch("/api/recruiter/dashboard");
        const metricsData = await metricsRes.json();
        setMetrics({
          totalCandidates: metricsData.metrics.totalCandidates,
          shortlistedCandidates: metricsData.metrics.shortlistedCandidates,
        });

        const candidatesRes = await fetch("/api/recruiter/profiles");
        const candidatesData = await candidatesRes.json();
        const enriched = candidatesData.profiles.map((profile: any) => ({
          ...profile,
          name: profile.fullName,
          position: profile.department || "N/A",
          keySkills: profile.skills || [],
          professionalInterests: profile.professionalInterests || "",
          matchScore: Math.floor(Math.random() * 21) + 80, // 80-100%
          aiInsight: "Promising potential",
          applicationId: profile.id,
        }));
        setCandidates(enriched);

        const jobsRes = await fetch(`/api/job?recruiterId=${recruiterUserId}`);
        const jobsData = await jobsRes.json();
        setJobs(jobsData.jobs);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [recruiterUserId]);

  // Client-side filtering for candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((cand) => {
      const matchesDept = candidateFilters.department
        ? cand.position
            .toLowerCase()
            .includes(candidateFilters.department.toLowerCase())
        : true;
      const matchesInterests = candidateFilters.professionalInterests
        ? cand.professionalInterests
            ?.toLowerCase()
            .includes(candidateFilters.professionalInterests.toLowerCase())
        : true;
      return matchesDept && matchesInterests;
    });
  }, [candidates, candidateFilters]);

  // Limit to first 9 candidates initially
  const displayedCandidates = filteredCandidates.slice(0, 9);

  const handleCandidateFilterChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCandidateFilters({
      ...candidateFilters,
      [e.target.name]: e.target.value,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin h-10 w-10 text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Recruiter Dashboard
          </h1>
          <p className="text-slate-500 mt-1">
            Manage your jobs and candidate pipeline with dynamic insights.
          </p>
        </div>
        <div className="flex space-x-2">
          {/* <Link href="/recruiter/job-posting">
            <Button variant="secondary">Post New Job</Button>
          </Link> */}
          <Link href="/recruiter/profiles">
            <Button>
              <Search className="h-4 w-4 mr-2" />
              Find Talent
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics & Notifications */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {metrics && (
          <>
            <Card className="bg-white shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total Candidates
                    </p>
                    <h3 className="text-2xl font-bold mt-1">
                      {metrics.totalCandidates}
                    </h3>
                  </div>
                  <div className="p-3 rounded-full bg-slate-100 text-slate-700">
                    <Users className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Shortlisted Candidates
                    </p>
                    <h3 className="text-2xl font-bold mt-1">
                      {metrics.shortlistedCandidates}
                    </h3>
                  </div>
                  <div className="p-3 rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
        {/* <Notifications userId={recruiterUserId} /> */}
      </div>

      {/* Analytics Chart */}
      <Card className="bg-white shadow-sm border-slate-200 mb-8">
        <CardHeader>
          <CardTitle className="text-slate-800">
            Candidates by Department
          </CardTitle>
          <CardDescription>
            Distribution of candidates across departments.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={sampleAnalyticsData}>
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="candidates" fill="#0277B5" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Jobs Posted Section */}
      {/* <div className="mb-8">
        <Card className="bg-white shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-800">Your Job Postings</CardTitle>
            <CardDescription>
              A list of your active job postings.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {jobs.length > 0 ? (
              jobs.map((job) => (
                <div key={job.id} className="p-4 border-b last:border-b-0">
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  <p className="text-sm text-gray-600">
                    {job.department} - {job.location}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">
                No job postings found.
              </p>
            )}
          </CardContent>
        </Card>
      </div> */}

      {/* Candidate List Section with Filters */}
      <Card className="bg-white shadow-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-800">Top Candidates</CardTitle>
          <CardDescription>
            Filter candidates by department or professional interests.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {/* Candidate Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <input
                type="text"
                name="department"
                placeholder="e.g., Engineering"
                onChange={handleCandidateFilterChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Professional Interests
              </label>
              <input
                type="text"
                name="professionalInterests"
                placeholder="e.g., Web Development"
                onChange={handleCandidateFilterChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
          </div>
          {/* Candidate Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200 hover:bg-white transition-colors"
              >
                <div className="flex items-start">
                  <Avatar className="h-12 w-12 mr-4">
                    <AvatarFallback className="bg-slate-200 text-slate-700">
                      {candidate.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
                      <div>
                        <h3 className="font-medium text-slate-800">
                          {candidate.name}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {candidate.position}
                        </p>
                      </div>
                      <div className="flex items-center mt-2 sm:mt-0">
                        <div className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md flex items-center">
                          <Star className="h-3 w-3 mr-1" />
                          {candidate.matchScore}% Match
                        </div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-1 mb-2">
                        {candidate.keySkills.map((skill: string) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="bg-slate-100 text-slate-700"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 italic">
                        AI Insight: {candidate.aiInsight}
                      </p>
                      {candidate.linkedinUrl && (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 underline mt-2 block"
                        >
                          View LinkedIn Profile
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="bg-slate-100">
          <Link href="/recruiter/profiles">
            <Button
              variant="link"
              className="mx-auto text-center text-slate-700"
            >
              View all potential candidates
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
