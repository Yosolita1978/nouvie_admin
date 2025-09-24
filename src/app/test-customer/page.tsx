'use client';

import { useState } from 'react';
import CustomerSelect from '@/components/CustomerSelect';
import { Customer } from '@/types';

export default function TestCustomer() {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-cobalt mb-6">Test Customer Selection</h1>
        
        <CustomerSelect 
          onCustomerSelect={setSelectedCustomer}
          selectedCustomer={selectedCustomer}
        />

        {selectedCustomer && (
          <div className="mt-6 p-4 bg-aquamarine/10 rounded-lg">
            <h3 className="font-medium text-cobalt mb-2">Selected Customer:</h3>
            <pre className="text-sm text-gray-600">
              {JSON.stringify(selectedCustomer, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}