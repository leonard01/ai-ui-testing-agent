import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

/** Loopback fixture for the Discovery acceptance checklist. */
export function createDiscoveryElementsFixture(variant: () => "original" | "append" | "remove" | "failed" = () => "original", omitFlowButton = false, expandFlow: () => boolean = () => false) {
  return createServer((request, response) => {
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    if (request.url === "/other") return response.end("<!doctype html><button>Other page</button>");
    if (request.url === "/flow") return response.end(`<!doctype html><h1>Flow authoring fixture</h1>
      <label>Task <input id="task" type="text"></label>
      ${omitFlowButton ? "" : '<button type="button" onclick="document.getElementById(\'task-result\').textContent = document.getElementById(\'task\').value">Add task</button>'}
      <label>Mark complete <input type="checkbox"></label>
      <label>Dummy password <input type="password"></label>
      <label>Dummy code <input type="text" autocomplete="one-time-code"></label>
      <label>Dummy username <input type="text" autocomplete="username"></label>
      <label>Category <select><option>Sample</option></select></label>
      <output id="task-result"></output>
      ${expandFlow() ? `<section><label>Title <input type="text"></label>
        <label>Reference <input type="text"></label>
        <label>Notes <textarea></textarea></label>
        <label>Reviewed <input type="checkbox"></label></section>` : ""}`);
    const state = variant();
    if (request.url !== "/" || state === "failed") return response.writeHead(404).end("Page unavailable");
    const count = state === "append" ? 24 : state === "remove" ? 22 : 23;
    response.end("<!doctype html><h1>Discovery fixture</h1>" + Array.from({ length: count }, (_, index) =>
      `<button type="button">Fixture button ${index + 1}</button>`).join(""));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const variant = process.argv[2] === "--append" ? "append" : process.argv[2] === "--remove" ? "remove" : "original";
  createDiscoveryElementsFixture(() => variant, process.argv.includes("--flow-missing"), () => process.argv.includes("--flow-expanded")).listen(3201, "127.0.0.1", () => {
    console.log("Discovery fixture at http://127.0.0.1:3201/");
    console.log("Manual flow fixture at http://127.0.0.1:3201/flow");
  });
}
