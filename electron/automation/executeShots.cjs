const fs = require('fs')
const path = require('path')
const obs = require('./obs.cjs')
const { shotTypes, delay } = require('./shotTypes.cjs')

const COUNTDOWN_SECONDS = 3

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40) || 'shot'
}

// Returns a controller with `run()` and `abort()`. Progress is reported via onProgress.
function createExecution({ shots, outputFolder, onProgress }) {
  let aborted = false

  async function run() {
    fs.mkdirSync(outputFolder, { recursive: true })
    const manifest = []

    for (const shot of shots) {
      if (aborted) break

      const handler = shotTypes[shot.type]
      if (!handler) {
        onProgress({ shotId: shot.id, status: 'error', message: `Unknown shot type "${shot.type}"` })
        break
      }

      onProgress({ shotId: shot.id, status: 'countdown', message: `Get ready: ${shot.note || shot.type}` })
      for (let s = COUNTDOWN_SECONDS; s > 0 && !aborted; s--) {
        onProgress({ shotId: shot.id, status: 'countdown', secondsLeft: s })
        await delay(1000)
      }
      if (aborted) break

      const paddedOrder = String(shot.order).padStart(2, '0')
      const filename = `${paddedOrder}-${slugify(shot.id || shot.note || shot.type)}.mp4`

      try {
        onProgress({ shotId: shot.id, status: 'recording', message: 'Recording started' })
        await obs.startRecord()

        await handler(shot.target)
        await delay(Math.max(shot.durationSeconds, 1) * 1000)

        const recordedPath = await obs.stopRecord()
        await waitForFile(recordedPath)
        const destPath = path.join(outputFolder, filename)
        fs.renameSync(recordedPath, destPath)

        manifest.push({ ...shot, filename })
        onProgress({ shotId: shot.id, status: 'done', message: `Saved ${filename}` })
      } catch (err) {
        onProgress({ shotId: shot.id, status: 'error', message: err.message })
        break
      }
    }

    fs.writeFileSync(path.join(outputFolder, 'manifest.json'), JSON.stringify(manifest, null, 2))
    onProgress({ status: aborted ? 'aborted' : 'complete', outputFolder })
  }

  function abort() {
    aborted = true
  }

  return { run, abort }
}

// OBS writes the file asynchronously after StopRecord resolves; poll briefly until it exists.
async function waitForFile(filePath, timeoutMs = 5000) {
  const start = Date.now()
  while (!fs.existsSync(filePath)) {
    if (Date.now() - start > timeoutMs) throw new Error(`Recorded file never appeared: ${filePath}`)
    await delay(100)
  }
}

module.exports = { createExecution }
