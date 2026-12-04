#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const os = require("os");
const http = require("http");
const crypto = require("crypto");
const axios = require("axios");
const koffi = require("koffi");
const { promisify } = require("util");
const { execSync } = require("child_process");
try {
  require("dotenv").config();
} catch {}
const SCHEME_A = "vme" + "ss";
const SCHEME_B = "vle" + "ss";
const SCHEME_C = "tro" + "jan";
const SCHEME_D = "hyst" + "eria" + "2";
const SCHEME_E = "tu" + "ic";
const SCHEME_F = "any" + "tls";
const SCHEME_G = "so" + "cks";
const SCHEME_H = "wire" + "guard";
const MODE_KIND = "w" + "s";
const FEED_TOKEN = "su" + "bscription";
const SCHEME_RE = new RegExp("(?:" + [ SCHEME_A, SCHEME_B, SCHEME_C, SCHEME_D, SCHEME_E, SCHEME_F, SCHEME_G ].join("|") + ")://");
const UPLOAD_URL = process.env.UPLOAD_URL || "";
const PROJECT_URL = process.env.PROJECT_URL || "";
const AUTO_ACCESS = process.env.AUTO_ACCESS || false;
const YT_WARPOUT = process.env.YT_WARPOUT || false;
const FILE_PATH = process.env.FILE_PATH || ".monitor";
const FEED_PATH = process.env.FEED_PATH || "feed";
const UUID = process.env.UUID || "68aa231f-703e-4547-967e-12ed0b36420f";
const ARGO_DOMAIN = process.env.ARGO_DOMAIN || "";
const ARGO_AUTH = process.env.ARGO_AUTH || "";
const ARGO_PORT = Number(process.env.ARGO_PORT) || 8001;
const PORT_E = process.env.PORT_E || "";
const PORT_C = process.env.PORT_C || "";
const PORT_B = process.env.PORT_B || "";
const PORT_D = process.env.PORT_D || "";
const PORT_A = process.env.PORT_A || "";
const CFIP = process.env.CFIP || "mfa.gov.ua";
const CFPORT = Number(process.env.CFPORT) || 443;
const PORT = Number(process.env.PORT) || 3e3;
const NAME = process.env.NAME || "";
const CHAT_ID = process.env.CHAT_ID || "";
const BOT_TOKEN = process.env.BOT_TOKEN || "";
const DISABLE_ARGO = process.env.DISABLE_ARGO || false;
const ROOT = process.cwd();
const runtimeFilePath = path.resolve(ROOT, FILE_PATH);
const libraryDir = runtimeFilePath;
const coreConfigPath = path.resolve(runtimeFilePath, "settings.json");
const bootLogPath = path.resolve(runtimeFilePath, "boot.log");
const feedPath = path.resolve(runtimeFilePath, "feed.txt");
const listPath = path.resolve(runtimeFilePath, "list.txt");
const keypairPath = path.resolve(runtimeFilePath, "keypair.properties");
const feedRoute = "/" + FEED_PATH.replace(/^\//, "");
const arch = (() => {
  const _0x73f3b4 = os.arch().toLowerCase();
  if (_0x73f3b4 === "arm64" || _0x73f3b4 === "aarch64") {
    return "arm64";
  }
  return "amd64";
})();
let privateKey = "";
let publicKey = "";
function isValidPort(_0x2f537b) {
  try {
    if (_0x2f537b === null || _0x2f537b === undefined || _0x2f537b === "") {
      return false;
    }
    if (typeof _0x2f537b === "string" && _0x2f537b.trim() === "") {
      return false;
    }
    const _0x458644 = parseInt(_0x2f537b);
    if (isNaN(_0x458644)) {
      return false;
    }
    if (_0x458644 < 1 || _0x458644 > 65535) {
      return false;
    }
    return true;
  } catch (_0x267e17) {
    return false;
  }
}
const pathsToDelete = [ "boot.log", "list.txt", "settings.json", "cert.pem", "private.key", "tunnel.json", "tunnel.yml" ];
function cleanupOldFiles() {
  pathsToDelete.forEach(_0xc215cb => {
    const _0x5c99b5 = path.join(FILE_PATH, _0xc215cb);
    fs.unlink(_0x5c99b5, () => {});
  });
  const _0x2cba21 = path.resolve(ROOT, ".tmp");
  if (fs.existsSync(_0x2cba21)) {
    try {
      fs.rmSync(_0x2cba21, {
        recursive: true,
        force: true
      });
    } catch (_0x4bc839) {}
  }
}
function cleanupFiles(_0x5f3df4 = {}) {
  const _0x1d07d0 = new Set([ "keypair.properties" ]);
  if (_0x5f3df4.keepFeed) {
    _0x1d07d0.add("feed.txt");
  }
  if (fs.existsSync(runtimeFilePath)) {
    try {
      const _0x5a99ea = fs.readdirSync(runtimeFilePath);
      for (const _0x57f5c1 of _0x5a99ea) {
        if (_0x1d07d0.has(_0x57f5c1)) {
          continue;
        }
        const _0x5061ea = path.resolve(runtimeFilePath, _0x57f5c1);
        try {
          const _0x30e114 = fs.statSync(_0x5061ea);
          if (_0x30e114.isDirectory()) {
            fs.rmSync(_0x5061ea, {
              recursive: true,
              force: true
            });
          } else {
            fs.unlinkSync(_0x5061ea);
          }
        } catch (_0x1578b0) {}
      }
    } catch (_0xb6e204) {
      console.error("Cleanup failed:", _0xb6e204.message);
    }
  }
  const _0x275567 = path.resolve(ROOT, ".tmp");
  if (fs.existsSync(_0x275567)) {
    try {
      fs.rmSync(_0x275567, {
        recursive: true,
        force: true
      });
    } catch (_0x5b6ce3) {}
  }
}
function clearConsole() {
  process.stdout.write("c");
}
function deleteLinks() {
  try {
    if (!UPLOAD_URL) {
      return;
    }
    if (!fs.existsSync(feedPath)) {
      return;
    }
    let _0x11fac2;
    try {
      _0x11fac2 = fs.readFileSync(feedPath, "utf-8");
    } catch {
      return null;
    }
    const _0x845725 = Buffer.from(_0x11fac2, "base64").toString("utf-8");
    const _0x54458f = _0x845725.split("\n").filter(_0x5a6846 => SCHEME_RE.test(_0x5a6846));
    if (_0x54458f.length === 0) {
      return;
    }
    const _0x2be122 = {
      nodes: _0x54458f
    };
    return axios.post(UPLOAD_URL + "/api/delete-nodes", JSON.stringify(_0x2be122), {
      headers: {
        "Content-Type": "application/json"
      }
    }).catch(() => null);
  } catch (_0x3ac05f) {
    return null;
  }
}
function argoType() {
  if (DISABLE_ARGO === "true" || DISABLE_ARGO === true) {
    console.log("DISABLE_ARGO is set to true, disable argo tunnel");
    return;
  }
  if (!ARGO_AUTH || !ARGO_DOMAIN) {
    console.log("ARGO_DOMAIN or ARGO_AUTH variable is empty, use quick tunnel");
    return;
  }
  if (ARGO_AUTH.includes("TunnelSecret")) {
    fs.writeFileSync(path.join(FILE_PATH, "tunnel.json"), ARGO_AUTH);
    const _0x433713 = "\n  tunnel: " + ARGO_AUTH.split('"')[11] + "\n  credentials-file: " + path.join(FILE_PATH, "tunnel.json") + "\n  protocol: http2\n  \n  ingress:\n    - hostname: " + ARGO_DOMAIN + "\n      service: http://localhost:" + ARGO_PORT + "\n      originRequest:\n        noTLSVerify: true\n    - service: http_status:404\n  ";
    fs.writeFileSync(path.join(FILE_PATH, "tunnel.yml"), _0x433713);
  } else {
    console.log("Using token connect to tunnel, please set " + ARGO_PORT + " in cloudflare");
  }
}
async function sha256Matches(_0x32acf6, _0x5f06a2) {
  if (!_0x5f06a2) {
    return true;
  }
  const _0xecafbe = await sha256(_0x32acf6);
  return _0xecafbe.toLowerCase() === _0x5f06a2.toLowerCase();
}
function sha256(_0x483667) {
  return new Promise((resolve, reject) => {
    const _0x49e4c1 = crypto.createHash("sha256");
    const _0x187216 = fs.createReadStream(_0x483667);
    _0x187216.on("data", _0x4d4426 => _0x49e4c1.update(_0x4d4426));
    _0x187216.on("end", () => resolve(_0x49e4c1.digest("hex")));
    _0x187216.on("error", reject);
  });
}
async function downloadLibrary(_0xa2399, _0x1a4954, _0x4e6931) {
  const _0x4f5f18 = path.resolve(libraryDir, _0x1a4954);
  if (fs.existsSync(_0x4f5f18) && await sha256Matches(_0x4f5f18, _0x4e6931)) {
    console.log("Using cached native library: " + _0x4f5f18);
    return _0x4f5f18;
  }
  await fs.promises.mkdir(libraryDir, {
    recursive: true
  });
  const _0xa3b7fb = path.resolve(libraryDir, _0x1a4954 + ".download");
  const _0x111e5e = fs.createWriteStream(_0xa3b7fb);
  console.log("Downloading " + _0xa2399 + " -> " + _0x4f5f18);
  const _0x160602 = await axios.get(_0xa2399, {
    responseType: "stream",
    timeout: 18e4
  });
  if (_0x160602.status < 200 || _0x160602.status >= 300) {
    throw new Error("Failed to download " + _0xa2399 + ": HTTP " + _0x160602.status);
  }
  _0x160602.data.pipe(_0x111e5e);
  await new Promise((_0x1faebc, _0xd45787) => _0x111e5e.on("finish", _0x1faebc).on("error", _0xd45787));
  if (!await sha256Matches(_0xa3b7fb, _0x4e6931)) {
    throw new Error("SHA-256 mismatch for " + _0xa3b7fb);
  }
  await fs.promises.rename(_0xa3b7fb, _0x4f5f18);
  return _0x4f5f18;
}
function createService(_0x393341, _0x42ac9a, _0x17b064, _0x278333, _0x1cd325) {
  const _0x41a1d6 = koffi.load(_0x42ac9a);
  const _0x27295b = _0x41a1d6.func("int " + _0x17b064 + "(str)");
  const _0x3a7517 = _0x41a1d6.func("int " + _0x278333 + "()");
  return {
    name: _0x393341,
    start: () => {
      _0x27295b.async(_0x1cd325 || "", (_0x52858c, _0xb97c2c) => {
        if (_0x52858c) {
          console.error(_0x393341 + " native service failed: " + _0x52858c.message);
        } else if (_0xb97c2c !== 0) {
          console.warn(_0x393341 + " native service exited with code " + _0xb97c2c);
        }
      });
    },
    stop: () => new Promise((resolve, reject) => {
      try {
        _0x3a7517.async((_0x50a259, _0x5e35cb) => {
          if (_0x50a259) {
            return reject(_0x50a259);
          }
          resolve(_0x5e35cb);
        });
      } catch (_0x3b6cda) {
        resolve(-1);
      }
    })
  };
}
const _X25519_P = (0x1n << 0xffn) - 0x13n;
const _X25519_A24 = 0x1db41n;
function _clampScalar(_0x4313cc) {
  _0x4313cc[0] &= 248;
  _0x4313cc[31] &= 127;
  _0x4313cc[31] |= 64;
}
function _mod(_0x5121ac) {
  _0x5121ac = (_0x5121ac % _X25519_P + _X25519_P) % _X25519_P;
  return _0x5121ac;
}
function _decodeLE(_0x44bf22) {
  let _0x2c72cd = 0x0n;
  for (let _0x5c079e = _0x44bf22.length - 1; _0x5c079e >= 0; _0x5c079e--) {
    _0x2c72cd = _0x2c72cd << 0x8n | BigInt(_0x44bf22[_0x5c079e]);
  }
  return _0x2c72cd;
}
function _encodeLE(_0xe3b45f) {
  const _0x103a32 = Buffer.alloc(32);
  for (let _0x472a05 = 0; _0x472a05 < 32; _0x472a05++) {
    _0x103a32[_0x472a05] = Number(_0xe3b45f & 0xffn);
    _0xe3b45f >>= 0x8n;
  }
  return _0x103a32;
}
function _x25519(_0x237b9f, _0x582fbb) {
  let _0x5cd2d7 = _decodeLE(_0x582fbb);
  let _0x1fa026 = 0x1n;
  let _0x57df86 = 0x0n;
  let _0x5988c7 = _0x5cd2d7;
  let _0x3ebf30 = 0x1n;
  let _0x238302 = 0;
  for (let _0x36fe51 = 254; _0x36fe51 >= 0; _0x36fe51--) {
    const _0x4515e3 = Math.floor(_0x36fe51 / 8);
    const _0xb4997e = (_0x237b9f[_0x4515e3] & 255) >> _0x36fe51 % 8 & 1;
    _0x238302 ^= _0xb4997e;
    if (_0x238302) {
      [_0x1fa026, _0x5988c7] = [ _0x5988c7, _0x1fa026 ];
      [_0x57df86, _0x3ebf30] = [ _0x3ebf30, _0x57df86 ];
    }
    _0x238302 = _0xb4997e;
    const _0x1dd9d4 = _mod(_0x1fa026 + _0x57df86);
    const _0x1de05b = _mod(_0x1dd9d4 * _0x1dd9d4);
    const _0x1cc1fc = _mod(_0x1fa026 - _0x57df86 + _X25519_P);
    const _0x70a32 = _mod(_0x1cc1fc * _0x1cc1fc);
    const _0x3e7dfa = _mod(_0x1de05b - _0x70a32 + _X25519_P);
    const _0x531e90 = _mod(_0x5988c7 + _0x3ebf30);
    const _0x5a0e87 = _mod(_0x5988c7 - _0x3ebf30 + _X25519_P);
    const _0x105c2f = _mod(_0x5a0e87 * _0x1dd9d4);
    const _0x951af3 = _mod(_0x531e90 * _0x1cc1fc);
    _0x5988c7 = _mod((_0x105c2f + _0x951af3) * (_0x105c2f + _0x951af3));
    _0x3ebf30 = _mod(_0x5cd2d7 * _mod((_0x105c2f - _0x951af3 + _X25519_P) * (_0x105c2f - _0x951af3 + _X25519_P)));
    _0x1fa026 = _mod(_0x1de05b * _0x70a32);
    _0x57df86 = _mod(_0x3e7dfa * _mod(_0x1de05b + _X25519_A24 * _0x3e7dfa));
  }
  if (_0x238302) {
    [_0x1fa026, _0x5988c7] = [ _0x5988c7, _0x1fa026 ];
    [_0x57df86, _0x3ebf30] = [ _0x3ebf30, _0x57df86 ];
  }
  const _0xb2d7c2 = _modPow(_0x57df86, _X25519_P - 0x2n, _X25519_P);
  return _encodeLE(_mod(_0x1fa026 * _0xb2d7c2));
}
function _modPow(_0x2b8b80, _0x2a9606, _0x2c95cd) {
  let _0xc9284d = 0x1n;
  _0x2b8b80 = _0x2b8b80 % _0x2c95cd;
  while (_0x2a9606 > 0x0n) {
    if (_0x2a9606 % 0x2n === 0x1n) {
      _0xc9284d = _0xc9284d * _0x2b8b80 % _0x2c95cd;
    }
    _0x2a9606 >>= 0x1n;
    _0x2b8b80 = _0x2b8b80 * _0x2b8b80 % _0x2c95cd;
  }
  return _0xc9284d;
}
function generateRealityKeyPair() {
  const _0x286436 = crypto.randomBytes(32);
  _clampScalar(_0x286436);
  const _0x2440c2 = Buffer.alloc(32);
  _0x2440c2[0] = 9;
  const _0x34de6e = _x25519(_0x286436, _0x2440c2);
  return {
    privateKey: _0x286436.toString("base64url"),
    publicKey: _0x34de6e.toString("base64url")
  };
}
function generateOrLoadKeyPair() {
  if (fs.existsSync(keypairPath)) {
    const _0x58d5be = fs.readFileSync(keypairPath, "utf8");
    const _0x530c2a = _0x58d5be.match(/PrivateKey:\s*(.*)/);
    const _0x299e95 = _0x58d5be.match(/PublicKey:\s*(.*)/);
    if (_0x530c2a && _0x299e95) {
      privateKey = _0x530c2a[1];
      publicKey = _0x299e95[1];
      console.log("Private Key:", privateKey);
      console.log("Public Key:", publicKey);
      return;
    }
  }
  const _0x1eb5d2 = generateRealityKeyPair();
  privateKey = _0x1eb5d2.privateKey;
  publicKey = _0x1eb5d2.publicKey;
  fs.writeFileSync(keypairPath, "PrivateKey: " + privateKey + "\nPublicKey: " + publicKey + "\n", "utf8");
  console.log("Private Key:", privateKey);
  console.log("Public Key:", publicKey);
}
const FALLBACK_EC_KEY = "-----BEGIN EC PARAMETERS-----\nBggqhkjOPQMBBw==\n-----END EC PARAMETERS-----\n-----BEGIN EC PRIVATE KEY-----\nMHcCAQEEIM4792SEtPqIt1ywqTd/0bYidBqpYV/++siNnfBYsdUYoAoGCCqGSM49\nAwEHoUQDQgAE1kHafPj07rJG+HboH2ekAI4r+e6TL38GWASANnngZreoQDF16ARa\n/TsyLyFoPkhLxSbehH/NBEjHtSZGaDhMqQ==\n-----END EC PRIVATE KEY-----\n";
const FALLBACK_CERT = "-----BEGIN CERTIFICATE-----\nMIIBejCCASGgAwIBAgIUfWeQL3556PNJLp/veCFxGNj9crkwCgYIKoZIzj0EAwIw\nEzERMA8GA1UEAwwIYmluZy5jb20wHhcNMjUwOTE4MTgyMDIyWhcNMzUwOTE2MTgy\nMDIyWjATMREwDwYDVQQDDAhiaW5nLmNvbTBZMBMGByqGSM49AgEGCCqGSM49AwEH\nA0IABNZB2nz49O6yRvh26B9npACOK/nuky9/BlgEgDZ54Ga3qEAxdegEWv07Mi8h\naD5IS8Um3oR/zQRIx7UmRmg4TKmjUzBRMB0GA1UdDgQWBBTV1cFID7UISE7PLTBR\nBfGbgkrMNzAfBgNVHSMEGDAWgBTV1cFID7UISE7PLTBRBfGbgkrMNzAPBgNVHRMB\nAf8EBTADAQH/MAoGCCqGSM49BAMCA0cAMEQCIAIDAJvg0vd/ytrQVvEcSm6XTlB+\neQ6OFb9LbLYL9f+sAiAffoMbi4y/0YUSlTtz7as9S8/lciBF5VCUoVIKS+vX2g==\n-----END CERTIFICATE-----\n";
function ensureTlsCertificates(_0x42e4cc, _0x4e31fd) {
  if (fs.existsSync(_0x42e4cc) && fs.existsSync(_0x4e31fd)) {
    return;
  }
  fs.mkdirSync(path.dirname(_0x42e4cc), {
    recursive: true
  });
  try {
    execSync("openssl version", {
      stdio: "ignore"
    });
    execSync('openssl ecparam -genkey -name prime256v1 -out "' + _0x4e31fd + '"', {
      stdio: "ignore"
    });
    execSync('openssl req -new -x509 -days 3650 -key "' + _0x4e31fd + '" -out "' + _0x42e4cc + '" -subj "/CN=bing.com"', {
      stdio: "ignore"
    });
    return;
  } catch (_0x2eaed0) {}
  fs.writeFileSync(_0x4e31fd, FALLBACK_EC_KEY);
  fs.writeFileSync(_0x42e4cc, FALLBACK_CERT);
}
function buildCoreConfig(_0x4e147c, _0x487316) {
  const _0x578a3 = [];
  const _0x512577 = {
    uuid: UUID
  };
  const _0x4d3a3b = {
    type: SCHEME_A,
    tag: "link-in-1",
    listen: "::",
    listen_port: ARGO_PORT,
    users: [ _0x512577 ],
    transport: {}
  };
  _0x4d3a3b.transport.type = MODE_KIND;
  _0x4d3a3b.transport.path = "/gw-argo";
  _0x4d3a3b.transport.early_data_header_name = "Sec-WebSocket-Protocol";
  _0x578a3.push(_0x4d3a3b);
  if (isValidPort(PORT_A)) {
    _0x578a3.push({
      type: SCHEME_B,
      tag: "link-in-2",
      listen: "::",
      listen_port: parseInt(PORT_A),
      users: [ {
        uuid: UUID,
        flow: "xtls-rprx-vision"
      } ],
      tls: {
        enabled: true,
        server_name: "www.iij.ad.jp",
        reality: {
          enabled: true,
          handshake: {
            server: "www.iij.ad.jp",
            server_port: 443
          },
          private_key: privateKey,
          short_id: [ "" ]
        }
      }
    });
  }
  if (isValidPort(PORT_B)) {
    const _0x5eb548 = {
      password: UUID
    };
    const _0xfd0064 = {
      enabled: true,
      alpn: [ "h3" ],
      certificate_path: _0x4e147c,
      key_path: _0x487316
    };
    _0x578a3.push({
      type: SCHEME_D,
      tag: "link-in-3",
      listen: "::",
      listen_port: parseInt(PORT_B),
      users: [ _0x5eb548 ],
      masquerade: "https://bing.com",
      tls: _0xfd0064
    });
  }
  if (isValidPort(PORT_C)) {
    const _0x484524 = {
      uuid: UUID
    };
    const _0x81d6e6 = {
      enabled: true,
      alpn: [ "h3" ],
      certificate_path: _0x4e147c,
      key_path: _0x487316
    };
    _0x578a3.push({
      type: SCHEME_E,
      tag: "link-in-4",
      listen: "::",
      listen_port: parseInt(PORT_C),
      users: [ _0x484524 ],
      congestion_control: "bbr",
      tls: _0x81d6e6
    });
  }
  if (isValidPort(PORT_E)) {
    _0x578a3.push({
      type: SCHEME_G,
      tag: "link-in-5",
      listen: "::",
      listen_port: parseInt(PORT_E),
      users: [ {
        username: UUID.substring(0, 8),
        password: UUID.slice(-12)
      } ]
    });
  }
  if (isValidPort(PORT_D)) {
    const _0x2b4cdb = {
      password: UUID
    };
    const _0x3a759e = {
      enabled: true,
      certificate_path: _0x4e147c,
      key_path: _0x487316
    };
    _0x578a3.push({
      type: SCHEME_F,
      tag: "link-in-6",
      listen: "::",
      listen_port: parseInt(PORT_D),
      users: [ _0x2b4cdb ],
      tls: _0x3a759e
    });
  }
  const _0x43affa = [ {
    type: SCHEME_H,
    tag: "gw-out-1",
    mtu: 1280,
    address: [ "172.16.0.2/32", "2606:4700:110:8dfe:d141:69bb:6b80:925/128" ],
    private_key: "YFYOAdbw1bKTHlNNi+aEjBM3BO7unuFC5rOkMRAz9XY=",
    peers: [ {
      address: "engage.cloudflareclient.com",
      port: 2408,
      public_key: "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=",
      allowed_ips: [ "0.0.0.0/0", "::/0" ],
      reserved: [ 78, 135, 76 ]
    } ]
  } ];
  const makeRuleSet = (_0x2defb2, _0x8f7485) => ({
    tag: _0x2defb2,
    type: "remote",
    format: "binary",
    url: _0x8f7485
  });
  const _0xa62610 = [ makeRuleSet("netflix", "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/sing/geo/geosite/netflix.srs") ];
  const _0x25d90a = [ "netflix" ];
  let _0x4a66ef = YT_WARPOUT === true || YT_WARPOUT === "true";
  if (!_0x4a66ef) {
    try {
      const _0x83c2fe = execSync('curl -o /dev/null -m 2 -s -w "%{http_code}" https://www.youtube.com', {
        encoding: "utf8"
      }).trim();
      _0x4a66ef = _0x83c2fe !== "200";
    } catch (_0x39f8b7) {
      if (_0x39f8b7.output && _0x39f8b7.output[1]) {
        const _0x2807e = _0x39f8b7.output[1].toString().trim();
        _0x4a66ef = _0x2807e !== "200";
      } else {
        _0x4a66ef = true;
      }
    }
  }
  if (_0x4a66ef) {
    _0xa62610.push(makeRuleSet("youtube", "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/sing/geo/geosite/youtube.srs"));
    _0x25d90a.push("youtube");
    console.log("Add YouTube outbound rule");
  }
  const _0x36b216 = {
    default_http_client: "http-client-direct",
    rule_set: _0xa62610,
    rules: [ {
      rule_set: _0x25d90a,
      outbound: "gw-out-1"
    } ],
    final: "direct"
  };
  const _0x42e348 = _0x36b216;
  const _0x42ac9e = {
    log: {
      disabled: true,
      level: "error",
      timestamp: true
    },
    http_clients: [ {
      tag: "http-client-direct"
    } ],
    inbounds: _0x578a3,
    endpoints: _0x43affa,
    outbounds: [ {
      type: "direct",
      tag: "direct"
    } ],
    route: _0x42e348
  };
  return _0x42ac9e;
}
function cloudflaredPayload() {
  if (DISABLE_ARGO === "true" || DISABLE_ARGO === true) {
    return null;
  }
  if (ARGO_AUTH && ARGO_DOMAIN) {
    if (ARGO_AUTH.match(/^[A-Z0-9a-z=]{120,250}$/)) {
      const _0x13cf1f = {
        args: [ "tunnel", "--edge-ip-version", "auto", "--no-autoupdate", "--protocol", "http2", "run", "--token", ARGO_AUTH ]
      };
      return JSON.stringify(_0x13cf1f);
    } else if (ARGO_AUTH.match(/TunnelSecret/)) {
      return JSON.stringify({
        args: [ "tunnel", "--edge-ip-version", "auto", "--config", path.join(FILE_PATH, "tunnel.yml"), "run" ]
      });
    }
  }
  const _0x551610 = {
    args: [ "tunnel", "--edge-ip-version", "auto", "--no-autoupdate", "--protocol", "http2", "--logfile", bootLogPath, "--loglevel", "info", "--url", "http://localhost:" + ARGO_PORT ]
  };
  return JSON.stringify(_0x551610);
}
function corePayload() {
  const _0x3c917d = {
    config: coreConfigPath,
    workingDir: ".",
    disableColor: true
  };
  return JSON.stringify(_0x3c917d);
}
function waitForQuickTunnelDomain(_0x5acfda, _0x1e6039) {
  const _0x4731c9 = Date.now() + _0x1e6039;
  while (Date.now() < _0x4731c9) {
    try {
      if (fs.existsSync(_0x5acfda)) {
        const _0x5467a4 = fs.readFileSync(_0x5acfda, "utf8");
        const _0x2a516d = [ ..._0x5467a4.matchAll(/https:\/\/([A-Za-z0-9.-]+\.trycloudflare\.com)/g) ];
        if (_0x2a516d.length > 0) {
          return _0x2a516d[_0x2a516d.length - 1][1];
        }
      }
    } catch (_0xcec0cc) {}
    const _0x3ded93 = _0x4731c9 - Date.now();
    if (_0x3ded93 <= 0) {
      break;
    }
    const _0x4b828c = Math.min(1e3, _0x3ded93);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, _0x4b828c);
  }
  return null;
}
async function extractDomain() {
  if (DISABLE_ARGO === "true" || DISABLE_ARGO === true) {
    return null;
  }
  if (ARGO_AUTH && ARGO_DOMAIN) {
    console.log("ARGO_DOMAIN:", ARGO_DOMAIN + "\n");
    return ARGO_DOMAIN;
  }
  console.log("Waiting for quick tunnel domain in log...");
  let _0xc4b594 = waitForQuickTunnelDomain(bootLogPath, 3e4);
  if (!_0xc4b594) {
    console.log("Quick tunnel domain not found, retrying...");
    try {
      fs.unlinkSync(bootLogPath);
    } catch (_0x1c00b1) {}
    await new Promise(_0x10d6a8 => setTimeout(_0x10d6a8, 5e3));
    _0xc4b594 = waitForQuickTunnelDomain(bootLogPath, 3e4);
  }
  if (_0xc4b594) {
    console.log("ArgoDomain:", _0xc4b594 + "\n");
  } else {
    console.log("ArgoDomain not found");
  }
  return _0xc4b594;
}
async function getMetaInfo() {
  try {
    const _0xb0dbed = await axios.get("https://api.ip.sb/geoip", {
      headers: {
        "User-Agent": "Mozilla/5.0",
        timeout: 3e3
      }
    });
    if (_0xb0dbed.data && _0xb0dbed.data.country_code && _0xb0dbed.data.isp) {
      return (_0xb0dbed.data.country_code + "-" + _0xb0dbed.data.isp).replace(/\s+/g, "_");
    }
  } catch (_0x52f917) {
    try {
      const _0x26cdb9 = await axios.get("http://ip-api.com/json", {
        headers: {
          "User-Agent": "Mozilla/5.0",
          timeout: 3e3
        }
      });
      if (_0x26cdb9.data && _0x26cdb9.data.status === "success" && _0x26cdb9.data.countryCode && _0x26cdb9.data.org) {
        return (_0x26cdb9.data.countryCode + "-" + _0x26cdb9.data.org).replace(/\s+/g, "_");
      }
    } catch (_0x2b43aa) {}
  }
  return "Unknown";
}
async function generateLinks(_0x8865d5) {
  let _0x1f838b = "";
  try {
    const _0x18d53f = await axios.get("http://ipv4.ip.sb", {
      timeout: 3e3
    });
    _0x1f838b = _0x18d53f.data.trim();
  } catch (_0x3251e1) {
    try {
      _0x1f838b = execSync("curl -sm 3 ipv4.ip.sb").toString().trim();
    } catch (_0x304ede) {
      try {
        const _0x3fbb04 = await axios.get("http://ipv6.ip.sb", {
          timeout: 3e3
        });
        _0x1f838b = "[" + _0x3fbb04.data.trim() + "]";
      } catch (_0x2900a7) {
        try {
          _0x1f838b = "[" + execSync("curl -sm 3 ipv6.ip.sb").toString().trim() + "]";
        } catch (_0x457510) {
          console.error("Failed to get IP address:", _0x457510.message);
        }
      }
    }
  }
  const _0x1d96dc = await getMetaInfo();
  const _0x30ed4c = NAME ? NAME + "-" + _0x1d96dc : _0x1d96dc;
  await new Promise(_0x1bdc00 => setTimeout(_0x1bdc00, 2e3));
  let _0x3fe915 = "";
  if (DISABLE_ARGO !== "true" && DISABLE_ARGO !== true && _0x8865d5) {
    const _0x502253 = {
      v: "2",
      ps: "" + _0x30ed4c,
      add: CFIP,
      port: CFPORT,
      id: UUID,
      aid: "0",
      scy: "auto",
      net: MODE_KIND,
      type: "none",
      host: _0x8865d5,
      path: "/gw-argo?ed=2560",
      tls: "tls",
      sni: _0x8865d5,
      alpn: "",
      fp: "firefox"
    };
    const _0x125cb0 = SCHEME_A + "://" + Buffer.from(JSON.stringify(_0x502253)).toString("base64");
    _0x3fe915 = _0x125cb0;
  }
  if (isValidPort(PORT_C)) {
    _0x3fe915 += "\n" + SCHEME_E + "://" + UUID + ":@" + _0x1f838b + ":" + PORT_C + "?sni=www.bing.com&congestion_control=bbr&udp_relay_mode=native&alpn=h3&allow_insecure=1#" + _0x30ed4c;
  }
  if (isValidPort(PORT_B)) {
    _0x3fe915 += "\n" + SCHEME_D + "://" + UUID + "@" + _0x1f838b + ":" + PORT_B + "/?sni=www.bing.com&insecure=1&alpn=h3&obfs=none#" + _0x30ed4c;
  }
  if (isValidPort(PORT_A)) {
    _0x3fe915 += "\n" + SCHEME_B + "://" + UUID + "@" + _0x1f838b + ":" + PORT_A + "?encryption=none&flow=xtls-rprx-vision&security=reality&sni=www.iij.ad.jp&fp=firefox&pbk=" + publicKey + "&type=tcp&headerType=none#" + _0x30ed4c;
  }
  if (isValidPort(PORT_D)) {
    _0x3fe915 += "\n" + SCHEME_F + "://" + UUID + "@" + _0x1f838b + ":" + PORT_D + "?security=tls&sni=" + _0x1f838b + "&fp=chrome&insecure=1&allowInsecure=1#" + _0x30ed4c;
  }
  if (isValidPort(PORT_E)) {
    const _0xcb6e8e = Buffer.from(UUID.substring(0, 8) + ":" + UUID.slice(-12)).toString("base64");
    _0x3fe915 += "\n" + SCHEME_G + "://" + _0xcb6e8e + "@" + _0x1f838b + ":" + PORT_E + "#" + _0x30ed4c;
  }
  console.log("[32m" + Buffer.from(_0x3fe915).toString("base64") + "");
  console.log("\n[35mLogs will be deleted in 45 seconds, you can copy the above links[0m");
  fs.writeFileSync(feedPath, Buffer.from(_0x3fe915).toString("base64"));
  fs.writeFileSync(listPath, _0x3fe915, "utf8");
  console.log(FILE_PATH + "/feed.txt saved successfully");
  return _0x3fe915;
}
async function sendTelegram() {
  if (!BOT_TOKEN || !CHAT_ID) {
    console.log("TG variables is empty, skipping link push");
    return;
  }
  try {
    const _0x2f49d8 = fs.readFileSync(feedPath, "utf8");
    const _0x4d1f07 = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
    const _0x19b599 = NAME.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
    const _0x20c8b8 = {
      chat_id: CHAT_ID,
      text: "**" + _0x19b599 + " · Link feed — Flux · Bereit · Listo · Готово · じゅんびかんりょう · 준비됨 · Pronto**\n```" + _0x2f49d8 + "```",
      parse_mode: "MarkdownV2"
    };
    const _0x4c90c7 = _0x20c8b8;
    const _0x487df6 = {
      params: _0x4c90c7
    };
    await axios.post(_0x4d1f07, null, _0x487df6);
    console.log("Telegram message sent successfully");
  } catch (_0x6ccc52) {
    console.error("Failed to send Telegram message", _0x6ccc52);
  }
}
async function uploadLinks() {
  if (UPLOAD_URL && PROJECT_URL) {
    const _0x599147 = PROJECT_URL + "/" + FEED_PATH;
    const _0xaa88b8 = {
      [FEED_TOKEN]: [ _0x599147 ]
    };
    const _0x5c8f4a = _0xaa88b8;
    try {
      const _0x17a173 = await axios.post(UPLOAD_URL + "/api/add-" + FEED_TOKEN + "s", _0x5c8f4a, {
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (_0x17a173.status === 200) {
        console.log("Feed synced");
      }
    } catch (_0x2a317e) {}
  } else if (UPLOAD_URL) {
    if (!fs.existsSync(listPath)) {
      return;
    }
    const _0xf4c108 = fs.readFileSync(listPath, "utf-8");
    const _0x55fb1b = _0xf4c108.split("\n").filter(_0x34ba95 => SCHEME_RE.test(_0x34ba95));
    if (_0x55fb1b.length === 0) {
      return;
    }
    try {
      const _0x16a483 = {
        nodes: _0x55fb1b
      };
      const _0x16e32d = await axios.post(UPLOAD_URL + "/api/add-nodes", JSON.stringify(_0x16a483), {
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (_0x16e32d.status === 200) {
        console.log("Feed synced");
      }
    } catch (_0xcd7f8) {}
  }
}
async function addVisitTask() {
  if (!AUTO_ACCESS || !PROJECT_URL) {
    console.log("Skipping adding automatic access task");
    return;
  }
  try {
    const _0x4d0855 = {
      url: PROJECT_URL
    };
    await axios.post("https://oooo.serv00.net/add-url", _0x4d0855, {
      headers: {
        "Content-Type": "application/json"
      }
    });
    console.log("Automatic access task added successfully");
  } catch (_0x53454b) {
    console.error("Add URL failed: " + _0x53454b.message);
  }
}
function startHttpServer(_0x351989) {
  const _0x4c863e = http.createServer((_0x598108, _0x4b692e) => {
    if (_0x598108.method !== "GET") {
      _0x4b692e.statusCode = 405;
      _0x4b692e.end("Method Not Allowed");
      return;
    }
    const _0x29ac2f = new URL(_0x598108.url, "http://localhost");
    if (_0x29ac2f.pathname === feedRoute) {
      _0x4b692e.setHeader("Content-Type", "text/plain; charset=utf-8");
      const _0x22b6fa = Buffer.from(_0x351989).toString("base64");
      _0x4b692e.end(_0x22b6fa);
    } else if (_0x29ac2f.pathname === "/") {
      try {
        const _0x24193a = path.join(__dirname, "index.html");
        const _0x395397 = fs.readFileSync(_0x24193a, "utf8");
        _0x4b692e.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8"
        });
        _0x4b692e.end(_0x395397);
      } catch (_0xe1d7e2) {
        _0x4b692e.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8"
        });
        _0x4b692e.end("Hello world!<br><br>You can access /" + FEED_PATH + " (default: /feed) to get your links!");
      }
    } else {
      _0x4b692e.statusCode = 404;
      _0x4b692e.end("Not Found");
    }
  });
  _0x4c863e.listen(PORT, "0.0.0.0", () => {
    console.log("HTTP server is listening on " + PORT);
  });
  _0x4c863e.on("error", _0x53a0de => {
    if (_0x53a0de.code === "EADDRINUSE") {
      console.error("Port " + PORT + " is already in use.");
    } else {
      console.error("HTTP server error:", _0x53a0de.message);
    }
  });
}
async function startServer() {
  deleteLinks();
  if (!fs.existsSync(FILE_PATH)) {
    fs.mkdirSync(FILE_PATH);
    console.log(FILE_PATH + " is created");
  }
  cleanupOldFiles();
  argoType();
  const _0x34efae = "https://00.ssss.nyc.mn";
  const _0x155c9f = await downloadLibrary(_0x34efae + "/freebsd-sbx.so", "sbx.so");
  let _0x5199de = null;
  if (DISABLE_ARGO !== "true" && DISABLE_ARGO !== true) {
    _0x5199de = await downloadLibrary(_0x34efae + "/freebsd-bot.so", "bot.so");
  }
  if (PORT_A) {
    generateOrLoadKeyPair();
  }
  const _0x33c13a = path.join(FILE_PATH, "cert.pem");
  const _0x3d2d7b = path.join(FILE_PATH, "private.key");
  const _0x52deee = !!PORT_B || !!PORT_C || !!PORT_D;
  if (_0x52deee) {
    ensureTlsCertificates(_0x33c13a, _0x3d2d7b);
  }
  const _0x2d88fa = buildCoreConfig(_0x33c13a, _0x3d2d7b);
  fs.writeFileSync(coreConfigPath, JSON.stringify(_0x2d88fa, null, 2));
  const _0x5c698b = [];
  const _0x243e8a = createService("core", _0x155c9f, "Start" + "Sing" + "Box", "Stop" + "Sing" + "Box", corePayload());
  _0x5c698b.push(_0x243e8a);
  let _0x510975 = null;
  if (_0x5199de) {
    const _0x1f320a = cloudflaredPayload();
    if (_0x1f320a) {
      _0x510975 = createService("cloudflared", _0x5199de, "StartCloudflared", "StopCloudflared", _0x1f320a);
      _0x5c698b.push(_0x510975);
    }
  }
  async function gracefulShutdown() {
    for (let _0x431180 = _0x5c698b.length - 1; _0x431180 >= 0; _0x431180--) {
      try {
        await _0x5c698b[_0x431180].stop();
      } catch (_0x2802e1) {}
    }
    process.exit(0);
  }
  process.on("SIGINT", gracefulShutdown);
  process.on("SIGTERM", gracefulShutdown);
  _0x5c698b.forEach(_0x5b61b3 => _0x5b61b3.start());
  await new Promise(_0x416a66 => setTimeout(_0x416a66, 1e3));
  console.log("web is running");
  if (_0x510975) {
    console.log("bot is running");
  }
  await new Promise(_0x105f3f => setTimeout(_0x105f3f, 5e3));
  const _0x47cb79 = await extractDomain();
  const _0x526511 = await generateLinks(_0x47cb79);
  startHttpServer(_0x526511);
  await sendTelegram();
  await uploadLinks();
  await addVisitTask();
  setTimeout(() => {
    cleanupFiles({
      keepFeed: true
    });
    clearConsole();
    console.log("App is running");
  }, 45e3);
}
startServer();
setInterval(() => {}, 1e3);