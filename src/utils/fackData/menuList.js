export const adminMenuList = [
    {
        id: 1,
        name: "Dasbor",
        path: "/",
        icon: 'feather-airplay',
        dropdownMenu: []
    },
    {
        id: 2,
        name: "Kelola Invoice",
        path: "/payment/list",
        icon: 'feather-dollar-sign',
        dropdownMenu: [
            {
                id: 1,
                name: "Semua Invoice",
                path: "/payment/list",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Buat Invoice",
                path: "/payment/create",
                subdropdownMenu: false
            }
        ]
    },
    {
        id: 3,
        name: "Data Master",
        path: "#",
        icon: 'feather-database',
        dropdownMenu: [
            {
                id: 1,
                name: "Layanan/Kelas",
                path: "/master-data/services",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Produk",
                path: "/master-data/products",
                subdropdownMenu: false
            },
            {
                id: 3,
                name: "Kategori",
                path: "/master-data/categories",
                subdropdownMenu: false
            },
            {
                id: 4,
                name: "Metode Pembayaran",
                path: "/master-data/payment-methods",
                subdropdownMenu: false
            },
            {
                id: 5,
                name: "Pajak & Voucher",
                path: "/master-data/tax-vouchers",
                subdropdownMenu: false
            }
        ]
    },
    {
        id: 4,
        name: "CRM",
        path: "/customers/list",
        icon: 'feather-users',
        dropdownMenu: [
            {
                id: 1,
                name: "Peserta",
                path: "/customers/list",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Impor/Ekspor",
                path: "/customers/import-export",
                subdropdownMenu: false
            },
            {
                id: 3,
                name: "Kirim Promo",
                path: "/customers/blast",
                subdropdownMenu: false
            }
        ]
    },
    {
        id: 5,
        name: "Laporan",
        path: "#",
        icon: 'feather-file-text',
        dropdownMenu: [
            {
                id: 1,
                name: "Pendapatan",
                path: "/reports/revenue",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Pengeluaran",
                path: "/reports/expenses",
                subdropdownMenu: false
            },
            {
                id: 3,
                name: "Log Aktivitas",
                path: "/reports/activity",
                subdropdownMenu: false
            }
        ]
    },
    {
        id: 6,
        name: "Pengaturan",
        path: "#",
        icon: 'feather-settings',
        dropdownMenu: [
            {
                id: 1,
                name: "Umum",
                path: "/settings/general",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Role Pengguna",
                path: "/settings/roles",
                subdropdownMenu: false
            },
            {
                id: 3,
                name: "Template Invoice",
                path: "/settings/invoice-template",
                subdropdownMenu: false
            },
            {
                id: 4,
                name: "Notifikasi",
                path: "/settings/notifications",
                subdropdownMenu: false
            }
        ]
    }
];


export const userMenuList = [
    {
        id: 1,
        name: "Dasbor",
        path: "/",
        icon: 'feather-airplay',
        dropdownMenu: []
    },
    {
        id: 2,
        name: "Layanan/Kelas",
        path: "/services",
        icon: 'feather-book',
        dropdownMenu: []
    },
    {
        id: 3,
        name: "Sertifikat",
        path: "/certificates",
        icon: 'feather-award',
        dropdownMenu: []
    },
    {
        id: 4,
        name: "Perpanjangan",
        path: "/extensions",
        icon: 'feather-clock',
        dropdownMenu: []
    },
    {
        id: 5,
        name: "Kehadiran",
        path: "/attendance",
        icon: 'feather-check-circle',
        dropdownMenu: []
    },
    {
        id: 6,
        name: "Pembayaran",
        path: "/payments-history",
        icon: 'feather-dollar-sign',
        dropdownMenu: []
    },
    {
        id: 7,
        name: "Profil",
        path: "/profile",
        icon: 'feather-user',
        dropdownMenu: []
    }
];


export const menuList = adminMenuList;
