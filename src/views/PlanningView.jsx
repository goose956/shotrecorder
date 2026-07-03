import { useState } from 'react'
import { Plus, X, Loader2, Sparkles } from 'lucide-react'

const BEAT_FIELDS = [
  { key: 'hook', label: 'Hook', placeholder: 'What grabs attention in the first few seconds?' },
  { key: 'problem', label: 'Problem', placeholder: 'What problem does this tool solve?' },
  { key: 'build', label: 'Build', placeholder: 'What are you actually building/demoing?' },
  { key: 'payoff', label: 'Payoff', placeholder: 'What does the finished result look like?' },
  { key: 'cta', label: 'CTA', placeholder: 'Subscribe, grab the source code, etc.' },
]

export default function PlanningView({ settings, onShotsGenerated }) {
  const [topic, setTopic] = useState('')
  const [beats, setBeats] = useState({ hook: '', problem: '', build: '', payoff: '', cta: '' })
  const [references, setReferences] = useState([''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function updateReference(i, value) {
    const next = [...references]
    next[i] = value
    setReferences(next)
  }

  async function generate() {
    setError(null)
    if (!settings.anthropicKey) { setError('Add your Anthropic API key in Settings first.'); return }
    setLoading(true)
    try {
      const shots = await window.api.generateShotList({
        topic,
        beats,
        references: references.filter((r) => r.trim()),
        anthropicKey: settings.anthropicKey,
      })
      onShotsGenerated(shots)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 flex flex-col gap-5">
      <div>
        <h1 className="text-lg font-semibold text-slate-100">Plan a shot list</h1>
        <p className="text-sm text-slate-500">Describe the video. Claude will suggest a varied shot list — nothing records until you approve it.</p>
      </div>

      <label className="flex flex-col gap-1 text-xs text-slate-400">
        Topic / tool being demoed
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Shot Recorder — automating YouTube tutorial footage"
          className="bg-[#12141f] border border-[#232739] rounded px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
        />
      </label>

      <div className="grid grid-cols-1 gap-3">
        {BEAT_FIELDS.map(({ key, label, placeholder }) => (
          <label key={key} className="flex flex-col gap-1 text-xs text-slate-400">
            {label}
            <textarea
              rows={2}
              value={beats[key]}
              onChange={(e) => setBeats({ ...beats, [key]: e.target.value })}
              placeholder={placeholder}
              className="bg-[#12141f] border border-[#232739] rounded px-3 py-2 text-slate-100 text-sm resize-none focus:outline-none focus:border-indigo-500"
            />
          </label>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs text-slate-400">Reference URLs / folders (optional)</span>
        {references.map((ref, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={ref}
              onChange={(e) => updateReference(i, e.target.value)}
              placeholder="https://... or C:\path\to\folder"
              className="flex-1 bg-[#12141f] border border-[#232739] rounded px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => setReferences(references.filter((_, idx) => idx !== i))}
              className="text-slate-500 hover:text-red-400 px-2"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        <button
          onClick={() => setReferences([...references, ''])}
          className="self-start flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
        >
          <Plus size={14} /> Add reference
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <button
        onClick={generate}
        disabled={loading || !topic.trim()}
        className="self-start flex items-center gap-2 px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? 'Generating shot list…' : 'Generate shot list'}
      </button>
    </div>
  )
}
