import { useEffect, useRef, useState } from 'react'
import { Octagon, CircleDot, CheckCircle2, AlertTriangle, Timer } from 'lucide-react'

export default function ExecutionView({ shots, settings, onFinished }) {
  const [log, setLog] = useState([])
  const [countdown, setCountdown] = useState(null)
  const [currentShotId, setCurrentShotId] = useState(null)
  const startedRef = useRef(false)

  useEffect(() => {
    const unsubscribe = window.api.onExecutionProgress((payload) => {
      if (payload.status === 'countdown') {
        setCurrentShotId(payload.shotId)
        if (typeof payload.secondsLeft === 'number') setCountdown(payload.secondsLeft)
        return
      }
      setCountdown(null)
      if (payload.shotId) setCurrentShotId(payload.shotId)

      if (payload.status === 'complete' || payload.status === 'aborted') {
        setLog((prev) => [...prev, { status: payload.status, message: `Run ${payload.status}` }])
        onFinished(payload.outputFolder ?? settings.outputFolder)
        return
      }

      setLog((prev) => [...prev, payload])
    })
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    window.api.startExecution({
      shots,
      outputFolder: settings.outputFolder,
      obsConfig: { host: settings.obsHost, port: Number(settings.obsPort), password: settings.obsPassword },
    })
  }, [shots, settings])

  const currentShot = shots.find((s) => s.id === currentShotId)

  return (
    <div className="max-w-2xl mx-auto p-6 flex flex-col gap-5 h-full">
      <div>
        <h1 className="text-lg font-semibold text-slate-100">Recording in progress</h1>
        <p className="text-sm text-slate-500">The Shot Recorder window will minimize itself while OBS is recording.</p>
      </div>

      {countdown !== null && (
        <div className="flex flex-col items-center justify-center gap-2 bg-[#12141f] border border-[#232739] rounded-lg py-8">
          <Timer size={28} className="text-indigo-400" />
          <div className="text-4xl font-bold text-slate-100">{countdown}</div>
          <p className="text-xs text-slate-500">{currentShot?.note || 'Get ready…'}</p>
        </div>
      )}

      <button
        onClick={() => window.api.abortExecution()}
        className="self-start flex items-center gap-2 px-4 py-2 rounded bg-red-600 hover:bg-red-500 text-white text-sm"
      >
        <Octagon size={16} /> Abort (or press Ctrl+Shift+Esc)
      </button>

      <div className="flex-1 overflow-y-auto border border-[#232739] rounded-lg divide-y divide-[#1c1f2c]">
        {log.length === 0 && (
          <p className="p-4 text-xs text-slate-500">Waiting for the first shot…</p>
        )}
        {log.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-2 text-xs">
            <StatusIcon status={entry.status} />
            <span className="text-slate-300">{entry.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatusIcon({ status }) {
  if (status === 'recording') return <CircleDot size={14} className="text-red-400 animate-pulse" />
  if (status === 'done') return <CheckCircle2 size={14} className="text-emerald-400" />
  if (status === 'error') return <AlertTriangle size={14} className="text-amber-400" />
  return <CircleDot size={14} className="text-slate-500" />
}
