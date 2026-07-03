const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (s) => ipcRenderer.invoke('settings:save', s),

  testObsConnection: (obsConfig) => ipcRenderer.invoke('obs:testConnection', obsConfig),

  generateShotList: (params) => ipcRenderer.invoke('planning:generateShotList', params),

  startExecution: (params) => ipcRenderer.invoke('execution:start', params),
  abortExecution: () => ipcRenderer.invoke('execution:abort'),
  onExecutionProgress: (callback) => {
    const handler = (_e, payload) => callback(payload)
    ipcRenderer.on('execution:progress', handler)
    return () => ipcRenderer.removeListener('execution:progress', handler)
  },

  pickFolder: () => ipcRenderer.invoke('dialog:pickFolder'),
  openPath: (folderPath) => ipcRenderer.invoke('shell:openPath', folderPath),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
})
