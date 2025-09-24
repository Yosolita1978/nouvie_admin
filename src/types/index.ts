export interface Customer {
    id: string;
    identificacion: string;
    nombreCompleto: string;
    email: string;
    telefono: string;
    ciudad: string;
    direccion: string;
    activo: string;
  }
  
  export interface Product {
    id: string;
    nombre: string;
    um: string; // Unit of measure
    tipo: string;
    precio: number;
    stockStatus: string;
    uso: string; // Category: Etiqueta, Envase, Producto, Merchandising
  }
  
  export interface OrderItem {
    product: Product;
    quantity: number;
    subtotal: number;
  }
  
  export interface CustomerSelectProps {
    onCustomerSelect: (customer: Customer) => void;
    selectedCustomer?: Customer;
  }
  
  export interface ProductSelectProps {
    onAddToOrder: (item: OrderItem) => void;
  }