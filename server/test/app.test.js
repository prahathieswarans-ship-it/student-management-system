import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import jwt from "jsonwebtoken";
import app from "../server.js";

test("serves the client and protects student routes", async (t) => {
    const server = app.listen(0);
    await once(server, "listening");
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
        server.closeAllConnections();
    }));

    const { port } = server.address();
    const origin = `http://127.0.0.1:${port}`;
    const page = await fetch(origin, { headers: { connection: "close" } });
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.match(html, /CampusDesk/);

    const scriptPath = html.match(/src="([^"]+\.js)"/)?.[1];
    const stylesheetPath = html.match(/href="([^"]+\.css)"/)?.[1];
    assert.ok(scriptPath);
    assert.ok(stylesheetPath);

    const stylesheet = await fetch(`${origin}${stylesheetPath}`, { headers: { connection: "close" } });
    assert.equal(stylesheet.status, 200);
    assert.match(await stylesheet.text(), /\.app-shell/);

    const clientScript = await fetch(`${origin}${scriptPath}`, { headers: { connection: "close" } });
    assert.equal(clientScript.status, 200);
    assert.match(await clientScript.text(), /Student directory/);

    const deepLink = await fetch(`${origin}/students`, { headers: { connection: "close" } });
    assert.equal(deepLink.status, 200);
    assert.match(await deepLink.text(), /id="root"/);

    const health = await fetch(`${origin}/api/health`, { headers: { connection: "close" } });
    assert.equal(health.status, 200);
    assert.equal((await health.json()).success, true);

    const students = await fetch(`${origin}/api/students`, { headers: { connection: "close" } });
    assert.equal(students.status, 401);

    process.env.JWT_SECRET = "test-secret-for-route-permissions";
    const studentToken = jwt.sign({ userId: "test-user", role: "student" }, process.env.JWT_SECRET);
    const deleteAttempt = await fetch(`${origin}/api/students/ST-101`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${studentToken}`, connection: "close" }
    });
    assert.equal(deleteAttempt.status, 403);

    const invalidStudent = await fetch(`${origin}/api/students`, {
        method: "POST",
        headers: {
            authorization: `Bearer ${studentToken}`,
            "content-type": "application/json",
            connection: "close"
        },
        body: JSON.stringify({ name: "Incomplete student" })
    });
    assert.equal(invalidStudent.status, 400);
});
