'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function ProjectsPage() {
  const t = useTranslations('Projects')
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Formulaire
  const [name, setName] = useState('')
  const [client, setClient] = useState('')
  const [deadline, setDeadline] = useState('')

  const fetchProjects = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
      if (data) setProjects(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('projects')
        .insert([{ 
          name, 
          client_name: client,
          deadline: deadline || null,
          user_id: user.id 
        }])
        .select()

      if (data) {
        setProjects([data[0], ...projects])
        setName('')
        setClient('')
        setDeadline('')
      }
    }
  }

  const updateStatus = async (id: number, status: string) => {
    const supabase = createClient()
    setProjects(projects.map(p => p.id === id ? { ...p, status } : p))
    await supabase.from('projects').update({ status }).eq('id', id)
  }

  const deleteProject = async (id: number) => {
    if (!confirm(t('confirmDelete'))) return
    const supabase = createClient()
    await supabase.from('projects').delete().eq('id', id)
    setProjects(projects.filter(p => p.id !== id))
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Formulaire */}
        <div className="md:col-span-1">
          <form onSubmit={addProject} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4 sticky top-24">
            <h2 className="text-xl font-bold mb-2">{t('newProject')}</h2>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('nameLabel')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('namePlaceholder')} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('clientLabel')}</label>
              <input type="text" value={client} onChange={(e) => setClient(e.target.value)} placeholder={t('clientPlaceholder')} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('deadlineLabel')}</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
            </div>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded font-bold transition">
              {t('create')}
            </button>
          </form>
        </div>

        {/* Liste */}
        <div className="md:col-span-2 space-y-4">
          {projects.length === 0 ? (
            <p className="text-gray-500">{t('noProjects')}</p>
          ) : (
            projects.map(project => (
              <div key={project.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{project.name}</h3>
                    {project.client_name && <p className="text-sm text-gray-400">{t('clientLabel')} : {project.client_name}</p>}
                  </div>
                  <select 
                    value={project.status}
                    onChange={(e) => updateStatus(project.id, e.target.value)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full border focus:outline-none cursor-pointer bg-blue-900 text-blue-300 border-blue-700"
                  >
                    <option value="active">{t('statusActive')}</option>
                    <option value="on_hold">{t('statusOnHold')}</option>
                    <option value="completed">{t('statusCompleted')}</option>
                  </select>
                </div>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-700">
                  <div>
                    {project.deadline ? (
                      <p className="text-sm text-gray-300">
                        ⏳ {t('deadline')} : <span className="font-bold">{new Date(project.deadline).toLocaleDateString()}</span>
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">{t('noDeadline')}</p>
                    )}
                  </div>
                  <button onClick={() => deleteProject(project.id)} className="text-red-400 hover:text-red-300 text-sm">
                    {t('delete')}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}