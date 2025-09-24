import Airtable from 'airtable';

// Configure Airtable
const base = new Airtable({
  apiKey: process.env.AIRTABLE_API_KEY,
}).base(process.env.NEXT_PUBLIC_AIRTABLE_BASE_ID!);

// Export your tables for easy access
export const tables = {
    customers: base('Customers'),
    products: base('Products'),
    pedidos: base('Pedidos'),
    productPedido: base('Producto_Pedido'),
  };

export default base;