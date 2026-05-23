'use client'

import { useState } from 'react'
import { FileText, Search, Plus, Pin, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import type { Note } from '@/lib/types'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface NotesContentProps {
  notes: Note[]
  userId: string
}

const noteColors = [
  { id: 'default', label: 'Default', class: 'bg-card border-border' },
  { id: 'gold', label: 'Gold', class: 'bg-accent/10 border-accent/30' },
  { id: 'blue', label: 'Blue', class: 'bg-blue-500/10 border-blue-500/30' },
  { id: 'green', label: 'Green', class: 'bg-green-500/10 border-green-500/30' },
  { id: 'red', label: 'Red', class: 'bg-red-500/10 border-red-500/30' },
]

export function NotesContent({ notes: initialNotes, userId }: NotesContentProps) {
  const [notes, setNotes] = useState(initialNotes)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({ title: '', content: '', color: 'default' })
  const router = useRouter()
  const supabase = createClient()

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const pinnedNotes = filteredNotes.filter(n => n.is_pinned)
  const unpinnedNotes = filteredNotes.filter(n => !n.is_pinned)

  async function togglePin(note: Note) {
    const { error } = await supabase
      .from('notes')
      .update({ is_pinned: !note.is_pinned })
      .eq('id', note.id)

    if (error) {
      toast.error('Failed to update note')
      return
    }

    setNotes(notes.map(n => n.id === note.id ? { ...n, is_pinned: !n.is_pinned } : n))
    toast.success(note.is_pinned ? 'Unpinned' : 'Pinned')
  }

  async function saveNote() {
    if (!formData.title) {
      toast.error('Title is required')
      return
    }

    if (editingNote) {
      const { error } = await supabase
        .from('notes')
        .update({
          title: formData.title,
          content: formData.content || null,
          color: formData.color,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingNote.id)

      if (error) {
        toast.error('Failed to update note')
        return
      }

      setNotes(notes.map(n => n.id === editingNote.id ? { ...n, ...formData, updated_at: new Date().toISOString() } : n))
      toast.success('Note updated')
    } else {
      const { data, error } = await supabase
        .from('notes')
        .insert({
          user_id: userId,
          title: formData.title,
          content: formData.content || null,
          color: formData.color,
        })
        .select()
        .single()

      if (error) {
        toast.error('Failed to add note')
        return
      }

      setNotes([data, ...notes])
      toast.success('Note created')
    }

    closeModal()
    router.refresh()
  }

  async function deleteNote(note: Note) {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', note.id)

    if (error) {
      toast.error('Failed to delete note')
      return
    }

    setNotes(notes.filter(n => n.id !== note.id))
    toast.success('Note deleted')
    router.refresh()
  }

  function openEdit(note: Note) {
    setFormData({ title: note.title, content: note.content || '', color: note.color })
    setEditingNote(note)
    setIsAdding(true)
  }

  function closeModal() {
    setIsAdding(false)
    setEditingNote(null)
    setFormData({ title: '', content: '', color: 'default' })
  }

  function getColorClass(color: string) {
    return noteColors.find(c => c.id === color)?.class || noteColors[0].class
  }

  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notes</h1>
          <p className="text-muted-foreground">Capture your ideas and workflows</p>
        </div>
        <Button onClick={() => { setIsAdding(true); setEditingNote(null); setFormData({ title: '', content: '', color: 'default' }) }} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus className="w-4 h-4 mr-2" />
          New Note
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-input border-border"
        />
      </div>

      {/* Notes */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No notes found</p>
          <p className="text-sm mt-1">Create your first note to get started</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pinnedNotes.length > 0 && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <Pin className="w-4 h-4" />
                Pinned
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    colorClass={getColorClass(note.color)}
                    onEdit={openEdit}
                    onTogglePin={togglePin}
                    onDelete={deleteNote}
                  />
                ))}
              </div>
            </div>
          )}

          {unpinnedNotes.length > 0 && (
            <div>
              {pinnedNotes.length > 0 && (
                <h2 className="text-sm font-medium text-muted-foreground mb-3">Other Notes</h2>
              )}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unpinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    colorClass={getColorClass(note.color)}
                    onEdit={openEdit}
                    onTogglePin={togglePin}
                    onDelete={deleteNote}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-card rounded-2xl border border-border shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">
                {editingNote ? 'Edit Note' : 'New Note'}
              </h3>
              <Button variant="ghost" size="sm" onClick={closeModal}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Note title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Write your note..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="bg-input border-border min-h-[150px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {noteColors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => setFormData({ ...formData, color: color.id })}
                      className={cn(
                        'w-8 h-8 rounded-lg border-2 transition-smooth',
                        color.class,
                        formData.color === color.id ? 'ring-2 ring-accent ring-offset-2 ring-offset-background' : ''
                      )}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-4 border-t border-border">
              <Button variant="outline" onClick={closeModal}>Cancel</Button>
              <Button onClick={saveNote} className="bg-accent text-accent-foreground hover:bg-accent/90">
                {editingNote ? 'Save Changes' : 'Create Note'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NoteCard({
  note,
  colorClass,
  onEdit,
  onTogglePin,
  onDelete,
}: {
  note: Note
  colorClass: string
  onEdit: (note: Note) => void
  onTogglePin: (note: Note) => void
  onDelete: (note: Note) => void
}) {
  return (
    <div
      onClick={() => onEdit(note)}
      className={cn(
        'p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-smooth',
        colorClass
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-foreground line-clamp-1">{note.title}</h3>
        <button
          onClick={(e) => { e.stopPropagation(); onTogglePin(note) }}
          className="p-1 hover:bg-background/50 rounded"
        >
          <Pin className={cn('w-4 h-4', note.is_pinned ? 'fill-accent text-accent' : 'text-muted-foreground')} />
        </button>
      </div>
      {note.content && (
        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{note.content}</p>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(note) }}
          className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-smooth"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
