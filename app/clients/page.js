import { query } from '@/lib/db';
import ClientList from '@/components/ClientList';

async function getClients() {
  const result = await query('SELECT * FROM clients ORDER BY created_at DESC');
  return result.rows;
}

export default async function ClientsPage() {
  const clients = await getClients();
  
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Clients</h1>
        <a href="/clients/new" className="btn-primary" style={{ textDecoration: 'none' }}>+ Add Client</a>
      </div>
      
      <ClientList clients={clients} />
    </div>
  );
}