/**
 * Discount program management screen.
 *
 * Lists all discount programs with search and active/inactive filtering, and
 * exposes activate/deactivate/delete actions plus the add/edit modal
 * (opened via `onAddDiscountProgram` handled by AdminApp).
 */
import { useState, useEffect } from 'react'
import { Search, Plus, Eye, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { adminService } from '../lib/admin'
import { Btn, Chip } from '../AdminApp'
import type { DiscountProgram } from '../lib/admin'

export function DiscountProgramsView({ onAddDiscountProgram, onEditDiscountProgram }: { onAddDiscountProgram: () => void; onEditDiscountProgram: (program: DiscountProgram) => void }) {
  const [programs, setPrograms] = useState<DiscountProgram[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  useEffect(() => {
    loadPrograms()
  }, [])

  const loadPrograms = async () => {
    setLoading(true)
    try {
      const data = await adminService.getDiscountPrograms()
      setPrograms(data)
    } catch (err) {
      console.error('Failed to load discount programs:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleActivate = async (discountProgramId: number) => {
    if (!confirm('Are you sure you want to activate this discount program?')) return
    try {
      await adminService.activateDiscountProgram(discountProgramId)
      alert('Discount program activated successfully')
      loadPrograms()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to activate discount program')
    }
  }

  const handleDeactivate = async (discountProgramId: number) => {
    if (!confirm('Are you sure you want to deactivate this discount program?')) return
    try {
      await adminService.deactivateDiscountProgram(discountProgramId)
      alert('Discount program deactivated successfully')
      loadPrograms()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to deactivate discount program')
    }
  }

  const handleDelete = async (discountProgramId: number) => {
    if (!confirm('Are you sure you want to delete this discount program? This action cannot be undone.')) return
    try {
      await adminService.deleteDiscountProgram(discountProgramId)
      alert('Discount program deleted successfully')
      loadPrograms()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete discount program')
    }
  }

  const filteredPrograms = programs.filter(dt => {
    const matchesSearch = dt.name.toLowerCase().includes(search.toLowerCase()) ||
                         dt.description?.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || (filter === 'active' ? dt.isActive : !dt.isActive)
    return matchesSearch && matchesFilter
  })

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {(['all', 'active', 'inactive'] as const).map(status => (
            <button key={status} onClick={() => setFilter(status)}
              className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-all ${filter === status ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 bg-slate-100 hover:bg-slate-200'}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search discount programs..."
              className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 w-44 focus:outline-none focus:border-blue-400 transition-all" />
          </div>
          <Btn variant="primary" size="md" onClick={onAddDiscountProgram}><Plus size={14} /> Add Discount Program</Btn>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading discount programs...</div>
        ) : filteredPrograms.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No discount programs found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-100 bg-slate-50">
                {['ID', 'Name', 'Description', 'Discount %', 'Requires Approval', 'Validity', 'Status', 'Created', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filteredPrograms.map((dp, i, arr) => (
                  <tr key={dp.discountProgramId} className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${i === arr.length - 1 ? 'border-0' : ''}`}>
                    <td className="px-4 py-3.5 font-mono text-xs text-blue-600 font-semibold">DP-{dp.discountProgramId.toString().padStart(4, '0')}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">{dp.name}</td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs max-w-xs truncate">{dp.description || '-'}</td>
                    <td className="px-4 py-3.5">
                      <span className="font-poppins font-bold text-slate-800">{dp.discountPercentage}%</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Chip label={dp.requiresApproval ? 'Yes' : 'No'} variant={dp.requiresApproval ? 'warning' : 'default'} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs whitespace-nowrap">
                      {dp.validityMonths ? `${dp.validityMonths} months` : 'Never expires'}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Chip label={dp.isActive ? 'Active' : 'Inactive'} variant={dp.isActive ? 'success' : 'default'} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs whitespace-nowrap">
                      {new Date(dp.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"><Eye size={14} /></button>
                        <button onClick={() => onEditDiscountProgram(dp)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors" title="Edit Discount Program"><Edit2 size={14} /></button>
                        {dp.isActive ? (
                          <button
                            onClick={() => handleDeactivate(dp.discountProgramId)}
                            className="p-1.5 rounded-lg hover:bg-orange-50 text-slate-400 hover:text-orange-600 transition-colors"
                            title="Deactivate">
                            <ToggleRight size={14} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(dp.discountProgramId)}
                            className="p-1.5 rounded-lg hover:bg-green-50 text-slate-400 hover:text-green-600 transition-colors"
                            title="Activate">
                            <ToggleLeft size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(dp.discountProgramId)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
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
    </div>
  )
}