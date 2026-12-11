'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

export default function MeetingsPage() {
  const t = useTranslations('Meetings')
  const [meetings, setMeetings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setDate(new Date().toISOString().split('T')[0])
  }, [])

  const fetchMeetings = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('meetings').select('*').order('date', { ascending: false })
      if (data) setMeetings(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchMeetings()
  }, [])

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !notes.trim()) return
    setIsSubmitting(true)

    let summary = ''
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: notes })
      })
      const data = await res.json()
      if (res.ok && data.summary) summary = data.summary
    } catch (err) {
      console.error("Erreur résumé IA", err)
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('meetings')
        .insert([{ title, date, notes, summary, user_id: user.id }])
        .select()

      if (data) {
        setMeetings([data[0], ...meetings])
        setTitle('')
        setNotes('')
      }
    }
    setIsSubmitting(false)
  }

  const deleteMeeting = async (id: number) => {
    if (!confirm(t('confirmDelete'))) return
    const supabase = createClient()
    const { error } = await supabase.from('meetings').delete().eq('id', id)
    if (!error) setMeetings(meetings.filter(m => m.id !== id))
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Formulaire de création */}
        <div className="md:col-span-1">
          <form onSubmit={handleCreateMeeting} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4 sticky top-24">
            <h2 className="text-xl font-bold mb-2">{t('newMeeting')}</h2>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('titleLabel')}</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('titlePlaceholder')} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('dateLabel')}</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('notesLabel')}</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('notesPlaceholder')} className="w-full h-32 bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded font-bold transition disabled:bg-gray-600 flex justify-center items-center gap-2">
              {isSubmitting ? t('creating') : t('create')}
            </button>
          </form>
        </div>

        {/* Liste des réunions */}
        <div className="md:col-span-2 space-y-4">
          {meetings.length === 0 ? (
            <p className="text-gray-500">{t('noMeetings')}</p>
          ) : (
            meetings.map(meeting => (
              <div key={meeting.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">{meeting.title}</h3>
                  <span className="text-sm text-gray-400">{meeting.date}</span>
                </div>
                
                {meeting.summary && (
                  <div className="mt-4 p-4 bg-gray-900 rounded border border-gray-700">
                    <p className="text-sm text-blue-400 font-bold mb-1">{t('aiSummary')}</p>
                    <p className="text-gray-300 text-sm leading-relaxed">{meeting.summary}</p>
                  </div>
                )}

                <div className="mt-4 flex gap-4 text-sm">
                  <button 
                    onClick={() => {
                      localStorage.setItem('pending_meeting_notes', meeting.notes);
                      router.push(`/tasks`);
                    }} 
                    className="text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    {t('createTasks')}
                  </button>
                  <button onClick={() => deleteMeeting(meeting.id)} className="text-red-400 hover:text-red-300">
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