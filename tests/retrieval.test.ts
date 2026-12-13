import path from "path";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../src/lib/constants";
import { loadKbFromDir } from "../src/lib/kb";
import { retrieve, tokenize } from "../src/lib/retrieval";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const articles = loadKbFromDir(path.join(root, "content/kb"));

function top(query: string): string | undefined {
  return retrieve(query, articles, 3)[0]?.slug;
}

describe("knowledge base files", () => {
  it("loads 15 articles with known categories", () => {
    expect(articles).toHaveLength(15);
    expect(new Set(articles.map((article) => article.slug)).size).toBe(15);
    for (const article of articles) {
      expect(CATEGORIES).toContain(article.category);
      expect(article.title.length).toBeGreaterThan(8);
      expect(article.body.length).toBeGreaterThan(400);
    }
  });
});

describe("tokenize", () => {
  it("drops short words and stopwords", () => {
    expect(tokenize("The band is not on the patient")).toEqual(["band", "patient"]);
  });
});

describe("retrieve", () => {
  it("returns nothing for an empty query", () => {
    expect(retrieve("   ", articles, 3)).toEqual([]);
  });

  it("respects the limit", () => {
    const hits = retrieve("patient clinic band gateway portal", articles, 2);
    expect(hits.length).toBeLessThanOrEqual(2);
  });

  it("ranks the bluetooth article for a pairing problem", () => {
    expect(top("vitaband will not pair over bluetooth to the clinic ipad")).toBe(
      "bluetooth-pairing-clinic-ipad",
    );
  });

  it("ranks the epic article for an ADT miss", () => {
    expect(top("epic fhir adt admissions are not creating patients")).toBe("epic-fhir-adt-feed");
  });

  it("ranks the replacement article for a cracked band", () => {
    expect(top("cracked housing replacement serial rma")).toBe("vitaband-replacement");
  });

  it("ranks the audit article for a survey export", () => {
    expect(top("audit log export for the surveyor timed out")).toBe("audit-log-export");
  });

  it("ranks the SSO article for an Azure redirect loop", () => {
    expect(top("azure ad sso redirect loop")).toBe("azure-ad-sso");
  });

  it("ranks the threshold article for a SpO2 limit", () => {
    expect(top("spo2 alarm threshold firing at 92")).toBe("spo2-alarm-thresholds");
  });

  it("ranks night mode for quiet hours", () => {
    expect(top("night mode quiet hours non-actionable alarms")).toBe("night-mode-alarm-routing");
  });

  it("ranks billing for a quote mismatch", () => {
    expect(top("invoice seats do not match the quote")).toBe("seat-licenses-and-invoices");
  });

  it("ranks the CSV article when diastolic is missing", () => {
    expect(top("csv export missing diastolic values")).toBe("vitals-csv-export");
  });

  it("ranks the clinic app article for a crash", () => {
    expect(top("clinic app crashes on ipados opening the patient list")).toBe("clinic-app-crash-ipados");
  });

  it("ranks the threshold article when someone asks how to acknowledge", () => {
    expect(top("How do I acknowledge an alarm from the clinic app? They cannot find the button.")).toBe(
      "spo2-alarm-thresholds",
    );
  });

  it("ranks the offline checklist for a unit outage", () => {
    expect(top("Monitoring was down for 40 minutes. Third outage on the unit.")).toBe(
      "vitaband-offline-checklist",
    );
  });
});
