import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Package, ShoppingCart, Users, Wrench, 
  Plus, Edit, Trash2, TrendingUp, DollarSign,
  Search, X
} from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import Swal from 'sweetalert2'
import toast from 'react-hot-toast'
import ProductForm from '../../components/ProductForm'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [services, setServices] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchData()
  }, [activeTab])

  async function fetchData() {
    setLoading(true)
    
    if (activeTab === 'products') {
      await fetchProducts()
    } else if (activeTab === 'orders') {
      await fetchOrders()
    } else if (activeTab === 'services') {
      await fetchServices()
    } else if (activeTab === 'users') {
      await fetchUsers()
    }
    
    setLoading(false)
  }

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!error) setProducts(data || [])
  }

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        products (name, price),
        profiles (full_name, email)
      `)
      .order('created_at', { ascending: false })
    
    if (!error) setOrders(data || [])
  }

  async function fetchServices() {
    const { data, error } = await supabase
      .from('service_requests')
      .select(`
        *,
        profiles (full_name, email)
      `)
      .order('created_at', { ascending: false })
    
    if (!error) setServices(data || [])
  }

  async function fetchUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!error) setUsers(data || [])
  }

  async function deleteProduct(productId) {
    const result = await Swal.fire({
      title: 'Tem certeza?',
      text: 'Este produto será permanentemente removido!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, remover!',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (!error) {
        toast.success('Produto removido com sucesso!')
        fetchProducts()
      } else {
        toast.error('Erro ao remover produto')
      }
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (!error) {
      toast.success('Status atualizado!')
      fetchOrders()
    }
  }

  async function updateServiceStatus(serviceId, newStatus) {
    const { error } = await supabase
      .from('service_requests')
      .update({ status: newStatus })
      .eq('id', serviceId)

    if (!error) {
      toast.success('Status atualizado!')
      fetchServices()
    }
  }

  async function toggleAdminStatus(userId, currentIsAdmin) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: !currentIsAdmin, role: !currentIsAdmin ? 'admin' : 'user' })
      .eq('id', userId)

    if (!error) {
      toast.success(`Usuário ${!currentIsAdmin ? 'agora é admin' : 'não é mais admin'}!`)
      fetchUsers()
    }
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.brand.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalServices: services.length,
    totalRevenue: orders.reduce((sum, order) => sum + (order.products?.price || 0) * order.quantity, 0)
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-800">Painel Administrativo</h1>
          <p className="text-gray-500">Gerencie produtos, pedidos e usuários</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard icon={Package} label="Produtos" value={stats.totalProducts} color="blue" />
          <StatCard icon={ShoppingCart} label="Pedidos" value={stats.totalOrders} color="green" />
          <StatCard icon={Wrench} label="Serviços" value={stats.totalServices} color="orange" />
          <StatCard icon={DollarSign} label="Receita" value={`R$ ${stats.totalRevenue.toLocaleString('pt-BR')}`} color="purple" />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-4 px-6 overflow-x-auto">
              {[
                { id: 'products', label: 'Produtos', icon: Package },
                { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
                { id: 'services', label: 'Serviços', icon: Wrench },
                { id: 'users', label: 'Usuários', icon: Users },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-3 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon size={18} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'products' && (
              <div>
                <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Buscar produtos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <button
                    onClick={() => {
                      setEditingProduct(null)
                      setShowProductForm(true)
                    }}
                    className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 flex items-center gap-2"
                  >
                    <Plus size={18} /> Novo Produto
                  </button>
                </div>

                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Produto</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Marca</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">BTUs</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Preço</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Estoque</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredProducts.map(product => (
                          <tr key={product.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image_url || 'https://via.placeholder.com/40'}
                                  alt={product.name}
                                  className="w-10 h-10 object-cover rounded"
                                />
                                <span className="font-medium">{product.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">{product.brand}</td>
                            <td className="px-4 py-3">{product.btus}</td>
                            <td className="px-4 py-3">R$ {product.price.toLocaleString('pt-BR')}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {product.stock} unidades
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setEditingProduct(product)
                                    setShowProductForm(true)
                                  }}
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  <Edit size={18} />
                                </button>
                                <button
                                  onClick={() => deleteProduct(product.id)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Pedidos Recentes</h2>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start flex-wrap gap-4">
                          <div>
                            <p className="font-semibold">{order.products?.name}</p>
                            <p className="text-sm text-gray-500">Cliente: {order.profiles?.full_name}</p>
                            <p className="text-sm text-gray-500">Email: {order.profiles?.email}</p>
                            <p className="text-sm text-gray-500">Quantidade: {order.quantity}</p>
                            <p className="text-primary font-bold mt-1">
                              Total: R$ {((order.products?.price || 0) * order.quantity).toLocaleString('pt-BR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="border rounded-lg px-3 py-1 text-sm"
                            >
                              <option value="pending">Pendente</option>
                              <option value="processing">Processando</option>
                              <option value="shipped">Enviado</option>
                              <option value="delivered">Entregue</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(order.created_at).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'services' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Solicitações de Serviço</h2>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {services.map(service => (
                      <div key={service.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start flex-wrap gap-4">
                          <div>
                            <p className="font-semibold">Cliente: {service.profiles?.full_name}</p>
                            <p className="text-sm text-gray-500">Email: {service.profiles?.email}</p>
                            <p className="text-sm">Equipamento: {service.equipment_type}</p>
                            <p className="text-sm">BTUs: {service.btus || 'Não informado'}</p>
                            <p className="text-sm mt-2">Problema: {service.issue_description}</p>
                            {service.preferred_date && (
                              <p className="text-sm text-gray-500">Data preferencial: {new Date(service.preferred_date).toLocaleDateString('pt-BR')}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <select
                              value={service.status}
                              onChange={(e) => updateServiceStatus(service.id, e.target.value)}
                              className="border rounded-lg px-3 py-1 text-sm"
                            >
                              <option value="pending">Pendente</option>
                              <option value="in_progress">Em andamento</option>
                              <option value="completed">Concluído</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(service.created_at).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Usuários do Sistema</h2>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Usuário</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Tipo</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Cadastro</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {users.map(user => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                {user.avatar_url ? (
                                  <img src={user.avatar_url} className="w-8 h-8 rounded-full object-cover" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                    <Users size={14} className="text-primary" />
                                  </div>
                                )}
                                <span>{user.full_name || 'Sem nome'}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">{user.email || 'Não disponível'}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                user.is_admin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {user.is_admin ? 'Admin' : 'Usuário'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : '-'}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => toggleAdminStatus(user.id, user.is_admin)}
                                className={`text-sm px-3 py-1 rounded-lg ${
                                  user.is_admin 
                                    ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                }`}
                              >
                                {user.is_admin ? 'Remover Admin' : 'Tornar Admin'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <ProductForm
          product={editingProduct}
          onClose={() => {
            setShowProductForm(false)
            setEditingProduct(null)
          }}
          onSuccess={() => {
            fetchProducts()
            setShowProductForm(false)
            setEditingProduct(null)
          }}
        />
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600',
    purple: 'bg-purple-100 text-purple-600',
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${colors[color]}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}