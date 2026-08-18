const { execSync } = require('child_process');

const PORT = process.env.PORT || 3001;

function freePortWindows(port) {
  let output;
  try {
    output = execSync(`netstat -ano | findstr :${port}`).toString();
  } catch {
    return; // nada escuchando en el puerto
  }

  const pids = new Set();
  output.split('\n').forEach((line) => {
    const match = line.trim().match(/LISTENING\s+(\d+)\s*$/);
    if (match) pids.add(match[1]);
  });

  pids.forEach((pid) => {
    try {
      execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
      console.log(`[free-port] Liberado el puerto ${port} (PID ${pid})`);
    } catch {
      // el proceso ya no existe, seguimos
    }
  });
}

function freePortUnix(port) {
  let output;
  try {
    output = execSync(`lsof -ti:${port}`).toString().trim();
  } catch {
    return; // nada escuchando en el puerto
  }

  output
    .split('\n')
    .filter(Boolean)
    .forEach((pid) => {
      try {
        execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
        console.log(`[free-port] Liberado el puerto ${port} (PID ${pid})`);
      } catch {
        // el proceso ya no existe, seguimos
      }
    });
}

if (process.platform === 'win32') {
  freePortWindows(PORT);
} else {
  freePortUnix(PORT);
}
