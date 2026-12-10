#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = process.cwd();
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if ([".git","node_modules"].includes(entry.name)) continue;
    const full=path.join(dir,entry.name);
    if(entry.isDirectory()) walk(full);
    else if(entry.isFile() && entry.name.toLowerCase().endsWith(".html")) htmlFiles.push(full);
  }
}
walk(root);
const errors=[];
const warnings=[];
const idsByFile=new Map();
function rel(file){return path.relative(root,file).split(path.sep).join("/");}
function resolveLocal(from,value){
  const clean=value.split("#")[0].split("?")[0];
  if(!clean) return from;
  let target=clean.startsWith("/")?path.join(root,clean.slice(1)):path.resolve(path.dirname(from),clean);
  if(fs.existsSync(target) && fs.statSync(target).isDirectory()) target=path.join(target,"index.html");
  return target;
}
for(const file of htmlFiles){
  const source=fs.readFileSync(file,"utf8");
  const ids=[...source.matchAll(/\\bid\\s*=\\s*["']([^"']+)["']/gi)].map(m=>m[1]);
  const seen=new Set();
  for(const id of ids){if(seen.has(id)) errors.push(rel(file)+": duplicate id '"+id+"'"); seen.add(id);}
  idsByFile.set(path.resolve(file),seen);
}
for(const file of htmlFiles){
  const source=fs.readFileSync(file,"utf8");
  for(const m of source.matchAll(/\\b(?:href|src)\\s*=\\s*["']([^"']+)["']/gi)){
    const value=m[1].trim();
    if(!value || /^(?:https?:|mailto:|tel:|data:|javascript:|\\/\\/)/i.test(value)) continue;
    const target=resolveLocal(file,value);
    if(!fs.existsSync(target)){errors.push(rel(file)+": missing local reference '"+value+"'");continue;}
    const hash=value.split("#")[1];
    if(hash && target.toLowerCase().endsWith(".html")){
      const targetIds=idsByFile.get(path.resolve(target));
      if(targetIds && !targetIds.has(decodeURIComponent(hash))) warnings.push(rel(file)+": anchor may be missing '"+value+"'");
    }
  }
  for(const m of source.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)){
    if(/\\bsrc\\s*=/.test(m[1]) || !m[2].trim()) continue;
    try{new vm.Script(m[2],{filename:rel(file)+" inline script"});}
    catch(error){errors.push(rel(file)+": inline JavaScript syntax error: "+error.message);}
  }
}
const jsFiles=[];
function walkJs(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if([".git","node_modules"].includes(e.name))continue;const f=path.join(dir,e.name);if(e.isDirectory())walkJs(f);else if(e.isFile()&&e.name.endsWith(".js"))jsFiles.push(f);}}
walkJs(root);
for(const file of jsFiles){try{new vm.Script(fs.readFileSync(file,"utf8"),{filename:rel(file)});}catch(error){errors.push(rel(file)+": JavaScript syntax error: "+error.message);}}
const summary={htmlFiles:htmlFiles.length,jsFiles:jsFiles.length,errors:errors.length,warnings:warnings.length};
console.log(JSON.stringify(summary,null,2));
for(const e of errors) console.error("ERROR "+e);
for(const w of warnings) console.warn("WARN "+w);
if(errors.length) process.exit(1);
