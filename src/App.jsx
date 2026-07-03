import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, Film } from 'lucide-react'
import SettingsPanel from './views/SettingsPanel.jsx'
import PlanningView from './views/PlanningView.jsx'
import ReviewView from './views/ReviewView.jsx'
import ExecutionView from './views/ExecutionView.jsx'
import DoneView from './views/DoneView.jsx'

export default function App() {
  const [settings, setSettings] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [stage, setStage] = useState('plan') // plan | review | executing | done
  const [shots, setShots] = useState([])
  const [outputFolder, setOutputFolder] = useState(null)

  useEffect(() => {
    window.api.loadSettings().then((s) => {
      setSettings(s)
      if (!s.anthropicKey || !s.obsHost) setSettingsOpen(true)
    })
  }, [])

  if (!settings) return null

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-5 py-3 border-b border-[#1f2333] shrink-0">
        <div className="flex items-center gap-2 font-semibold text-slate-100">
          <Film size={18} className="text-indigo-400" />
          Shot Recorder
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-1.5 text-slate-400 hover:text-slate-100 text-xs px-2 py-1 rounded hover:bg-white/5"
        >
          <SettingsIcon size={14} /> Settings
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        {stage === 'plan' && (
          <PlanningView
            settings={settings}
            onShotsGenerated={(list) => { setShots(list); setStage('review') }}
          />
        )}
        {stage === 'review' && (
          <ReviewView
            shots={shots}
            setShots={setShots}
            onBack={() => setStage('plan')}
            onApprove={() => setStage('executing')}
          />
        )}
        {stage === 'executing' && (
          <ExecutionView
            shots={shots}
            settings={settings}
            onFinished={(folder) => { setOutputFolder(folder); setStage('done') }}
          />
        )}
        {stage === 'done' && (
          <DoneView
            outputFolder={outputFolder}
            onNewRun={() => { setShots([]); setStage('plan') }}
          />
        )}
      </main>

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onSave={(s) => { setSettings(s); setSettingsOpen(false) }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  )
}
