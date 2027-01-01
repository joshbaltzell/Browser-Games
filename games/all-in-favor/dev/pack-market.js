#!/usr/bin/env node
// Build just the neighborhood experiment. Leave the Four Saturdays entry and ZIP alone.
'use strict';
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const game = path.join(__dirname,'..');
const dist = path.resolve(game,'../../dist');
const output = path.join(dist,'common-hours-market');
const files = [
  'market.html','market.css','sim.js','market-model.js','market.js',
  'assets/miniatures.webp','assets/market-people.webp','assets/market-street.webp'
];
const target = file => file === 'market.html' ? 'index.html' : file;
const linked = [
  ...fs.readFileSync(path.join(game,'market.html'),'utf8').matchAll(/(?:src|href)="([^"]+)"/g),
  ...fs.readFileSync(path.join(game,'market.css'),'utf8').matchAll(/url\(([^)]+)\)/g)
];
for (const [,reference] of linked) {
  if (!files.includes(reference)) throw new Error('Missing package input '+reference);
}
fs.mkdirSync(path.join(output,'assets'),{recursive:true});
for (const file of files) fs.copyFileSync(path.join(game,file),path.join(output,target(file)));
const archive = output+'.zip';
const temp = output+'.'+process.pid+'.zip';
execFileSync('zip',['-q','-X',temp,...files.map(target)],{cwd:output});
execFileSync('unzip',['-tq',temp]);
fs.renameSync(temp,archive);
console.log('Packed '+files.length+' files into '+archive);
