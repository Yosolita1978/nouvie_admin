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
      // Calculate totals
      const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
      const tax = subtotal * 0.19; // 19% IVA
      const total = subtotal + tax;

      // Prepare order data for API
      const orderData = {
        customer: selectedCustomer,
        items: orderItems,
        totals: {
          subtotal,
          tax,
          total
        }
      };

      console.log('=== SUBMITTING ORDER FROM FRONTEND ===');
      console.log('Selected customer:', selectedCustomer);
      console.log('Order items:', orderItems);
      console.log('Full order data:', JSON.stringify(orderData, null, 2));

      // Submit order to API
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('API response:', result);

      if (result.success) {
        console.log('✅ Order created successfully:', result.order);
        
        // Show success state
        setShowSuccess(true);
        
        // Reset form after success
        setTimeout(() => {
          setShowSuccess(false);
          setSelectedCustomer(undefined);
          setOrderItems([]);
        }, 3000);
      } else {
        // Handle API error
        console.error('❌ Order creation failed:', result.error);
        alert(`Error creating order: ${result.error}`);
      }

    } catch (error) {
      console.error('Network error submitting order:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-aquamarine-20 to-cobalt-10 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-aquamarine">
            <div className="w-16 h-16 bg-aquamarine rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">✓</div>
            </div>
            <h2 className="text-2xl font-bold text-cobalt mb-2">¡Pedido Creado!</h2>
            <p className="text-gray-600 mb-4">
              El pedido ha sido enviado exitosamente. Se ha notificado al cliente y al equipo.
            </p>
            <div className="text-sm text-gray-500">
              Redirigiendo al formulario...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-aquamarine-10 via-white to-cobalt-5">
      {/* Header */}
      <header className="nouvie-header sticky top-0 z-10">
        <div className="max-w-7xl px-4 py-4">
          <div className="flex items-center justify-center md-justify-start">
            {/* Nouvie Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cobalt to-lapis rounded-full flex items-center justify-center">
                <div className="text-white font-bold text-xl">N</div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-cobalt">NOUVIE</h1>
                <p className="text-xs text-lapis">The Gift From Nature</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl px-4 py-6">
        <div className="mb-6 text-center md-text-left">
          <h2 className="text-2xl md-text-3xl font-bold text-cobalt mb-2">Crear Nuevo Pedido</h2>
          <p className="text-gray-600">Selecciona un cliente y agrega productos para crear el pedido</p>
        </div>

        <div className="grid grid-cols-1 lg-grid-cols-3 gap-6">
          {/* Left Column - Customer & Products */}
          <div className="lg-col-span-2 space-y-6">
            {/* Customer Selection */}
            <div className="nouvie-card">
              <CustomerSelect 
                onCustomerSelect={handleCustomerSelect}
                selectedCustomer={selectedCustomer}
              />
            </div>

            {/* Product Selection */}
            <div className="nouvie-card">
              <ProductSelect onAddToOrder={handleAddToOrder} />
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg-col-span-1">
            <div className="sticky top-24">
              <OrderSummary
                customer={selectedCustomer}
                orderItems={orderItems}
                onRemoveItem={handleRemoveItem}
                onUpdateQuantity={handleUpdateQuantity}
                onSubmitOrder={handleSubmitOrder}
                isSubmitting={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Mobile Order Summary - Show on smaller screens */}
        <div className="lg-hidden mt-6">
          <OrderSummary
            customer={selectedCustomer}
            orderItems={orderItems}
            onRemoveItem={handleRemoveItem}
            onUpdateQuantity={handleUpdateQuantity}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={isSubmitting}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-cobalt-5 border-t border-lapis-20 mt-12">
        <div className="max-w-7xl px-4 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">Sistema de Pedidos NOUVIE</p>
            <p className="text-xs mt-1">Versión MVP 1.0</p>
          </div>
        </div>
      </footer>
    </div>
  );
}