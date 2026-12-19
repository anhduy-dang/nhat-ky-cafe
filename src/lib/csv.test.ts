import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BOM, oCsv, taoCsv } from "./csv";
import { crc32, taoZip } from "./zip";

describe("CSV", () => {
  it("có BOM UTF-8 ở đầu để Excel đọc đúng dấu", () => {
    const s = taoCsv(["ten"], [{ ten: "Cà phê sữa đá" }]);
    expect(s.startsWith(BOM)).toBe(true);
    expect(Buffer.from(s, "utf8").subarray(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    expect(s).toBe(`${BOM}ten\r\nCà phê sữa đá\r\n`);
  });

  it("vô hiệu ô bắt đầu bằng =, +, -, @", () => {
    expect(oCsv("=1+1")).toBe("'=1+1");
    expect(oCsv("+84")).toBe("'+84");
    expect(oCsv("-2")).toBe("'-2");
    expect(oCsv("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(oCsv("=HYPERLINK(\"x\",\"y\")")).toBe(`"'=HYPERLINK(""x"",""y"")"`);
    expect(oCsv("Cà phê")).toBe("Cà phê");
  });

  it("bọc ô có dấu phẩy, ngoặc kép, xuống dòng", () => {
    expect(oCsv("a, b")).toBe('"a, b"');
    expect(oCsv('nói "ngon"')).toBe('"nói ""ngon"""');
    expect(oCsv("dòng 1\ndòng 2")).toBe('"dòng 1\ndòng 2"');
  });

  it("ô trống, số và mảng", () => {
    expect(oCsv(null)).toBe("");
    expect(oCsv(undefined)).toBe("");
    expect(oCsv(4.5)).toBe("4.5");
    expect(oCsv(["chocolate", "caramel"])).toBe("chocolate; caramel");
  });
});

describe("ZIP", () => {
  it("crc32 đúng chuẩn", () => {
    expect(crc32(new TextEncoder().encode("hello"))).toBe(0x3610a686);
  });

  it("giải nén được bằng công cụ unzip, giữ đúng nội dung", () => {
    let coUnzip = true;
    try {
      execFileSync("unzip", ["-v"], { stdio: "ignore" });
    } catch {
      coUnzip = false;
    }
    const zip = taoZip([
      { ten: "mon.csv", noiDung: taoCsv(["ten"], [{ ten: "Bạc xỉu" }]) },
      { ten: "nguyen_lieu.csv", noiDung: "a,b\r\n" },
    ]);
    const v = new DataView(zip.buffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50);
    expect(v.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    if (!coUnzip) return;
    const thuMuc = mkdtempSync(join(tmpdir(), "zip-"));
    writeFileSync(join(thuMuc, "x.zip"), zip);
    execFileSync("unzip", ["-q", "x.zip"], { cwd: thuMuc });
    expect(readFileSync(join(thuMuc, "mon.csv"), "utf8")).toBe(`${BOM}ten\r\nBạc xỉu\r\n`);
    expect(readFileSync(join(thuMuc, "nguyen_lieu.csv"), "utf8")).toBe("a,b\r\n");
  });
});
