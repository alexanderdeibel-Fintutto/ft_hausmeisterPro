import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Star, Download, Heart } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentMarketplace() {
  const [products, setProducts] = useState([
    { id: 1, title: 'Compliance Checklist 2026', author: 'Legal Pro', price: 29.99, rating: 4.8, downloads: 1245, likes: 342, cover: '📋' },
    { id: 2, title: 'HR Templates Bundle', author: 'HR Experts', price: 49.99, rating: 4.9, downloads: 2103, likes: 598, cover: '👥' },
    { id: 3, title: 'Financial Report Templates', author: 'Finance Hub', price: 39.99, rating: 4.7, downloads: 892, likes: 245, cover: '📊' },
    { id: 4, title: 'Contract Templates Pro', author: 'Legal Documents', price: 59.99, rating: 4.6, downloads: 1567, likes: 421, cover: '⚖️' }
  ]);

  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.author.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddToCart = (product) => {
    setCart([...cart, product]);
    toast.success(`${product.title} hinzugefügt`);
  };

  const totalPrice = cart.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex gap-2">
        <Input
          placeholder="Suchen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="text-xs"
        />
        <Button className="gap-2">
          <ShoppingCart className="w-4 h-4" />
          Warenkorb ({cart.length})
        </Button>
      </div>

      {/* Products */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProducts.map(product => (
          <Card key={product.id}>
            <CardContent className="pt-4">
              <div className="flex items-start gap-3 mb-3">
                <div className="text-3xl">{product.cover}</div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900 text-sm">{product.title}</p>
                  <p className="text-xs text-gray-600">{product.author}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-gray-600">{product.rating}</span>
                    <span className="text-xs text-gray-500">({product.downloads} Downloads)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-lg font-bold text-gray-900">${product.price}</p>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleAddToCart(product)}
                    size="sm"
                    className="gap-1 text-xs"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    Kaufen
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1 text-xs"
                  >
                    <Heart className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-gray-900">{cart.length} Artikel</p>
                <p className="text-xs text-gray-600">Gesamt: ${totalPrice.toFixed(2)}</p>
              </div>
              <Button className="gap-2">
                Checkout
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}