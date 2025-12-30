#!/usr/bin/env node

// Simple local dev server

const fs = require('node:fs');
const { createServer } = require('node:http');
const path = require('node:path');

const HOST = 'localhost';
const PORT = 3000;
const SERVER_ROOT = path.join(process.cwd(), './src');

const MIME_TYPES = {
	default: 'application/octet-stream',
	html: 'text/html; charset=UTF-8',
	js: 'text/javascript',
	css: 'text/css',
	png: 'image/png',
	jpg: 'image/jpeg',
	gif: 'image/gif',
	ico: 'image/x-icon',
	svg: 'image/svg+xml',
};

function getTimestamp() {
	return new Date().toISOString().split('T')[1].replace('Z', '');
}

async function findFile(url) {
	const paths = [SERVER_ROOT, url];
	if (url.endsWith('/')) {
		paths.push('index.html');
	}
	const filePath = path.join(...paths);
	const hasAccess = await fs.promises.access(filePath).then(
		() => true,
		() => false,
	);
	// Handle path traversal
	if (!hasAccess || !filePath.startsWith(SERVER_ROOT)) {
		return null;
	}
	const ext = path.extname(filePath).substring(1).toLowerCase();
	return { path: filePath, ext };
}

createServer(async (req, res) => {
	const file = await findFile(req.url);
	const statusCode = file ? 200 : 404;
	const mimeType = MIME_TYPES[file?.ext ?? 'default'];
	res.writeHead(statusCode, { 'Content-Type': mimeType });
	if (file) {
		fs.createReadStream(file.path).pipe(res);
	} else {
		res.end('');
	}
	console.log(`[${getTimestamp()}] ${req.method} ${req.url} ${statusCode}`);
}).listen(PORT, HOST, (error) => {
	if (error) {
		console.error(error);
	}
	console.log(`Server running at http://${HOST}:${PORT}/`);
});
