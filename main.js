const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { exec, spawn } = require('child_process')

let mainWindow
let adbPath

function getAdbPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'adb', 'adb.exe')
  }
  return path.join(__dirname, 'adb', 'adb.exe')
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 640,
    minWidth: 480,
    minHeight: 560,
    resizable: true,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#17161a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'))

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  }
}

ipcMain.handle('adb:exec', async (_event, args) => {
  return new Promise((resolve) => {
    const cmd = `"${adbPath}" ${args}`
    exec(cmd, { timeout: 30000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({ success: false, error: error.message, stderr, stdout })
      } else {
        resolve({ success: true, stdout, stderr })
      }
    })
  })
})

ipcMain.handle('adb:spawn', async (_event, args) => {
  return new Promise((resolve) => {
    const proc = spawn(adbPath, args, {
      windowsHide: true
    })

    let stdout = ''
    let stderr = ''

    proc.stdout.on('data', (data) => {
      stdout += data.toString()
    })

    proc.stderr.on('data', (data) => {
      stderr += data.toString()
    })

    proc.on('close', (code) => {
      resolve({ success: code === 0, code, stdout, stderr })
    })

    proc.on('error', (err) => {
      resolve({ success: false, error: err.message })
    })
  })
})

ipcMain.handle('adb:get-path', () => getAdbPath())

ipcMain.handle('window:minimize', () => mainWindow.minimize())
ipcMain.handle('window:close', () => mainWindow.close())

ipcMain.handle('adb:start-server', async () => {
  return new Promise((resolve) => {
    exec(`"${adbPath}" start-server`, { timeout: 10000 }, (error, stdout, stderr) => {
      if (error && !stdout.includes('started successfully')) {
        resolve({ success: false, error: error.message })
      } else {
        resolve({ success: true, stdout })
      }
    })
  })
})

ipcMain.handle('adb:get-devices', async () => {
  return new Promise((resolve) => {
    exec(`"${adbPath}" devices -l`, { timeout: 5000 }, (error, stdout) => {
      if (error) {
        resolve({ success: false, error: error.message, devices: [] })
        return
      }
      const lines = stdout.trim().split('\n').slice(1)
      const devices = []
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        const parts = trimmed.split(/\s+/)
        if (parts.length < 2) continue
        const serial = parts[0]
        const state = parts[1]
        let transport = 'unknown'
        for (let i = 2; i < parts.length; i++) {
          if (parts[i].startsWith('usb:')) {
            transport = 'usb'
            break
          } else if (parts[i].startsWith('product:')) {
            transport = serial.includes(':') ? 'tcp' : 'usb'
          }
        }
        if (transport === 'unknown') {
          transport = serial.includes(':') ? 'tcp' : 'usb'
        }
        if (state === 'device') {
          devices.push({ serial, state, transport })
        }
      }
      resolve({ success: true, devices })
    })
  })
})

ipcMain.handle('adb:get-state', async () => {
  return new Promise((resolve) => {
    exec(`"${adbPath}" devices -l`, { timeout: 5000 }, (error, stdout) => {
      if (error) {
        resolve({ success: false, state: 'error', transport: null, serial: null, error: error.message })
        return
      }
      const lines = stdout.trim().split('\n').slice(1)
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        const parts = trimmed.split(/\s+/)
        if (parts.length < 2) continue
        const serial = parts[0]
        const state = parts[1]
        let transport = serial.includes(':') ? 'tcp' : 'usb'
        for (let i = 2; i < parts.length; i++) {
          if (parts[i].startsWith('usb:')) {
            transport = 'usb'
            break
          }
        }
        if (state === 'device') {
          resolve({ success: true, state: 'connected', transport, serial })
          return
        }
        if (state === 'unauthorized') {
          resolve({ success: true, state: 'unauthorized', transport, serial })
          return
        }
        if (state === 'offline') {
          resolve({ success: true, state: 'offline', transport, serial })
          return
        }
      }
      resolve({ success: true, state: 'disconnected', transport: null, serial: null })
    })
  })
})

ipcMain.handle('adb:get-device-name', async (_event, serial) => {
  return new Promise((resolve) => {
    const serialFlag = serial ? `-s ${serial} ` : ''
    exec(`"${adbPath}" ${serialFlag}shell getprop ro.product.model`, { timeout: 5000 }, (error, stdout) => {
      if (error) {
        resolve({ success: false, error: error.message })
      } else {
        resolve({ success: true, name: stdout.trim() })
      }
    })
  })
})

ipcMain.handle('adb:get-serial', async (_event, serial) => {
  return new Promise((resolve) => {
    const serialFlag = serial ? `-s ${serial} ` : ''
    exec(`"${adbPath}" ${serialFlag}get-serialno`, { timeout: 5000 }, (error, stdout) => {
      if (error) {
        resolve({ success: false, error: error.message })
      } else {
        resolve({ success: true, serial: stdout.trim() })
      }
    })
  })
})

app.whenReady().then(() => {
  adbPath = getAdbPath()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  app.quit()
})
