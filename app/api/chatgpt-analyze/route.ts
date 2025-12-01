import { NextResponse } from "next/server";
import { OpenAI } from "openai";

// Initialize the OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Local fallback generator for development or when quota is exhausted.
function generateFallbackHTML(profileData: any, linkedinData: any, prompt?: string) {
  // Keep fallback simple and deterministic for local testing.
  const name = profileData?.fullName || "Name not provided";
  const headline = linkedinData?.headline || profileData?.professionalInterests || "Headline not provided";
  const about = linkedinData?.about || profileData?.academicAchievements || "No about section provided.";
  const skills = (linkedinData?.skills && linkedinData.skills.length)
    ? linkedinData.skills.join(', ')
    : (profileData?.skills || "No skills provided.");

  return `
<div class="prose">
  <h1 class="text-lg font-semibold mt-5">Headline</h1>
  <ul style="gap:20px; display:block;">
    <li>Current: ${headline}</li>
    <li>Suggested: ${headline} — Add keywords: entry-level, internship, [your-target-role], [relevant-tech]</li>
  </ul>

  <h1 class="text-lg font-semibold mt-5">About</h1>
  <ul style="gap:20px; display:block;">
    <li>Current: ${about}</li>
    <li>Suggested: ${about} — Expand to 2–4 short sentences that state your degree, key skills (${skills}), and the roles you are targeting. Include keywords like "junior", "intern", "entry-level" and domain-specific terms.</li>
  </ul>

  <h1 class="text-lg font-semibold mt-5">Skills</h1>
  <ul style="gap:20px; display:block;">
    <li>Current: ${skills}</li>
    <li>Suggested: Add 5–10 specific skills prioritized by recruiters (e.g., JavaScript, React, SQL, Data Structures, Algorithms, Communication).</li>
  </ul>

  <h1 class="text-lg font-semibold mt-5">Education</h1>
  <ul style="gap:20px; display:block;">
    <li>Current: ${profileData?.academicAchievements || 'Not provided'}</li>
    <li>Suggested: List degree, university, graduation year, relevant coursework, GPA (if strong), and projects.</li>
  </ul>

  <p style="margin-top:20px; color:gray;">Note: This is a local fallback (no OpenAI call). Replace with OpenAI-generated suggestions when API is available.</p>
</div>
`;
}

export async function POST(req: Request) {
  try {
    const { linkedinData, profileData, prompt } = await req.json();

    if (!linkedinData) {
      return NextResponse.json(
        { error: "No LinkedIn data provided" },
        { status: 400 }
      );
    }

    console.log('Making OpenAI API call with data:', {
      linkedinData: JSON.stringify(linkedinData).substring(0, 200) + '...',
      profileData: profileData ? JSON.stringify(profileData).substring(0, 200) + '...' : 'not provided'
    });

    // If there's no API key configured, return a deterministic local fallback.
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OPENAI_API_KEY not set — returning local fallback HTML for dev');
      const fallback = generateFallbackHTML(profileData, linkedinData, prompt);
      return NextResponse.json({ message: fallback });
    }

    // Use the OpenAI client to call the chat completion API
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert LinkedIn profile optimizer, specializing in helping college graduates create profiles that are keyword-rich, optimized for recruiter searches, and impactful for potential employers. Your task is to provide specific, professional, and highly actionable content that the user can directly copy into their LinkedIn profile. Make sure to integrate industry-specific keywords in every section to maximize profile visibility. Format the output in clean HTML, with Tailwind CSS styling for easy front-end rendering. Your response must include a <h1> title for each section, followed by the 'Current' and 'Suggested' fields. The 'Suggested' field must contain specific improvements, including keywords that align with the student's career goals and aspirations. If a section requires no changes, explicitly mention 'No change required.'",
        },
        {
          role: "user",
          content: `Analyze the LinkedIn profile based on the provided profile data of a college fresher below. Your goal is to suggest improvements for each LinkedIn section, such as headline, about, skills, education, and experience, focusing on making the profile keyword-rich, SEO-optimized, and suitable for attracting recruiters, especially HR professionals.

          Please ensure that:
          1. The suggestions are tailored to improve visibility in searches conducted by HRs and recruiters, using industry-specific keywords.
          2. If a section requires no changes, explicitly mention 'No change required.'
          3. Provide clear, actionable, and practical guidance for each section, detailing how to make the profile stand out for a fresh graduate.
          4. Maintain a friendly and professional tone, suitable for a college fresher entering the job market.
          5. Your suggestions should focus on improving LinkedIn's headline, about section, skills, education, and other relevant sections.
          6. Include recommendations on using keywords and skills that align with the student's career aspirations, making the profile appear more frequently in searches.
          7. Consider adding new sections or updating missing details where applicable (e.g., projects, volunteer work, additional certifications).
          
          Ensure the suggestions are formatted as:
          - <h1 class="text-lg font-semibold mt-5">[Section Title]</h1>
          - "Current:" (show existing data) <br />
          - "Suggested:" (provide exact recommended content) <br />
          - Leave sufficient space between sections to enhance readability.
          And all the points to be in UL/LI format. Gap between each point should be 20px. Proper presentation of HTML should be there.

          The goal is to provide a detailed and keyword-optimized profile that will help the student be discovered by recruiters.


          Profile data:
          - Full Name: ${profileData.fullName}
          - Email: ${profileData.email}
          - Phone: ${profileData.phone}
          - Gender: ${profileData.gender}
          - Academic Achievements: ${profileData.academicAchievements}
          - Internships: ${profileData.internships}
          - Extracurricular Activities: ${profileData.extracurricular}
          - Certifications: ${profileData.certifications}
          - Professional Interests: ${profileData.professionalInterests}
          - Languages: ${profileData.languages}
          - Skills: ${profileData.skills}

          LinkedIn data:
          ${JSON.stringify(linkedinData)}
          
          Mandatorily do analyse for all the section linkedin profile has, Section that is not existing then immediately suggest that they need to include that section, Also enhance everything and do it everything as if a DFY service is being provided.
          
          Provide the suggestions in an HTML format, organized in a list for each section, with 'Current' and 'Suggested' fields. If no change is necessary, use 'No change required' in the 'Suggested' field.
          
          Provide **specific** suggestions for each section, directly ready to copy-paste, including proper keywords for recruiters searching for entry-level candidates in the target industry. If no changes are needed, state 'No change required' in the 'Suggested' field. Also just give HTML code that's all, Nothing else is expected from you. Don't also say words like "This HTML provides detailed, actionable, and keyword-rich suggestions for optimizing the LinkedIn profile of a college graduate, ready for direct copy-pasting." and all, Your response is being streamed automatically to customers so we can't simply show all this extra information that you give to our customers.`
        },
      ],
      max_tokens: 2000,
    });

    // Return the response from OpenAI
    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error('OpenAI API Error:', {
      message: error?.message,
      type: error?.type,
      code: error?.code,
      param: error?.param,
      stack: error?.stack
    });

    // If quota is exceeded, return a clear actionable response for the client.
    if (error?.code === 'insufficient_quota' || error?.type === 'insufficient_quota') {
      // In development, offer fallback HTML so local testing can continue.
      if (process.env.NODE_ENV !== 'production') {
        const { linkedinData, profileData, prompt } = await (async () => {
          try {
            // attempt to re-read body if available (best-effort). If not available, fall back.
            return await req.json();
          } catch (_) {
            return { linkedinData: null, profileData: null, prompt: undefined };
          }
        })();
        const fallback = generateFallbackHTML(profileData || {}, linkedinData || {}, prompt);
        return NextResponse.json({
          error: 'OpenAI quota exceeded',
          details: error?.message,
          help: 'Check your OpenAI billing/plan and OPENAI_API_KEY. Returning a local fallback because this is not production.',
          message: fallback,
        }, { status: 402 });
      }

      return NextResponse.json({
        error: 'OpenAI quota exceeded',
        details: error?.message,
        help: 'Check OpenAI billing and plan, or set a valid OPENAI_API_KEY with sufficient quota.'
      }, { status: 402 });
    }

    return NextResponse.json(
      {
        error: "Failed to analyze LinkedIn data",
        details: error?.message,
        code: error?.code
      },
      { status: 500 }
    );
  }
}