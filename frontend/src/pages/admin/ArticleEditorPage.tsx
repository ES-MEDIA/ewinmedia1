import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold, Italic, UnderlineIcon, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, ListOrdered, Quote, Image as ImageIcon,
  Link as LinkIcon, Heading1, Heading2, Heading3, Code, Undo, Redo,
  Save, Eye, Send, Code2, Type, Upload, Wand2, X
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Category, Tag } from '@/types'

interface FormData {
  title: string
  summary: string
  content: string
  content_type: 'rich' | 'html'
  featured_image: string
  featured_image_alt: string
  category_id: string
  tags: string[]
  status: string
  is_featured: boolean
  is_trending: boolean
  is_breaking: boolean
  meta_title: string
  meta_description: string
  scheduled_at: string
}

function TipTapToolbar({ editor }: { editor: any }) {
  if (!editor) return null
  const btn = (action: () => void, active: boolean, title: string, icon: React.ReactNode) => (
    <button type="button" onClick={action} title={title}
      className={`p-1.5 rounded transition-colors ${active ? 'bg-accent-red text-white' : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'}`}>
      {icon}
    </button>
  )

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-bg-border bg-bg-secondary rounded-t-lg">
      {btn(() => editor.chain().focus().undo().run(), false, 'Undo', <Undo size={15} />)}
      {btn(() => editor.chain().focus().redo().run(), false, 'Redo', <Redo size={15} />)}
      <div className="w-px h-5 bg-bg-border mx-1" />
      {btn(() => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }), 'H1', <Heading1 size={15} />)}
      {btn(() => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'H2', <Heading2 size={15} />)}
      {btn(() => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), 'H3', <Heading3 size={15} />)}
      <div className="w-px h-5 bg-bg-border mx-1" />
      {btn(() => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), 'Bold', <Bold size={15} />)}
      {btn(() => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), 'Italic', <Italic size={15} />)}
      {btn(() => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'), 'Underline', <UnderlineIcon size={15} />)}
      {btn(() => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'), 'Strike', <Strikethrough size={15} />)}
      {btn(() => editor.chain().focus().toggleCode().run(), editor.isActive('code'), 'Code', <Code size={15} />)}
      <div className="w-px h-5 bg-bg-border mx-1" />
      {btn(() => editor.chain().focus().setTextAlign('left').run(), editor.isActive({ textAlign: 'left' }), 'Align Left', <AlignLeft size={15} />)}
      {btn(() => editor.chain().focus().setTextAlign('center').run(), editor.isActive({ textAlign: 'center' }), 'Center', <AlignCenter size={15} />)}
      {btn(() => editor.chain().focus().setTextAlign('right').run(), editor.isActive({ textAlign: 'right' }), 'Align Right', <AlignRight size={15} />)}
      <div className="w-px h-5 bg-bg-border mx-1" />
      {btn(() => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'), 'Bullet List', <List size={15} />)}
      {btn(() => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), 'Numbered List', <ListOrdered size={15} />)}
      {btn(() => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'), 'Quote', <Quote size={15} />)}
      <div className="w-px h-5 bg-bg-border mx-1" />
      <button type="button" title="Insert Image" onClick={() => {
        const url = prompt('Image URL:')
        if (url) editor.chain().focus().setImage({ src: url }).run()
      }} className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors">
        <ImageIcon size={15} />
      </button>
      <button type="button" title="Insert Link" onClick={() => {
        const url = prompt('URL:')
        if (url) editor.chain().focus().setLink({ href: url }).run()
        else editor.chain().focus().unsetLink().run()
      }} className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors">
        <LinkIcon size={15} />
      </button>
    </div>
  )
}

export default function ArticleEditorPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEdit = !!id
  const fileInputRef = useRef<HTMLInputElement>(null)
  const featuredFileRef = useRef<HTMLInputElement>(null)

  const [categories, setCategories] = useState<Category[]>([])
  const [saving, setSaving] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiTopic, setAiTopic] = useState('')
  const [showAiPanel, setShowAiPanel] = useState(false)

  const [form, setForm] = useState<FormData>({
    title: '', summary: '', content: '', content_type: 'rich',
    featured_image: '', featured_image_alt: '',
    category_id: '', tags: [], status: 'draft',
    is_featured: false, is_trending: false, is_breaking: false,
    meta_title: '', meta_description: '', scheduled_at: '',
  })

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Start writing your article...' }),
    ],
    content: '',
    onUpdate: ({ editor }) => {
      if (form.content_type === 'rich') {
        setForm(p => ({ ...p, content: editor.getHTML() }))
      }
    },
  })

  useEffect(() => {
    api.get('/categories/').then(res => setCategories(res.data.categories || []))

    // Load from AI Generator if redirected
    if (!isEdit && searchParams.get('from') === 'ai') {
      const stored = sessionStorage.getItem('aiGeneratedArticle')
      if (stored) {
        try {
          const g = JSON.parse(stored)
          setForm(p => ({
            ...p,
            title: g.article_title || g.seo_title || '',
            summary: g.summary || '',
            content: g.content || '',
            content_type: 'html',
            tags: g.tags || [],
            meta_title: g.seo_title || '',
            meta_description: g.meta_description || '',
          }))
          sessionStorage.removeItem('aiGeneratedArticle')
        } catch {}
      }
      return
    }

    if (isEdit && id) {
      api.get(`/articles/${id}`).then(res => {
        const a = res.data.article
        setForm({
          title: a.title || '', summary: a.summary || '',
          content: a.content || '', content_type: a.content_type || 'rich',
          featured_image: a.featured_image || '', featured_image_alt: a.featured_image_alt || '',
          category_id: a.category?.id?.toString() || '', tags: a.tags?.map((t: Tag) => t.name) || [],
          status: a.status || 'draft',
          is_featured: a.is_featured || false, is_trending: a.is_trending || false, is_breaking: a.is_breaking || false,
          meta_title: a.meta_title || '', meta_description: a.meta_description || '',
          scheduled_at: a.scheduled_at || '',
        })
        if (a.content_type === 'rich' && editor) editor.commands.setContent(a.content || '')
      })
    }
  }, [id, isEdit])

  const handleSave = async (status?: string) => {
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      const payload = {
        ...form,
        content: form.content_type === 'rich' ? (editor?.getHTML() || '') : form.content,
        status: status || form.status,
        category_id: form.category_id ? parseInt(form.category_id) : null,
      }
      if (isEdit) {
        await api.put(`/articles/${id}`, payload)
        toast.success('Article updated!')
      } else {
        const res = await api.post('/articles/', payload)
        toast.success('Article created!')
        navigate(`/admin/articles/${res.data.article.id}/edit`)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Save failed')
    } finally { setSaving(false) }
  }

  const handleFeaturedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await api.post('/upload/', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setForm(p => ({ ...p, featured_image: res.data.url }))
      toast.success('Image uploaded!')
    } catch { toast.error('Upload failed') }
  }

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) { toast.error('Enter a topic'); return }
    setAiLoading(true)
    try {
      const res = await api.post('/ai/generate', { topic: aiTopic })
      const g = res.data.generated
      setForm(p => ({
        ...p,
        title: g.article_title || g.seo_title || '',
        summary: g.summary || '',
        content: g.content || '',
        content_type: 'html',
        tags: g.tags || [],
        meta_title: g.seo_title || '',
        meta_description: g.meta_description || '',
      }))
      toast.success('Article generated by AI!')
      setShowAiPanel(false)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'AI generation failed')
    } finally { setAiLoading(false) }
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) {
      setForm(p => ({ ...p, tags: [...p.tags, t] }))
    }
    setTagInput('')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{isEdit ? 'Edit Article' : 'New Article'}</h1>
          <p className="text-text-muted text-sm mt-0.5">Create compelling content for your audience</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button type="button" onClick={() => setShowAiPanel(true)} className="btn-secondary gap-2">
            <Wand2 size={16} className="text-accent-red" /> AI Generate
          </button>
          {form.status !== 'published' && (
            <button type="button" onClick={() => handleSave('draft')} disabled={saving} className="btn-secondary">
              <Save size={16} /> Save Draft
            </button>
          )}
          <button type="button" onClick={() => form.title && window.open(`/article/${form.title.toLowerCase().replace(/\s+/g,'-')}`, '_blank')} className="btn-ghost">
            <Eye size={16} /> Preview
          </button>
          <button type="button" onClick={() => handleSave('published')} disabled={saving} className="btn-primary">
            <Send size={16} /> {saving ? 'Saving...' : form.status === 'published' ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {/* AI Panel */}
      {showAiPanel && (
        <div className="admin-card border border-accent-red/30 bg-accent-red/5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Wand2 size={16} className="text-accent-red" /> AI Article Generator
            </h3>
            <button onClick={() => setShowAiPanel(false)} className="text-text-muted hover:text-text-primary"><X size={16} /></button>
          </div>
          <div className="flex gap-3">
            <input
              value={aiTopic} onChange={e => setAiTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAiGenerate()}
              placeholder="e.g. Cristiano Ronaldo's latest transfer rumor..."
              className="input-field flex-1"
            />
            <button onClick={handleAiGenerate} disabled={aiLoading} className="btn-primary flex-shrink-0">
              {aiLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </span>
              ) : 'Generate'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="xl:col-span-2 space-y-5">
          {/* Title */}
          <div className="admin-card space-y-4">
            <input
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Article Title..."
              className="w-full bg-transparent text-2xl font-bold text-text-primary placeholder-text-muted focus:outline-none border-b border-bg-border pb-3"
            />
            <textarea
              value={form.summary}
              onChange={e => setForm(p => ({ ...p, summary: e.target.value }))}
              placeholder="Write a compelling summary..."
              rows={2}
              className="input-field resize-none"
            />
          </div>

          {/* Content */}
          <div className="admin-card !p-0 overflow-hidden">
            {/* Mode switcher */}
            <div className="flex items-center gap-1 p-3 border-b border-bg-border">
              <button type="button"
                onClick={() => setForm(p => ({ ...p, content_type: 'rich' }))}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${form.content_type === 'rich' ? 'bg-accent-red text-white' : 'text-text-muted hover:text-text-primary'}`}>
                <Type size={14} /> Normal
              </button>
              <button type="button"
                onClick={() => setForm(p => ({ ...p, content_type: 'html' }))}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${form.content_type === 'html' ? 'bg-accent-red text-white' : 'text-text-muted hover:text-text-primary'}`}>
                <Code2 size={14} /> HTML
              </button>
            </div>

            {form.content_type === 'rich' ? (
              <div>
                <TipTapToolbar editor={editor} />
                <div className="article-content min-h-[400px] p-4">
                  <EditorContent editor={editor} />
                </div>
              </div>
            ) : (
              <textarea
                value={form.content}
                onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                placeholder="<p>Write your HTML content here...</p>"
                rows={24}
                className="w-full bg-transparent text-sm text-green-400 font-mono p-4 focus:outline-none resize-none"
              />
            )}
          </div>

          {/* SEO */}
          <div className="admin-card space-y-4">
            <h3 className="font-semibold text-text-primary">SEO Settings</h3>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">SEO Title</label>
              <input value={form.meta_title} onChange={e => setForm(p => ({ ...p, meta_title: e.target.value }))}
                placeholder="SEO optimized title..." className="input-field" />
              <p className="text-xs text-text-muted mt-1">{form.meta_title.length}/60 chars</p>
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Meta Description</label>
              <textarea value={form.meta_description} onChange={e => setForm(p => ({ ...p, meta_description: e.target.value }))}
                placeholder="Brief description for search engines..." rows={2}
                className="input-field resize-none" />
              <p className="text-xs text-text-muted mt-1">{form.meta_description.length}/160 chars</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Publish */}
          <div className="admin-card space-y-4">
            <h3 className="font-semibold text-text-primary">Publish</h3>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                className="input-field">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            {form.status === 'scheduled' && (
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Schedule Date</label>
                <input type="datetime-local" value={form.scheduled_at}
                  onChange={e => setForm(p => ({ ...p, scheduled_at: e.target.value }))}
                  className="input-field" />
              </div>
            )}
            <div className="space-y-3 pt-2 border-t border-bg-border">
              {[
                { key: 'is_featured', label: 'Featured Article', desc: 'Show in hero section' },
                { key: 'is_trending', label: 'Trending', desc: 'Mark as trending' },
                { key: 'is_breaking', label: 'Breaking News', desc: 'Show in ticker' },
              ].map(({ key, label, desc }) => (
                <label key={key} className="flex items-center justify-between cursor-pointer group">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{label}</p>
                    <p className="text-xs text-text-muted">{desc}</p>
                  </div>
                  <div className={`w-10 h-5 rounded-full transition-colors relative ${(form as any)[key] ? 'bg-accent-red' : 'bg-bg-border'}`}
                    onClick={() => setForm(p => ({ ...p, [key]: !(p as any)[key] }))}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(form as any)[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Featured Image */}
          <div className="admin-card space-y-3">
            <h3 className="font-semibold text-text-primary">Featured Image</h3>
            {form.featured_image ? (
              <div className="relative rounded-lg overflow-hidden aspect-video bg-bg-tertiary">
                <img src={form.featured_image} alt="featured" className="w-full h-full object-cover" />
                <button onClick={() => setForm(p => ({ ...p, featured_image: '' }))}
                  className="absolute top-2 right-2 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-accent-red transition-colors">
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div onClick={() => featuredFileRef.current?.click()}
                className="border-2 border-dashed border-bg-border rounded-lg p-8 text-center cursor-pointer hover:border-accent-red/40 transition-colors">
                <Upload size={24} className="text-text-muted mx-auto mb-2" />
                <p className="text-text-muted text-sm">Click or drag to upload</p>
              </div>
            )}
            <input ref={featuredFileRef} type="file" accept="image/*" className="hidden" onChange={handleFeaturedUpload} />
            <input value={form.featured_image} onChange={e => setForm(p => ({ ...p, featured_image: e.target.value }))}
              placeholder="Or paste image URL..." className="input-field text-sm" />
            <input value={form.featured_image_alt} onChange={e => setForm(p => ({ ...p, featured_image_alt: e.target.value }))}
              placeholder="Alt text..." className="input-field text-sm" />
          </div>

          {/* Category */}
          <div className="admin-card space-y-3">
            <h3 className="font-semibold text-text-primary">Category</h3>
            <select value={form.category_id} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))}
              className="input-field">
              <option value="">Select category...</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Tags */}
          <div className="admin-card space-y-3">
            <h3 className="font-semibold text-text-primary">Tags</h3>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                placeholder="Add tag..." className="input-field flex-1 text-sm" />
              <button type="button" onClick={addTag} className="btn-secondary px-3 text-sm">Add</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-2.5 py-1 bg-bg-tertiary border border-bg-border rounded-full text-xs text-text-secondary">
                  #{tag}
                  <button type="button" onClick={() => setForm(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))}
                    className="hover:text-accent-red transition-colors ml-0.5"><X size={10} /></button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
