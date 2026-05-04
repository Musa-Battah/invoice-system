'use client';

export default function DashboardStats({ stats }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Clients</h3>
        <div className="stat-value">{stats.totalClients}</div>
      </div>
      <div className="stat-card">
        <h3>Total Invoices</h3>
        <div className="stat-value">{stats.totalInvoices}</div>
      </div>
      <div className="stat-card">
        <h3>Paid Invoices</h3>
        <div className="stat-value">{stats.paidInvoices}</div>
      </div>
      <div className="stat-card">
        <h3>Total Revenue</h3>
        <div className="stat-value">{formatCurrency(stats.totalRevenue)}</div>
      </div>
    </div>
  );
}