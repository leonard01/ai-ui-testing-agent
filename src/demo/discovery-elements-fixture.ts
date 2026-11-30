import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

/** Loopback fixture for the Discovery acceptance checklist. */
export function createDiscoveryElementsFixture(variant: () => "original" | "append" | "remove" | "failed" = () => "original") {
  return createServer((request, response) => {
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    if (request.url === "/other") return response.end("<!doctype html><button>Other page</button>");
    const state = variant();
    if (request.url !== "/" || state === "failed") return response.writeHead(404).end("Page unavailable");
    const count = state === "append" ? 24 : state === "remove" ? 22 : 23;
    response.end("<!doctype html><h1>Discovery fixture</h1>" + Array.from({ length: count }, (_, index) =>
      `<button type="button">Fixture button ${index + 1}</button>`).join(""));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const variant = process.argv[2] === "--append" ? "append" : process.argv[2] === "--remove" ? "remove" : "original";
  createDiscoveryElementsFixture(() => variant).listen(3201, "127.0.0.1", () => console.log("Discovery fixture at http://127.0.0.1:3201/"));
}
