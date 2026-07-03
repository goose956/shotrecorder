import { ArrowUp, ArrowDown, Trash2, Plus, ArrowLeft, Play } from 'lucide-react'

const SHOT_TYPES = ['open_app', 'open_url', 'open_folder', 'switch_window', 'wait']

export default function ReviewView({ shots, setShots, onBack, onApprove }) {
  function updateShot(i, patch) {
    const next = shots.map((s, idx) => (idx === i ? { ...s, ...patch } : s))
    setShots(renumber(next))
  }

  function move(i, dir) {
    const j = i + dir
    if (j < 0 || j >= shots.length) return
    const next = [...shots]
    ;[next[i], next[j]] = [next[j], next[i]]
    setShots(renumber(next))
  }

  function remove(i) {
    setShots(renumber(shots.filter((_, idx) => idx !== i)))
  }

  function addShot() {
    setShots(renumber([...shots, { id: `shot-${Date.now()}`, type: 'wait', target: '', durationSeconds: 8, note: '' }]))
  }

  return (
    <div className="max-w-5xl mx-auto p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-100">Review shot list</h1>
          <p className="text-sm text-slate-500">Reorder, edit, delete, or add shots. Nothing records until you approve.</p>
        </div>
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-100">
          <ArrowLeft size={14} /> Back to plan
        </button>
      </div>

      <div className="border border-[#232739] rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#12141f] text-slate-500 text-xs uppercase tracking-wide">
              <th className="text-left px-3 py-2 w-12">#</th>
              <th className="text-left px-3 py-2 w-36">Type</th>
              <th className="text-left px-3 py-2">Target</th>
              <th className="text-left px-3 py-2 w-24">Seconds</th>
              <th className="text-left px-3 py-2">Note</th>
              <th className="w-24"></th>
            </tr>
          </thead>
          <tbody>
            {shots.map((shot, i) => (
              <tr key={shot.id || i} className="border-t border-[#1c1f2c]">
                <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                <td className="px-2 py-2">
                  <select
                    value={shot.type}
                    onChange={(e) => updateShot(i, { type: e.target.value })}
                    className="w-full bg-[#0a0a0f] border border-[#232739] rounded px-2 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    {SHOT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </td>
                <td className="px-2 py-2">
                  <input
                    value={shot.target || ''}
                    onChange={(e) => updateShot(i, { target: e.target.value })}
                    disabled={shot.type === 'wait'}
                    placeholder={shot.type === 'wait' ? '—' : 'app / URL / folder / window title'}
                    className="w-full bg-[#0a0a0f] border border-[#232739] rounded px-2 py-1.5 text-slate-100 text-xs disabled:opacity-40 focus:outline-none focus:border-indigo-500"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min={1}
                    value={shot.durationSeconds}
                    onChange={(e) => updateShot(i, { durationSeconds: Number(e.target.value) })}
                    className="w-full bg-[#0a0a0f] border border-[#232739] rounded px-2 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    value={shot.note || ''}
                    onChange={(e) => updateShot(i, { note: e.target.value })}
                    placeholder="what this shot shows"
                    className="w-full bg-[#0a0a0f] border border-[#232739] rounded px-2 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center gap-1 justify-end">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="text-slate-500 hover:text-slate-100 disabled:opacity-30"><ArrowUp size={14} /></button>
                    <button onClick={() => move(i, 1)} disabled={i === shots.length - 1} className="text-slate-500 hover:text-slate-100 disabled:opacity-30"><ArrowDown size={14} /></button>
                    <button onClick={() => remove(i)} className="text-slate-500 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button onClick={addShot} className="self-start flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300">
        <Plus size={14} /> Add shot
      </button>

      <div className="flex justify-end">
        <button
          onClick={onApprove}
          disabled={shots.length === 0}
          className="flex items-center gap-2 px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm"
        >
          <Play size={16} /> Approve &amp; start recording
        </button>
      </div>
    </div>
  )
}

function renumber(list) {
  return list.map((s, i) => ({ ...s, order: i + 1 }))
}
