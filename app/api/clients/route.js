import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET all clients
export async function GET() {
  try {
    const result = await query('SELECT * FROM clients ORDER BY name');
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST new client
export async function POST(request) {
  try {
    const { name, email, phone, address } = await request.json();
    
    const result = await query(
      'INSERT INTO clients (name, email, phone, address) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, phone, address]
    );
    
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}