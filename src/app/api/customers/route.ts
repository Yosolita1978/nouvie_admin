import { NextResponse } from 'next/server';
import { tables } from '@/lib/airtable';

export async function GET() {
  try {
    const records = await tables.customers
      .select({
        fields: [
          'Identificación',
          'Nombre Completo',
          'Email',
          'Telefono',
          'Ciudad',
          'Dirección',
          'Activo'
        ],
        filterByFormula: '{Activo} = "Si"', // Only active customers
        sort: [{ field: 'Nombre Completo', direction: 'asc' }]
      })
      .all();

    const customers = records.map(record => ({
      id: record.id,
      identificacion: record.fields['Identificación'],
      nombreCompleto: record.fields['Nombre Completo'],
      email: record.fields['Email'],
      telefono: record.fields['Telefono'],
      ciudad: record.fields['Ciudad'],
      direccion: record.fields['Dirección'],
      activo: record.fields['Activo']
    }));

    return NextResponse.json({
      success: true,
      customers
    });

  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}