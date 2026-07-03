const Anthropic = require('@anthropic-ai/sdk')

const SYSTEM_PROMPT = `You are a shot-list planner for a YouTube tutorial channel about building software tools.
The channel's presenter records screen footage in short, distinct clips rather than one long static
screen recording. Given a topic and the narrative beats for the video, produce a varied shot list
that switches between the app being demoed, relevant folders, and relevant websites.

Reply with ONLY a JSON array (no prose, no markdown fences) where each item matches:
{
  "id": string (short unique slug, e.g. "hook-repo-folder"),
  "order": number (1-based, sequential),
  "type": "open_app" | "open_url" | "open_folder" | "switch_window" | "wait",
  "target": string (app name/path for open_app, URL for open_url, folder path for open_folder,
                     window title substring for switch_window, unused for wait),
  "durationSeconds": number (how long this shot stays on screen — typically 5-20),
  "note": string (what this shot is meant to show, for the presenter's reference when editing)
}

Use "switch_window" to return to an app that was already opened earlier in the list rather than
reopening it. Use "wait" for a shot where the presenter just talks over whatever is already on
screen. Keep the list tight — usually 5-12 shots covering hook, problem, build, payoff, and CTA.`

async function planShots({ topic, beats, references, anthropicKey }) {
  const client = new Anthropic({ apiKey: anthropicKey })

  const referenceLines = (references || [])
    .filter(Boolean)
    .map((r) => `- ${r}`)
    .join('\n')

  const userPrompt = `Topic / tool being demoed: ${topic}

Narrative beats:
- Hook: ${beats.hook || '(none given)'}
- Problem: ${beats.problem || '(none given)'}
- Build: ${beats.build || '(none given)'}
- Payoff: ${beats.payoff || '(none given)'}
- CTA: ${beats.cta || '(none given)'}

${referenceLines ? `Known reference URLs/folders to weave in where relevant:\n${referenceLines}` : ''}`

  const response = await client.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')

  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('Claude did not return a recognizable shot list')

  const shots = JSON.parse(jsonMatch[0])
  return shots.map((s, i) => ({ ...s, order: i + 1 }))
}

module.exports = { planShots }
