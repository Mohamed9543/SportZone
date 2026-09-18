const { getDefaultConfig } = require('expo/metro-config');
const { spawn } = require('child_process');
const path = require('path');
const net = require('net');

const config = getDefaultConfig(__dirname);

// Le site (ancien design, Vite) vit dans ./web : Metro ne doit ni l'indexer ni le bundler.
const escaped = path.join(__dirname, 'web').replace(/[/\\]/g, '[/\\\\]');
config.resolver.blockList = [new RegExp(`^${escaped}[/\\\\].*`)];

// `npx expo start` démarre aussi le serveur Vite du site (port 5173), une seule fois.
// Désactivable avec SKIP_WEB=1 (ex : si vous lancez `npm run dev` vous-même dans ./web).
const WEB_PORT = 5173;

const startWeb = () => {
  if (process.env.SKIP_WEB === '1' || global.__sportzoneWebStarted) return;
  global.__sportzoneWebStarted = true;

  const probe = net.connect(WEB_PORT, '127.0.0.1');
  probe.once('connect', () => {
    probe.destroy(); // déjà lancé
  });
  probe.once('error', () => {
    const child = spawn('npm', ['run', 'dev'], { cwd: path.join(__dirname, 'web'), stdio: 'inherit', shell: true });
    const stop = () => child.pid && spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { shell: true });
    process.on('exit', stop);
    process.on('SIGINT', () => { stop(); process.exit(); });
  });
};

startWeb();

module.exports = config;
