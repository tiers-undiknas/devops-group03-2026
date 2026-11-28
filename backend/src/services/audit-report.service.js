// File ini sengaja dibuat tanpa unit test (untested) 
// untuk mensimulasikan penurunan coverage di bawah 70%.

export function generateDailyReport(orders) {
    if (!orders || orders.length === 0) {
        return "Tidak ada pesanan hari ini.";
    }

    let report = "=== LAPORAN HARIAN ===\n";
    let confirmedCount = 0;
    let pendingCount = 0;
    let failedCount = 0;
    let totalRevenue = 0;

    for (let i = 0; i < orders.length; i++) {
        const order = orders[i];

        if (order.status === 'confirmed') {
            confirmedCount++;
            totalRevenue += Number(order.total_amount);
            report += `[CONFIRMED] ID: ${order.id} | Rp ${order.total_amount}\n`;
        } else if (order.status === 'pending') {
            pendingCount++;
            report += `[PENDING] ID: ${order.id}\n`;
        } else if (order.status === 'failed') {
            failedCount++;
            report += `[FAILED] ID: ${order.id} | Reason: ${order.failure_reason}\n`;
        } else {
            report += `[UNKNOWN] ID: ${order.id} | Status: ${order.status}\n`;
        }
    }

    report += `\n=== RINGKASAN ===\n`;
    report += `Total Pesanan: ${orders.length}\n`;
    report += `Terkonfirmasi: ${confirmedCount}\n`;
    report += `Tertunda: ${pendingCount}\n`;
    report += `Gagal: ${failedCount}\n`;
    report += `Total Pendapatan: Rp ${totalRevenue}\n`;

    return report;
}

export function calculateRevenueByStatus(orders, status) {
    if (!Array.isArray(orders)) {
        throw new Error("Input harus berupa array");
    }

    let revenue = 0;
    orders.forEach((order) => {
        if (order.status === status) {
            if (typeof order.total_amount === 'string') {
                revenue += parseFloat(order.total_amount);
            } else if (typeof order.total_amount === 'number') {
                revenue += order.total_amount;
            } else {
                throw new Error("Tipe data total_amount tidak valid");
            }
        }
    });

    return revenue;
}

export function formatReportToCsv(orders) {
    const headers = ["ID", "Customer", "Email", "Status", "Amount", "Date"];
    let csv = headers.join(",") + "\n";

    orders.map((order) => {
        const row = [
            order.id,
            `"${order.customer_name}"`,
            order.customer_email,
            order.status,
            order.total_amount,
            order.created_at
        ];
        csv += row.join(",") + "\n";
    });

    return csv;
}

export function exportFullAudit(orders) {
    try {
        const dailyReport = generateDailyReport(orders);
        const confirmedRevenue = calculateRevenueByStatus(orders, 'confirmed');
        const failedRevenue = calculateRevenueByStatus(orders, 'failed');
        const csvData = formatReportToCsv(orders);

        return {
            summary: dailyReport,
            metrics: {
                confirmedRevenue,
                failedRevenue,
                totalOrders: orders.length
            },
            rawCsv: csvData,
            generatedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error("Gagal membuat laporan audit:", error.message);
        return null;
    }
}