'use client'
import React, { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { db } from '@/lib/firebase/config'
import { doc, getDoc } from 'firebase/firestore'
import { FiAward, FiDownload, FiEye, FiCheckCircle, FiClock, FiFile } from 'react-icons/fi'
import Image from 'next/image'

const CertificatesContent = () => {
    const { user } = useAuth()
    const [certificates, setCertificates] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchCertificates = async () => {
            if (!user) {
                setLoading(false)
                return
            }

            try {
                const participantDoc = await getDoc(doc(db, 'participants', user.uid))
                if (participantDoc.exists()) {
                    const data = participantDoc.data()
                    setCertificates(data.certificates || [])
                }
            } catch (error) {
                console.error('Error fetching certificates:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchCertificates()
    }, [user])

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
            case 'published':
                return <span className="badge bg-soft-success text-success"><FiCheckCircle className="me-1" />Selesai</span>
            case 'in_progress':
                return <span className="badge bg-soft-warning text-warning"><FiClock className="me-1" />Dalam Proses</span>
            default:
                return <span className="badge bg-soft-info text-info"><FiClock className="me-1" />Pending</span>
        }
    }

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        )
    }

    return (
        <div className="col-12">
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-transparent border-bottom pb-3">
                    <h5 className="card-title mb-0 fw-bold">Sertifikat Saya</h5>
                </div>
                <div className="card-body p-4">
                    {certificates.length === 0 ? (
                        <div className="text-center py-5">
                            <FiAward size={64} className="text-muted mb-3" />
                            <h5 className="fw-bold mb-2">Belum Ada Sertifikat</h5>
                            <p className="text-muted mb-0">Selesaikan kelas untuk mendapatkan sertifikat</p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {certificates.map((cert, index) => (
                                <div key={index} className="col-lg-4 col-md-6">
                                    <div className="card border-0 shadow-sm h-100">
                                        <div className="card-body p-4 text-center">
                                            <div className="mb-3">
                                                <div className="avatar-text avatar-xl bg-soft-warning text-warning mx-auto mb-3 rounded-circle" style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <FiAward size={40} />
                                                </div>
                                                <h5 className="fw-bold mb-2">{cert.className || cert.name || `Sertifikat ${index + 1}`}</h5>
                                                <p className="text-muted small mb-3">{cert.description || 'Sertifikat penyelesaian kelas'}</p>
                                            </div>

                                            <div className="mb-3">
                                                {getStatusBadge(cert.status)}
                                            </div>

                                            <div className="mb-3">
                                                {cert.issueDate && (
                                                    <p className="text-muted small mb-0">
                                                        Diterbitkan: {new Date(cert.issueDate).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="d-flex gap-2 justify-content-center">
                                                {cert.status === 'published' && cert.pdfUrl && (
                                                    <>
                                                        <button className="btn btn-sm btn-primary">
                                                            <FiEye size={14} className="me-1" />
                                                            Lihat
                                                        </button>
                                                        <button className="btn btn-sm btn-light">
                                                            <FiDownload size={14} className="me-1" />
                                                            Unduh PDF
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Certificate Status Legend */}
            <div className="card border-0 shadow-sm mt-4">
                <div className="card-body p-4">
                    <h6 className="fw-bold mb-3">Status Sertifikat</h6>
                    <div className="row g-3">
                        <div className="col-md-4">
                            <div className="d-flex align-items-center">
                                <span className="badge bg-soft-warning text-warning me-2"><FiClock /></span>
                                <span className="small">Dalam Proses - Sertifikat sedang diproses</span>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="d-flex align-items-center">
                                <span className="badge bg-soft-success text-success me-2"><FiCheckCircle /></span>
                                <span className="small">Selesai - Sertifikat telah diterbitkan</span>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="d-flex align-items-center">
                                <span className="badge bg-soft-info text-info me-2"><FiFile /></span>
                                <span className="small">Pending - Menunggu proses</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CertificatesContent

