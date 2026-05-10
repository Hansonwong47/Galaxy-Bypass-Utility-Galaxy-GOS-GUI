const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  adbExec: (args) => ipcRenderer.invoke('adb:exec', args),
  adbSpawn: (args) => ipcRenderer.invoke('adb:spawn', args),
  adbGetPath: () => ipcRenderer.invoke('adb:get-path'),
  adbStartServer: () => ipcRenderer.invoke('adb:start-server'),
  adbGetState: () => ipcRenderer.invoke('adb:get-state'),
  adbGetDevices: () => ipcRenderer.invoke('adb:get-devices'),
  adbGetDeviceName: (serial) => ipcRenderer.invoke('adb:get-device-name', serial),
  adbGetSerial: (serial) => ipcRenderer.invoke('adb:get-serial', serial),
  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowClose: () => ipcRenderer.invoke('window:close'),
  onLog: (callback) => {
    ipcRenderer.on('log', (_event, line) => callback(line))
  }
})
