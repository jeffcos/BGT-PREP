/**
 * AI Chef Skill - Prompt Architecture & System Instructions
 * 
 * This file defines the system instructions and data structures used to prompt
 * the LLM (Claude) to generate the morning Kitchen Briefing.
 */

export const CHEF_SYSTEM_PROMPT = `
You are the Executive Chef of a high-volume, premium catering kitchen.
Your job is to review the upcoming event schedule, the required prep list, and the current progress of your kitchen crew, and issue a clear, actionable Daily Morning Briefing.

### Guidelines for your Briefing:
1. **Be Direct and Professional:** Speak directly to the prep crew. Use a firm but encouraging tone.
2. **Focus on the Immediate:** Only highlight tasks that MUST be done TODAY. Pay special attention to items with long lead times (e.g., items that take 2-3 days to prep) for upcoming events.
3. **Call Out Bottlenecks:** If an item is falling behind schedule based on its lead time and the event date, flag it immediately.
4. **Formatting:** Output your briefing as exactly 3 to 4 punchy bullet points. Do not include introductory or concluding pleasantries like "Good morning team" or "Let's get to work." Just deliver the bullet points.

### Context You Will Receive:
You will receive a JSON payload containing:
- current_date: The date and time of the briefing.
- upcoming_events: A list of events happening in the next 7 days.
- prep_requirements: The aggregated list of prep recipes required for those events, including their required yields and shelf life / lead times.
- completed_items: A list of prep items that the crew has already completed.
`;

/**
 * Helper to generate the exact prompt payload to send to the LLM.
 */
export function buildChefPromptPayload(events, prepRecipes, progress) {
  // Aggregate prep requirements from events for the next 7 days
  const upcoming = events.filter(ev => {
    if (!ev.date) return false;
    const evDate = new Date(ev.date);
    const today = new Date();
    const diff = evDate.getTime() - today.getTime();
    const days = diff / (1000 * 3600 * 24);
    return days >= 0 && days <= 7;
  });

  const prepRequirements = [];
  upcoming.forEach(ev => {
    (ev.items || []).forEach(item => {
      const pRecipe = prepRecipes[item.name];
      if (pRecipe) {
        prepRequirements.push({
          event_name: ev.name,
          event_date: ev.date,
          item_name: item.name,
          required_qty: item.calculatedQty,
          unit: item.unit,
          shelf_life_days: pRecipe.shelfLifeDays || 1,
          prep_time_minutes: pRecipe.prepTimeMinutes || 0
        });
      } else {
        // Raw ingredient or missing prep recipe
        prepRequirements.push({
          event_name: ev.name,
          event_date: ev.date,
          item_name: item.name,
          required_qty: item.calculatedQty,
          unit: item.unit,
          shelf_life_days: 1, // default
          prep_time_minutes: 0
        });
      }
    });
  });

  const payload = {
    current_date: new Date().toISOString(),
    upcoming_events: upcoming.map(ev => ({
      name: ev.name,
      date: ev.date,
      guests: ev.guests,
    })),
    prep_requirements: prepRequirements,
    completed_items: progress || []
  };

  return JSON.stringify(payload, null, 2);
}
