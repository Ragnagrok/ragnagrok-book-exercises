/// <reference types="node" />
// Chapter 30's server, the shell: it receives each request with node:http, asks the core what
// to do (core.ts) and does it. The submissions live in memory; in a real program they'd go to
// the database of chapter 29.

import { createServer, type Server } from "node:http";
import { route, type Exercise, type HttpResponse, type Submission } from "./core.ts";

export const exercises: readonly Exercise[] = [
  { id: "flag", chapter: 7 },
  { id: "walk", chapter: 10 },
  { id: "filter", chapter: 15 },
  { id: "frame", chapter: 21 },
];

function asJson(status: number, value: unknown): HttpResponse {
  return { status, contentType: "application/json", body: JSON.stringify(value) };
}

// #region server
export function workshopServer(): Server {
  const submissions: Submission[] = [];
  return createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk: string) => {
      body += chunk;
    });
    req.on("end", () => {
      const path = new URL(req.url ?? "/", "http://localhost").pathname;
      const decision = route({ method: req.method ?? "", path, body }, exercises, submissions.slice(-5));
      let response: HttpResponse;
      switch (decision.kind) {
        case "respond":
          response = decision.response;
          break;
        case "create": {
          const created = { id: submissions.length + 1, ...decision.submission };
          submissions.push(created);
          response = asJson(201, created);
          break;
        }
        case "list":
          response = asJson(200, submissions);
          break;
      }
      res.writeHead(response.status, {
        "Content-Type": response.contentType,
        "Content-Length": Buffer.byteLength(response.body),
      });
      res.end(response.body);
    });
  });
}
// #endregion

/** Starts `server` on a port the system picks (port 0), and says where it's listening. */
export function listen(server: Server): Promise<string> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        reject(new Error("the server isn't listening on a port"));
        return;
      }
      resolve(`http://127.0.0.1:${address.port}`);
    });
  });
}

/** Stops `server`, cutting any connection still open. */
export function stop(server: Server): Promise<void> {
  return new Promise((resolve) => {
    server.closeAllConnections();
    server.close(() => resolve());
  });
}
