import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

export async function GET() {
  try {
    // Try to get table schema by attempting to create a test record
    // This will show us what fields are available

    console.log('Checking PEDIDOS table...');
    
    // Check PEDIDOS table structure
    let pedidosFields: string[] = [];
    try {
      // Try to get any existing records to see field structure
      const existingPedidos = await tables.pedidos.select({ maxRecords: 1 }).firstPage();
      if (existingPedidos.length > 0) {
        pedidosFields = Object.keys(existingPedidos[0].fields);
      }
    } catch (error) {
      console.log('No existing PEDIDOS records');
    }

    console.log('Checking PEDIDO_PRODUCTOS table...');
    
    // Check PEDIDO_PRODUCTOS table structure
    let pedidoProductosFields: string[] = [];
    try {
      const existingPedidoProductos = await tables.productPedido.select({ maxRecords: 1 }).firstPage();
      if (existingPedidoProductos.length > 0) {
        pedidoProductosFields = Object.keys(existingPedidoProductos[0].fields);
      }
    } catch (error) {
      console.log('No existing PEDIDO_PRODUCTOS records');
    }

    return NextResponse.json({
      success: true,
      tables: {
        pedidos: {
          name: 'PEDIDOS',
          fields: pedidosFields,
          hasRecords: pedidosFields.length > 0
        },
        productPedido: {
          name: 'PRODUCTO_PEDIDO', 
          fields: pedidoProductosFields,
          hasRecords: pedidoProductosFields.length > 0
        }
      },
      message: 'Table structure retrieved',
    });

  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      tables: {
        pedidos: { error: 'Could not access PEDIDOS table' },
        productPedido: { error: 'Could not access PEDIDO_PRODUCTOS table' }
      },
      message: 'Table structure retrieved',
    }, { status: 500 });
  }
}