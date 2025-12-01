interface Candidate {
  id: number;
  fullName: string;
  department?: string;
  position: string;
  skills: string[];
  professionalInterests?: string;
  matchScore: number;
  aiInsight: string;
  linkedinUrl?: string;
  email?: string;
  phone?: string;
  applicationId: number;
}
