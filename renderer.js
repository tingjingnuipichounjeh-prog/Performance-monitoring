// renderer.js
// Theme management
let isDarkMode = false;
const themeToggle = document.getElementById('themeToggle');

function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle('dark-mode', isDarkMode);
  themeToggle.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  
  // Update chart colors based on theme
  updateChartTheme();
}

function updateChartTheme() {
  const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const textColor = isDarkMode ? '#f1f5f9' : '#334155';
  
  // Update CPU chart theme
  cpuChart.options.scales.x.grid.color = gridColor;
  cpuChart.options.scales.y.grid.color = gridColor;
  cpuChart.options.scales.x.ticks.color = textColor;
  cpuChart.options.scales.y.ticks.color = textColor;
  cpuChart.options.plugins.title.color = textColor;
  cpuChart.options.plugins.legend.labels.color = textColor;
  
  // Update Memory chart theme
  memoryChart.options.scales.x.grid.color = gridColor;
  memoryChart.options.scales.y.grid.color = gridColor;
  memoryChart.options.scales.x.ticks.color = textColor;
  memoryChart.options.scales.y.ticks.color = textColor;
  memoryChart.options.plugins.title.color = textColor;
  memoryChart.options.plugins.legend.labels.color = textColor;
  
  // Update charts
  cpuChart.update();
  memoryChart.update();
}

themeToggle.addEventListener('click', toggleTheme);

// Data management
const maxDataPoints = 60; // Default to 1 minute (60 data points at 1 second intervals)
let cpuData = Array(maxDataPoints).fill(0);
let memoryData = Array(maxDataPoints).fill(0);
let timeLabels = Array(maxDataPoints).fill('');
let systemInfo = {};

// Initialize CPU Chart with improved styling
const cpuCtx = document.getElementById('cpuChart').getContext('2d');
const cpuChart = new Chart(cpuCtx, {
  type: 'line',
  data: {
    labels: timeLabels,
    datasets: [{
      label: 'CPU Load (%)',
      data: cpuData,
      borderColor: 'rgb(37, 99, 235)',
      backgroundColor: 'rgba(37, 99, 235, 0.1)',
      borderWidth: 2,
      tension: 0.3,
      fill: true,
      pointRadius: 0,
      pointHoverRadius: 4
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: false,
        text: 'CPU Usage Over Time',
        color: '#334155'
      },
      legend: {
        display: true,
        position: 'top',
        labels: {
          boxWidth: 12,
          color: '#334155'
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        callbacks: {
          label: function(context) {
            return `CPU: ${context.parsed.y.toFixed(1)}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          display: true,
          color: '#334155',
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          color: '#334155',
          callback: function(value) {
            return value + '%';
          }
        }
      }
    },
    animation: {
      duration: 300
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  }
});

// Initialize Memory Chart with improved styling
const memoryCtx = document.getElementById('memoryChart').getContext('2d');
const memoryChart = new Chart(memoryCtx, {
  type: 'line',
  data: {
    labels: timeLabels,
    datasets: [{
      label: 'Memory Usage (%)',
      data: memoryData,
      borderColor: 'rgb(16, 185, 129)',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      borderWidth: 2,
      tension: 0.3,
      fill: true,
      pointRadius: 0,
      pointHoverRadius: 4
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: false,
        text: 'Memory Usage Over Time',
        color: '#334155'
      },
      legend: {
        display: true,
        position: 'top',
        labels: {
          boxWidth: 12,
          color: '#334155'
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        callbacks: {
          label: function(context) {
            return `Memory: ${context.parsed.y.toFixed(1)}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          display: true,
          color: '#334155',
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          color: '#334155',
          callback: function(value) {
            return value + '%';
          }
        }
      }
    },
    animation: {
      duration: 300
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  }
});

// Time range buttons functionality
const timeButtons = document.querySelectorAll('.chart-btn');
timeButtons.forEach(button => {
  button.addEventListener('click', function() {
    // Remove active class from all buttons
    timeButtons.forEach(btn => btn.classList.remove('active'));
    // Add active class to clicked button
    this.classList.add('active');
    
    // Set data points based on selected time range
    const timeRange = this.getAttribute('data-time');
    let newMaxDataPoints;
    
    switch(timeRange) {
      case '1m':
        newMaxDataPoints = 60; // 1 minute = 60 seconds
        break;
      case '5m':
        newMaxDataPoints = 300; // 5 minutes = 300 seconds
        break;
      case '15m':
        newMaxDataPoints = 900; // 15 minutes = 900 seconds
        break;
      default:
        newMaxDataPoints = 60;
    }
    
    // Resize data arrays if needed
    if (newMaxDataPoints > cpuData.length) {
      // Extend arrays with zeros
      cpuData = [...Array(newMaxDataPoints - cpuData.length).fill(0), ...cpuData];
      memoryData = [...Array(newMaxDataPoints - memoryData.length).fill(0), ...memoryData];
      timeLabels = [...Array(newMaxDataPoints - timeLabels.length).fill(''), ...timeLabels];
    } else if (newMaxDataPoints < cpuData.length) {
      // Truncate arrays
      cpuData = cpuData.slice(cpuData.length - newMaxDataPoints);
      memoryData = memoryData.slice(memoryData.length - newMaxDataPoints);
      timeLabels = timeLabels.slice(timeLabels.length - newMaxDataPoints);
    }
    
    // Update charts with new data
    cpuChart.data.labels = timeLabels;
    cpuChart.data.datasets[0].data = cpuData;
    memoryChart.data.labels = timeLabels;
    memoryChart.data.datasets[0].data = memoryData;
    
    cpuChart.update();
    memoryChart.update();
  });
});

// Format uptime from seconds to human-readable format
function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  return `${hours}h ${minutes}m`;
}

// Format bytes to human-readable format
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Update dashboard metrics
function updateMetrics(stats) {
  // Update CPU metrics
  document.getElementById('cpuValue').textContent = `${stats.cpuUsage.toFixed(1)}%`;
  document.getElementById('cpuCores').textContent = `Cores: ${stats.cpuCores || 'N/A'}`;
  
  // Update Memory metrics
  document.getElementById('memoryValue').textContent = `${stats.memoryUsage.toFixed(1)}%`;
  document.getElementById('memoryTotal').textContent = `Total: ${formatBytes(stats.totalMemory)}`;
  
  // Update Uptime
  if (stats.uptime) {
    document.getElementById('uptimeValue').textContent = formatUptime(stats.uptime);
  }
  
  // Update Process count
  if (stats.processes) {
    document.getElementById('processValue').textContent = stats.processes;
  }
  
  // Update System Info
  if (stats.os && !systemInfo.os) {
    document.getElementById('osInfo').textContent = stats.os;
    systemInfo.os = stats.os;
  }
  
  if (stats.hostname && !systemInfo.hostname) {
    document.getElementById('hostnameInfo').textContent = stats.hostname;
    systemInfo.hostname = stats.hostname;
  }
  
  if (stats.arch && !systemInfo.arch) {
    document.getElementById('archInfo').textContent = stats.arch;
    systemInfo.arch = stats.arch;
  }
  
  if (stats.cpuModel && !systemInfo.cpuModel) {
    document.getElementById('cpuModelInfo').textContent = stats.cpuModel;
    systemInfo.cpuModel = stats.cpuModel;
  }
}

// Generate timestamp for x-axis labels
function getTimeLabel() {
  const now = new Date();
  return now.getHours().toString().padStart(2, '0') + ':' + 
         now.getMinutes().toString().padStart(2, '0') + ':' + 
         now.getSeconds().toString().padStart(2, '0');
}

// Listen for system stats from the main process
window.electronAPI.onSystemStats((event, stats) => {
  // Add new data point
  const timeLabel = getTimeLabel();
  
  // Update data arrays
  cpuData.push(stats.cpuUsage);
  cpuData.shift();
  memoryData.push(stats.memoryUsage);
  memoryData.shift();
  timeLabels.push(timeLabel);
  timeLabels.shift();
  
  // Update charts
  cpuChart.data.labels = timeLabels;
  cpuChart.data.datasets[0].data = cpuData;
  memoryChart.data.labels = timeLabels;
  memoryChart.data.datasets[0].data = memoryData;
  
  cpuChart.update();
  memoryChart.update();
  
  // Update dashboard metrics
  updateMetrics(stats);
});

// Initialize theme based on system preference
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  toggleTheme();
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  if (event.matches !== isDarkMode) {
    toggleTheme();
  }
});


