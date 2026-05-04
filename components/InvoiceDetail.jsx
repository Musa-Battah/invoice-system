'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PDFDownloadLink } from '@react-pdf/renderer';
import InvoicePDF from './InvoicePDF';

export default function InvoiceDetail({ invoice: initialInvoice }) {
  const router = useRouter();
  const [invoice, setInvoice] = useState(initialInvoice);
  const [updating, setUpdating] = useState(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const updateStatus = async (newStatus) => {
    if (!confirm(`Mark this invoice as ${newStatus}?`)) return;
    
    setUpdating(true);
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        setInvoice({ ...invoice, status: newStatus });
      } else {
        alert('Failed to update status');
      }
    } catch (err) {
      alert('Error updating status');
    } finally {
      setUpdating(false);
    }
  };

  const deleteInvoice = async () => {
    if (!confirm('Delete this invoice? This action cannot be undone.')) return;
    
    setUpdating(true);
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'DELETE'
      });
      
      if (res.ok) {
        router.push('/invoices');
      } else {
        alert('Failed to delete invoice');
      }
    } catch (err) {
      alert('Error deleting invoice');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'paid': return 'status-paid';
      case 'overdue': return 'status-overdue';
      default: return 'status-pending';
    }
  };

  const handleViewPDF = async () => {
  const blob = await fetch(`/api/invoices/${invoice.id}/pdf`).then(res => res.blob());
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  URL.revokeObjectURL(url);
};

  return (
    <div>
      {/* Header with actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Invoice #{invoice.invoice_number}</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => updateStatus('paid')}
            className="btn-primary"
            disabled={updating || invoice.status === 'paid'}
            style={{ background: invoice.status === 'paid' ? '#9CA3AF' : '#10B981' }}
          >
            Mark as Paid
          </button>
          <button
            onClick={deleteInvoice}
            className="btn-danger"
            disabled={updating}
          >
            Delete
          </button>

                {/* PDF Download Button */}
                <PDFDownloadLink
                  document={<InvoicePDF invoice={invoice} />}
                  fileName={`invoice-${invoice.invoice_number}.pdf`}
                >
                  {({ loading }) => (
                    <button className="btn-primary" disabled={loading} style={{ background: '#EF4444' }}>
                      {loading ? 'Generating PDF...' : '📄 Download PDF'}
                    </button>
                  )}
                </PDFDownloadLink>

          <button
            onClick={() => router.back()}
            className="btn-secondary"
          >
            Back
          </button>
        </div>
      </div>
      
      {/* Status Badge */}
      <div style={{ marginBottom: '20px' }}>
        <span className={getStatusBadgeClass(invoice.status)}>
          Status: {invoice.status.toUpperCase()}
        </span>
      </div>
      
      {/* Invoice Info Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '15px' }}>Invoice Details</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p><strong>Invoice Number:</strong> {invoice.invoice_number}</p>
            <p><strong>Issue Date:</strong> {formatDate(invoice.issue_date)}</p>
            <p><strong>Due Date:</strong> {formatDate(invoice.due_date)}</p>
            {invoice.notes && <p><strong>Notes:</strong> {invoice.notes}</p>}
          </div>
          <div>
            <p><strong>Tax Rate:</strong> {invoice.tax_rate}%</p>
            <p><strong>Subtotal:</strong> {formatCurrency(invoice.subtotal)}</p>
            <p><strong>Tax Amount:</strong> {formatCurrency(invoice.tax_amount)}</p>
            <p style={{ fontSize: '18px', marginTop: '10px' }}>
              <strong>Total: {formatCurrency(invoice.total)}</strong>
            </p>
          </div>
        </div>
      </div>
      
      {/* Client Info Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '15px' }}>Client Information</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p><strong>Name:</strong> {invoice.client_name}</p>
            <p><strong>Email:</strong> {invoice.client_email}</p>
          </div>
          <div>
            {invoice.phone && <p><strong>Phone:</strong> {invoice.phone}</p>}
            {invoice.address && <p><strong>Address:</strong> {invoice.address}</p>}
          </div>
        </div>
      </div>
      
      {/* Line Items Table */}
      <div className="card">
        <h2 style={{ marginBottom: '15px' }}>Line Items</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.description}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td>{formatCurrency(item.unit_price)}</td>
                  <td>{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="total-row">
                <td colSpan="3" style={{ textAlign: 'right' }}><strong>Subtotal:</strong></td>
                <td>{formatCurrency(invoice.subtotal)}</td>
              </tr>
              <tr className="total-row">
                <td colSpan="3" style={{ textAlign: 'right' }}><strong>Tax ({invoice.tax_rate}%):</strong></td>
                <td>{formatCurrency(invoice.tax_amount)}</td>
              </tr>
              <tr className="total-row">
                <td colSpan="3" style={{ textAlign: 'right' }}><strong>Total:</strong></td>
                <td><strong>{formatCurrency(invoice.total)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}