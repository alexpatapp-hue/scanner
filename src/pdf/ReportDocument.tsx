import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ScanReport, LegalSeverity } from "@/lib/types";
import { SEVERITY_LABEL } from "@/lib/severity";
import { DISCLAIMER_HEADING, DISCLAIMER_PARAGRAPHS } from "@/lib/disclaimer";

const SEVERITY_COLOR: Record<LegalSeverity, string> = {
  critical: "#991b1b",
  serious: "#9a3412",
  moderate: "#854d0e",
  minor: "#3f3f46",
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    color: "#18181b",
    lineHeight: 1.5,
    fontFamily: "Helvetica",
  },
  h1: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#52525b", marginBottom: 16 },
  meta: { fontSize: 9, color: "#52525b", marginBottom: 2 },
  disclaimerBox: {
    backgroundColor: "#fef3c7",
    borderLeftWidth: 3,
    borderLeftColor: "#b45309",
    padding: 10,
    marginTop: 12,
    marginBottom: 16,
  },
  disclaimerHeading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    marginBottom: 4,
    color: "#78350f",
  },
  disclaimerText: { fontSize: 8.5, color: "#78350f", marginBottom: 4 },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    marginTop: 12,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    paddingBottom: 4,
  },
  summaryRow: { flexDirection: "row", marginBottom: 12, gap: 8 },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 4,
    padding: 8,
  },
  summaryNumber: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  summaryLabel: { fontSize: 8, color: "#52525b" },
  violation: {
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 4,
    padding: 10,
    marginBottom: 8,
  },
  vHeaderRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  badge: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
  },
  vTitle: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 2, flex: 1, paddingRight: 8 },
  vCriterion: { fontSize: 8.5, color: "#1d4ed8", marginBottom: 4 },
  label: { fontFamily: "Helvetica-Bold", fontSize: 9 },
  body: { fontSize: 9, marginBottom: 4 },
  count: { fontSize: 8.5, color: "#52525b" },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    fontSize: 7.5,
    color: "#a1a1aa",
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export function ReportDocument({ report }: { report: ScanReport }) {
  const scannedDate = new Date(report.scannedAt).toLocaleString("en-IE");

  return (
    <Document
      title={`Accessibility pre-audit — ${report.url}`}
      author="EAA Accessibility Compliance Report Generator"
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Accessibility Pre-Audit Report</Text>
        <Text style={styles.subtitle}>
          European Accessibility Act — WCAG 2.1 Level AA automated screening
        </Text>

        <Text style={styles.meta}>Site scanned: {report.url}</Text>
        <Text style={styles.meta}>Date: {scannedDate}</Text>
        <Text style={styles.meta}>
          Standard: {report.standard} · Engine: {report.engine}
        </Text>

        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerHeading}>{DISCLAIMER_HEADING}</Text>
          {DISCLAIMER_PARAGRAPHS.map((p, i) => (
            <Text key={i} style={styles.disclaimerText}>
              {p}
            </Text>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Summary</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{report.violations.length}</Text>
            <Text style={styles.summaryLabel}>Rules failed</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{report.totalIssues}</Text>
            <Text style={styles.summaryLabel}>Total issues</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{report.incompleteCount}</Text>
            <Text style={styles.summaryLabel}>Need manual review</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{report.indicativeScore}</Text>
            <Text style={styles.summaryLabel}>Indicative score (not a grade)</Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          {(["critical", "serious", "moderate", "minor"] as LegalSeverity[]).map(
            (s) => (
              <View key={s} style={styles.summaryCard}>
                <Text style={[styles.summaryNumber, { color: SEVERITY_COLOR[s] }]}>
                  {report.severityBreakdown[s]}
                </Text>
                <Text style={styles.summaryLabel}>{SEVERITY_LABEL[s]}</Text>
              </View>
            ),
          )}
        </View>

        <Text style={styles.footer} fixed>
          <Text>Automated pre-audit — not a compliance certification.</Text>
        </Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>
          Findings ({report.violations.length}) — ranked by legal exposure
        </Text>

        {report.violations.length === 0 && (
          <Text style={styles.body}>
            No automatically detectable WCAG 2.1 AA violations were found. This
            does not confirm conformance — a manual audit is still required.
          </Text>
        )}

        {report.violations.map((v, i) => {
          const criterion = v.meta
            ? `WCAG ${v.meta.wcagCriterion} ${v.meta.wcagName} (Level ${v.meta.wcagLevel})`
            : v.wcagTags.join(", ").toUpperCase();
          return (
            <View key={i} style={styles.violation} wrap={false}>
              <View style={styles.vHeaderRow}>
                <Text style={styles.vTitle}>
                  {v.meta?.plainEnglish ? v.help : v.help}
                </Text>
                <Text
                  style={[
                    styles.badge,
                    { backgroundColor: SEVERITY_COLOR[v.legalSeverity] },
                  ]}
                >
                  {SEVERITY_LABEL[v.legalSeverity]}
                </Text>
              </View>
              <Text style={styles.vCriterion}>{criterion}</Text>

              {v.meta && (
                <>
                  <Text style={styles.body}>{v.meta.plainEnglish}</Text>
                  <Text style={styles.body}>
                    <Text style={styles.label}>Who is affected: </Text>
                    {v.meta.userImpact}
                  </Text>
                  <Text style={styles.body}>
                    <Text style={styles.label}>How to fix: </Text>
                    {v.meta.howToFix}
                  </Text>
                </>
              )}
              {!v.meta && (
                <Text style={styles.body}>
                  See the technical reference for remediation guidance:{" "}
                  {v.helpUrl}
                </Text>
              )}
              <Text style={styles.count}>
                {v.count} element{v.count === 1 ? "" : "s"} affected · axe rule:{" "}
                {v.id}
              </Text>
            </View>
          );
        })}

        <Text style={styles.footer} fixed>
          <Text>Automated pre-audit — not a compliance certification.</Text>
        </Text>
      </Page>
    </Document>
  );
}
