// Gói nhiều tệp thành một tệp .zip (không nén, kiểu "stored"). Đủ cho vài tệp CSV nhỏ,
// không cần thêm thư viện. Tên tệp ghi dạng UTF-8.

const BANG_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(du: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < du.length; i++) c = BANG_CRC[(c ^ du[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function gioDos(t: Date): { gio: number; ngay: number } {
  return {
    gio: (t.getHours() << 11) | (t.getMinutes() << 5) | Math.floor(t.getSeconds() / 2),
    ngay: ((Math.max(t.getFullYear(), 1980) - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate(),
  };
}

export type TepZip = { ten: string; noiDung: string | Uint8Array };

export function taoZip(tep: TepZip[], luc: Date = new Date()): Uint8Array {
  const ma = new TextEncoder();
  const { gio, ngay } = gioDos(luc);
  const phan: Uint8Array[] = [];
  const danhMuc: Uint8Array[] = [];
  let viTri = 0;

  for (const t of tep) {
    const ten = ma.encode(t.ten);
    const du = typeof t.noiDung === "string" ? ma.encode(t.noiDung) : t.noiDung;
    const crc = crc32(du);

    const dau = new Uint8Array(30 + ten.length);
    const v = new DataView(dau.buffer);
    v.setUint32(0, 0x04034b50, true);
    v.setUint16(4, 20, true); // phiên bản cần để giải nén
    v.setUint16(6, 0x0800, true); // tên tệp UTF-8
    v.setUint16(8, 0, true); // không nén
    v.setUint16(10, gio, true);
    v.setUint16(12, ngay, true);
    v.setUint32(14, crc, true);
    v.setUint32(18, du.length, true);
    v.setUint32(22, du.length, true);
    v.setUint16(26, ten.length, true);
    v.setUint16(28, 0, true);
    dau.set(ten, 30);

    const muc = new Uint8Array(46 + ten.length);
    const w = new DataView(muc.buffer);
    w.setUint32(0, 0x02014b50, true);
    w.setUint16(4, 20, true);
    w.setUint16(6, 20, true);
    w.setUint16(8, 0x0800, true);
    w.setUint16(10, 0, true);
    w.setUint16(12, gio, true);
    w.setUint16(14, ngay, true);
    w.setUint32(16, crc, true);
    w.setUint32(20, du.length, true);
    w.setUint32(24, du.length, true);
    w.setUint16(28, ten.length, true);
    w.setUint32(42, viTri, true);
    muc.set(ten, 46);

    phan.push(dau, du);
    danhMuc.push(muc);
    viTri += dau.length + du.length;
  }

  const coDanhMuc = danhMuc.reduce((a, m) => a + m.length, 0);
  const cuoi = new Uint8Array(22);
  const c = new DataView(cuoi.buffer);
  c.setUint32(0, 0x06054b50, true);
  c.setUint16(8, tep.length, true);
  c.setUint16(10, tep.length, true);
  c.setUint32(12, coDanhMuc, true);
  c.setUint32(16, viTri, true);

  const tatCa = [...phan, ...danhMuc, cuoi];
  const kq = new Uint8Array(tatCa.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of tatCa) {
    kq.set(p, o);
    o += p.length;
  }
  return kq;
}
