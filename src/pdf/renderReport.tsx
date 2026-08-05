import { renderToBuffer } from "@react-pdf/renderer";
import { ReportDocument } from "./ReportDocument";
import type { ScanReport } from "@/lib/types";

/**
 * Renders a report to a PDF buffer. Kept in a `.tsx` module so the JSX element
 * carries the DocumentProps type `renderToBuffer` expects, rather than
 * casting in the route handler.
 */
export function renderReportPdf(report: ScanReport): Promise<Buffer> {
  return renderToBuffer(<ReportDocument report={report} />);
}
