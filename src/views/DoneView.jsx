import { FolderOpen, RotateCcw, CheckCircle2 } from 'lucide-react'

export default function DoneView({ outputFolder, onNewRun }) {
  return (
    <div className="max-w-md mx-auto p-6 flex flex-col items-center gap-4 text-center mt-16">
      <CheckCircle2 size={40} className="text-emerald-400" />
      <h1 className="text-lg font-semibold text-slate-100">Run finished</h1>
      <p className="text-sm text-slate-500 break-all">{outputFolder}</p>

      <div className="flex gap-2 mt-2">
        <button
          onClick={() => window.api.openPath(outputFolder)}
          className="flex items-center gap-2 px-4 py-2 rounded bg-white/5 hover:bg-white/10 text-slate-200 text-sm"
        >
          <FolderOpen size={16} /> Open output folder
        </button>
        <button
          onClick={onNewRun}
          className="flex items-center gap-2 px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-sm"
        >
          <RotateCcw size={16} /> Plan another video
        </button>
      </div>
    </div>
  )
}
