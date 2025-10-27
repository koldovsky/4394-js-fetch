import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const CHAT_FILE = path.join(__dirname, 'chat.txt');
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Ensure chat.txt exists
if (!fs.existsSync(CHAT_FILE)) {
  fs.writeFileSync(CHAT_FILE, '');
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
};

// Function to get AI comment on a message
function getAIComment(userMessage, callback) {
  if (!OPENROUTER_API_KEY) {
    console.error('OPENROUTER_API_KEY not found in .env file');
    callback(null);
    return;
  }

  const postData = JSON.stringify({
    model: 'microsoft/mai-ds-r1:free',
    messages: [
      {
        role: 'user',
        content: `Please provide a brief, friendly comment or response to this chat message: "${userMessage}". Keep it short (1-2 sentences).`
      }
    ]
  });

  const options = {
    hostname: 'openrouter.ai',
    port: 443,
    path: '/api/v1/chat/completions',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'Stickerz Chat',
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (apiRes) => {
    let data = '';

    apiRes.on('data', (chunk) => {
      data += chunk;
    });

    apiRes.on('end', () => {
      try {
        const response = JSON.parse(data);
        if (response.choices && response.choices[0] && response.choices[0].message) {
          callback(response.choices[0].message.content.trim());
        } else {
          console.error('Unexpected API response format:', data);
          callback(null);
        }
      } catch (err) {
        console.error('Error parsing AI response:', err);
        callback(null);
      }
    });
  });

  req.on('error', (err) => {
    console.error('Error calling OpenRouter API:', err);
    callback(null);
  });

  req.write(postData);
  req.end();
}

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Chat API endpoints
  if (req.url === '/api/chat/messages' && req.method === 'GET') {
    fs.readFile(CHAT_FILE, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read messages' }));
        return;
      }
      const messages = data.trim() ? data.trim().split('\n') : [];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ messages }));
    });
    return;
  }

  if (req.url === '/api/chat/messages' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { message } = JSON.parse(body);
        if (!message || !message.trim()) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Message cannot be empty' }));
          return;
        }
        const timestamp = new Date().toISOString();
        const messageWithTime = `[${timestamp}] ${message.trim()}`;
        fs.appendFile(CHAT_FILE, messageWithTime + '\n', (err) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to save message' }));
            return;
          }
          
          // Get AI comment on the message
          getAIComment(message.trim(), (aiComment) => {
            if (aiComment) {
              const aiTimestamp = new Date().toISOString();
              const aiMessageWithTime = `[${aiTimestamp}] 🤖 AI: ${aiComment}`;
              fs.appendFile(CHAT_FILE, aiMessageWithTime + '\n', (err) => {
                if (err) {
                  console.error('Failed to save AI comment:', err);
                }
              });
            }
          });
          
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: messageWithTime }));
        });
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // Serve static files
  let filePath = '.' + req.url;
  if (filePath === './') {
    filePath = './index.html';
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1>', 'utf-8');
      } else {
        res.writeHead(500);
        res.end('Server Error: ' + err.code);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
