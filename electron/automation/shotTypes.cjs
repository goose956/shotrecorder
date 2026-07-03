const { shell } = require('electron')
const { exec } = require('child_process')
const { windowManager } = require('@nut-tree-fork/nut-js')

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Each handler performs the shot's action and resolves once it's done.
// The executor waits `durationSeconds` on top of this so the action is on
// screen long enough to be a usable clip.
const shotTypes = {
  async open_app(target) {
    // Best-effort: works for exe names on PATH, full paths, and Start Menu app names.
    exec(`start "" "${target}"`, { windowsHide: true })
    await delay(500)
  },

  async open_url(target) {
    await shell.openExternal(target)
  },

  async open_folder(target) {
    const err = await shell.openPath(target)
    if (err) throw new Error(err)
  },

  async switch_window(target) {
    const windows = await windowManager.getWindows()
    const match = await findWindowByTitle(windows, target)
    if (!match) throw new Error(`No open window found matching "${target}"`)
    await match.focus()
  },

  async wait() {
    // No-op — the executor's post-action delay is the entire point of this shot.
  },
}

async function findWindowByTitle(windows, target) {
  const needle = target.toLowerCase()
  for (const win of windows) {
    const title = (await win.getTitle()).toLowerCase()
    if (title.includes(needle)) return win
  }
  return null
}

module.exports = { shotTypes, delay }
