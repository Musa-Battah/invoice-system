import { NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { query } from '@/lib/db';
import InvoicePDF from '@/components/InvoicePDF';

export async function GET(request, { params }) {
  const { id } = params;
  
  // Fetch invoice data
  const invoiceResult = await query(`
    SELECT i.*, c.name as client_name, c.email as client_email, c.phone, c.address
    FROM invoices i
    JOIN clients c ON i.client_id = c.id
    WHERE i.id = $1
  `, [id]);
  
  const itemsResult = await query(
    'SELECT * FROM invoice_items WHERE invoice_id = $1',
    [id]
  );
  
  const invoice = invoiceResult.rows[0];
  invoice.items = itemsResult.rows;
  
  // Generate PDF
  const pdfBuffer = await renderToBuffer(<InvoicePDF invoice={invoice} />);
  
  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
    },
  });
}