const assert = require("node:assert/strict");
const { test } = require("node:test");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const users = require("../src/models/userModel");
const authorize = require("../src/middlewares/authorize");
const validation = require("../src/utils/authValidation");

const startServer = (application) =>
  new Promise((resolve, reject) => {
    const server = application.listen(0, () => resolve(server));
    server.on("error", reject);
  });

test("auth and profile API enforce validation and current account status", async () => {
  const secret = Buffer.alloc(32, "t").toString("hex");
  process.env.JWT_SECRET = secret;

  const originalMethods = {
    createCustomer: users.createCustomer,
    findForLogin: users.findForLogin,
    findById: users.findById,
    updateProfile: users.updateProfile
  };
  const passwordHash = await bcrypt.hash("Login@123", 4);
  let profile = {
    id: 501,
    full_name: "Customer Example",
    email: "customer@example.com",
    phone: "0900000005",
    avatar: null,
    status: "ACTIVE",
    role: "CUSTOMER"
  };
  let duplicateRegistration = false;
  let registeredHash;

  users.createCustomer = async (data, hash) => {
    if (duplicateRegistration) {
      const error = new Error("Duplicate entry");
      error.code = "ER_DUP_ENTRY";
      throw error;
    }
    registeredHash = hash;
    return { ...profile, ...data };
  };
  users.findForLogin = async (email) =>
    email === profile.email
      ? { ...profile, password_hash: passwordHash }
      : undefined;
  users.findById = async (id) =>
    id === profile.id ? { ...profile } : undefined;
  users.updateProfile = async (id, data) => {
    if (id !== profile.id) {
      return undefined;
    }
    profile = { ...profile, ...data };
    return { ...profile };
  };

  const server = await startServer(app);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const request = (path, options = {}) =>
    fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers
      }
    });

  try {
    const registrationData = {
      full_name: "Customer",
      email: "customer@example.com",
      phone: "0900000005"
    };
    assert.equal(
      validation.validRegister({
        ...registrationData,
        password: "a".repeat(72)
      }),
      true
    );
    assert.equal(
      validation.validRegister({
        ...registrationData,
        password: "é".repeat(37)
      }),
      false
    );
    assert.equal(
      validation.validRegister({
        full_name: "Customer",
        email: "customer@example.com",
        phone: "0900000005",
        password: "Login@123",
        role_id: 1
      }),
      false
    );

    const invalidJson = await request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{"
    });
    assert.equal(invalidJson.status, 400);
    assert.deepEqual(await invalidJson.json(), {
      success: false,
      message: "JSON không hợp lệ"
    });

    const invalidRegistration = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Customer",
        email: "customer@example.com",
        phone: "0900000005",
        password: "short"
      })
    });
    assert.equal(invalidRegistration.status, 400);

    const registration = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        full_name: "  Customer Example  ",
        email: " CUSTOMER@EXAMPLE.COM ",
        phone: "0900000005",
        password: "Register@123"
      })
    });
    assert.equal(registration.status, 201);
    const registrationBody = await registration.json();
    assert.equal(registrationBody.success, true);
    assert.equal("password_hash" in registrationBody.data, false);
    assert.equal(
      await bcrypt.compare("Register@123", registeredHash),
      true
    );

    duplicateRegistration = true;
    const duplicate = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        full_name: "Customer Example",
        email: "customer@example.com",
        phone: "0900000005",
        password: "Register@123"
      })
    });
    assert.equal(duplicate.status, 409);

    const unauthenticated = await request("/api/users/me");
    assert.equal(unauthenticated.status, 401);

    const wrongPassword = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: profile.email,
        password: "WrongPass@123"
      })
    });
    assert.equal(wrongPassword.status, 401);

    const login = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: ` ${profile.email.toUpperCase()} `,
        password: "Login@123"
      })
    });
    assert.equal(login.status, 200);
    const loginBody = await login.json();
    assert.equal(loginBody.success, true);
    assert.equal(loginBody.data.tokenType, "Bearer");
    assert.equal(loginBody.data.expiresIn, 3600);
    assert.equal("password_hash" in loginBody.data.user, false);
    const decoded = jwt.verify(loginBody.data.accessToken, secret);
    assert.deepEqual(Object.keys(decoded).sort(), ["exp", "iat", "sub"]);

    const me = await request("/api/users/me", {
      headers: { Authorization: `Bearer ${loginBody.data.accessToken}` }
    });
    assert.equal(me.status, 200);
    assert.equal((await me.json()).data.id, profile.id);

    const invalidUpdate = await request("/api/users/me", {
      method: "PUT",
      headers: { Authorization: `Bearer ${loginBody.data.accessToken}` },
      body: JSON.stringify({ full_name: "Changed", role_id: 1 })
    });
    assert.equal(invalidUpdate.status, 400);

    const update = await request("/api/users/me", {
      method: "PUT",
      headers: { Authorization: `Bearer ${loginBody.data.accessToken}` },
      body: JSON.stringify({ full_name: "Updated Customer", phone: null })
    });
    assert.equal(update.status, 200);
    assert.equal((await update.json()).data.phone, null);

    const tokenParts = loginBody.data.accessToken.split(".");
    tokenParts[2] = `${
      tokenParts[2][0] === "a" ? "b" : "a"
    }${tokenParts[2].slice(1)}`;
    const tampered = tokenParts.join(".");
    const invalidToken = await request("/api/users/me", {
      headers: { Authorization: `Bearer ${tampered}` }
    });
    assert.equal(invalidToken.status, 401);

    profile = { ...profile, status: "LOCKED" };
    const lockedProfile = await request("/api/users/me", {
      headers: { Authorization: `Bearer ${loginBody.data.accessToken}` }
    });
    assert.equal(lockedProfile.status, 403);

    const lockedLogin = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: profile.email,
        password: "Login@123"
      })
    });
    assert.equal(lockedLogin.status, 403);

    const notFound = await request("/not-found");
    assert.equal(notFound.status, 404);
  } finally {
    Object.assign(users, originalMethods);
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("authorize permits only the listed current roles", async () => {
  const invoke = (req) =>
    new Promise((resolve) => {
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(body) {
          resolve({ status: this.statusCode, body });
          return this;
        }
      };
      authorize("MANAGER", "ADMIN")(req, res, () =>
        resolve({ status: 200 })
      );
    });

  assert.equal((await invoke({})).status, 401);
  assert.equal((await invoke({ user: { role: "CUSTOMER" } })).status, 403);
  assert.equal((await invoke({ user: { role: "MANAGER" } })).status, 200);
});
