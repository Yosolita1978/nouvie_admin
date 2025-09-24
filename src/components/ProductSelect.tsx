'use client';

import { useState, useEffect } from 'react';
import { Product, OrderItem, ProductSelectProps } from '@/types';

export default function ProductSelect({ onAddToOrder }: ProductSelectProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    let filtered = products;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.uso === selectedCategory);
    }

    setFilteredProducts(filtered);
  }, [selectedCategory, products]);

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
      <div className="w-full p-6 border-2 border-lapis rounded-xl bg-aquamarine-10">
        <div className="animate-pulse text-cobalt text-center text-lg">Cargando productos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-6 border-2 border-coquelicot rounded-xl bg-coquelicot-10">
        <div className="text-coquelicot font-semibold text-center">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="text-base font-semibold text-gray-800 mb-3">
        🛍️ Productos
      </h3>
      
      {/* Category Filter - Mobile Optimized */}
      <div className="mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                selectedCategory === category
                  ? 'bg-cobalt text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
              }`}
            >
              {category === 'all' ? 'Todos' : category}
            </button>
          ))}
        </div>
      </div>

      {/* Products List - Mobile Optimized */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToOrder={handleAddToOrder}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            <div className="text-4xl mb-2">📦</div>
            <div>No hay productos disponibles</div>
          </div>
        )}
      </div>
    </div>
  );
}

// Individual Product Card Component - Mobile First
function ProductCard({ 
  product, 
  onAddToOrder 
}: { 
  product: Product; 
  onAddToOrder: (product: Product, quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  
  const isLowStock = product.stockStatus.includes('🔴');
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleAddToOrder = async () => {
    setIsAdding(true);
    onAddToOrder(product, quantity);
    
    // Brief feedback animation
    setTimeout(() => {
      setIsAdding(false);
      setQuantity(1); // Reset quantity
    }, 300);
  };

  return (
    <div className={`p-4 border-2 rounded-xl bg-white transition-all ${
      isLowStock 
        ? 'border-coquelicot-50 bg-coquelicot-5' 
        : 'border-gray-200 hover:border-lapis active:border-cobalt'
    }`}>
      {/* Product Info */}
      <div className="mb-3">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0 pr-3">
            <h4 className="font-semibold text-gray-900 text-base leading-tight truncate">
              {product.nombre}
            </h4>
            <p className="text-sm text-gray-600 mt-1">{product.tipo}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="font-bold text-cobalt text-lg">{formatPrice(product.precio)}</div>
            <div className="text-xs text-gray-500">por {product.um}</div>
          </div>
        </div>
        
        {/* Status and Category Tags */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs">{product.stockStatus}</span>
          <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
            {product.uso}
          </span>
        </div>
      </div>
      
      {/* Quantity and Add Controls - Mobile Optimized */}
      <div className="flex items-center justify-between">
        <div className="flex items-center bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={isLowStock || quantity <= 1}
            className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center font-bold text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 active:bg-gray-200 transition-colors"
          >
            −
          </button>
          <span className="mx-4 font-semibold text-lg min-w-8 text-center">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            disabled={isLowStock}
            className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center font-bold text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 active:bg-gray-200 transition-colors"
          >
            +
          </button>
        </div>
        
        <button
          onClick={handleAddToOrder}
          disabled={isLowStock || isAdding}
          className={`px-6 py-3 text-sm font-bold rounded-xl transition-all flex items-center gap-2 ${
            isLowStock 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : isAdding
              ? 'bg-aquamarine text-cobalt'
              : 'bg-rose text-white hover:bg-coquelicot active:scale-95 shadow-md hover:shadow-lg'
          }`}
        >
          {isAdding ? (
            <>
              <div className="w-4 h-4 border-2 border-cobalt border-t-transparent rounded-full animate-spin"></div>
              Añadido
            </>
          ) : (
            <>
              <span>+</span>
              Agregar
            </>
          )}
        </button>
      </div>
    </div>
  );
}