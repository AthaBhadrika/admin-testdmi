'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Loader } from 'lucide-react'
import Link from 'next/link'
import RichEditor from '@/components/features/RichEditor'

interface Sambutan {
  id: string
  judul: string
  konten: string
  is_published: boolean
}

export default function EditSambutanPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState<Sambutan>({
    id: '',
    judul: '',
    konten: '',
    is_published: true
  })

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      const response = await fetch(`/api/sambutan-ketua/${id}`)
      if (response.ok) {
        const data = await response.json()
        setFormData(data)
      } else {
        alert('Gagal memuat sambutan')
        router.push('/dashboard/sambutan-ketua')
      }
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.judul || !formData.konten) {
      alert('Judul dan konten wajib diisi')
      return
    }

    try {
      setSubmitting(true)

      const response = await fetch(`/api/sambutan-ketua/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          judul: formData.judul,
          konten: formData.konten,
          is_published: true
        })
      })

      if (response.ok) {
        router.push('/dashboard/sambutan-ketua')
      } else {
        const error = await response.json()
        alert('Error: ' + (error.error || 'Failed to update sambutan'))
      }
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-6 h-6 text-blue-600 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/sambutan-ketua"
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Sambutan Ketua</h1>
          <p className="text-gray-600 mt-1">Perbarui sambutan dari ketua organisasi</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          {/* Judul */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Judul
            </label>
            <input
              type="text"
              value={formData.judul}
              onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
              placeholder="Masukkan judul sambutan"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Konten */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Konten
            </label>
            <RichEditor
              value={formData.konten}
              onChange={(value) => setFormData({ ...formData, konten: value })}
              placeholder="Tuliskan sambutan di sini..."
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {submitting && <Loader className="w-4 h-4 animate-spin" />}
            {submitting ? 'Menyimpan...' : 'Update Sambutan'}
          </button>
          <Link
            href="/dashboard/sambutan-ketua"
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
