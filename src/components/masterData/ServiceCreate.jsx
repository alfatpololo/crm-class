'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Swal from 'sweetalert2'
import { createService } from '@/actions/masterData'

const ServiceCreate = () => {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [type, setType] = useState('class') // 'class' or 'event'

    async function handleSubmit(e) {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.target)

        const startDateStr = formData.get('startDate')
        const endDateStr = formData.get('endDate')

        // Validate dates (required for both class and event)
        if (!startDateStr || !endDateStr) {
            Swal.fire('Error', 'Tanggal mulai dan akhir harus diisi', 'error')
            setLoading(false)
            return
        }
        
        if (new Date(endDateStr) < new Date(startDateStr)) {
            Swal.fire('Error', 'Tanggal akhir tidak boleh lebih awal dari tanggal mulai', 'error')
            setLoading(false)
            return
        }

        const data = {
            type: formData.get('type') || 'class',
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price') || 0),
            category: formData.get('category') || '',
            capacity: parseInt(formData.get('capacity') || 0),
            instructor: formData.get('instructor') || '',
            startDate: startDateStr,
            endDate: endDateStr,
            location: formData.get('location') || '',
            status: formData.get('status') || 'active'
        }

        try {
            console.log('Submitting form with data:', data)
            const result = await createService(data)
            console.log('Create service result:', result)

            if (result.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: data.type === 'event' ? 'Event berhasil ditambahkan' : 'Kelas berhasil ditambahkan',
                    showConfirmButton: true,
                })
                router.push('/master-data/services')
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal',
                    html: `<p>${result.error || 'Gagal menambahkan data'}</p><p class="small text-muted mt-2">Silakan cek console untuk detail error.</p>`,
                    confirmButtonText: 'OK'
                })
                console.error('Create service failed:', result)
            }
        } catch (error) {
            console.error('Error creating service:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                html: `<p>${error.message || 'Terjadi kesalahan saat menyimpan data'}</p><p class="small text-muted mt-2">Silakan cek console untuk detail error.</p>`,
                confirmButtonText: 'OK'
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="col-lg-12">
            <div className="card border-top-0">
                <div className="card-header p-0">
                    <ul className="nav nav-tabs flex-wrap w-100 text-center" role="tablist">
                        <li className="nav-item flex-fill border-top">
                            <a className="nav-link active">Detail {type === 'event' ? 'Event' : 'Kelas'}</a>
                        </li>
                    </ul>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Jenis <span className="text-danger">*</span></label>
                            <div className="col-md-8">
                                <select 
                                    name="type" 
                                    className="form-control" 
                                    required
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                >
                                    <option value="class">Kelas</option>
                                    <option value="event">Event</option>
                                </select>
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Nama {type === 'event' ? 'Event' : 'Kelas'} <span className="text-danger">*</span></label>
                            <div className="col-md-8">
                                <input name="name" type="text" className="form-control" required placeholder={`Nama ${type === 'event' ? 'event' : 'kelas'}...`} />
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Deskripsi</label>
                            <div className="col-md-8">
                                <textarea name="description" className="form-control" rows="4" placeholder="Deskripsi lengkap..."></textarea>
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Harga (Rp) <span className="text-danger">*</span></label>
                            <div className="col-md-8">
                                <input name="price" type="number" className="form-control" required min="0" placeholder="0" />
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Kategori</label>
                            <div className="col-md-8">
                                <input name="category" type="text" className="form-control" placeholder="e.g., Training, Workshop, Seminar" />
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Tanggal Mulai <span className="text-danger">*</span></label>
                            <div className="col-md-8">
                                <input 
                                    name="startDate" 
                                    type="date" 
                                    className="form-control" 
                                    onClick={(e) => e.target.showPicker?.()} 
                                    required 
                                />
                            </div>
                        </div>
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Tanggal Akhir <span className="text-danger">*</span></label>
                            <div className="col-md-8">
                                <input 
                                    name="endDate" 
                                    type="date" 
                                    className="form-control" 
                                    onClick={(e) => e.target.showPicker?.()} 
                                    required 
                                />
                            </div>
                        </div>
                        {type === 'class' ? (
                            <>
                                <div className="row mb-4">
                                    <label className="col-md-4 col-form-label">Kapasitas Peserta</label>
                                    <div className="col-md-8">
                                        <input name="capacity" type="number" className="form-control" placeholder="e.g., 30" min="1" />
                                    </div>
                                </div>
                                <div className="row mb-4">
                                    <label className="col-md-4 col-form-label">Instruktur</label>
                                    <div className="col-md-8">
                                        <input name="instructor" type="text" className="form-control" placeholder="e.g., John Doe" />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="row mb-4">
                                    <label className="col-md-4 col-form-label">Lokasi</label>
                                    <div className="col-md-8">
                                        <input name="location" type="text" className="form-control" placeholder="e.g., Jakarta Convention Center" />
                                    </div>
                                </div>
                                <div className="row mb-4">
                                    <label className="col-md-4 col-form-label">Kapasitas Peserta</label>
                                    <div className="col-md-8">
                                        <input name="capacity" type="number" className="form-control" placeholder="e.g., 100" min="1" />
                                    </div>
                                </div>
                            </>
                        )}
                        <div className="row mb-4">
                            <label className="col-md-4 col-form-label">Status</label>
                            <div className="col-md-8">
                                <select name="status" className="form-control">
                                    <option value="active">Aktif</option>
                                    <option value="inactive">Tidak Aktif</option>
                                </select>
                            </div>
                        </div>
                        <div className="d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-light" onClick={() => router.back()}>Batal</button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Menyimpan...' : `Simpan ${type === 'event' ? 'Event' : 'Kelas'}`}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ServiceCreate
