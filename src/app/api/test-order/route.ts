import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

export async function POST(request: Request) {
  console.log('🔥 API CALLED - NEW VERSION');
  
  try {
    const orderData = await request.json();
    
    console.log('📋 Customer ID received:', orderData.customer.id);
    console.log('📋 Customer ID type:', typeof orderData.customer.id);
    console.log('📋 Is customer ID a string?', typeof orderData.customer.id === 'string');
    
    const customerId = orderData.customer.id;
    const currentDate = new Date().toISOString().split('T')[0];
    
    console.log('🎯 About to create order with Cliente field as:', [customerId]);
    
    // Create order with detailed logging
    const orderRecord = await tables.pedidos.create([
      {
        fields: {
          'Cliente': [customerId],
          'Fecha Pedido': currentDate
        }
      }
    ]);

    return NextResponse.json({ success: true, orderId: orderRecord[0].id });

  } catch (error) {
    console.log('💥 ERROR DETAILS:');
    console.log('   - Error type:', error instanceof Error ? error.constructor.name : 'Unknown');
    console.log('   - Error message:', error instanceof Error ? error.message : 'Unknown');
    console.log('   - Full error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown',
      errorCode: error instanceof Error ? error.constructor.name : 'Unknown'
    }, { status: 500 });
  }
}