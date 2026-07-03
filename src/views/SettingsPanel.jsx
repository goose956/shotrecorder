import { useState } from 'react'
import { X, FolderOpen, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

export default function SettingsPanel({ settings, onSave, onClose }) {
  const [form, setForm] = useState(settings)
  const [testState, setTestState] = useState(null) // null | 'testing' | { connected, error }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function pickFolder() {
    const folder = await window.api.pickFolder()
    if (folder) setForm({ ...form, outputFolder: folder })
  }

  async function testConnection() {
    setTestState('testing')
    const result = await window.api.testObsConnection({
      host: form.obsHost, port: Number(form.obsPort), password: form.obsPassword,
    })
    setTestState(result)
  }

  async function save() {
    await window.api.saveSettings(form)
    onSave(form)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#12141f] border border-[#232739] rounded-lg w-[480px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#232739]">
          <h2 className="font-semibold text-slate-100">Settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-100"><X size={18} /></button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs uppercase tracking-wide text-slate-500">OBS WebSocket</h3>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Host" value={form.obsHost} onChange={set('obsHost')} className="col-span-2" />
              <Field label="Port" value={form.obsPort} onChange={set('obsPort')} type="number" />
            </div>
            <Field label="Password" value={form.obsPassword} onChange={set('obsPassword')} type="password" />
            <div className="flex items-center gap-2">
              <button
                onClick={testConnection}
                className="text-xs px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Test connection
              </button>
              {testState === 'testing' && <Loader2 size={16} className="animate-spin text-slate-400" />}
              {testState && testState !== 'testing' && testState.connected && (
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <CheckCircle2 size={14} /> Connected (OBS {testState.obsVersion})
                </span>
              )}
              {testState && testState !== 'testing' && !testState.connected && (
                <span className="flex items-center gap-1 text-xs text-red-400">
                  <XCircle size={14} /> {testState.error}
                </span>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs uppercase tracking-wide text-slate-500">Anthropic</h3>
            <Field label="API key" value={form.anthropicKey} onChange={set('anthropicKey')} type="password" />
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs uppercase tracking-wide text-slate-500">Output</h3>
            <div className="flex items-end gap-2">
              <Field label="Output folder" value={form.outputFolder} onChange={set('outputFolder')} className="flex-1" />
              <button
                onClick={pickFolder}
                className="h-[34px] px-3 rounded bg-white/5 hover:bg-white/10 text-slate-300 flex items-center gap-1.5 text-xs"
              >
                <FolderOpen size={14} /> Browse
              </button>
            </div>
          </section>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-[#232739]">
          <button onClick={onClose} className="text-xs px-3 py-1.5 rounded text-slate-400 hover:text-slate-100">Cancel</button>
          <button onClick={save} className="text-xs px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white">Save</button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', className = '' }) {
  return (
    <label className={`flex flex-col gap-1 text-xs text-slate-400 ${className}`}>
      {label}
      <input
        type={type}
        value={value ?? ''}
        onChange={onChange}
        className="bg-[#0a0a0f] border border-[#232739] rounded px-2.5 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
      />
    </label>
  )
}
