'use client';

import { useState } from 'react';
import CustomerSelect from '@/components/CustomerSelect';
import ProductSelect from '@/components/ProductSelect';
import OrderSummary from '@/components/OrderSummary';
import { Customer, OrderItem } from '@/types';

export default function Home() {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleCustomerSelect = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleAddToOrder = (newItem: OrderItem) => {
    const existingIndex = orderItems.findIndex(item => item.product.id === newItem.product.id);
    
    if (existingIndex >= 0) {
      const updatedItems = [...orderItems];
      updatedItems[existingIndex].quantity += newItem.quantity;
      updatedItems[existingIndex].subtotal = updatedItems[existingIndex].product.precio * updatedItems[existingIndex].quantity;
      setOrderItems(updatedItems);
    } else {
      setOrderItems([...orderItems, newItem]);
    }
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(updatedItems);
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(index);
      return;
    }

    const updatedItems = [...orderItems];
    updatedItems[index].quantity = quantity;
    updatedItems[index].subtotal = updatedItems[index].product.precio * quantity;
    setOrderItems(updatedItems);
  };

  const handleSubmitOrder = async () => {
    if (!selectedCustomer || orderItems.length === 0) return;

    setIsSubmitting(true);
    
    try {
      const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
      const tax = subtotal * 0.19;
      const total = subtotal + tax;

      const orderData = {
        customer: selectedCustomer,
        items: orderItems,
        totals: { subtotal, tax, total }
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (result.success) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setSelectedCustomer(undefined);
          setOrderItems([]);
        }, 3000);
      } else {
        alert(`Error creating order: ${result.error}`);
      }

    } catch (error) {
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-aquamarine-20 to-cobalt-10">
        <div className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl border border-aquamarine text-center">
          <div className="w-16 h-16 bg-aquamarine rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="text-2xl">✓</div>
          </div>
          <h2 className="text-xl font-bold text-cobalt mb-2">¡Pedido Creado!</h2>
          <p className="text-gray-600 mb-4 text-sm">
            El pedido ha sido enviado exitosamente.
          </p>
          <div className="text-xs text-gray-500">Redirigiendo...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-aquamarine-10 via-white to-cobalt-5">
      {/* Simple Mobile Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="px-4 py-3">
          <div className="flex items-center justify-center">
            <div className="w-8 h-8 bg-gradient-to-br from-cobalt to-lapis rounded-full flex items-center justify-center mr-2">
              <div className="text-white font-bold text-sm">N</div>
            </div>
            <div>
              <h1 className="text-lg font-bold text-cobalt">NOUVIE</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Simple Mobile Content */}
      <div className="px-4 py-4 pb-32">
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-cobalt">Crear Pedido</h2>
        </div>

        {/* Customer Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4 shadow-sm">
          <CustomerSelect 
            onCustomerSelect={handleCustomerSelect}
            selectedCustomer={selectedCustomer}
          />
        </div>

        {/* Products Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <ProductSelect onAddToOrder={handleAddToOrder} />
        </div>
      </div>

      {/* Fixed Bottom Summary */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-cobalt shadow-lg z-10">
        <div className="px-4 py-3">
          <OrderSummary
            customer={selectedCustomer}
            orderItems={orderItems}
            onRemoveItem={handleRemoveItem}
            onUpdateQuantity={handleUpdateQuantity}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={isSubmitting}
            isMobile={true}
          />
        </div>
      </div>
    </div>
  );
}