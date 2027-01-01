const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");

const { parseCloudinaryUrl } = require("../src/config/env");
const {
  isCloudinaryConfigured,
  buildCloudinarySignature,
} = require("../src/services/cloudinary.service");
const { saveBase64Upload } = require("../src/services/upload.service");

test("parseCloudinaryUrl extracts credentials and handles invalid URLs", () => {
  assert.deepEqual(
    parseCloudinaryUrl("cloudinary://123456:my_secret@demo-cloud"),
    {
      cloudName: "demo-cloud",
      apiKey: "123456",
      apiSecret: "my_secret",
    }
  );
  assert.deepEqual(parseCloudinaryUrl("https://example.com"), {
    cloudName: "",
    apiKey: "",
    apiSecret: "",
  });
  assert.deepEqual(parseCloudinaryUrl(""), {
    cloudName: "",
    apiKey: "",
    apiSecret: "",
  });
});

test("buildCloudinarySignature computes sorted SHA-1 signature", () => {
  const signature = buildCloudinarySignature(
    { timestamp: 1700000000, folder: "xavier-insight", public_id: "sample-1" },
    "super_secret"
  );
  const expected = crypto
    .createHash("sha1")
    .update("folder=xavier-insight&public_id=sample-1&timestamp=1700000000super_secret")
    .digest("hex");
  assert.equal(signature, expected);
});

test("saveBase64Upload uploads to Cloudinary when configured without writing local disk", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "xavier-cloudinary-"));
  const pngBase64 = Buffer.from("fake-png-bytes").toString("base64");
  let capturedUrl = "";
  let capturedForm = null;

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedForm = init.body;
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          secure_url: "https://res.cloudinary.com/demo-cloud/image/upload/v1/xavier-insight/cover.png",
          public_id: "xavier-insight/cover",
          resource_type: "image",
          format: "png",
        };
      },
    };
  };

  try {
    const config = {
      cloudName: "demo-cloud",
      apiKey: "key_123",
      apiSecret: "secret_456",
      folder: "xavier-insight",
    };
    assert.equal(isCloudinaryConfigured(config), true);

    const result = await saveBase64Upload(
      {
        filename: "Trip Cover.png",
        dataUrl: `data:image/png;base64,${pngBase64}`,
      },
      tempDir,
      { cloudinaryConfig: config, fetchImpl: mockFetch }
    );

    assert.equal(
      capturedUrl,
      "https://api.cloudinary.com/v1_1/demo-cloud/auto/upload"
    );
    assert.equal(capturedForm.get("api_key"), "key_123");
    assert.equal(capturedForm.get("folder"), "xavier-insight");
    assert.ok(capturedForm.get("signature"));
    assert.ok(capturedForm.get("timestamp"));
    assert.ok(capturedForm.get("public_id").endsWith("-trip-cover"));

    assert.equal(result.provider, "cloudinary");
    assert.equal(
      result.url,
      "https://res.cloudinary.com/demo-cloud/image/upload/v1/xavier-insight/cover.png"
    );
    assert.equal(result.publicId, "xavier-insight/cover");
    assert.equal(fs.readdirSync(tempDir).length, 0);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("saveBase64Upload surfaces 502 error when Cloudinary upload fails", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "xavier-cloudinary-err-"));
  const pngBase64 = Buffer.from("fake-png-bytes").toString("base64");

  const failingFetch = async () => ({
    ok: false,
    status: 401,
    async json() {
      return { error: { message: "Invalid Signature" } };
    },
  });

  try {
    await assert.rejects(
      () =>
        saveBase64Upload(
          {
            filename: "cover.png",
            dataUrl: `data:image/png;base64,${pngBase64}`,
          },
          tempDir,
          {
            cloudinaryConfig: {
              cloudName: "demo-cloud",
              apiKey: "bad",
              apiSecret: "bad",
              folder: "xavier-insight",
            },
            fetchImpl: failingFetch,
          }
        ),
      (err) => err.statusCode === 502 && err.message === "Invalid Signature"
    );
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
