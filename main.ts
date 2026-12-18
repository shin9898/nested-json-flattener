// Entry point for the make.fun bounty "Fastest Nested JSON Flattener to Dotted CSV".
// The grader starts this file with `node main.ts`; Node.js 22.18 and later strip
// type annotations on load, so this file runs as is, with no build step.

// The flattening itself (dotted keys for nested objects, the sorted header row,
// RFC 4180 quoting) lives in main.mjs beside this file. This module only hands
// control to it, resolved against this file's own URL so the working directory
// the grader picks does not matter.
const flattenerUrl: string = new URL("./main.mjs", import.meta.url).href;

// Loading main.mjs runs its top-level code, which reads the JSON input and
// writes the CSV output; awaiting it lets any load error end the run non-zero.
await import(flattenerUrl);
