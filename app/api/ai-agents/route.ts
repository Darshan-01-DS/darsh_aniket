import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// Instantiate OpenRouter client
function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || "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",
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      "X-Title": "ScholarArth AI",
    },
  });
}

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY || "fc-67aaf407308141e494ce37a5d30a6bde";

export async function POST(req: NextRequest) {
  try {
    const { profile } = await req.json();

    if (!profile) {
      return NextResponse.json({ error: "Profile configuration missing." }, { status: 400 });
    }

    // Agent 1: Scout (Firecrawl Web Search)
    const searchQuery = `latest ${profile.category} ${profile.fieldOfStudy} scholarships for ${profile.courseLevel} students in ${profile.state} India 2026 eligibility deadlines`;
    let scrapedData = "";

    try {
      const fcRes = await fetch("https://api.firecrawl.dev/v1/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${FIRECRAWL_API_KEY}`
        },
        body: JSON.stringify({
          query: searchQuery,
          pageOptions: { onlyMainContent: true },
          limit: 3
        })
      });

      if (!fcRes.ok) {
        throw new Error(`Firecrawl API error: ${fcRes.status}`);
      }

      const fcData = await fcRes.json();
      
      // Combine raw scraped content for AI processing
      scrapedData = (fcData.data || []).map((item: any) => 
        `URL: ${item.url}\nTitle: ${item.title}\nContent: ${item.markdown || item.content || item.description}`
      ).join("\\n\\n----- \\n\\n");
      
    } catch (err) {
      console.warn("Firecrawl scraping failed or timed out. Falling back to LLM knowledge.", err);
      scrapedData = "Could not pull live web data. Rely on established knowledge regarding scholarships in " + profile.state + " for " + profile.category + " students.";
    }

    // Prepare system directions for the Agents
    const systemPrompt = `
You are an elite Scholarship Command Center composed of multiple AI Agents. 
The user profile is:
- Level: ${profile.courseLevel}
- Field: ${profile.fieldOfStudy}
- Category: ${profile.category}
- State: ${profile.state}
- Gender: ${profile.gender}
- Income: ₹${profile.income}
- Academic Score: ${profile.academicScore}%
- First Gen: ${profile.isFirstGen ? 'Yes' : 'No'}
- PWD: ${profile.isPWD ? 'Yes' : 'No'}
- Rural: ${profile.isRural ? 'Yes' : 'No'}

We just performed a live web scrape for fresh scholarships. Here is the raw web data:
\`\`\`
${scrapedData.substring(0, 8000)} // Ensure token limit is respected
\`\`\`

You must respond with EXACTLY 4 sections containing HTML strings. DO NOT include markdown codeblocks (\`\`\`html) around your response. 
Just output the HTML directly. Format your response into four JSON fields. 
Return ONLY valid JSON like this:
{
  "scoutHtml": "<p><strong>Scholarship 1:</strong>...</p>",
  "auditorHtml": "<p>Eligibility gaps...</p>",
  "strategistHtml": "<p>Strategy steps...</p>",
  "guardianHtml": "<p>Deadlines...</p>"
}

Style the HTML nicely using <ul>, <li>, <strong>, <em>, and occasional emoji. Keep each section concise, impactful, and easy to read. DO NOT include <html> or <body> tags.
`;

    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" } // Assumes model supports JSON object enforcement
    });

    const responseContent = completion.choices[0]?.message?.content || "{}";
    
    let parsedAgents = {
      scoutHtml: "<p>No intel received.</p>",
      auditorHtml: "<p>No intel received.</p>",
      strategistHtml: "<p>No intel received.</p>",
      guardianHtml: "<p>No intel received.</p>"
    };

    try {
      // Clean potential markdown blocks gracefully
      let cleaned = responseContent.trim();
      if (cleaned.startsWith("```json")) cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "");
      parsedAgents = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Failed to parse agent JSON: ", responseContent);
    }

    return NextResponse.json(parsedAgents);

  } catch (error: any) {
    console.error("AI Agents Error:", error);
    return NextResponse.json(
      { error: "Agents encountered a critical failure. " + error.message },
      { status: 500 }
    );
  }
}
