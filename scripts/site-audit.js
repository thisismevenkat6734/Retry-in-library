#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = process.cwd();
const htmlFiles = [];
const jsFiles = [];
const errors = [];
const warnings = [];
const requiredFiles = ["index.html", "manifest.json", "robots.txt", "sitemap.xml", "sw.js", "assets/js/app.js", "assets/icons/icon.svg", "assets/icons/icon-maskable.svg"];
const idsByFile = new Map();
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) {
      if (entry.name.toLowerCase().endsWith(".html")) htmlFiles.push(full);
      if (entry.name.endsWith(".js")) jsFiles.push(full);
    }
  }
}
function rel(file) { return path.relative(root, file).split(path.sep).join("/"); }
function resolveLocal(from, value) {
  const clean = value.split("#")[0].split("?")[0];
  if (!clean) return from;
  let target = clean.startsWith("/") ? path.join(root, clean.slice(1)) : path.resolve(path.dirname(from), clean);
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
  return target;
}
walk(root);
for (const required of requiredFiles) {
  if (!fs.existsSync(path.join(root, required))) errors.push("Missing required foundation file: " + required);
}
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const ids = [...source.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) errors.push(rel(file) + ": duplicate id '" + id + "'");
    seen.add(id);
  }
  idsByFile.set(path.resolve(file), seen);
}
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const value = match[1].trim();
    if (!value || /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(value)) continue;
    const target = resolveLocal(file, value);
    if (!fs.existsSync(target)) {
      errors.push(rel(file) + ": missing local reference '" + value + "'");
      continue;
    }
    const hash = value.split("#")[1];
    if (hash && target.toLowerCase().endsWith(".html")) {
      const targetIds = idsByFile.get(path.resolve(target));
      if (targetIds && !targetIds.has(decodeURIComponent(hash))) warnings.push(rel(file) + ": anchor may be missing '" + value + "'");
    }
  }
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(match[1]) || !match[2].trim()) continue;
    try { new vm.Script(match[2], { filename: rel(file) + " inline script" }); }
    catch (error) { errors.push(rel(file) + ": inline JavaScript syntax error: " + error.message); }
  }
}
for (const file of jsFiles) {
  try { new vm.Script(fs.readFileSync(file, "utf8"), { filename: rel(file) }); }
  catch (error) { errors.push(rel(file) + ": JavaScript syntax error: " + error.message); }
}
const sitemapPath = path.join(root, "sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
    try {
      const url = new URL(match[1]);
      if (url.hostname === "thisismevenkat6734.github.io") {
        const sitePath = decodeURIComponent(url.pathname.replace(/^\/Retry-in-library\/?/, ""));
        if (sitePath && !fs.existsSync(path.join(root, sitePath))) errors.push("Sitemap references missing file: " + sitePath);
      }
    } catch (error) { errors.push("Invalid sitemap URL: " + match[1]); }
  }
}
const computerSubject = path.join(root, "subjects", "computer.html");
if (fs.existsSync(computerSubject)) {
  const source = fs.readFileSync(computerSubject, "utf8");
  const chapterLinks = [...source.matchAll(/href\s*=\s*["']([^"']*chapters\/computer\/[^"']+)["']/gi)].map(m => m[1]);
  for (const href of chapterLinks) {
    const target = resolveLocal(computerSubject, href);
    if (!fs.existsSync(target)) errors.push("Computer subject references missing chapter: " + href);
  }
}
console.log(JSON.stringify({ htmlFiles: htmlFiles.length, jsFiles: jsFiles.length, errors: errors.length, warnings: warnings.length }, null, 2));
for (const error of errors) console.error("ERROR " + error);
for (const warning of warnings) console.warn("WARN " + warning);
if (errors.length) process.exit(1);
