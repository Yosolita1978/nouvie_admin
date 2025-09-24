'use client';

import { useState, useEffect } from 'react';
import { Product, OrderItem, ProductSelectProps } from '@/types';

export default function ProductSelect({ onAddToOrder }: ProductSelectProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products on mount
  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.success) {
          setProducts(data.products);
          setFilteredProducts(data.products);
        } else {
          setError('Error loading products');
        }
      } catch (error: unknown) {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Filter products based on search and category
  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.uso === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.tipo.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategory, products]);

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(products.map(p => p.uso)))];

  const handleAddToOrder = (product: Product, quantity: number) => {
    if (quantity <= 0) return;
    
    const orderItem: OrderItem = {
      product,
      quantity,
      subtotal: product.precio * quantity
    };
    
    onAddToOrder(orderItem);
  };

  if (loading) {
    return (
      <div className="w-full p-4 border border-lapis rounded-lg bg-aquamarine/10">
        <div className="animate-pulse text-cobalt">Cargando productos...</div>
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
    <div className="w-full space-y-4">
      <h3 className="text-lg font-semibold text-cobalt">Seleccionar Productos</h3>
      
      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar productos..."
          className="w-full p-3 text-base border border-lapis rounded-lg focus:border-cobalt focus:ring-2 focus:ring-cobalt/20 outline-none"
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

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-cobalt text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category === 'all' ? 'Todos' : category}
          </button>
        ))}
      </div>

      {/* Products List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToOrder={handleAddToOrder}
            />
          ))
        ) : (
          <div className="p-4 text-center text-gray-500">
            No se encontraron productos
          </div>
        )}
      </div>
    </div>
  );
}

// Individual Product Card Component
function ProductCard({ 
  product, 
  onAddToOrder 
}: { 
  product: Product; 
  onAddToOrder: (product: Product, quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  
  const isLowStock = product.stockStatus.includes('🔴');
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className={`p-4 border rounded-lg bg-white ${isLowStock ? 'border-coquelicot/50 bg-coquelicot/5' : 'border-gray-200'}`}>
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h4 className="font-medium text-gray-900 text-sm leading-tight">{product.nombre}</h4>
          <p className="text-xs text-gray-600 mt-1">{product.tipo}</p>
        </div>
        <div className="ml-2 text-right">
          <div className="font-bold text-cobalt">{formatPrice(product.precio)}</div>
          <div className="text-xs text-gray-500">por {product.um}</div>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs">{product.stockStatus}</span>
          <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-600">
            {product.uso}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 p-1 text-sm border border-gray-300 rounded text-center"
            disabled={isLowStock}
          />
          <button
            onClick={() => onAddToOrder(product, quantity)}
            disabled={isLowStock}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              isLowStock 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-rose text-white hover:bg-coquelicot'
            }`}
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}