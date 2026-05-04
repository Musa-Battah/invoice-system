import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET specific client
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const result = await query('SELECT * FROM clients WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT update client
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { name, email, phone, address } = await request.json();
    
    const result = await query(
      'UPDATE clients SET name = $1, email = $2, phone = $3, address = $4 WHERE id = $5 RETURNING *',
      [name, email, phone, address, id]
    );
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE client
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await query('DELETE FROM clients WHERE id = $1', [id]);
    return NextResponse.json({ message: 'Client deleted' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}