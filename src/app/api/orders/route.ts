import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

interface OrderRequest {
  customer: {
    id: string;
    nombreCompleto: string;
    identificacion: string;
    email: string;
    telefono: string;
    direccion: string;
    ciudad: string;
  };
  items: Array<{
    product: {
      id: string;
      nombre: string;
      precio: number;
      um: string;
    };
    quantity: number;
    subtotal: number;
  }>;
  totals: {
    subtotal: number;
    tax: number;
    total: number;
  };
}

export async function POST(request: Request) {
  console.log('=== ORDER API CALLED ===');
  
  try {
    const rawBody = await request.text();
    console.log('Raw request body:', rawBody);
    
    const orderData: OrderRequest = JSON.parse(rawBody);
    console.log('Parsed order data:', JSON.stringify(orderData, null, 2));
    
    // Log customer ID specifically
    console.log('Customer ID type:', typeof orderData.customer?.id);
    console.log('Customer ID value:', orderData.customer?.id);
    
    // Log first product ID
    if (orderData.items && orderData.items.length > 0) {
      console.log('First product ID type:', typeof orderData.items[0].product?.id);
      console.log('First product ID value:', orderData.items[0].product?.id);
    }
    
    // Validate required data
    if (!orderData.customer || !orderData.items || orderData.items.length === 0) {
      console.log('❌ Validation failed - missing data');
      return NextResponse.json({
        success: false,
        error: 'Datos de pedido incompletos'
      }, { status: 400 });
    }

    // Generate order number and date
    const orderNumber = `PED-${Date.now()}`;
    const currentDate = new Date().toISOString().split('T')[0];
    
    console.log('About to create order with customer ID:', orderData.customer.id);

    // Create main order record in PEDIDOS table (only writeable fields)
    const orderRecord = await tables.pedidos.create([
      {
        fields: {
          'Cliente': [orderData.customer.id], // Link to customer record
          'Fecha Pedido': currentDate
        }
      }
    ]);

    const mainOrderId = orderRecord[0].id;
    console.log('✅ Order created with ID:', mainOrderId);

    // Create line items - log each one before creating
    const lineItemsData = orderData.items.map((item, index) => {
      console.log(`Preparing line item ${index + 1}: Product ID = ${item.product.id}, Quantity = ${item.quantity}`);
      
      return {
        fields: {
          'Pedido': [mainOrderId],
          'Producto': [item.product.id],
          'Cantidad': item.quantity
        }
      };
    });

    console.log('About to create line items...');
    const lineItemRecords = await tables.productPedido.create(lineItemsData);
    console.log('✅ Created', lineItemRecords.length, 'line items');

    console.log('=== ORDER CREATION COMPLETE ===');

    return NextResponse.json({
      success: true,
      order: {
        id: mainOrderId,
        orderNumber: orderNumber,
        customer: orderData.customer.nombreCompleto,
        itemCount: orderData.items.length,
        lineItems: lineItemRecords.length
      },
      message: 'Pedido creado exitosamente'
    });

  } catch (error: unknown) {
    console.error('=== ORDER CREATION FAILED ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : 'Unknown');
    console.error('Error:', error instanceof Error ? error : 'Unknown');
    console.error('Message:', error instanceof Error ? error.message : 'Unknown');
    console.error('Full error object:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Error interno del servidor',
      errorType: error instanceof Error ? error.constructor.name : 'Unknown'
    }, { status: 500 });
  }
}