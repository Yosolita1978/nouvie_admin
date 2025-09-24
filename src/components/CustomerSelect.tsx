'use client';

import { useState, useEffect } from 'react';
import { Customer, CustomerSelectProps } from '@/types';

export default function CustomerSelect({ onCustomerSelect, selectedCustomer }: CustomerSelectProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch customers on mount
  useEffect(() => {
    async function fetchCustomers() {
      try {
        const response = await fetch('/api/customers');
        const data = await response.json();
        
        if (data.success) {
          setCustomers(data.customers);
          setFilteredCustomers(data.customers);
        } else {
          setError('Error loading customers');
        }
      } catch (error: unknown) {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    }

    fetchCustomers();
  }, []);

  // Filter customers based on search
  useEffect(() => {
    if (!searchTerm) {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter(customer =>
        customer.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.identificacion.toString().includes(searchTerm) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
    }
  }, [searchTerm, customers]);

  const handleCustomerSelect = (customer: Customer) => {
    onCustomerSelect(customer);
    setSearchTerm('');
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div className="w-full p-4 border border-lapis rounded-lg bg-aquamarine/10">
        <div className="animate-pulse text-cobalt">Cargando clientes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-4 border border-coquelicot rounded-lg bg-coquelicot/10">
        <div className="text-coquelicot font-medium">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Seleccionar Cliente
      </label>
      
      {/* Selected Customer Display */}
      {selectedCustomer && !isOpen && (
        <div className="w-full p-4 border border-cobalt rounded-lg bg-cobalt/5 cursor-pointer"
             onClick={() => setIsOpen(true)}>
          <div className="flex justify-between items-start">
            <div>
              <div className="font-medium text-cobalt">{selectedCustomer.nombreCompleto}</div>
              <div className="text-sm text-gray-600">ID: {selectedCustomer.identificacion}</div>
              <div className="text-sm text-gray-600">{selectedCustomer.email}</div>
            </div>
            <button className="text-rose hover:text-coquelicot text-sm font-medium">
              Cambiar
            </button>
          </div>
        </div>
      )}

      {/* Search Input */}
      {(!selectedCustomer || isOpen) && (
        <>
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsOpen(true)}
              placeholder="Buscar por nombre, ID o email..."
              className="w-full p-4 text-lg border border-lapis rounded-lg focus:border-cobalt focus:ring-2 focus:ring-cobalt/20 outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Customer List */}
          {isOpen && (
            <div className="max-h-60 overflow-y-auto border border-lapis rounded-lg bg-white shadow-lg">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => handleCustomerSelect(customer)}
                    className="w-full p-4 text-left hover:bg-aquamarine/10 border-b border-gray-100 last:border-b-0 focus:bg-aquamarine/20 focus:outline-none"
                  >
                    <div className="font-medium text-gray-900">{customer.nombreCompleto}</div>
                    <div className="text-sm text-gray-600">ID: {customer.identificacion}</div>
                    <div className="text-sm text-gray-600">{customer.email}</div>
                    <div className="text-xs text-gray-500">{customer.ciudad}</div>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No se encontraron clientes
                </div>
              )}
            </div>
          )}

          {isOpen && (
            <button
              onClick={() => {setIsOpen(false); setSearchTerm('');}}
              className="w-full p-2 text-sm text-gray-500 hover:text-gray-700"
            >
              Cancelar
            </button>
          )}
        </>
      )}
    </div>
  );
}