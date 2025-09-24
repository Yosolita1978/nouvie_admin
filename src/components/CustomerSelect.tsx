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

  useEffect(() => {
    if (!searchTerm) {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter(customer =>
        customer.identificacion.toString().includes(searchTerm)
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
      <div className="w-full p-4 border-2 border-lapis rounded-xl bg-aquamarine-10">
        <div className="animate-pulse text-cobalt text-center">Cargando clientes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-4 border-2 border-coquelicot rounded-xl bg-coquelicot-10">
        <div className="text-coquelicot font-medium text-center">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <label className="block text-base font-semibold text-gray-800 mb-3">
        👤 Cliente
      </label>
      
      {/* Selected Customer Display - Mobile Optimized */}
      {selectedCustomer && !isOpen && (
        <div className="w-full p-4 border-2 border-cobalt rounded-xl bg-cobalt-5 cursor-pointer active:bg-cobalt-10 transition-colors"
             onClick={() => setIsOpen(true)}>
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-cobalt text-lg truncate">{selectedCustomer.nombreCompleto}</div>
              <div className="text-sm text-gray-600 font-medium">CC: {selectedCustomer.identificacion}</div>
              <div className="text-sm text-gray-600 truncate">{selectedCustomer.email}</div>
            </div>
            <button className="ml-3 px-3 py-1 bg-rose text-white text-sm font-medium rounded-lg hover:bg-coquelicot active:bg-coquelicot transition-colors">
              Cambiar
            </button>
          </div>
        </div>
      )}

      {/* Search Input - Mobile First */}
      {(!selectedCustomer || isOpen) && (
        <>
          <div className="relative">
            <input
              type="tel"
              inputMode="numeric"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsOpen(true)}
              placeholder="Ingresa cédula..."
              className="w-full p-4 text-lg font-medium border-2 border-lapis rounded-xl focus:border-cobalt focus:ring-4 focus:ring-cobalt-10 outline-none transition-all bg-white"
              autoComplete="off"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full text-gray-500 hover:bg-gray-300 active:bg-gray-400 transition-colors"
              >
                ✕
              </button>
            )}
          </div>

          {/* Customer List - Mobile Optimized */}
          {isOpen && (
            <div className="mt-2 max-h-64 overflow-y-auto border-2 border-lapis rounded-xl bg-white shadow-xl">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => handleCustomerSelect(customer)}
                    className="w-full p-4 text-left hover:bg-aquamarine-10 active:bg-aquamarine-20 border-b border-gray-100 last:border-b-0 transition-colors"
                  >
                    <div className="font-semibold text-gray-900 text-lg">{customer.nombreCompleto}</div>
                    <div className="text-sm text-cobalt font-medium">CC: {customer.identificacion}</div>
                    <div className="text-sm text-gray-600 truncate">{customer.email}</div>
                    <div className="text-xs text-gray-500 mt-1">{customer.ciudad}</div>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  <div className="text-4xl mb-2">🔍</div>
                  <div>No se encontraron clientes</div>
                </div>
              )}
            </div>
          )}

          {isOpen && (
            <button
              onClick={() => {setIsOpen(false); setSearchTerm('');}}
              className="w-full mt-2 p-3 text-center text-gray-600 hover:text-gray-800 bg-gray-50 rounded-xl transition-colors"
            >
              Cancelar
            </button>
          )}
        </>
      )}
    </div>
  );
}