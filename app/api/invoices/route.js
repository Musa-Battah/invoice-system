import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET all invoices with client info
export async function GET() {
  try {
    const result = await query(`
      SELECT i.*, c.name as client_name, c.email as client_email
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      ORDER BY i.issue_date DESC
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create new invoice with items
export async function POST(request) {
  const pool = (await import('@/lib/db')).default;
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { client_id, issue_date, due_date, notes, items, tax_rate } = await request.json();
    
    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
    const tax_amount = subtotal * (tax_rate / 100);
    const total = subtotal + tax_amount;
    
    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}`;
    
    // Insert invoice
    const invoiceResult = await client.query(
      `INSERT INTO invoices (invoice_number, client_id, issue_date, due_date, notes, subtotal, tax_rate, tax_amount, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [invoiceNumber, client_id, issue_date, due_date, notes, subtotal, tax_rate, tax_amount, total]
    );
    
    const invoice = invoiceResult.rows[0];
    
    // Insert line items
    for (const item of items) {
      await client.query(
        `INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, total)
         VALUES ($1, $2, $3, $4, $5)`,
        [invoice.id, item.description, item.quantity, item.unit_price, item.quantity * item.unit_price]
      );
    }
    
    await client.query('COMMIT');
    
    return NextResponse.json(invoice, { status: 201 });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating invoice:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}