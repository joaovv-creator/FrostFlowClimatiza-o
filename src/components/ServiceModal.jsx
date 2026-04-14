import { useState } from 'react'
import { motion } from 'framer-motion'
import { Wrench, Calendar, ClipboardList } from 'lucide-react'
import Swal from 'sweetalert2'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

export default function ServiceModal({ isOpen, onClose }) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    equipment_type: '',
    btus: '',
    issue_description: '',
    preferred_date: ''
  })
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (!user) {
      Swal.fire('Atenção', 'Faça login para solicitar orçamento!', 'warning')
      return
    }

    setLoading(true)
    
    const { error } = await supabase
      .from('service_requests')
      .insert([{
        user_id: user.id,
        ...formData,
        btus: formData.btus ? parseInt(formData.btus) : null
      }])

    setLoading(false)

    if (error) {
      Swal.fire('Erro', 'Não foi possível enviar a solicitação.', 'error')
    } else {
      Swal.fire('Solicitação Enviada!', 'Em breve entraremos em contato.', 'success')
      onClose()
      setFormData({ equipment_type: '', btus: '', issue_description: '', preferred_date: '' })
    }
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gradient-to-r from-primary to-secondary p-4 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Wrench /> Solicitar Orçamento
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo do Equipamento *
            </label>
            <select
              required
              value={formData.equipment_type}
              onChange={(e) => setFormData({ ...formData, equipment_type: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Selecione...</option>
              <option value="split">Split</option>
              <option value="window">Janela</option>
              <option value="portatil">Portátil</option>
              <option value="central">Central</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              BTUs (opcional)
            </label>
            <input
              type="number"
              value={formData.btus}
              onChange={(e) => setFormData({ ...formData, btus: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ex: 12000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição do Problema *
            </label>
            <textarea
              required
              rows="3"
              value={formData.issue_description}
              onChange={(e) => setFormData({ ...formData, issue_description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Descreva o que está acontecendo..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Preferencial
            </label>
            <input
              type="date"
              value={formData.preferred_date}
              onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              'Enviando...'
            ) : (
              <>
                <ClipboardList size={20} /> Solicitar Orçamento
              </>
            )}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}