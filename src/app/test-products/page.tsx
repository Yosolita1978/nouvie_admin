'use client';

import { useState } from 'react';
import ProductSelect from '@/components/ProductSelect';
import { OrderItem } from '@/types';

export default function TestProducts() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  const handleAddToOrder = (newItem: OrderItem) => {
    // Check if product already exists in order
    const existingIndex = orderItems.findIndex(item => item.product.id === newItem.product.id);
    
    if (existingIndex >= 0) {
      // Update quantity if product exists
      const updatedItems = [...orderItems];
      updatedItems[existingIndex].quantity += newItem.quantity;
      updatedItems[existingIndex].subtotal = updatedItems[existingIndex].product.precio * updatedItems[existingIndex].quantity;
      setOrderItems(updatedItems);
    } else {
      // Add new item
      setOrderItems([...orderItems, newItem]);
    }
  };

  const total = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-cobalt mb-6">Test Product Selection</h1>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <ProductSelect onAddToOrder={handleAddToOrder} />
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-cobalt">Orden Actual</h3>
            
            {orderItems.length > 0 ? (
              <div className="space-y-2">
                {orderItems.map((item, index) => (
                  <div key={index} className="p-3 bg-white border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-sm">{item.product.nombre}</div>
                        <div className="text-xs text-gray-600">
                          {item.quantity} {item.product.um} × ${item.product.precio.toLocaleString()}
                        </div>
                      </div>
                      <div className="font-bold text-cobalt">
                        ${item.subtotal.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="p-4 bg-aquamarine/10 border border-aquamarine rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-lg text-cobalt">
                      ${total.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500 bg-white border border-gray-200 rounded-lg">
                No hay productos seleccionados
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}