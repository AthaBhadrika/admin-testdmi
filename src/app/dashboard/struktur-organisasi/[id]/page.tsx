'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Loader, Upload } from 'lucide-react'
import Link from 'next/link'

interface Struktur {
  id: string
  judul: string
  deskripsi: string
  file_url: string | null
  file_path: string | null
}

export default function EditStrukturPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [formData, setFormData] = useState<Struktur>({
    id: '',
    judul: '',
    deskripsi: '',
    file_url: null,
    file_path: null
  })
  const [newFile, setNewFile] = useState<File | null>(null)

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      const response = await fetch(`/api/organisasi-struktur/${id}`)
      if (response.ok) {
        const data = await response.json()
        setFormData(data)
        if (data.file_url) {
          setPreview(data.file_url)
        }
      } else {
        alert('Gagal memuat struktur')
        router.push('/dashboard/struktur-organisasi')
      }
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setNewFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.judul) {
      alert('Judul wajib diisi')
      return
    }

    try {
      setSubmitting(true)
      const data = new FormData()

      data.append('judul', formData.judul)
      if (formData.deskripsi) data.append('deskripsi', formData.deskripsi)
      if (newFile) data.append('file', newFile)

      const response = await fetch(`/api/organisasi-struktur/${id}`, {
        method: 'PUT',
        body: data
      })

      if (response.ok) {
        router.push('/dashboard/struktur-organisasi')
      } else {
        const error = await response.json()
        alert('Error: ' + (error.error || 'Failed to update struktur'))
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
          href="/dashboard/struktur-organisasi"
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Struktur Organisasi</h1>
          <p className="text-gray-600 mt-1">Perbarui struktur organisasi</p>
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
              placeholder="Masukkan judul struktur"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi (Opsional)
            </label>
            <textarea
              value={formData.deskripsi}
              onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
              placeholder="Masukkan deskripsi struktur"
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gambar Struktur
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              {preview ? (
                <div className="space-y-3">
                  <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(null)
                      setNewFile(null)
                    }}
                    className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    Hapus Gambar
                  </button>
                </div>
              ) : (
                <label className="block cursor-pointer">
                  <div className="flex flex-col items-center justify-center py-8">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      Klik untuk upload atau drag gambar di sini
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, max 5MB</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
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
            {submitting ? 'Menyimpan...' : 'Update Struktur'}
          </button>
          <Link
            href="/dashboard/struktur-organisasi"
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
