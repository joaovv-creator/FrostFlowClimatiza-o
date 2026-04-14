import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingCart, Snowflake, Zap } from 'lucide-react'
import Swal from 'sweetalert2'
import FloatingCard from './FloatingCard'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

export default function ProductCard({ product }) {
  const [showDetails, setShowDetails] = useState(false)
  const { user } = useAuth()

  async function addToCart() {
    if (!user) {
      Swal.fire('Atenção', 'Faça login para comprar!', 'warning')
      return
    }

    const { error } = await supabase
      .from('orders')
      .insert([{ user_id: user.id, product_id: product.id, quantity: 1 }])

    if (error) {
      Swal.fire('Erro', 'Não foi possível adicionar ao carrinho.', 'error')
    } else {
      Swal.fire({
        title: 'Adicionado!',
        text: `${product.name} foi adicionado ao carrinho.`,
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      })
    }
  }

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        className="bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer border border-gray-100 hover:shadow-xl transition-all"
        onClick={() => setShowDetails(true)}
      >
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-secondary/20 to-primary/20">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1586092884611-992b6af6b5e8?w=400'}
            alt={product.name}
            className="w-full h-full object-cover transition-transform hover:scale-110"
          />
          <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded-lg text-sm font-bold">
            {product.btus} BTUs
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-lg text-dark mb-1">{product.name}</h3>
          <p className="text-gray-500 text-sm mb-2">{product.brand}</p>
          <div className="flex justify-between items-center">
            <span className="text-2xl font-bold text-primary">
              R$ {product.price.toLocaleString('pt-BR')}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                addToCart()
              }}
              className="bg-secondary hover:bg-primary text-primary hover:text-white p-2 rounded-full transition-all duration-300"
            >
              <ShoppingCart size={20} />
            </button>
          </div>
        </div>
      </motion.div>

      <FloatingCard
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        title={product.name}
      >
        <div className="space-y-4">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1586092884611-992b6af6b5e8?w=400'}
            alt={product.name}
            className="w-full h-48 object-cover rounded-lg"
          />
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1 text-primary">
              <Snowflake size={16} />
              <span>{product.btus} BTUs</span>
            </div>
            <div className="flex items-center gap-1 text-primary">
              <Zap size={16} />
              <span>Dual Inverter</span>
            </div>
          </div>
          <p className="text-gray-600">
            Ar condicionado {product.brand} com tecnologia Inverter, economia de energia até 40%,
            controle remoto e garantia de 5 anos.
          </p>
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Preço:</span>
              <span className="text-3xl font-bold text-primary">
                R$ {product.price.toLocaleString('pt-BR')}
              </span>
            </div>
            <button
              onClick={addToCart}
              className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingCart size={20} /> Adicionar ao Carrinho
            </button>
          </div>
        </div>
      </FloatingCard>
    </>
  )
}