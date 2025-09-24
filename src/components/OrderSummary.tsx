'use client';

import { Customer, OrderItem } from '@/types';

interface OrderSummaryProps {
  customer?: Customer;
  orderItems: OrderItem[];
  onRemoveItem: (index: number) => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onSubmitOrder: () => void;
  isSubmitting?: boolean;
}

export default function OrderSummary({ 
  customer, 
  orderItems, 
  onRemoveItem, 
  onUpdateQuantity,
  onSubmitOrder,
  isSubmitting = false
}: OrderSummaryProps) {
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * 0.19; // 19% IVA
  const total = subtotal + tax;

  const canSubmitOrder = customer && orderItems.length > 0 && !isSubmitting;

  return (
    <div className="bg-white rounded-lg border border-lapis shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-cobalt">Resumen del Pedido</h2>
      </div>

      <div className="p-4 space-y-4">
        {/* Customer Info */}
        {customer ? (
          <div className="p-3 bg-aquamarine-10 rounded-lg border border-aquamarine-30">
            <h3 className="font-medium text-cobalt text-sm mb-2">Cliente:</h3>
            <div className="text-sm text-gray-700">
              <div className="font-medium">{customer.nombreCompleto}</div>
              <div>ID: {customer.identificacion}</div>
              <div>{customer.email}</div>
              <div>{customer.telefono}</div>
              <div className="text-xs text-gray-600 mt-1">{customer.direccion}, {customer.ciudad}</div>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-coquelicot-10 rounded-lg border border-coquelicot-30">
            <div className="text-coquelicot text-sm font-medium">
              ⚠️ Selecciona un cliente para continuar
            </div>
          </div>
        )}

        {/* Order Items */}
        <div>
          <h3 className="font-medium text-cobalt text-sm mb-3">Productos ({orderItems.length}):</h3>
          
          {orderItems.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {orderItems.map((item, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 pr-2">
                      <div className="font-medium text-sm text-gray-900 leading-tight">
                        {item.product.nombre}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {formatPrice(item.product.precio)} × {item.product.um}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(index)}
                      className="text-coquelicot hover-text-red-700 text-sm font-medium ml-2"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                        className="w-6 h-6 bg-gray-200 hover-bg-gray-300 rounded text-sm font-medium"
                      >
                        -
                      </button>
                      <span className="text-sm font-medium min-w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                        className="w-6 h-6 bg-gray-200 hover-bg-gray-300 rounded text-sm font-medium"
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="font-bold text-cobalt text-sm">
                      {formatPrice(item.subtotal)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-sm">No hay productos seleccionados</div>
            </div>
          )}
        </div>

        {/* Totals */}
        {orderItems.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-gray-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">IVA (19%):</span>
              <span className="font-medium">{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-cobalt pt-2 border-t border-gray-200">
              <span>Total:</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={onSubmitOrder}
          disabled={!canSubmitOrder}
          className={canSubmitOrder ? 'nouvie-button' : 'nouvie-button bg-gray-300 text-gray-500 cursor-not-allowed'}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Procesando...</span>
            </div>
          ) : (
            'Crear Pedido'
          )}
        </button>

        {!customer && orderItems.length > 0 && (
          <div className="text-xs text-coquelicot text-center">
            Selecciona un cliente para poder crear el pedido
          </div>
        )}

        {customer && orderItems.length === 0 && (
          <div className="text-xs text-coquelicot text-center">
            Agrega productos para poder crear el pedido
          </div>
        )}
      </div>
    </div>
  );
}