import { createServer, preview } from 'vite';
import search from '../api/search.js';
import outlook from '../api/outlook.js';
import popular from '../api/popular.js';
import { credentials, supabaseStore } from './supabase.js';
import { memoryStore } from './memory.js';
import { send } from './common.js';

const args = process.argv;
const production = args.includes('--production');

// Set up the database
const config = credentials();

let db;

if (config) {
  db = supabaseStore(config);
} else {
  db = memoryStore();
}

// Handle API requests
function handleRequest(req, res) {
  req.db = db;

  const path = req.url.split('?')[0];

  if (path === '/search') return search(req, res);
  if (path === '/outlook') return outlook(req, res);
  if (path === '/popular') return popular(req, res);

  send(res, 404, { error: 'Unknown API path.' });
}

function addRoutes(server) {
  server.middlewares.use('/api', handleRequest);
}

// Get server settings
function getOption(name, fallback) {
  const index = args.indexOf(name);

  if (index === -1) {
    return fallback;
  }

  return args[index + 1] || fallback;
}

const host = getOption('--host', '127.0.0.1');
const port = Number(getOption('--port', process.env.PORT || 5173));

// Protect private files
const blockedFiles = [
  '.env*',
  '**/.env*',
  '**/.git/**',
  '**/server/**',
  '**/supabase/**'
];

const settings = {
  plugins: [{
    name: 'api',
    configureServer: addRoutes,
    configurePreviewServer: addRoutes
  }],
  server: {
    host,
    port,
    strictPort: true,
    fs: { deny: blockedFiles }
  },
  preview: {
    host,
    port,
    strictPort: true
  }
};

// Start the server
let server;

if (production) {
  server = await preview(settings);
} else {
  server = await createServer(settings);
  await server.listen();
}

if (config) {
  console.log('Connected to Supabase');
} else {
  console.log('Using temporary memory');
}

server.printUrls();