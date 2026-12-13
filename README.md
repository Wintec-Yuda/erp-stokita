# Stokita

Mini ERP untuk distributor sembako: pembelian, penjualan, stok, tagihan, dan pembayaran.

Status: tahap perencanaan.

## Menjalankan di lokal

Butuh Node.js 24 atau lebih baru.

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed    # akun dan data contoh
npm run dev
```

Pemeriksaan: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

Sebelum `npm run dev`, isi `BETTER_AUTH_SECRET` di `.env`. Akun contoh: `manajer@`, `sales@`, `purchasing@`, `gudang@`, `keuangan@stokita.test`, dengan password dari `SEED_PASSWORD`.
