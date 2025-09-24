import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

export async function GET() {
  try {
    // Test all your tables
    const customers = await tables.customers.select({ maxRecords: 1 }).firstPage();
    const products = await tables.products.select({ maxRecords: 1 }).firstPage();
    const pedidos = await tables.pedidos.select({ maxRecords: 1 }).firstPage();
    const pedidoProductos = await tables.productPedido.select({ maxRecords: 1 }).firstPage();

    return NextResponse.json({
      success: true,
      message: 'All Airtable connections successful!',
      data: {
        customers: {
          count: customers.length,
          firstRecord: customers[0]?.id,
          fields: customers[0] ? Object.keys(customers[0].fields) : []
        },
        products: {
          count: products.length,
          firstRecord: products[0]?.id,
          fields: products[0] ? Object.keys(products[0].fields) : []
        },
        pedidos: {
          count: pedidos.length,
          firstRecord: pedidos[0]?.id || 'No records (empty table)',
          fields: pedidos[0] ? Object.keys(pedidos[0].fields) : []
        },
        pedidoProductos: {
          count: pedidoProductos.length,
          firstRecord: pedidoProductos[0]?.id || 'No records (empty table)',
          fields: pedidoProductos[0] ? Object.keys(pedidoProductos[0].fields) : []
        }
      }
    });

  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}