#!/usr/bin/env node

// Build to a single HTML file

const fs = require('node:fs');
const path = require('node:path');

function getFilePath(fileName) {
	return path.join(__dirname, './src', fileName);
}
function getFileContent(fileName) {
	return fs.readFileSync(getFilePath(fileName), { encoding: 'utf-8' });
}

/**
 * @param {string} content
 * @returns {string}
 */
function minify(content) {
	return (
		content
			// Remove line comments
			.replaceAll(/\t*\/\/[^\n]*\n?/g, '')
			// Remove block comments
			.replaceAll(/\t*\/\*[\s\S]*?\*\//gm, '')
			// Collapse multiple newlines
			.replaceAll(/\n+/g, '\n')
	);
}

const htmlContent = getFileContent('index.html');
const cssContent = getFileContent('style.css');
const jsContent = getFileContent('script.js');

const htmlOutput = htmlContent
	.replace(
		'<link rel="stylesheet" href="style.css" />',
		`<style>${minify(cssContent)}</style>`,
	)
	.replace(
		'<script src="script.js"></script>',
		`<script>${minify(jsContent)}</script>`,
	);

fs.writeFileSync(path.join(__dirname, './dist/index.html'), htmlOutput, {
	encoding: 'utf-8',
});
