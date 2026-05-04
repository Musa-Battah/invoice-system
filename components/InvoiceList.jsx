'use client';

export default function InvoiceList({ invoices }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  const getStatusClass = (status) => {
    switch(status) {
      case 'paid': return 'status-paid';
      case 'overdue': return 'status-overdue';
      default: return 'status-pending';
    }
  };
  
  if (invoices.length === 0) {
    return <div className="card">No invoices yet. Create your first invoice!</div>;
  }
  
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Invoice #</th>
            <th>Client</th>
            <th>Issue Date</th>
            <th>Due Date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map(invoice => (
            <tr key={invoice.id}>
              <td>{invoice.invoice_number}</td>
              <td>{invoice.client_name}</td>
              <td>{invoice.issue_date}</td>
              <td>{invoice.due_date}</td>
              <td>{formatCurrency(invoice.total)}</td>
              <td>
                <span className={getStatusClass(invoice.status)}>
                  {invoice.status}
                </span>
              </td>
              <td>
                <a href={`/invoices/${invoice.id}`} className="btn-primary" style={{ textDecoration: 'none', padding: '4px 12px', fontSize: '12px' }}>
                  View
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}