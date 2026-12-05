import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as pause } from "node:timers/promises";
import { expect } from "@playwright/test";
import { chromium } from "playwright";
import { createDiscoveryElementsFixture } from "../dist/demo/discovery-elements-fixture.js";
import { createReviewServer } from "../dist/review-server.js";

const verifyOnly = process.argv.includes("--verify-only");
const overview = process.argv.includes("--overview");
const demoVersion = "0.3.0";
const openingTitle = `TestLattice v${demoVersion}`;
const fileStem = `testlattice-v0.3-${overview ? "overview" : "demo"}`;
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
const output = await mkdtemp(join(outputRoot, capturedAt.replace(/[:.]/g, "-") + (verifyOnly ? "-verify-" : overview ? "-overview-" : "-capture-")));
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
  const wait = seconds => verifyOnly ? Promise.resolve() : pause(seconds * (overview ? 230 : 1000));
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
    chapters.push({ title, seconds: Number(((performance.now() - start) / 1000).toFixed(2)) });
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
  await caption(openingTitle, `Release candidate · deterministic UI testing · ${commit.slice(0, 7)}`);
  await wait(overview ? 22 : 11);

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

async function seekFrame(page, clip, seconds) {
  await clip.evaluate((video, seconds) => { video.currentTime = seconds; }, seconds);
  await page.waitForFunction(seconds => {
    const video = document.querySelector("video");
    return !video.seeking && video.readyState >= 2 && Math.abs(video.currentTime - seconds) < 0.1;
  }, seconds);
}

async function overviewStart(browser, file, [opening, fixture]) {
  return withVideo(browser, file, async (page, clip) => {
    // Playwright starts recording before newPage resolves. Locate the caption in the decoded frames.
    for (let seconds = Math.max(0.1, opening.seconds); seconds < fixture.seconds; seconds += 0.25) {
      await seekFrame(page, clip, seconds);
      const titleVisible = await clip.evaluate(video => {
        const left = 1370, top = 968, width = 520, height = 48;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const layer = canvas.getContext("2d");
        layer.drawImage(video, left, top, width, height, 0, 0, width, height);
        const { data } = layer.getImageData(0, 0, width, height);
        let accentPixels = 0;
        for (let i = 0; i < data.length; i += 4) {
          // The title uses pale blue (#b9e6ff), absent from this region of the opening app screen.
          if (data[i] > 151 && data[i] < 210 && data[i + 1] > 201 && data[i + 2] > 230) accentPixels++;
        }
        return accentPixels > 40;
      });
      if (titleVisible) {
        // Give the opening title time to settle past the preceding seek frame.
        return Number((seconds + 2.75).toFixed(2));
      }
    }
    console.log("Opening title frame was not identified. Using the recorded chapter time.");
    return opening.seconds;
  });
}

async function encodeMP4(webm, mp4, trimStartSeconds) {
  const options = { encoding: "utf8", windowsHide: true };
  const seek = trimStartSeconds ? ["-ss", String(trimStartSeconds)] : [];
  const ffmpeg = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", ...seek, "-i", webm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4], options);
  if (ffmpeg.status === 0) return "FFmpeg libx264";
  if (process.platform !== "win32") throw new Error(ffmpeg.error?.message ?? ffmpeg.stderr.trim());

  await rm(mp4, { force: true });
  console.log("Encoding MP4 with Windows Media Foundation.");
  const script = await readFile(new URL("./encode-demo-video.ps1", import.meta.url), "utf8");
  const encoded = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(script, "utf16le").toString("base64")], {
    ...options, env: { ...process.env, TESTLATTICE_VIDEO_INPUT: webm, TESTLATTICE_VIDEO_OUTPUT: mp4,
      TESTLATTICE_VIDEO_TRIM_START: String(trimStartSeconds) },
  });
  if (encoded.status !== 0) throw new Error(encoded.error?.message ?? encoded.stderr.trim());
  return "Windows Media Foundation H.264";
}

async function previewFrames(browser, file, chapters) {
  const preview = join(output, "preview");
  await mkdir(preview);
  await withVideo(browser, file, async (page, clip) => {
    const bookmarks = [openingTitle, "Bundled order fixture", "Name and save the controls", "Flow step 5 of 5",
      "Verification passed", "Review the draft", "Results", "Find the run in History", "TestLattice · pre-release proof of concept"];
    const frames = chapters.filter(({ title }) => bookmarks.includes(title));
    const duration = await clip.evaluate(video => video.duration);
    for (const [index, frame] of frames.entries()) {
      const next = chapters[chapters.indexOf(frame) + 1]?.seconds ?? duration;
      const sample = Math.min(duration - 0.1, frame.seconds + Math.min(4, (next - frame.seconds) / 2));
      await seekFrame(page, clip, sample);
      await page.screenshot({ path: join(preview, `${String(index + 1).padStart(2, "0")}.png`) });
    }
  });
}

const evidence = { capturedAt, commit, dirty, demoVersion, packageVersion, node: process.version, playwright: playwrightVersion, fixture: "/controls", verifyOnly, overview };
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
    const webm = join(output, `${fileStem}.webm`);
    await rename(await video.path(), webm);
    evidence.webm = await videoStats(browser, webm);
    assert.equal(evidence.webm.width, viewport.width);
    assert.equal(evidence.webm.height, viewport.height);
    const trimStartSeconds = overview ? await overviewStart(browser, webm, evidence.chapters) : 0;
    const expectedDuration = evidence.webm.durationSeconds - trimStartSeconds;
    const [minimum, maximum] = overview ? [45, 145] : [180, 300];
    assert.ok(expectedDuration >= minimum && expectedDuration <= maximum,
      `Recording was ${expectedDuration} seconds after startup trim. Expected ${minimum}–${maximum}.`);
    const mp4 = join(output, `${fileStem}.mp4`);
    try {
      const encoder = await encodeMP4(webm, mp4, trimStartSeconds);
      const stats = await videoStats(browser, mp4);
      assert.deepEqual({ width: stats.width, height: stats.height }, viewport);
      assert.ok(Math.abs(stats.durationSeconds - expectedDuration) < 3, "MP4 and WebM durations differ after trimming");
      evidence.mp4 = stats;
      evidence.mp4Encoder = encoder;
      evidence.mp4TrimStartSeconds = trimStartSeconds;
    } catch (error) {
      await rm(mp4, { force: true });
      evidence.mp4Error = error.message;
      console.log(`WebM ready. MP4 conversion unavailable: ${evidence.mp4Error}`);
    }
    const offset = evidence.mp4TrimStartSeconds ?? 0;
    const chapters = evidence.chapters.map(chapter => ({ ...chapter, seconds: Math.max(0, chapter.seconds - offset) }));
    await previewFrames(browser, evidence.mp4 ? mp4 : webm, chapters);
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
