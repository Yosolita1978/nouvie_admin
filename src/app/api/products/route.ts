import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

export async function GET() {
  try {
    const records = await tables.products
      .select({
        fields: [
          'Nombre Producto',
          'UM',
          'Tipo Producto',
          'Precio Unitario',
          'Stock Status',
          'Uso'
        ],
        filterByFormula: '{Stock Status} != "Agotado"', // Only available products
        sort: [{ field: 'Nombre Producto', direction: 'asc' }]
      })
      .all();

    const products = records.map(record => ({
      id: record.id,
      nombre: record.fields['Nombre Producto'],
      um: record.fields['UM'],
      tipo: record.fields['Tipo Producto'],
      precio: record.fields['Precio Unitario'] || 0,
      stockStatus: record.fields['Stock Status'],
      uso: record.fields['Uso']
    }));

    return NextResponse.json({
      success: true,
      products
    });

  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}