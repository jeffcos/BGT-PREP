import { CHEF_SYSTEM_PROMPT } from '../utils/aiPrompt';

export async function generateMorningBriefing(payload) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your_anthropic_api_key_here") {
    console.warn("No Anthropic API key found. Returning a simulated AI briefing.");
    return `* **GRIBICHE ALERT:** We need 6 qt of Gribiche for Saturday's event. Please prioritize boiling the eggs this morning!
* **PORK SHOULDER:** Remember to pull the pork from the freezer to thaw for the carnitas.
* **TORTILLAS:** Count the tortillas; we are expecting a massive delivery tomorrow and need to clear shelf space.
* **LIME JUICE:** Prep 2 gallons of lime juice before the afternoon shift arrives.`;
  }

  const response = await fetch('/api/anthropic/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: CHEF_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Here is the current prep status and event schedule payload:\n\n${payload}`
            }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  if (data.content && data.content.length > 0) {
    return data.content[0].text;
  }
  
  throw new Error("Unexpected response structure from Anthropic API.");
}
