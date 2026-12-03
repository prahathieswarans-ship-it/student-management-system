import test from "node:test";
import assert from "node:assert/strict";
import { validateStudent } from "../middleware/validateStudent.js";

function runValidation(method, body) {
    const req = { method, body };
    const response = {
        statusCode: 200,
        payload: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.payload = payload;
            return this;
        }
    };
    let nextCalled = false;

    validateStudent(req, response, () => {
        nextCalled = true;
    });

    return { req, response, nextCalled };
}

test("validates and normalizes a complete new student", () => {
    const result = runValidation("POST", {
        studentId: " ST-101 ",
        name: " Ada Lovelace ",
        age: "19",
        department: " Computer Science "
    });

    assert.equal(result.nextCalled, true);
    assert.deepEqual(result.req.body, {
        studentId: "ST-101",
        name: "Ada Lovelace",
        age: 19,
        department: "Computer Science"
    });
});

test("rejects an age outside the supported range", () => {
    const result = runValidation("POST", {
        studentId: "ST-101",
        name: "Ada Lovelace",
        age: "121",
        department: "Computer Science"
    });

    assert.equal(result.response.statusCode, 400);
    assert.equal(result.nextCalled, false);
});

test("rejects non-numeric age values", () => {
    const result = runValidation("POST", {
        studentId: "ST-101",
        name: "Ada Lovelace",
        age: true,
        department: "Computer Science"
    });

    assert.equal(result.response.statusCode, 400);
    assert.equal(result.nextCalled, false);
});

test("allows a partial update but rejects invalid supplied values", () => {
    const valid = runValidation("PUT", { name: " Grace Hopper " });
    const invalid = runValidation("PUT", { age: 19.5 });

    assert.equal(valid.nextCalled, true);
    assert.equal(valid.req.body.name, "Grace Hopper");
    assert.equal(invalid.response.statusCode, 400);
    assert.equal(invalid.nextCalled, false);
});
