'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InvoiceForm({ clients }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    client_id: '',
    issue_date: '',
    due_date: '',
    tax_rate: 0,
    notes: ''
  });

  useEffect(() => {
  if (!formData.issue_date) {
    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, issue_date: today }));
  }
}, []);
  
  const [items, setItems] = useState([
    { description: '', quantity: 1, unit_price: 0 }
  ]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate subtotal, tax, and total
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.quantity * item.unit_price);
  }, 0);
  
  const taxAmount = subtotal * (formData.tax_rate / 100);
  const total = subtotal + taxAmount;

  // Add new line item
  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unit_price: 0 }]);
  };

  // Remove line item
  const removeItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Update line item
  const updateItem = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = field === 'quantity' || field === 'unit_price' 
      ? parseFloat(value) || 0 
      : value;
    setItems(updatedItems);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate
    if (!formData.client_id) {
      alert('Please select a client');
      setIsSubmitting(false);
      return;
    }
    
    if (items.some(item => !item.description || item.quantity <= 0 || item.unit_price <= 0)) {
      alert('Please complete all line items');
      setIsSubmitting(false);
      return;
    }
    
    const invoiceData = {
      ...formData,
      items: items.filter(item => item.description)
    };
    
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceData)
      });
      
      if (res.ok) {
        const invoice = await res.json();
        router.push(`/invoices/${invoice.id}`);
      } else {
        const error = await res.json();
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      alert('Failed to create invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format currency for display
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      {/* Client Selection */}
      <div className="form-group">
        <label>Select Client *</label>
        <select
          value={formData.client_id}
          onChange={(e) => setFormData({...formData, client_id: e.target.value})}
          required
        >
          <option value="">-- Select a client --</option>
          {clients.map(client => (
            <option key={client.id} value={client.id}>
              {client.name} - {client.email}
            </option>
          ))}
        </select>
      </div>
      
      {/* Invoice Dates */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="form-group">
          <label>Issue Date *</label>
          <input
            type="date"
            value={formData.issue_date}
            onChange={(e) => setFormData({...formData, issue_date: e.target.value})}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Due Date *</label>
          <input
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData({...formData, due_date: e.target.value})}
            required
          />
        </div>
      </div>
      
      {/* Line Items Table */}
      <h3 style={{ margin: '20px 0 10px 0' }}>Line Items</h3>
      <div className="table-container">
        <table className="invoice-items-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    placeholder="Item description"
                    style={{ width: '100%' }}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    min="0.01"
                    step="0.01"
                    style={{ width: '80px' }}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={item.unit_price}
                    onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                    min="0"
                    step="0.01"
                    style={{ width: '100px' }}
                    required
                  />
                </td>
                <td>{formatCurrency(item.quantity * item.unit_price)}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="btn-danger"
                    style={{ padding: '4px 8px' }}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="5">
                <button type="button" onClick={addItem} className="add-item-btn">
                  + Add Line Item
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      {/* Totals Section */}
      <div style={{ marginTop: '20px', textAlign: 'right' }}>
        <div className="form-group" style={{ display: 'inline-block', width: '300px' }}>
          <label>Tax Rate (%)</label>
          <input
            type="number"
            value={formData.tax_rate}
            onChange={(e) => setFormData({...formData, tax_rate: parseFloat(e.target.value) || 0})}
            step="0.1"
            min="0"
          />
        </div>
        
        <div style={{ marginTop: '10px' }}>
          <div><strong>Subtotal:</strong> {formatCurrency(subtotal)}</div>
          <div><strong>Tax ({formData.tax_rate}%):</strong> {formatCurrency(taxAmount)}</div>
          <div style={{ fontSize: '20px', marginTop: '10px' }}>
            <strong>Total: {formatCurrency(total)}</strong>
          </div>
        </div>
      </div>
      
      {/* Notes */}
      <div className="form-group" style={{ marginTop: '20px' }}>
        <label>Notes (Optional)</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows="3"
          placeholder="Payment terms, thank you message, etc."
        />
      </div>
      
      {/* Submit Button */}
      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Invoice'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}