(function () {
  'use strict'

  const statusDot = document.getElementById('status-dot')
  const statusLabel = document.getElementById('status-label')
  const statusDevice = document.getElementById('status-device')
  const statusTransport = document.getElementById('status-transport')
  const statusBar = document.getElementById('status-bar')
  const btnDisable = document.getElementById('btn-disable')
  const btnRestore = document.getElementById('btn-restore')
  const btnMinimize = document.getElementById('btn-minimize')
  const btnClose = document.getElementById('btn-close')
  const logConsole = document.getElementById('log-console')
  const footerAdbStatus = document.getElementById('footer-adb-status')

  let currentState = 'disconnected'
  let isRunning = false
  let pollTimer = null

  const GOS_PACKAGES = [
    { name: 'Game Tools', pkg: 'com.samsung.android.game.gametools' },
    { name: 'Game Launcher', pkg: 'com.samsung.android.game.gamehome' },
    { name: 'Game Optimization Service (GOS)', pkg: 'com.samsung.android.game.gos' }
  ]

  function setStatus(state, label, device, transport) {
    currentState = state
    statusLabel.textContent = label

    statusDot.className = 'status-dot'
    switch (state) {
      case 'disconnected':
        statusDot.classList.add('dot-muted')
        statusBar.style.borderColor = ''
        break
      case 'connecting':
        statusDot.classList.add('dot-warning', 'dot-pulse')
        statusBar.style.borderColor = ''
        break
      case 'connected':
        statusDot.classList.add('dot-success')
        statusBar.style.borderColor = 'var(--success)'
        break
      case 'error':
        statusDot.classList.add('dot-error')
        statusBar.style.borderColor = 'var(--error)'
        break
    }

    if (device) {
      statusDevice.textContent = device
      statusDevice.classList.remove('hidden')
    } else {
      statusDevice.classList.add('hidden')
    }

    if (transport) {
      statusTransport.textContent = transport === 'tcp' ? 'Wi-Fi' : 'USB'
      statusTransport.className = transport === 'tcp' ? 'transport-tcp' : 'transport-usb'
      statusTransport.classList.remove('hidden')
    } else {
      statusTransport.classList.add('hidden')
    }

    updateButtons()
  }

  function updateButtons() {
    if (isRunning) {
      btnDisable.disabled = true
      btnRestore.disabled = true
      return
    }
    const ready = currentState === 'connected'
    btnDisable.disabled = !ready
    btnRestore.disabled = !ready
  }

  function setButtonLoading(button, loading) {
    if (loading) {
      button.classList.add('loading')
      button.querySelector('.btn-label').setAttribute('aria-hidden', 'true')
      button.querySelector('.btn-progress').classList.remove('hidden')
      button.querySelector('.btn-progress').removeAttribute('aria-hidden')
    } else {
      button.classList.remove('loading')
      button.querySelector('.btn-label').removeAttribute('aria-hidden')
      button.querySelector('.btn-progress').classList.add('hidden')
      button.querySelector('.btn-progress').setAttribute('aria-hidden', 'true')
    }
  }

  function addLog(text, type) {
    const line = document.createElement('div')
    line.className = 'log-line'

    const prefix = document.createElement('span')
    prefix.className = 'log-prefix'

    const content = document.createElement('span')
    content.className = 'log-text'
    content.textContent = text

    switch (type) {
      case 'command':
        line.classList.add('log-command')
        prefix.textContent = '$'
        break
      case 'success':
        line.classList.add('log-success')
        prefix.textContent = '\u25b6'
        break
      case 'error':
        line.classList.add('log-error')
        prefix.textContent = '\u2715'
        break
      case 'warning':
        line.classList.add('log-warning')
        prefix.textContent = '!'
        break
      case 'info':
        line.classList.add('log-info')
        prefix.textContent = '\u25cf'
        break
      case 'highlight':
        line.classList.add('log-success', 'log-highlight')
        prefix.textContent = '\u2714'
        break
      default:
        line.classList.add('log-muted')
        break
    }

    line.appendChild(prefix)
    line.appendChild(content)
    logConsole.appendChild(line)
    logConsole.scrollTop = logConsole.scrollHeight
  }

  function addSeparator() {
    const line = document.createElement('div')
    line.className = 'log-line log-muted'
    line.style.padding = '2px 0'
    const span = document.createElement('span')
    span.className = 'log-text'
    span.textContent = '\u2500'.repeat(52)
    line.appendChild(span)
    logConsole.appendChild(line)
    logConsole.scrollTop = logConsole.scrollHeight
  }

  async function checkDevice() {
    const stateResult = await window.api.adbGetState()
    if (!stateResult.success) {
      setStatus('error', 'ADB error')
      return
    }

    const deviceTransport = stateResult.transport
    const deviceSerial = stateResult.serial

    switch (stateResult.state) {
      case 'connected': {
        const nameResult = await window.api.adbGetDeviceName(deviceSerial)
        const deviceName = nameResult.success ? nameResult.name : 'Samsung Device'
        const transportLabel = deviceTransport === 'tcp' ? ' (Wi-Fi)' : ' (USB)'
        setStatus('connected', 'Device connected', deviceName + transportLabel, deviceTransport)

        const transportName = deviceTransport === 'tcp' ? 'Wi-Fi' : 'USB'
        addLog('Device: ' + (deviceSerial || 'unknown') + ' (' + deviceName + ') [' + transportName + ']', 'info')

        if (pollTimer) {
          clearInterval(pollTimer)
          pollTimer = null
        }
        pollTimer = setInterval(pollDeviceState, 5000)
        break
      }
      case 'unauthorized':
        setStatus('error', 'Device unauthorized')
        break
      case 'offline':
        setStatus('disconnected', 'Device offline')
        break
      default:
        setStatus('disconnected', 'Waiting for device')
        break
    }
  }

  async function pollDeviceState() {
    const stateResult = await window.api.adbGetState()
    if (stateResult.success && stateResult.state !== 'connected') {
      clearInterval(pollTimer)
      pollTimer = null
      setStatus('disconnected', 'Device disconnected')
      addLog('Device disconnected', 'warning')
      updateButtons()
      startPolling(3000)
    }
  }

  function startPolling(interval) {
    if (pollTimer) clearInterval(pollTimer)
    pollTimer = setInterval(checkDevice, interval)
  }

  async function startAdbServer() {
    const result = await window.api.adbStartServer()
    if (result.success) {
      footerAdbStatus.textContent = 'ADB ready'
      footerAdbStatus.style.color = ''
    } else {
      footerAdbStatus.textContent = 'ADB unavailable'
      footerAdbStatus.style.color = 'var(--error)'
      addLog('ADB platform tools not found. Check the adb/ directory.', 'error')
      setStatus('error', 'ADB not found')
    }
  }

  async function runCommand(args, label) {
    addLog('adb ' + args, 'command')
    const result = await window.api.adbExec(args)
    if (result.success) {
      const stdout = result.stdout.trim()
      if (stdout) addLog(stdout, 'info')
      addLog(label + ' \u2713', 'success')
      return true
    } else {
      const msg = result.stderr.trim() || result.error || 'Unknown error'
      addLog(label + ' failed: ' + msg, 'error')
      return false
    }
  }

  async function disableGos() {
    if (isRunning) return
    isRunning = true
    setButtonLoading(btnDisable, true)
    updateButtons()
    addSeparator()
    addLog('Starting GOS disable process...', 'info')

    const ok1 = await runCommand('shell pm disable-user ' + GOS_PACKAGES[0].pkg, GOS_PACKAGES[0].name)
    const ok2 = await runCommand('shell pm disable-user ' + GOS_PACKAGES[1].pkg, GOS_PACKAGES[1].name)
    const ok3 = await runCommand('shell pm disable-user ' + GOS_PACKAGES[2].pkg, GOS_PACKAGES[2].name)

    addSeparator()
    if (ok1 && ok2 && ok3) {
      addLog('GOS and Game Tools disabled successfully', 'highlight')
    } else {
      addLog('Some operations may have failed. Check output above.', 'warning')
    }

    setButtonLoading(btnDisable, false)
    isRunning = false
    updateButtons()
  }

  async function restoreGos() {
    if (isRunning) return
    isRunning = true
    setButtonLoading(btnRestore, true)
    updateButtons()
    addSeparator()
    addLog('Starting GOS restore process...', 'info')

    const ok1 = await runCommand('shell pm enable ' + GOS_PACKAGES[2].pkg, GOS_PACKAGES[2].name)
    const ok2 = await runCommand('shell pm enable ' + GOS_PACKAGES[1].pkg, GOS_PACKAGES[1].name)
    const ok3 = await runCommand('shell pm enable ' + GOS_PACKAGES[0].pkg, GOS_PACKAGES[0].name)

    addSeparator()
    if (ok1 && ok2 && ok3) {
      addLog('Device restored to default configuration', 'highlight')
    } else {
      addLog('Some operations may have failed. Check output above.', 'warning')
    }

    setButtonLoading(btnRestore, false)
    isRunning = false
    updateButtons()
  }

  btnDisable.addEventListener('click', disableGos)
  btnRestore.addEventListener('click', restoreGos)
  btnMinimize.addEventListener('click', () => window.api.windowMinimize())
  btnClose.addEventListener('click', () => window.api.windowClose())

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isRunning) {
      addLog('Operation cancelled by user', 'warning')
    }
    if (e.ctrlKey && e.key === 'l') {
      e.preventDefault()
      logConsole.innerHTML = ''
      addLog('Console cleared', 'muted')
    }
  })

  startAdbServer().then(() => {
    addLog('Scanning for ADB devices...', 'muted')
    checkDevice()
    if (currentState !== 'connected') {
      startPolling(3000)
    }
  })
})()
