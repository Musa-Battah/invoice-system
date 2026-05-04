import { query } from '@/lib/db';
import InvoiceDetail from '@/components/InvoiceDetail';

async function getInvoice(id) {
  // Get invoice with client info
  const invoiceResult = await query(`
    SELECT i.*, c.name as client_name, c.email as client_email, c.phone, c.address
    FROM invoices i
    JOIN clients c ON i.client_id = c.id
    WHERE i.id = $1
  `, [id]);
  
  if (invoiceResult.rows.length === 0) {
    return null;
  }
  
  const invoice = invoiceResult.rows[0];
  
  // Get line items
  const itemsResult = await query(
    'SELECT * FROM invoice_items WHERE invoice_id = $1 ORDER BY id',
    [id]
  );
  
  invoice.items = itemsResult.rows;
  
  return invoice;
}

export default async function InvoiceDetailPage({ params }) {
  const { id } = await params;  // ← FIX: await the params Promise
  const invoice = await getInvoice(id);
  
  if (!invoice) {
    return (
      <div className="card">
        <h2>Invoice Not Found</h2>
        <p>The invoice you're looking for doesn't exist.</p>
        <a href="/invoices" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block', marginTop: '15px' }}>
          Back to Invoices
        </a>
      </div>
    );
  }
  
  return <InvoiceDetail invoice={invoice} />;
}