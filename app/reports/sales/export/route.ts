import { requireSession } from '../../../../src/auth/server.ts';
import { hasPermission } from '../../../../src/lib/auth.ts';
import { getSalesReport } from '../../../../src/db/sales-report.ts';
import { salesReportCsv } from '../../../../src/lib/sales-csv.ts';
import { istToday } from '../../../../src/lib/time.ts';
import { getTranslations } from '../../../i18n/server.ts';

export async function GET(request: Request) {
  const actor = await requireSession();
  const t = await getTranslations(); const params = new URL(request.url).searchParams;
  const from = params.get('from') ?? istToday(), to = params.get('to') ?? istToday();
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!hasPermission(actor.role, 'sales.view')) return new Response(t('Access restricted'), { status: 403, headers });
  try {
    const report = await getSalesReport(actor, from, to);
    return new Response(salesReportCsv(report, t.locale), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="no-meat-naan-sales-${from}-${to}-${t.locale}.csv"` } });
  } catch (error) { if (error instanceof RangeError) return new Response(t.message(error.message), { status: 400, headers }); throw error; }
}
