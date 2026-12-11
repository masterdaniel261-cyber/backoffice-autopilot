'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function TasksPage() {
  const t = useTranslations('Tasks')
  const [tasks, setTasks] = useState<any[]>([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [meetingNotes, setMeetingNotes] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const fetchTasks = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (data) setTasks(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    const pendingNotes = localStorage.getItem('pending_meeting_notes');
    if (pendingNotes) {
      setMeetingNotes(pendingNotes);
      setIsModalOpen(true);
      localStorage.removeItem('pending_meeting_notes');
    }
  }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('tasks')
        .insert([{ title: newTaskTitle, user_id: user.id }])
        .select()

      if (data) {
        setTasks([data[0], ...tasks])
        setNewTaskTitle('')
      }
    }
  }

  const updateStatus = async (id: number, newStatus: string) => {
    const supabase = createClient()
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t))

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      alert("Error updating status.")
      fetchTasks()
    }
  }

  const deleteTask = async (id: number) => {
    const supabase = createClient()
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    
    if (!error) {
      setTasks(tasks.filter(t => t.id !== id))
    }
  }

  const generateTasks = async () => {
    if (!meetingNotes.trim()) return
    setIsGenerating(true)

    try {
      const response = await fetch('/api/extract-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: meetingNotes })
      })
      
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user && data.tasks && data.tasks.length > 0) {
        const tasksToInsert = data.tasks.map((title: string) => ({
          title,
          user_id: user.id,
          status: 'todo'
        }))

        const { data: insertedData } = await supabase
          .from('tasks')
          .insert(tasksToInsert)
          .select()

        if (insertedData) {
          setTasks([...insertedData, ...tasks])
          setIsModalOpen(false)
          setMeetingNotes('')
        }
      }
    } catch (err) {
      alert("Error generating tasks.")
    } finally {
      setIsGenerating(false)
    }
  }

  if (loading) return <div className="p-8 text-white">Loading...</div>

  return (
    <div className="p-8 max-w-3xl mx-auto text-white relative">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-gray-400">{t('subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2"
        >
          {t('extract')}
        </button>
      </div>

      <form onSubmit={addTask} className="flex gap-2 mb-8">
        <input 
          type="text" 
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder={t('newTaskPlaceholder')}
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-bold transition">
          {t('add')}
        </button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-center text-gray-500 py-8">{t('noTasks')}</p>
        ) : (
          tasks.map(task => {
            const isDone = task.status === 'done' || task.status === 'cancelled';

            return (
              <div key={task.id} className={`flex items-center gap-4 p-4 rounded-lg border transition ${isDone ? 'bg-gray-800/50 border-gray-800 opacity-60' : 'bg-gray-800 border-gray-700'}`}>
                
                <div className="relative">
                  <select 
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value)}
                    className="appearance-none cursor-pointer text-xs font-bold px-3 py-1.5 pr-8 rounded-full border-none focus:outline-none bg-gray-700 text-gray-200"
                  >
                    <option value="todo">{t('statusTodo')}</option>
                    <option value="in_progress">{t('statusInProgress')}</option>
                    <option value="on_hold">{t('statusOnHold')}</option>
                    <option value="done">{t('statusDone')}</option>
                    <option value="cancelled">{t('statusCancelled')}</option>
                  </select>
                </div>

                <span className={`flex-1 text-lg ${isDone ? 'line-through text-gray-500' : ''}`}>
                  {task.title}
                </span>
                
                <button onClick={() => deleteTask(task.id)} className="text-red-400 hover:text-red-300 text-sm">
                  {t('delete')}
                </button>
              </div>
            )
          })
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-600 w-full max-w-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-2">{t('modalTitle')}</h2>
            <p className="text-sm text-gray-400 mb-4">{t('modalDesc')}</p>
            
            <textarea 
              value={meetingNotes}
              onChange={(e) => setMeetingNotes(e.target.value)}
              placeholder={t('modalPlaceholder')}
              className="w-full h-40 bg-gray-900 border border-gray-700 rounded p-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 mb-4"
            />

            <div className="flex justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded text-gray-400 hover:bg-gray-700">
                {t('modalCancel')}
              </button>
              <button 
                onClick={generateTasks} 
                disabled={isGenerating || !meetingNotes.trim()} 
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded font-bold disabled:bg-gray-600 flex items-center gap-2"
              >
                {isGenerating ? '...' : t('modalGenerate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}