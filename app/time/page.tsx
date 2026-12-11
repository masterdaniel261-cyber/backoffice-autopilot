'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function TimeTrackerPage() {
  const t = useTranslations('Time')
  const [entries, setEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // États du chronomètre
  const [isRunning, setIsRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const fetchEntries = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('time_entries').select('*').order('created_at', { ascending: false })
      if (data) setEntries(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchEntries()
  }, [])

  // Gestion du chronomètre
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => prev + 1)
      }, 1000)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isRunning])

  const toggleTimer = () => {
    if (!isRunning && !projectName.trim()) {
      alert(t('projectRequired') || "Veuillez entrer un nom de projet avant de démarrer.")
      return
    }
    setIsRunning(!isRunning)
  }

  const saveEntry = async () => {
    if (seconds === 0) return
    
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('time_entries')
        .insert([{ 
          project_name: projectName, 
          description, 
          duration_seconds: seconds,
          user_id: user.id 
        }])
        .select()

      if (data) {
        setEntries([data[0], ...entries])
        setSeconds(0)
        setIsRunning(false)
        setDescription('')
      }
    }
  }

  const deleteEntry = async (id: number) => {
    if (!confirm(t('confirmDelete') || "Supprimer cette entrée ?")) return
    const supabase = createClient()
    await supabase.from('time_entries').delete().eq('id', id)
    setEntries(entries.filter(e => e.id !== id))
  }

  // Formatage du temps (HH:MM:SS)
  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600)
    const m = Math.floor((totalSeconds % 3600) / 60)
    const s = totalSeconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  if (loading) return <div className="p-8 text-white">Chargement...</div>

  return (
    <div className="p-8 max-w-4xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      {/* Le Chronomètre */}
      <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 mb-8 text-center shadow-lg">
        <div className="text-6xl font-mono font-bold text-blue-400 mb-6 tracking-wider">
          {formatTime(seconds)}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl mx-auto mb-6">
          <input 
            type="text" 
            value={projectName} 
            onChange={(e) => setProjectName(e.target.value)}
            placeholder={t('projectPlaceholder')} 
            className="bg-gray-900 border border-gray-700 rounded p-3 text-white text-center"
            disabled={isRunning}
          />
          <input 
            type="text" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('taskPlaceholder')} 
            className="bg-gray-900 border border-gray-700 rounded p-3 text-white text-center"
          />
        </div>

        <div className="flex justify-center gap-4">
          <button 
            onClick={toggleTimer}
            className={`px-8 py-3 rounded-full font-bold text-lg transition ${isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          >
            {isRunning ? t('pause') : t('start')}
          </button>
          
          {seconds > 0 && !isRunning && (
            <button 
              onClick={saveEntry}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-full font-bold text-lg transition"
            >
              {t('save')}
            </button>
          )}
        </div>
      </div>

      {/* Historique */}
      <h2 className="text-xl font-bold mb-4">{t('history')}</h2>
      <div className="space-y-3">
        {entries.length === 0 ? (
          <p className="text-gray-500">{t('noSessions')}</p>
        ) : (
          entries.map(entry => (
            <div key={entry.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex justify-between items-center">
              <div>
                <p className="font-bold">{entry.project_name}</p>
                <p className="text-sm text-gray-400">{entry.description || t('noDescription')} • {new Date(entry.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono font-bold text-blue-400">{formatTime(entry.duration_seconds)}</span>
                <button onClick={() => deleteEntry(entry.id)} className="text-red-400 hover:text-red-300 text-sm">{t('delete')}</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}