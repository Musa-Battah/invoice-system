import { query } from '@/lib/db';
import InvoiceForm from '@/components/InvoiceForm';

async function getClients() {
  const result = await query('SELECT id, name, email FROM clients ORDER BY name');
  return result.rows;
}

export default async function NewInvoicePage() {
  const clients = await getClients();
  
  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Create New Invoice</h1>
      <InvoiceForm clients={clients} />
    </div>
  );
}