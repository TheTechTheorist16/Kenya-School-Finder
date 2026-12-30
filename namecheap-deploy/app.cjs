"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");

const entryPath = path.join(__dirname, ".output", "server", "index.mjs");
const entryUrl = pathToFileURL(entryPath).href;

// Ensure Passenger / cPanel always passes a production mode unless explicitly overridden.
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = "production";
}

import(entryUrl).catch((error) => {
  console.error("[Kenya School Finder] Failed to start server:", error);
  process.exit(1);
});
