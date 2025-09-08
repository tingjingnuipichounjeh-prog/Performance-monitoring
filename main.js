const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');

let mainWindow;
let startTime = Date.now();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, 'icon.png')
  });

  mainWindow.loadFile('index.html');
  
  // Send initial system information
  sendSystemInfo();
}

// Get CPU model information
function getCpuModel() {
  const cpus = os.cpus();
  if (cpus && cpus.length > 0) {
    return cpus[0].model.trim();
  }
  return 'Unknown CPU';
}

// Get number of processes (Windows implementation)
function getProcessCount(callback) {
  try {
    if (process.platform === 'win32') {
      exec('tasklist /FO CSV /NH', (error, stdout, stderr) => {
        if (error) {
          console.error(`Error getting process count: ${error}`);
          callback(0);
          return;
        }
        try {
          // Count lines in the output (each line is a process)
          const count = stdout.split('\n').filter(line => line.trim().length > 0).length;
          callback(count);
        } catch (parseError) {
          console.error(`Error parsing process count: ${parseError}`);
          callback(0);
        }
      });
    } else if (process.platform === 'darwin' || process.platform === 'linux') {
      exec('ps -e | wc -l', (error, stdout, stderr) => {
        if (error) {
          console.error(`Error getting process count: ${error}`);
          callback(0);
          return;
        }
        try {
          const count = parseInt(stdout.trim(), 10) - 1; // Subtract header line
          callback(isNaN(count) ? 0 : count);
        } catch (parseError) {
          console.error(`Error parsing process count: ${parseError}`);
          callback(0);
        }
      });
    } else {
      callback(0);
    }
  } catch (error) {
    console.error(`Unexpected error in getProcessCount: ${error}`);
    callback(0);
  }
}

// Send static system information that doesn't change
function sendSystemInfo() {
  try {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    
    const systemInfo = {
      os: `${os.type()} ${os.release()}`,
      hostname: os.hostname(),
      arch: os.arch(),
      cpuModel: getCpuModel(),
      cpuCores: os.cpus().length
    };
    
    mainWindow.webContents.send('system-stats', systemInfo);
  } catch (error) {
    console.error('Error sending system info:', error);
  }
}

app.whenReady().then(() => {
  createWindow();

  // Start sending system stats every 1 second
  const statsInterval = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    
    const cpuUsage = os.loadavg()[0] * 100 / os.cpus().length; // Normalize to percentage
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const memoryUsage = ((totalMem - freeMem) / totalMem) * 100;
    const uptime = Math.floor((Date.now() - startTime) / 1000); // App uptime in seconds
    
    // Get process count asynchronously
    getProcessCount((processCount) => {
      // Check again if window still exists before sending message
      if (!mainWindow || mainWindow.isDestroyed()) return;
      
      const stats = {
        cpuUsage,
        memoryUsage,
        totalMemory: totalMem,
        freeMemory: freeMem,
        uptime,
        processes: processCount,
        cpuCores: os.cpus().length
      };
      
      try {
        mainWindow.webContents.send('system-stats', stats);
      } catch (error) {
        console.error('Error sending stats:', error);
      }
    });
  }, 1000);
  
  // Clear interval when app is about to quit
  app.on('before-quit', () => {
    clearInterval(statsInterval);
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Handle errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

