import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { appendFile, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as pause } from "node:timers/promises";
import { expect } from "@playwright/test";
import { chromium } from "playwright";
import { createDiscoveryElementsFixture } from "../dist/demo/discovery-elements-fixture.js";
import { createReviewServer } from "../dist/review-server.js";

const verifyOnly = process.argv.includes("--verify-only");
const viewport = { width: 1920, height: 1080 };
const flowName = "Express order";
const testName = "Express order summary";
const expectedText = "Express / bag / 3";
const controls = { "#delivery": "Delivery", 'input[name="packing"][value="bag"]': "Bag", "#quantity": "Quantity", "#summary": "Show order" };
const steps = [
  { element: "Delivery", action: "select-option", value: "Express", caption: "Choose the Express option by its exact label." },
  { element: "Bag", action: "select-radio", caption: "Choose the Bag radio option." },
  { element: "Quantity", action: "enter-number", value: "3", caption: "Enter a quantity of three." },
  { element: "Show order", action: "click", caption: "Click Show order to render the summary." },
  { element: "Visible page text", action: "find-text", value: expectedText, caption: "Check the exact visible summary on the page." },
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const dirty = Boolean(git("status", "--porcelain"));
const { version: packageVersion } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const { version: playwrightVersion } = JSON.parse(await readFile(new URL("../node_modules/playwright/package.json", import.meta.url), "utf8"));
const capturedAt = new Date().toISOString();
const outputRoot = fileURLToPath(new URL("../regression-history/testlattice-demo/", import.meta.url));
await mkdir(outputRoot, { recursive: true });
const output = await mkdtemp(join(outputRoot, capturedAt.replace(/[:.]/g, "-") + (verifyOnly ? "-verify-" : "-capture-")));
const storage = await mkdtemp(join(tmpdir(), "testlattice-recording-"));
console.log(`Recording evidence: ${output}`);

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  return `http://127.0.0.1:${server.address().port}`;
}

async function close(server) {
  if (!server?.listening) return;
  await new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  });
}

// Observe the real test-runner page just before its isolated browser context closes.
function observeRunner(browser, url) {
  const states = [];
  let pending = false;
  return {
    browser: {
      async newContext(options) {
        const context = await browser.newContext(options);
        if (pending) {
          pending = false;
          const originalClose = context.close.bind(context);
          context.close = async options => {
            try {
              const page = context.pages()[0];
              const state = await page.evaluate(() => ({
                url: location.href,
                delivery: document.querySelector("#delivery")?.value,
                packaging: document.querySelector('input[name="packing"]:checked')?.value,
                quantity: document.querySelector("#quantity")?.value,
                summary: document.querySelector("output")?.textContent,
              }));
              states.push(state);
            } finally {
              await originalClose(options);
            }
          };
        }
        return context;
      },
    },
    watch() { pending = true; },
    check(index) {
      assert.deepEqual(states[index], { url, delivery: "today", packaging: "bag", quantity: "3", summary: expectedText });
      return states[index];
    },
  };
}

async function present(page, reviewURL, url, runner) {
  const start = performance.now();
  const chapters = [];
  const button = name => page.getByRole("button", { name, exact: true });
  const field = name => page.getByLabel(name, { exact: true });
  const wait = seconds => verifyOnly ? Promise.resolve() : pause(seconds * 1000);
  let modelRequests = 0;
  page.on("request", request => {
    if (new URL(request.url()).pathname === "/api/generate") modelRequests++;
  });

  async function caption(title, detail) {
    console.log(title);
    if (verifyOnly) return;
    await page.evaluate(({ title, detail }) => {
      let overlay = document.querySelector("#testlattice-recording-caption");
      if (!overlay) {
        overlay = document.createElement("aside");
        overlay.id = "testlattice-recording-caption";
        overlay.setAttribute("aria-hidden", "true");
        overlay.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:2147483647;max-width:520px;box-sizing:border-box;background:#101b2c;color:#fff;border:1px solid #607eaa;border-radius:12px;padding:14px 20px;pointer-events:none;box-shadow:0 8px 24px #0006;font:20px/1.35 system-ui,sans-serif;text-align:left";
        document.body.append(overlay);
      }
      const heading = document.createElement("strong");
      heading.style.cssText = "display:block;margin-bottom:4px;color:#b9e6ff;font-size:22px";
      heading.textContent = title;
      overlay.replaceChildren(heading, document.createTextNode(detail));
    }, { title, detail });
    chapters.push({ title, seconds: Math.round((performance.now() - start) / 1000) });
  }

  async function submit(label, endpoint) {
    const [response] = await Promise.all([
      page.waitForResponse(response => new URL(response.url()).pathname === `/api/${endpoint}`),
      button(label).click(),
    ]);
    assert.ok(response.ok(), `${label}: ${await response.text()}`);
    return response.json();
  }

  await page.goto(reviewURL);
  await expect(page.getByRole("heading", { name: "TestLattice", exact: true })).toBeVisible();
  await caption("TestLattice · deterministic UI testing", `Pre-release proof of concept · package ${packageVersion} · ${commit.slice(0, 7)}`);
  await wait(11);

  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Native form controls" })).toBeVisible();
  await caption("Bundled order fixture", "This is the page we will scan and exercise in a single-page flow.");
  await wait(10);

  await page.goto(reviewURL);
  await button("Discovery").click();
  await caption("Discover controls", "Scan the fixture to find interactive controls in the rendered page.");
  await field("Page URL").fill(url);
  await wait(4);
  const scan = await submit("Scan page", "discovery-elements/scan");
  assert.equal(scan.status, "observed");
  const selectors = scan.elements.map(({ id, locator }) => ({ id, selector: locator.selector }));
  // Compare the scanned selectors with the known controls in a fresh fixture document.
  const inspectionContext = await page.context().browser().newContext();
  let targets;
  try {
    const inspection = await inspectionContext.newPage();
    await inspection.goto(url);
    targets = await inspection.evaluate(({ aliases, selectors }) => aliases.map(([selector, name]) => {
      const control = document.querySelector(selector);
      return { name, id: control && selectors.find(entry => document.querySelector(entry.selector) === control)?.id };
    }), { aliases: Object.entries(controls), selectors });
  } finally {
    await inspectionContext.close();
  }
  assert.ok(targets.every(({ id }) => id));
  const found = page.getByRole("table", { name: "Discovered elements" });
  await found.scrollIntoViewIfNeeded();
  await wait(6);
  await caption("Name and save the controls", "Keep the four targets this flow needs. Their names make them easy to select in the editor.");
  for (const { id, name } of targets) {
    const row = found.locator(`tr[data-element-id="${id}"]`);
    await row.getByRole("checkbox").check();
    await row.getByRole("textbox").fill(name);
    await wait(3);
  }
  const saved = await submit("Save selected elements", "discovery-elements/save");
  assert.deepEqual(saved.elements.map(({ id, name }) => [id, name]).sort(), targets.map(({ id, name }) => [id, name]).sort());
  await wait(8);

  await button("Flows").click();
  await caption("Build a reusable flow", "Load the same page, start a new flow, and add steps in execution order.");
  await field("Flow page URL").fill(url);
  await submit("Load saved flows", "manual-discovery-flows/recall");
  await button("New Flow").click();
  await page.locator("#manual-flow-name").fill(flowName);
  await wait(6);
  for (const [index, step] of steps.entries()) {
    await caption(`Flow step ${index + 1} of ${steps.length}`, step.caption);
    await button("Add step").click();
    const target = targets.find(target => target.name === step.element);
    await field(`Step ${index + 1} element`).selectOption(target ? target.id : { label: step.element });
    await wait(2);
    await field(`Step ${index + 1} interaction`).selectOption(step.action);
    if (step.value) await field(`Step ${index + 1} ${target ? "value" : "expected text"}`).fill(step.value);
    await wait(5);
  }
  const savedFlows = await submit("Save flow", "manual-discovery-flows/save");
  const flow = savedFlows.flows.find(flow => flow.name === flowName);
  assert.deepEqual(flow.steps.map(({ action, value }) => [action, value]), steps.map(({ action, value }) => [action, value]));
  const stepIDs = flow.steps.map(step => step.id);
  const passedSteps = steps.map(() => "passed");
  await wait(8);

  await caption("Verify with a test run", "TestLattice runs the saved steps and checks the exact order summary.");
  await wait(3);
  runner.watch();
  const verified = await submit("Verify with test run", "manual-discovery-flows/verify");
  assert.equal(verified.flowId, flow.id);
  assert.equal(verified.status, "passed");
  assert.deepEqual(verified.steps.map(step => step.id), stepIDs);
  assert.deepEqual(verified.steps.map(step => step.status), passedSteps);
  const verificationState = runner.check(0);
  const verification = page.getByRole("region", { name: "Latest test run · Passed" });
  await expect(verification).toBeVisible();
  await verification.scrollIntoViewIfNeeded();
  await caption("Verification passed", `All five steps passed. The fixture displayed “${verificationState.summary}”.`);
  await wait(20);

  await button("New Test").click();
  await caption("Create a test from the saved flow", "Use saved flow creates a deterministic draft directly from the reviewed page flow.");
  await expect(field("Generate with")).toHaveValue("saved-flow");
  await page.locator("#test-name").fill(testName);
  await page.locator("#base-url").fill(url);
  await field("Saved flow to reuse").selectOption(flow.id);
  await wait(10);
  const draft = await submit("Generate draft", "saved-flow-tests/draft");
  assert.equal(draft.flowSource.id, flow.id);
  assert.equal(draft.flowSource.revision, savedFlows.revision);
  assert.deepEqual(draft.definition.steps.slice(1).map(step => step.id), stepIDs);
  assert.equal(draft.definition.steps.at(-1).action.match, "exact");
  assert.equal(draft.definition.steps.at(-1).action.expected, expectedText);
  await caption("Review the draft", "Check the opening page, actions in order, and exact expected text before approving.");
  await wait(12);
  await button("Approve all steps").scrollIntoViewIfNeeded();
  await wait(4);
  await button("Approve all steps").click();
  const approved = await submit("Save Test", "saved-flow-tests/approve");
  await caption("Save the approved test", "The approved test is ready to run in the existing test workspace.");
  await wait(8);

  await button("Run Tests").click();
  await caption("Run the approved test", "Select the website and the saved test, then run it in a fresh Chromium session.");
  const run = page.getByRole("region", { name: "Run Tests", exact: true });
  await run.getByLabel("Test suite (website URL)", { exact: true }).selectOption(new URL(url).origin);
  await run.getByLabel("Test", { exact: true }).selectOption(approved.id);
  await wait(8);
  runner.watch();
  const job = await submit("Run selected test", "run");
  const resultURL = new URL(`/api/runs/${job.id}`, reviewURL).href;
  const finished = await page.waitForResponse(async response => response.url() === resultURL && (await response.json()).state !== "running");
  const report = await finished.json();
  assert.equal(report.state, "finished");
  assert.equal(report.report.status, "passed");
  assert.deepEqual(report.report.steps.map(step => step.id), stepIDs);
  assert.deepEqual(report.report.steps.map(step => step.status), passedSteps);
  assert.equal(report.report.steps.at(-1).expected, expectedText);
  const executionState = runner.check(1);
  await expect(page.locator("#run-summary")).toContainText("PASSED");
  await expect(page.locator("#run-report-meta")).toContainText(job.id);
  await caption("Results", "Inspect the recorded verdict, run ID, and individual steps.");
  await wait(10);
  await page.locator("#run-steps").scrollIntoViewIfNeeded();
  await wait(10);

  await button("Test Execution History").click();
  const history = page.locator(".history-entry").filter({ has: page.getByText(testName, { exact: true }) });
  await expect(history).toContainText("PASSED");
  await caption("Find the run in History", "Open the saved result and confirm it has the same run ID and verdict.");
  await wait(12);
  await history.getByRole("button", { name: "Open results", exact: true }).click();
  await expect(page.locator("#run-report-meta")).toContainText(job.id);
  await expect(page.locator("#run-summary")).toContainText("PASSED");
  await wait(9);
  await caption("TestLattice · pre-release proof of concept", "Single-page flows, explicit approval, and repeatable browser runs. This workflow needs no AI key.");
  await wait(11);
  assert.equal(modelRequests, 0);
  return { runId: job.id, verdict: report.report.status, steps: passedSteps, verificationState, executionState, modelRequests, chapters };
}

async function withVideo(browser, file, useVideo) {
  const server = createServer(async (request, response) => {
    if (request.url !== "/video") {
      response.setHeader("Content-Type", "text/html");
      response.end('<!doctype html><style>body{margin:0;background:#000}video{display:block;width:100vw;height:100vh;object-fit:contain}</style><video src="/video" muted preload="auto"></video>');
      return;
    }
    const { size } = await stat(file);
    const [, begin, end] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
    const start = begin ? Number(begin) : 0;
    const last = end ? Math.min(Number(end), size - 1) : size - 1;
    response.writeHead(begin ? 206 : 200, {
      "Content-Type": file.endsWith(".mp4") ? "video/mp4" : "video/webm", "Content-Length": last - start + 1,
      "Accept-Ranges": "bytes", ...(begin && { "Content-Range": `bytes ${start}-${last}/${size}` }),
    });
    const stream = createReadStream(file, { start, end: last });
    response.on("close", () => stream.destroy());
    stream.pipe(response);
  });
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    await page.goto(await listen(server));
    await page.waitForFunction(() => document.querySelector("video").readyState >= 2);
    return await useVideo(page, page.locator("video"));
  } finally {
    await context.close();
    await close(server);
  }
}

async function videoStats(browser, file) {
  return withVideo(browser, file, (_page, clip) => clip.evaluate(video => ({
    width: video.videoWidth, height: video.videoHeight, durationSeconds: video.duration,
  })));
}

async function encodeWithChromium(browser, webm, mp4) {
  const partial = `${mp4}.partial`;
  await writeFile(partial, Buffer.alloc(0));
  try {
    await withVideo(browser, webm, async (page, clip) => {
      await page.exposeFunction("writeDemoVideoChunk", data => appendFile(partial, Buffer.from(data, "base64")));
      await clip.evaluate(async video => {
        const mimeType = "video/mp4;codecs=avc1.420028";
        if (!MediaRecorder.isTypeSupported(mimeType)) throw new Error("Installed Chromium has no H.264 recorder");
        const recorder = new MediaRecorder(video.captureStream(), { mimeType, videoBitsPerSecond: 5_000_000 });
        let written = Promise.resolve();
        const finished = new Promise((resolve, reject) => {
          recorder.addEventListener("error", event => reject(event.error), { once: true });
          recorder.addEventListener("stop", resolve, { once: true });
          video.addEventListener("error", () => reject(new Error("WebM playback failed")), { once: true });
        });
        recorder.addEventListener("dataavailable", ({ data }) => {
          if (!data.size) return;
          written = written.then(async () => {
            const encoded = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result.split(",", 2)[1]);
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(data);
            });
            await window.writeDemoVideoChunk(encoded);
          });
        });
        video.addEventListener("ended", () => {
          if (recorder.state !== "inactive") recorder.stop();
        }, { once: true });
        recorder.start(1000);
        await video.play();
        await finished;
        await written;
      });
    });
    await rename(partial, mp4);
  } finally {
    await rm(partial, { force: true });
  }
}

async function previewFrames(browser, file, chapters) {
  const preview = join(output, "preview");
  await mkdir(preview);
  await withVideo(browser, file, async (page, clip) => {
    const bookmarks = ["TestLattice · deterministic UI testing", "Bundled order fixture", "Name and save the controls", "Flow step 5 of 5",
      "Verification passed", "Review the draft", "Results", "Find the run in History", "TestLattice · pre-release proof of concept"];
    const frames = chapters.filter(({ title }) => bookmarks.includes(title));
    for (const [index, frame] of frames.entries()) {
      await clip.evaluate((video, seconds) => new Promise((resolve, reject) => {
        video.addEventListener("error", () => reject(new Error("Preview frame could not be decoded")), { once: true });
        video.addEventListener("seeked", resolve, { once: true });
        video.currentTime = seconds;
      }), frame.seconds + 4);
      await page.screenshot({ path: join(preview, `${String(index + 1).padStart(2, "0")}.png`) });
    }
  });
}

const evidence = { capturedAt, commit, dirty, packageVersion, node: process.version, playwright: playwrightVersion, fixture: "/controls", verifyOnly };
let browser, context, fixture, review;
try {
  browser = await chromium.launch();
  fixture = createDiscoveryElementsFixture();
  const url = `${await listen(fixture)}/controls`;
  const runner = observeRunner(browser, url);
  review = await createReviewServer(storage, runner.browser, async () => {
    throw new Error("Unexpected hosted model call in deterministic demo");
  });
  const reviewURL = await listen(review);
  context = await browser.newContext({ viewport, colorScheme: "dark", reducedMotion: "reduce",
    ...(verifyOnly ? {} : { recordVideo: { dir: output, size: viewport } }) });
  context.setDefaultTimeout(15_000);
  const page = await context.newPage();
  const video = page.video();
  Object.assign(evidence, { chromium: browser.version(), ...await present(page, reviewURL, url, runner) });
  await context.close();
  context = undefined;
  if (video) {
    const webm = join(output, "testlattice-v0.3-demo.webm");
    await rename(await video.path(), webm);
    evidence.webm = await videoStats(browser, webm);
    assert.equal(evidence.webm.width, viewport.width);
    assert.equal(evidence.webm.height, viewport.height);
    assert.ok(evidence.webm.durationSeconds >= 180 && evidence.webm.durationSeconds <= 300, "Recording must run for 3–5 minutes");
    const mp4 = join(output, "testlattice-v0.3-demo.mp4");
    const encoded = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", webm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4], { windowsHide: true, encoding: "utf8" });
    try {
      if (encoded.status !== 0) {
        console.log("Encoding MP4 through local Chromium playback at normal speed.");
        await encodeWithChromium(browser, webm, mp4);
      }
      evidence.mp4 = await videoStats(browser, mp4);
      assert.deepEqual({ width: evidence.mp4.width, height: evidence.mp4.height }, viewport);
      assert.ok(Math.abs(evidence.mp4.durationSeconds - evidence.webm.durationSeconds) < 3, "MP4 and WebM durations differ");
      evidence.mp4Encoder = encoded.status === 0 ? "FFmpeg libx264" : "Chromium H.264 MediaRecorder";
    } catch (error) {
      delete evidence.mp4;
      evidence.mp4Error = error.message;
      console.log(`WebM ready. MP4 conversion unavailable: ${evidence.mp4Error}`);
    }
    await previewFrames(browser, evidence.mp4 ? mp4 : webm, evidence.chapters);
  }
  console.log(`Passed · run ${evidence.runId}`);
} catch (error) {
  evidence.error = error.message;
  throw error;
} finally {
  await context?.close();
  await browser?.close();
  await Promise.all([close(review), close(fixture)]);
  await rm(storage, { recursive: true, force: true });
  await writeFile(join(output, "manifest.json"), JSON.stringify(evidence, null, 2) + "\n");
}
