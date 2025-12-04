    import dotenv from 'dotenv';
    import express, { request, response } from 'express';
    import { adminPool, userPool } from '../config/db.js';


    dotenv.config();

    const app = express();
    app.use(express.json());

    app.get('/', (request, response) => {
        return response.json({
            message: "Hello World",
            subject: "Manajemen Basis Data",
        })
    });

    // login admin
    app.post('/api/admin/login', async (request, response) => {
    const { email, password } = request.body;

    try {
        const [rows] = await adminPoolpool.query('CALL login_admin(?, ?)', [email, password]);

        const data = rows[0]?.[0];

        return response.status(200).json({
        message: data?.status || 'berhasil login',
        admin_id: data?.admin_id,
        nama_lengkap: data?.nama_lengkap,
        });
    } catch (error) {
        console.error('gagal login admin:', error);
        return response.status(401).json({ error: 'email atau password salah / bukan admin' });
    }
    });

    // API kategori kopi (admin)
    app.post('/api/admin/menu/category', async (request, response) => {
        const {nama_kategori} = request.body;

        try {
            await adminPool.query('CALL tambah_kategori(?)', [nama_kategori]);
            return response.status(201).json({message: 'Kategori berhasil ditambahkan'});
        }
        catch (error) {
            console.error('Gagal menambahkan kategori:', error);
            return response.status(500).json({error: ' terjadi kesalahan pada server.'})
        }
    })

    app.put('/api/admin/menu/category/:id_kategori', async (request, response) => {
        const {id_kategori} = request.params;
        const {nama_kategori} = request.body;

        try {
            await adminPool.query('CALL ubah_kategori(?, ?)', [id_kategori, nama_kategori]);
            return response.status(201).json({message: 'kategori berhasil diubah'});
        } catch (error) {
            console.error('Gagal mengubah kategori:', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server.'});
        }
    })

    app.delete('/api/admin/menu/category', async (request, response) => {
        const {id} = request.query;

        try {
            await adminPool.query('CALL hapus_kategori(?)', [id]);
            return response.status(201).json({message: 'kategori berhasil dihapus'});
        } catch (error) {
            console.error('gagal menghapus kategori:', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server.'});
        }
    })

    app.get('/api/admin/menu/category', async (request, response) => {
        try {
            const [kategori] = await adminPool.query('CALL list_kategori()');
            const data = kategori[0];
            return response.status(200).json({
                message:'Kategori berhasil ditampilkan.',
                data: data});
        } catch (error) {
            console.error('Gagal melihat kategori:', error);
            return response.status(500).json({error:'terjadi kesalahan server'})
        }
    })


    // API menu (admin)
    app.post('/api/admin/menu', async (request, response) => {
        const {nama_kopi, id_kategori, harga, stok, roast} = request.body;

        try {
            await adminPool.query('CALL tambah_menu(?, ?, ?, ?, ?)', [nama_kopi, id_kategori, harga, stok, roast]);
            return response.status(201).json({message: 'Menu berhasil ditambahkan'});
        } catch (error) {
            console.error('gagal menambahkan menu kopi:', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server.'});
        }
    })

    app.put('/api/admin/menu/:id', async (request, response) => {
        const {id} = request.params;
        const {id_kategori, nama_kopi, harga, stok, roast} = request.body;

        try {
            const[beforeRows] = await adminPool.query('select id, id_kategori, nama_kopi, stok_kopi, tingkat_roast from menu where id = ?', [id]);
            if (beforeRows.length == 0) {
                return response.status(404).json({error:'menu tidak ada'});
            }
            const before =  beforeRows[0]

            await pool.query('CALL ubah_menu(?, ?, ?, ?, ?, ?)', [id, id_kategori, nama_kopi, harga, stok, roast]);

            const [afterRows] = await pool.query('select id, id_kategori, nama_kopi, stok_kopi, tingkat_roast from menu where id = ?', [id]);
            const after = afterRows[0]

            return response.status(200).json({message: 'menu berhasil diubah', before, after});
        } catch (error) {
            console.error('gagal mengubah menu:', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server.'});
        }
    })

    app.delete('/api/admin/menu', async (request, response) =>{
        const {id} = request.query
        
        try {
            await adminPool.query('CALL hapus_menu(?)', [id])
            return response.status(201).json({message: 'menu berhasil dihapus'});
        } catch (error) {
            console.error('gagal menghapus menu:', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server'});
        }
    })

    app.get('/api/admin/menu', async (request, response) => {
        try {
            const {id_kategori, nama, roast} = request.query;

            const p_kategori = id_kategori || null;
            const p_nama = nama || null;
            const p_roast = roast || null;
            const [rows] = await adminPool.query('CALL list_menu(?, ?, ?)', [p_kategori, p_nama, p_roast]);

            const data = rows[0]

            return response.status(200).json({message: 'menu berhasil  ditampilkan', filter: {id_kategori: p_kategori, nama: p_nama, roast: p_roast}, data});
        } catch (error) {
            console.error('Gagal melihat menu:', error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    });


    //API monitoring pesanan
    app.get('/api/admin/orders', async (request, response) => {
        
        try {
            const {status, dari, sampai} = request.query;
            const p_status = status || null;
            const p_dari   = dari || null;
            const p_sampai = sampai || null;
            const [rows] = await adminPool.query('CALL monitoring_pesanan(?, ?, ?)', [p_status, p_dari, p_sampai]);

            const data = rows[0];

            return response.status(200).json({message: 'list pesanan berhasil dilihat', filter: {status: p_status, dari: p_dari, sampai: p_sampai}, data});
        } catch (error) {
            console.error('Gagal melihat pesanan:', error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    })
    // API tambah user
    app.post('/api/user', async (request, response) => {
        const {nama_lengkap, no_hp, email, nomor_meja} = request.body;

        try {
            await userPool.query('CALL buat_pemesanan(?, ?, ?, ?)', [nama_lengkap, no_hp, email, nomor_meja]);
            return response.status(201).json({ message: `User dengan nama ${nama_lengkap} dengan kode berhasil ditambahkan.` });
        } catch (error) {
            console.error('Gagal membuat pesanan', error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    })

    // API Sistem pesan kopi user
    // pesan kopi
    app.get('/api/menu', async (request, response) => {
        try {
            const {id_kategori, nama, roast} = request.query;

            const p_kategori = id_kategori || null;
            const p_nama = nama || null;
            const p_roast = roast || null;
            const [rows] = await userPool.query('CALL list_menu(?, ?, ?)', [p_kategori, p_nama, p_roast]);

            const data = rows[0]

            return response.status(200).json({message: 'menu berhasil  ditampilkan', filter: {id_kategori: p_kategori, nama: p_nama, roast: p_roast}, data});
        } catch (error) {
            console.error('Gagal melihat menu:', error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    });

    app.post('/api/order/:id_pemesanan', async (request, response) => {
        const {id_kopi, jumlah_pesanan} = request.body;
        const {id_pemesanan} = request.params;
        try {
            await userPool.query('CALL tambah_detail_pesanan(?, ?, ?)', [id_pemesanan, id_kopi, jumlah_pesanan]);
            return response.status(201).json({ message: `pesanan berhasil ditambahkan.`});
        } catch (error) {
            console.error(`Gagal menambahkan pesanan. id: ${id_kopi}`, error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    })
    // bisa juga hapus salah satu kopi
    app.put('/api/order/:id_pemesanan', async (request, response) => {
        const {id_pemesanan} = request.params;
        const {id_kopi, jumlah_pesanan} = request.body;
        try {
            await userPool.query('CALL ubah_jumlah_pesanan(?, ?, ?)', [id_pemesanan, id_kopi, jumlah_pesanan]);
            return response.status(200).json({ message: `Jumlah kopi berhasil diubah menjadi ${jumlah_pesanan} buah`});
        } catch (error) {
            console.error(`Gagal mengubah pesanan. id: ${id_kopi}`, error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    })

    // kosongin/batalin seluruh pesanan
    app.delete('/api/order', async (request, response) => {
        const {id_pemesanan} = request.query;

        try {
            await userPool.query('CALL batalkan_pesanan_user(?)', [id_pemesanan]);
            return response.status(200).json({message: 'pesanan berhasil dihapus sepenuhnya'});
        } catch (error) {
            console.error('Gagfal menghapus pesanan',error);
            return response.status(500).json({error: 'Terjadi kesalahan pada server'});
        }
    })

    //konfirm pesanan (fix)
    app.put('/api/order', async (request, response) => {
        const {id} = request.query;

        try {
            await userPool.query('CALL konfirmasi_pemesanan(?)', [id]);
            return response.status(200).json({message: `Pesanan ditetapkan. id: ${id}`});
        } catch (error) {
            console.error('Gagal membuat pesanan', error);
            return response.status(500).json({error: 'Terjadi kesalahan pada server'});
        }
    })

    //konfirm pembayaran
    app.put('/api/order/payment', async (request, response) => {
        const {id, metode_bayar} = request.query;

        try {
            await userPool.query('CALL konfirmasi_pembayaran(?, ?)', [id, metode_bayar]);
            return response.status(200).json({message: `Pembayaran berhasil mengunakan ${metode_bayar}. id ${id}`});
        } catch (error) {
            console.error('Pembayaran Gagal', error);
            return response.status(500).json({error: 'terjadi kesalahan pada server'});
        }
    })

    // liat stuk user
    app.get('/api/user/struct', async (request, response) => {
        const { kode_pesanan } = request.query;

        try {
            const [struk] = await userPool.query('CALL lihat_struk_user(?)', [kode_pesanan]);
            
            const data = struk[0];
            
            return response.status(200).json({
                message: 'Pesanan berhasil dilihat.',
                data : data
            });
        } catch (error) {
            console.error('Gagal melihat struk:', error);
            return response.status(500).json({ error: 'Terjadi kesalahan pada server.' });
        }
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log('Server is running on http://localhost:' + PORT);
    });
