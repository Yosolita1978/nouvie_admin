'use client';

import { Customer, OrderItem } from '@/types';

interface OrderSummaryProps {
  customer?: Customer;
  orderItems: OrderItem[];
  onRemoveItem: (index: number) => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onSubmitOrder: () => void;
  isSubmitting?: boolean;
  isMobile?: boolean;
}

interface SummaryData {
  customer?: Customer;
  orderItems: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  canSubmitOrder: boolean;
  isSubmitting: boolean;
  onSubmitOrder: () => void;
  formatPrice: (price: number) => string;
}

interface MobileSummaryProps extends SummaryData {
  onSubmitOrder: () => void;
}

interface DesktopSummaryProps extends SummaryData {
  onRemoveItem: (index: number) => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
}

export default function OrderSummary({ 
  customer, 
  orderItems, 
  onRemoveItem, 
  onUpdateQuantity,
  onSubmitOrder,
  isSubmitting = false,
  isMobile = false
}: OrderSummaryProps) {
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * 0.19;
  const total = subtotal + tax;

  const canSubmitOrder = customer && orderItems.length > 0 && !isSubmitting;

  if (isMobile) {
    return (
      <MobileSummary
        customer={customer}
        orderItems={orderItems}
        subtotal={subtotal}
        tax={tax}
        total={total}
        canSubmitOrder={canSubmitOrder || false}
        isSubmitting={isSubmitting}
        onSubmitOrder={onSubmitOrder}
        formatPrice={formatPrice}
      />
    );
  }

  return (
    <DesktopSummary
      customer={customer}
      orderItems={orderItems}
      onRemoveItem={onRemoveItem}
      onUpdateQuantity={onUpdateQuantity}
      subtotal={subtotal}
      tax={tax}
      total={total}
      canSubmitOrder={canSubmitOrder || false}
      isSubmitting={isSubmitting}
      onSubmitOrder={onSubmitOrder}
      formatPrice={formatPrice}
    />
  );
}

// Mobile Summary Component - Compact and Touch-Friendly
function MobileSummary({
  customer,
  orderItems,
  subtotal,
  tax,
  total,
  canSubmitOrder,
  isSubmitting,
  onSubmitOrder,
  formatPrice
}: MobileSummaryProps) {
  return (
    <div className="space-y-3">
      {/* Quick Status Bar */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          {customer ? (
            <span className="text-cobalt font-medium">✓ Cliente</span>
          ) : (
            <span className="text-coquelicot font-medium">⚠️ Sin cliente</span>
          )}
          <span className="text-gray-400">|</span>
          <span className="text-cobalt font-medium">{orderItems.length} productos</span>
        </div>
        {orderItems.length > 0 && (
          <div className="font-bold text-cobalt text-lg">
            {formatPrice(total)}
          </div>
        )}
      </div>

      {/* Submit Button - Always Visible */}
      <button
        onClick={onSubmitOrder}
        disabled={!canSubmitOrder}
        className={`w-full py-4 text-lg font-bold rounded-xl transition-all ${
          canSubmitOrder 
            ? 'bg-cobalt text-white hover:bg-lapis active:scale-98 shadow-lg' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Procesando pedido...</span>
          </div>
        ) : (
          <>
            {canSubmitOrder ? '🚀 Crear Pedido' : '⚠️ Completa los datos'}
          </>
        )}
      </button>

      {/* Helper Messages */}
      {!customer && orderItems.length > 0 && (
        <div className="text-xs text-coquelicot text-center bg-coquelicot-10 py-2 rounded-lg">
          Selecciona un cliente arriba para continuar
        </div>
      )}

      {customer && orderItems.length === 0 && (
        <div className="text-xs text-coquelicot text-center bg-coquelicot-10 py-2 rounded-lg">
          Agrega productos para crear el pedido
        </div>
      )}
    </div>
  );
}

// Desktop Summary Component - Full Detail View
function DesktopSummary({
  customer,
  orderItems,
  onRemoveItem,
  onUpdateQuantity,
  subtotal,
  tax,
  total,
  canSubmitOrder,
  isSubmitting,
  onSubmitOrder,
  formatPrice
}: DesktopSummaryProps) {
  return (
    <div className="bg-white rounded-xl border-2 border-lapis shadow-lg">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-cobalt">📋 Resumen del Pedido</h2>
      </div>

      <div className="p-6 space-y-6">
        {/* Customer Info */}
        {customer ? (
          <div className="p-4 bg-aquamarine-10 rounded-xl border border-aquamarine-30">
            <h3 className="font-semibold text-cobalt text-sm mb-3">👤 Cliente:</h3>
            <div className="text-sm text-gray-700 space-y-1">
              <div className="font-semibold text-base">{customer.nombreCompleto}</div>
              <div>CC: {customer.identificacion}</div>
              <div>{customer.email}</div>
              <div>{customer.telefono}</div>
              <div className="text-xs text-gray-600 mt-2">{customer.direccion}, {customer.ciudad}</div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-coquelicot-10 rounded-xl border border-coquelicot-30">
            <div className="text-coquelicot text-sm font-semibold text-center">
              ⚠️ Selecciona un cliente para continuar
            </div>
          </div>
        )}

        {/* Order Items */}
        <div>
          <h3 className="font-semibold text-cobalt text-sm mb-3">
            🛍️ Productos ({orderItems.length}):
          </h3>
          
          {orderItems.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {orderItems.map((item, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 pr-3">
                      <div className="font-semibold text-sm text-gray-900 leading-tight">
                        {item.product.nombre}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {formatPrice(item.product.precio)} × {item.product.um}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(index)}
                      className="w-8 h-8 bg-coquelicot text-white rounded-full hover:bg-red-600 transition-colors flex items-center justify-center text-sm font-bold"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center bg-white rounded-lg p-1">
                      <button
                        onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-bold"
                      >
                        −
                      </button>
                      <span className="mx-3 font-semibold min-w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="font-bold text-cobalt">
                      {formatPrice(item.subtotal)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-gray-200">
              <div className="text-3xl mb-2">📦</div>
              <div className="text-sm">No hay productos seleccionados</div>
            </div>
          )}
        </div>

        {/* Totals */}
        {orderItems.length > 0 && (
          <div className="space-y-3 pt-4 border-t-2 border-gray-200">
            <div className="flex justify-between text-base">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-base">
              <span className="text-gray-600">IVA (19%):</span>
              <span className="font-semibold">{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-cobalt pt-3 border-t border-gray-200">
              <span>Total:</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={onSubmitOrder}
          disabled={!canSubmitOrder}
          className={`w-full py-4 text-lg font-bold rounded-xl transition-all ${
            canSubmitOrder 
              ? 'bg-cobalt text-white hover:bg-lapis shadow-lg hover:shadow-xl' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Procesando...</span>
            </div>
          ) : (
            '🚀 Crear Pedido'
          )}
        </button>

        {/* Helper Messages */}
        {!customer && orderItems.length > 0 && (
          <div className="text-xs text-coquelicot text-center bg-coquelicot-10 py-2 rounded-lg">
            Selecciona un cliente para poder crear el pedido
          </div>
        )}

        {customer && orderItems.length === 0 && (
          <div className="text-xs text-coquelicot text-center bg-coquelicot-10 py-2 rounded-lg">
            Agrega productos para poder crear el pedido
          </div>
        )}
      </div>
    </div>
  );
}