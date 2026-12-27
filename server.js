const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const root = __dirname;
const port = 5500;
const publicFiles = new Map([
    ["/", ["index.html", "text/html; charset=utf-8"]],
    ["/index.html", ["index.html", "text/html; charset=utf-8"]],
    ["/forecast", ["index.html", "text/html; charset=utf-8"]],
    ["/air-quality", ["index.html", "text/html; charset=utf-8"]],
    ["/style.css", ["style.css", "text/css; charset=utf-8"]],
    ["/script.js", ["script.js", "text/javascript; charset=utf-8"]]
]);

const server = http.createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end("Method not allowed");
        return;
    }

    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
        response.writeHead(400);
        response.end("Invalid request path");
        return;
    }

    const file = publicFiles.get(pathname);
    if (!file) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
    }

    try {
        const content = await readFile(path.join(root, file[0]));
        response.writeHead(200, {
            "Content-Type": file[1],
            "Content-Length": content.length,
            "X-Content-Type-Options": "nosniff"
        });
        response.end(request.method === "HEAD" ? undefined : content);
    } catch (error) {
        console.error(`Could not read ${file[0]}:`, error.message);
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Could not load the requested project file");
    }
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Weather Dashboard is running at http://127.0.0.1:${port}`);
});

server.on("error", error => {
    console.error("Could not start the local server:", error.message);
    process.exitCode = 1;
});
