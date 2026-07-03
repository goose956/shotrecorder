const OBSWebSocket = require('obs-websocket-js').default

let obs = null
let connected = false

async function connect({ host, port, password }) {
  if (obs) {
    try { await obs.disconnect() } catch {}
  }
  obs = new OBSWebSocket()
  obs.on('ConnectionClosed', () => { connected = false })
  await obs.connect(`ws://${host}:${port}`, password || undefined)
  connected = true
  return obs
}

async function testConnection(config) {
  try {
    await connect(config)
    const { obsVersion } = await obs.call('GetVersion')
    return { connected: true, obsVersion }
  } catch (err) {
    return { connected: false, error: err.message }
  }
}

async function startRecord() {
  await obs.call('StartRecord')
}

async function stopRecord() {
  const { outputPath } = await obs.call('StopRecord')
  return outputPath
}

function isConnected() {
  return connected
}

module.exports = { connect, testConnection, startRecord, stopRecord, isConnected }
