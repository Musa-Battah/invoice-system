import { query } from '@/lib/db';
import InvoiceList from '@/components/InvoiceList';

async function getInvoices() {
  const result = await query(`
    SELECT i.*, c.name as client_name 
    FROM invoices i 
    JOIN clients c ON i.client_id = c.id 
    ORDER BY i.created_at DESC
  `);
  
  // Convert dates to strings to avoid React rendering errors
  const invoices = result.rows.map(invoice => ({
    ...invoice,
    issue_date: invoice.issue_date ? new Date(invoice.issue_date).toISOString().split('T')[0] : null,
    due_date: invoice.due_date ? new Date(invoice.due_date).toISOString().split('T')[0] : null,
    created_at: invoice.created_at ? new Date(invoice.created_at).toISOString() : null
  }));
  
  return invoices;
}

export default async function InvoicesPage() {
  const invoices = await getInvoices();
  
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Invoices</h1>
        <a href="/invoices/new" className="btn-primary" style={{ textDecoration: 'none' }}>+ Create Invoice</a>
      </div>
      
      <InvoiceList invoices={invoices} />
    </div>
  );
}