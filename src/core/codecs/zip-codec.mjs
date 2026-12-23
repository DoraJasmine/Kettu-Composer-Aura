/**
 * Zero-Dependency Pure-Node ZIP Reader & Writer (`node:zlib`)
 *
 * Supports standard STORE (0) and DEFLATE (8) entries.
 * Built-in safety guardrails:
 *  - Zip-Slip protection (rejects `..`, drive letters, absolute paths)
 *  - File count cap & total uncompressed byte cap (anti zip-bomb)
 */
import zlib from 'node:zlib';

const SIG_LOCAL_FILE = 0x04034b50;
const SIG_CENTRAL_DIR = 0x02014b50;
const SIG_EOCD = 0x06054b50;

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function isZipBuffer(buf) {
  return Buffer.isBuffer(buf) && buf.length >= 22 && buf.readUInt32LE(0) === SIG_LOCAL_FILE;
}

function sanitizeZipEntryPath(rawName) {
  const norm = rawName.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!norm || norm.endsWith('/')) return null; // directory entry
  const parts = norm.split('/').filter(Boolean);
  for (const seg of parts) {
    if (seg === '..' || seg === '.' || seg.includes(':') || seg.includes('\0')) {
      throw new Error(`Unsafe ZIP entry path rejected: ${rawName}`);
    }
  }
  return parts.join('/');
}

export function extractZipBuffer(buf, options = {}) {
  const maxFiles = options.maxFiles ?? 250;
  const maxTotalBytes = options.maxTotalBytes ?? 30 * 1024 * 1024;
  if (!Buffer.isBuffer(buf) || buf.length < 22) {
    throw new Error('Invalid ZIP buffer');
  }

  // Locate End of Central Directory (search backwards within last 65KB)
  let eocdPos = -1;
  const minPos = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minPos; i--) {
    if (buf.readUInt32LE(i) === SIG_EOCD) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('Malformed ZIP: EOCD record not found');

  const totalEntries = buf.readUInt16LE(eocdPos + 10);
  const cdOffset = buf.readUInt32LE(eocdPos + 16);
  if (totalEntries > maxFiles) {
    throw new Error(`ZIP contains too many entries (${totalEntries} > ${maxFiles})`);
  }

  const files = new Map();
  let totalUncompressed = 0;
  let pos = cdOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== SIG_CENTRAL_DIR) {
      throw new Error('Malformed ZIP central directory');
    }
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOff = buf.readUInt32LE(pos + 42);
    const rawName = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;

    const safePath = sanitizeZipEntryPath(rawName);
    if (!safePath) continue;

    totalUncompressed += uncompSize;
    if (totalUncompressed > maxTotalBytes) {
      throw new Error(`ZIP exceeds maximum uncompressed budget (${maxTotalBytes} bytes)`);
    }

    if (localOff + 30 > buf.length || buf.readUInt32LE(localOff) !== SIG_LOCAL_FILE) {
      throw new Error(`Malformed local header for ZIP entry: ${safePath}`);
    }
    const localNameLen = buf.readUInt16LE(localOff + 26);
    const localExtraLen = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + localNameLen + localExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);

    let data;
    if (method === 0) {
      data = Buffer.from(compData);
    } else if (method === 8) {
      data = zlib.inflateRawSync(compData);
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for ${safePath}`);
    }
    files.set(safePath, data);
  }

  return files;
}

/**
 * Create a standard ZIP buffer from an array of `{ path, data }` entries (DEFLATE compressed).
 */
export function createZipBuffer(entries) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const entry of entries) {
    const safePath = sanitizeZipEntryPath(entry.path);
    if (!safePath) continue;
    const nameBuf = Buffer.from(safePath, 'utf8');
    const rawData = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const compData = zlib.deflateRawSync(rawData, { level: 6 });
    const crc = crc32(rawData);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(SIG_LOCAL_FILE, 0);
    localHdr.writeUInt16LE(20, 4); // version needed
    localHdr.writeUInt16LE(0x0800, 6); // UTF-8
    localHdr.writeUInt16LE(8, 8); // DEFLATE
    localHdr.writeUInt32LE(crc, 14);
    localHdr.writeUInt32LE(compData.length, 18);
    localHdr.writeUInt32LE(rawData.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    localParts.push(localHdr, nameBuf, compData);

    const cdHdr = Buffer.alloc(46);
    cdHdr.writeUInt32LE(SIG_CENTRAL_DIR, 0);
    cdHdr.writeUInt16LE(20, 4);
    cdHdr.writeUInt16LE(20, 6);
    cdHdr.writeUInt16LE(0x0800, 8);
    cdHdr.writeUInt16LE(8, 10);
    cdHdr.writeUInt32LE(crc, 16);
    cdHdr.writeUInt32LE(compData.length, 20);
    cdHdr.writeUInt32LE(rawData.length, 24);
    cdHdr.writeUInt16LE(nameBuf.length, 28);
    cdHdr.writeUInt32LE(offset, 42);

    cdParts.push(cdHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + compData.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(SIG_EOCD, 0);
  eocd.writeUInt16LE(cdParts.length / 2, 8);
  eocd.writeUInt16LE(cdParts.length / 2, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}
