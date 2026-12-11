document.addEventListener('DOMContentLoaded', () => {
    const formAbsen = document.getElementById('form-absen');
    const tabelBody = document.getElementById('tabel-body');
    const btnExport = document.getElementById('btn-export');
    const btnReset = document.getElementById('btn-reset');
    const tanggalEl = document.getElementById('tanggal-sekarang');

    // Menampilkan tanggal hari ini dalam Bahasa Indonesia
    const opsiTanggal = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    tanggalEl.textContent = new Date().toLocaleDateString('id-ID', opsiTanggal);

    // Mengambil data dari LocalStorage
    let dataAbsen = JSON.parse(localStorage.getItem('absensi_guru_kelas')) || [];

    // Fungsi merender tabel
    function renderTabel() {
        tabelBody.innerHTML = '';

        if (dataAbsen.length === 0) {
            tabelBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b;">Belum ada data absensi hari ini.</td></tr>`;
            return;
        }

        dataAbsen.forEach((item, index) => {
            let badgeClass = 'badge-hadir';
            if (item.status === 'Izin') badgeClass = 'badge-izin';
            if (item.status === 'Sakit') badgeClass = 'badge-sakit';
            if (item.status === 'Dinas Luar') badgeClass = 'badge-dinas';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${item.waktu}</td>
                <td><strong>${item.nama}</strong></td>
                <td>${item.kelas}</td>
                <td><span class="badge ${badgeClass}">${item.status}</span></td>
                <td>${item.keterangan || '-'}</td>
                <td><button class="btn-delete-row" onclick="hapusData(${index})">Hapus</button></td>
            `;
            tabelBody.appendChild(row);
        });
    }

    // Event Submit Form
    formAbsen.addEventListener('submit', (e) => {
        e.preventDefault();

        const nama = document.getElementById('nama-guru').value.trim();
        const kelas = document.getElementById('kelas').value;
        const status = document.getElementById('status').value;
        const keterangan = document.getElementById('keterangan').value.trim();

        const sekarang = new Date();
        const tanggal = sekarang.toLocaleDateString('id-ID');
        const jam = sekarang.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        const entriBaru = {
            tanggal: tanggal,
            waktu: `${jam} WITA`,
            nama: nama,
            kelas: kelas,
            status: status,
            keterangan: keterangan
        };

        dataAbsen.push(entriBaru);
        simpanKeStorage();
        renderTabel();
        formAbsen.reset();
    });

    // Simpan ke LocalStorage
    function simpanKeStorage() {
        localStorage.setItem('absensi_guru_kelas', JSON.stringify(dataAbsen));
    }

    // Hapus baris tertentu (didaftarkan ke window agar bisa dipanggil onclick)
    window.hapusData = function(index) {
        if (confirm('Hapus data absensi guru ini?')) {
            dataAbsen.splice(index, 1);
            simpanKeStorage();
            renderTabel();
        }
    };

    // Hapus semua data
    btnReset.addEventListener('click', () => {
        if (dataAbsen.length === 0) return;
        if (confirm('Apakah Anda yakin ingin menghapus seluruh data absensi?')) {
            dataAbsen = [];
            simpanKeStorage();
            renderTabel();
        }
    });

    // Ekspor ke CSV (Bisa dibuka di Microsoft Excel / Google Sheets)
    btnExport.addEventListener('click', () => {
        if (dataAbsen.length === 0) {
            alert('Tidak ada data untuk diunduh!');
            return;
        }

        let csvContent = "No,Tanggal,Waktu,Nama Guru,Kelas,Status,Keterangan\n";
        dataAbsen.forEach((item, index) => {
            const baris = [
                index + 1,
                `"${item.tanggal}"`,
                `"${item.waktu}"`,
                `"${item.nama}"`,
                `"${item.kelas}"`,
                `"${item.status}"`,
                `"${item.keterangan || '-'}"`
            ].join(",");
            csvContent += baris + "\n";
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const tglFile = new Date().toISOString().slice(0, 10);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Rekap_Absen_Guru_${tglFile}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Render awal saat halaman dibuka
    renderTabel();
});