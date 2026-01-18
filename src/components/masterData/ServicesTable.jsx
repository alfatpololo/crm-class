'use client'
import React, { useEffect } from 'react'
import { FiEdit3, FiEye, FiMoreHorizontal, FiTrash2 } from 'react-icons/fi'
import Dropdown from '@/components/shared/Dropdown';
import Table from '@/components/shared/table/Table';
import Link from 'next/link';
import Image from 'next/image';

const actions = [
    { label: "Edit", icon: <FiEdit3 /> },
    { type: "divider" },
    { label: "Delete", icon: <FiTrash2 />, },
];

const ServicesTable = ({ data }) => {
    const columns = [
        {
            accessorKey: 'id',
            header: ({ table }) => {
                const checkboxRef = React.useRef(null);

                useEffect(() => {
                    if (checkboxRef.current) {
                        checkboxRef.current.indeterminate = table.getIsSomeRowsSelected();
                    }
                }, [table.getIsSomeRowsSelected()]);

                return (
                    <input
                        type="checkbox"
                        className="custom-table-checkbox"
                        ref={checkboxRef}
                        checked={table.getIsAllRowsSelected()}
                        onChange={table.getToggleAllRowsSelectedHandler()}
                    />
                );
            },
            cell: ({ row }) => (
                <input
                    type="checkbox"
                    className="custom-table-checkbox"
                    checked={row.getIsSelected()}
                    disabled={!row.getCanSelect()}
                    onChange={row.getToggleSelectedHandler()}
                />
            ),
            meta: {
                headerClassName: 'width-30',
            },
        },

        {
            accessorKey: 'imageUrl',
            header: () => 'Gambar',
            cell: (info) => {
                const imageUrl = info.getValue()
                if (!imageUrl) {
                    return <span className="text-muted small">-</span>
                }
                return (
                    <div className="position-relative" style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden' }}>
                        <Image
                            src={imageUrl}
                            alt="Service"
                            fill
                            className="object-cover"
                            sizes="60px"
                        />
                    </div>
                )
            },
            meta: {
                headerClassName: 'width-100',
                className: 'width-100'
            }
        },
        {
            accessorKey: 'type',
            header: () => 'Jenis',
            cell: (info) => {
                const type = info.getValue() || 'class'
                return (
                    <span className={`badge ${type === 'event' ? 'bg-soft-warning text-warning' : 'bg-soft-primary text-primary'}`}>
                        {type === 'event' ? 'Event' : 'Kelas'}
                    </span>
                )
            }
        },
        {
            accessorKey: 'name',
            header: () => 'Nama',
            cell: (info) => <span className='fw-bold'>{info.getValue()}</span>
        },
        {
            accessorKey: 'description',
            header: () => 'Deskripsi',
            cell: (info) => (
                <span className="text-muted text-truncate-1-line" style={{ maxWidth: '200px' }}>
                    {info.getValue() || '-'}
                </span>
            )
        },
        {
            accessorKey: 'price',
            header: () => 'Harga',
            cell: (info) => {
                const price = parseFloat(info.getValue() || 0)
                return (
                    <span className="fw-bold text-dark">
                        Rp {price.toLocaleString('id-ID')}
                    </span>
                )
            },
            meta: {
                className: "fw-bold text-dark"
            }
        },
        {
            accessorKey: 'category',
            header: () => 'Kategori',
            cell: (info) => <span>{info.getValue() || '-'}</span>
        },
        {
            accessorKey: 'status',
            header: () => 'Status',
            cell: (info) => {
                const status = info.getValue() || 'active'
                return (
                    <span className={`badge ${status === 'active' ? 'bg-soft-success text-success' : 'bg-soft-danger text-danger'}`}>
                        {status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                )
            }
        },
        {
            accessorKey: 'actions',
            header: () => "Actions",
            cell: info => (
                <div className="hstack gap-2 justify-content-end">
                    <Dropdown dropdownItems={actions} triggerIcon={<FiMoreHorizontal />} triggerClass='avatar-md' triggerPosition={"0,21"} />
                </div>
            ),
            meta: {
                headerClassName: 'text-end'
            }
        },
    ]
    return (
        <>
            <Table data={data || []} columns={columns} />
        </>
    )
}

export default ServicesTable
