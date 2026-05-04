'use client';

import { useState } from 'react';

export default function ClientList({ clients: initialClients }) {
  const [clients, setClients] = useState(initialClients);
  
  const handleDelete = async (id) => {
    if (confirm('Delete this client? This will also delete their invoices.')) {
      const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setClients(clients.filter(c => c.id !== id));
      }
    }
  };
  
  if (clients.length === 0) {
    return <div className="card">No clients yet. Add your first client!</div>;
  }
  
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map(client => (
            <tr key={client.id}>
              <td>{client.name}</td>
              <td>{client.email}</td>
              <td>{client.phone || '-'}</td>
              <td>{client.address || '-'}</td>
              <td>
                <button 
                  onClick={() => handleDelete(client.id)}
                  className="btn-danger"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}