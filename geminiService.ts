
import { GoogleGenAI } from "@google/genai";
import { DistrictData } from "./types";

export const analyzeDistrictData = async (data: DistrictData[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const dataString = data.map(d => 
    `${d.name}: Processed=${d.processed}, Pending=${d.pending}, Errors=${d.errors}, Completion=${d.completionRate}%`
  ).join('\n');

  const prompt = `
    As a District Operations Analyst, analyze the following daily data processing report for 14 districts:
    
    ${dataString}
    
    Provide a concise briefing including:
    1. Top 3 performing districts.
    2. Bottom 3 districts requiring immediate attention.
    3. Key trends or anomalies identified.
    4. Strategic recommendations for today's operational meeting.
    
    Format the output in clear Markdown with headers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Error generating AI insights. Please check your connection or API configuration.";
  }
};
