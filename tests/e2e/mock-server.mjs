import { createServer } from "node:http";

const host = "127.0.0.1";
const port = 4000;
const webOrigin = "http://127.0.0.1:3000";
const csrfToken = "e2e-csrf-token";
let mediaVersion = 0;

const sessions = {
  user: {
    user: { id: "user-1", email: "member@example.com", name: "Test Member" },
    isAdmin: false,
    permissions: ["account:read"],
  },
  admin: {
    user: { id: "admin-1", email: "admin@example.com", name: "Test Admin" },
    isAdmin: true,
    permissions: ["account:read", "admin:read"],
  },
};

function cookies(request) {
  return Object.fromEntries(
    (request.headers.cookie ?? "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separator = part.indexOf("=");
        return separator < 0
          ? [part, ""]
          : [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))];
      }),
  );
}

function addCors(response) {
  response.setHeader("Access-Control-Allow-Origin", webOrigin);
  response.setHeader("Access-Control-Allow-Credentials", "true");
  response.setHeader(
    "Access-Control-Allow-Headers",
    "accept, content-type, idempotency-key, x-csrf-token",
  );
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  response.setHeader("Vary", "Origin");
}

function sendJson(response, status, value, headers = {}) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...headers,
  });
  response.end(body);
}

function sendEmpty(response, status, headers = {}) {
  response.writeHead(status, { "Cache-Control": "no-store", ...headers });
  response.end();
}

function sendProblem(response, status, title, detail) {
  sendJson(response, status, { status, title, detail });
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 2_000_000) throw new Error("Mock request body is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function readJson(request) {
  const body = await readBody(request);
  return body ? JSON.parse(body) : {};
}

function hasValidCsrf(request) {
  const requestCookies = cookies(request);
  return request.headers["x-csrf-token"] === csrfToken && requestCookies.csrf === csrfToken;
}

function requireCsrf(request, response) {
  if (hasValidCsrf(request)) return true;
  sendProblem(response, 403, "CSRF check failed", "Refresh the page and try again.");
  return false;
}

function currentSession(request) {
  const sessionName = cookies(request).session;
  return sessionName === "admin" ? sessions.admin : sessionName === "user" ? sessions.user : null;
}

const server = createServer(async (request, response) => {
  addCors(response);
  if (request.method === "OPTIONS") {
    sendEmpty(response, 204);
    return;
  }

  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? `${host}:${port}`}`);
  if (url.pathname === "/health") {
    sendJson(response, 200, { ok: true });
    return;
  }

  const path = url.pathname.startsWith("/api/v1") ? url.pathname.slice("/api/v1".length) : "";
  if (request.method === "GET" && path === "/resources") {
    sendJson(response, 200, {
      items: [],
      page: Number(url.searchParams.get("page") ?? 1),
      pageSize: 24,
      total: 0,
      totalPages: 1,
    });
    return;
  }

  try {
    if (request.method === "GET" && path === "/auth/csrf") {
      sendJson(
        response,
        200,
        { csrfToken },
        {
          "Set-Cookie": `csrf=${csrfToken}; HttpOnly; Path=/; SameSite=Lax`,
        },
      );
      return;
    }

    if (request.method === "GET" && path === "/auth/session") {
      const session = currentSession(request);
      if (!session) {
        sendProblem(response, 401, "Unauthorized", "Log in to continue.");
        return;
      }
      sendJson(response, 200, session);
      return;
    }

    if (request.method === "POST" && path === "/auth/login") {
      if (!requireCsrf(request, response)) return;
      const body = await readJson(request);
      const role = body.email === "admin@example.com" ? "admin" : "user";
      sendJson(response, 200, sessions[role], {
        "Set-Cookie": `session=${role}; HttpOnly; Path=/; SameSite=Lax`,
      });
      return;
    }

    if (request.method === "POST" && path === "/auth/signup") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendJson(response, 201, sessions.user, {
        "Set-Cookie": "session=user; HttpOnly; Path=/; SameSite=Lax",
      });
      return;
    }

    if (request.method === "POST" && path === "/auth/logout") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendEmpty(response, 204, {
        "Set-Cookie": "session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0",
      });
      return;
    }

    if (request.method === "POST" && path === "/auth/forgot-password") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendJson(response, 202, { message: "If an account exists, reset instructions were sent." });
      return;
    }

    if (request.method === "POST" && path === "/auth/reset-password") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendJson(response, 200, { message: "Password changed." });
      return;
    }

    if (request.method === "GET" && path === "/billing/plans") {
      sendJson(response, 200, [
        {
          id: "pro-monthly",
          name: "Pro",
          kind: "subscription",
          currency: "USD",
          displayPrice: "$12 / month",
          billingInterval: "month",
          features: ["Private media", "Priority processing"],
          available: true,
          provider: "pay2s",
        },
      ]);
      return;
    }

    if (request.method === "GET" && path === "/entitlements") {
      sendJson(response, 200, {
        planName: "Pro",
        entitlements: [{ key: "media.upload", enabled: true, limit: 10, used: 1 }],
      });
      return;
    }

    if (request.method === "GET" && path === "/notifications") {
      sendJson(response, 200, { items: [], page: 1, total: 0 });
      return;
    }

    if (request.method === "POST" && path === "/payments/checkouts") {
      if (!requireCsrf(request, response)) return;
      const body = await readJson(request);
      if (body.provider !== "pay2s") {
        sendJson(response, 201, {
          provider: "paddle",
          paymentId: "payment-paddle-1",
          transactionId: "transaction-1",
          status: "pending",
        });
        return;
      }
      sendJson(response, 201, {
        provider: "pay2s",
        paymentId: "payment-pay2s-1",
        qrPayload: "PAY2S-E2E-QR-PAYLOAD",
        transferCode: "E2E-TRANSFER",
        amount: 12,
        currency: "USD",
        expiresAt: "2030-01-01T00:00:00.000Z",
        status: "pending",
      });
      return;
    }

    const paymentMatch = path.match(/^\/payments\/([^/]+)$/);
    if (request.method === "GET" && paymentMatch) {
      const paymentId = decodeURIComponent(paymentMatch[1]);
      sendJson(response, 200, {
        id: paymentId,
        provider: paymentId.includes("paddle") ? "paddle" : "pay2s",
        status: "pending",
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    if (request.method === "POST" && path === "/payments/portal") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendJson(response, 201, { url: "https://checkout.paddle.com/customer" });
      return;
    }

    if (request.method === "POST" && path === "/media") {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      mediaVersion += 1;
      sendJson(response, 201, { mediaId: `media-${mediaVersion}`, kind: "image", status: "ready" });
      return;
    }

    const mediaMatch = path.match(/^\/media\/([^/]+)$/);
    if (request.method === "PUT" && mediaMatch) {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendJson(response, 200, {
        mediaId: decodeURIComponent(mediaMatch[1]),
        kind: "image",
        status: "ready",
      });
      return;
    }

    if (request.method === "DELETE" && mediaMatch) {
      if (!requireCsrf(request, response)) return;
      await readBody(request);
      sendEmpty(response, 204);
      return;
    }

    const mediaContentMatch = path.match(/^\/media\/([^/]+)\/content$/);
    if (request.method === "GET" && mediaContentMatch) {
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      );
      response.writeHead(200, {
        "Content-Type": "image/png",
        "Content-Length": png.length,
        "Cache-Control": "private, no-store",
      });
      response.end(png);
      return;
    }

    if (request.method === "GET" && path === "/admin/overview") {
      const session = currentSession(request);
      if (!session?.isAdmin) {
        sendProblem(response, 403, "Forbidden", "Administrator access is required.");
        return;
      }
      sendJson(response, 200, {
        openReports: 2,
        failedWebhooks: 0,
        activeUsers: 42,
        integrationHealth: "healthy",
      });
      return;
    }

    sendProblem(response, 404, "Not found", `${request.method} ${path || url.pathname}`);
  } catch (error) {
    sendProblem(
      response,
      500,
      "Mock server error",
      error instanceof Error ? error.message : "Unknown mock server error.",
    );
  }
});

server.listen(port, host, () => {
  console.log(`E2E mock API listening on http://${host}:${port}`);
});

function close() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", close);
process.on("SIGTERM", close);
