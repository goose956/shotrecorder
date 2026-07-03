const { app, BrowserWindow, ipcMain, dialog, shell, globalShortcut } = require('electron')
const path = require('path')
const fs = require('fs')

const obs = require('./automation/obs.cjs')
const { planShots } = require('./automation/planShots.cjs')
const { createExecution } = require('./automation/executeShots.cjs')

const isDev = process.env.NODE_ENV === 'development'
const settingsPath = path.join(app.getPath('userData'), 'sr-settings.json')

let win = null
let currentExecution = null

// ── Persistence ─────────────────────────────────────────────────────────────

function loadSettings() {
  try {
    if (fs.existsSync(settingsPath)) return JSON.parse(fs.readFileSync(settingsPath, 'utf8'))
  } catch {}
  return {
    obsHost: 'localhost',
    obsPort: 4455,
    obsPassword: '',
    anthropicKey: '',
    outputFolder: path.join(app.getPath('videos'), 'ShotRecorder'),
  }
}
function saveSettings(s) {
  fs.writeFileSync(settingsPath, JSON.stringify(s, null, 2))
}

// ── Window ──────────────────────────────────────────────────────────────────

function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 820, minWidth: 900, minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Shot Recorder',
  })

  if (isDev) {
    win.loadURL('http://localhost:5175')
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  // Backup kill switch — automation is controlling the real mouse/keyboard, so an
  // in-window abort button alone isn't enough if focus has moved elsewhere.
  globalShortcut.register('Control+Shift+Escape', () => {
    if (currentExecution) currentExecution.abort()
  })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('will-quit', () => { globalShortcut.unregisterAll() })

// ── IPC: Settings ─────────────────────────────────────────────────────────

ipcMain.handle('settings:load', () => loadSettings())
ipcMain.handle('settings:save', (_e, s) => { saveSettings(s); return true })

// ── IPC: OBS ────────────────────────────────────────────────────────────────

ipcMain.handle('obs:testConnection', (_e, obsConfig) => obs.testConnection(obsConfig))

// ── IPC: Planning ─────────────────────────────────────────────────────────

ipcMain.handle('planning:generateShotList', (_e, params) => planShots(params))

// ── IPC: Execution ────────────────────────────────────────────────────────

ipcMain.handle('execution:start', async (_e, { shots, outputFolder, obsConfig }) => {
  if (currentExecution) throw new Error('A recording run is already in progress')

  await obs.connect(obsConfig)

  currentExecution = createExecution({
    shots,
    outputFolder,
    onProgress: (payload) => {
      win?.webContents.send('execution:progress', payload)
      if (payload.status === 'recording') win?.minimize()
      if (payload.status === 'complete' || payload.status === 'aborted' || payload.status === 'error') {
        win?.restore()
      }
    },
  })

  // Fire and forget — progress streams over IPC, result resolves the run itself.
  currentExecution.run().finally(() => { currentExecution = null })
  return true
})

ipcMain.handle('execution:abort', () => {
  currentExecution?.abort()
  return true
})

// ── IPC: Filesystem / shell helpers ──────────────────────────────────────

ipcMain.handle('dialog:pickFolder', async () => {
  const { filePaths, canceled } = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] })
  return canceled ? null : filePaths[0]
})

ipcMain.handle('shell:openPath', (_e, folderPath) => shell.openPath(folderPath))
ipcMain.handle('shell:openExternal', (_e, url) => shell.openExternal(url))
