import { query } from '@/lib/db';
import DashboardStats from '@/components/DashboardStats';

async function getDashboardData() {
  const clients = await query('SELECT COUNT(*) as count FROM clients');
  const invoices = await query('SELECT COUNT(*) as count FROM invoices');
  const paidInvoices = await query("SELECT COUNT(*) as count FROM invoices WHERE status = 'paid'");
  const totalRevenue = await query("SELECT COALESCE(SUM(total), 0) as total FROM invoices WHERE status = 'paid'");
  
  return {
    totalClients: clients.rows[0].count,
    totalInvoices: invoices.rows[0].count,
    paidInvoices: paidInvoices.rows[0].count,
    totalRevenue: totalRevenue.rows[0].total
  };
}

export default async function Dashboard() {
  const data = await getDashboardData();
  
  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Dashboard</h1>
      <DashboardStats stats={data} />
      
      <div className="card">
        <h2 style={{ marginBottom: '15px' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <a href="/clients/new" className="btn-primary" style={{ textDecoration: 'none' }}>+ Add Client</a>
          <a href="/invoices/new" className="btn-primary" style={{ textDecoration: 'none' }}>+ Create Invoice</a>
        </div>
      </div>
    </div>
  );
};