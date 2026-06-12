const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { requireLogin } = require('./authMiddleware');

// Helper to build WHERE clause from search query
function buildSearchClause(search) {
  if (!search) return { clause: '', params: [] };
  const clause = `WHERE name ILIKE $1 OR phone ILIKE $1 OR email ILIKE $1 OR purpose ILIKE $1`;
  return { clause, params: [`%${search}%`] };
}

// Dashboard page
router.get('/admin/dashboard', requireLogin, async (req, res) => {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const { clause, params } = buildSearchClause(search);

    const result = await pool.query(
      `SELECT id, name, phone, email, address, purpose, visited_at FROM visitors ${clause} ORDER BY visited_at DESC LIMIT 200`,
      params
    );

    const countResult = await pool.query('SELECT COUNT(*) FROM visitors');
    const totalVisitors = countResult.rows[0].count;

    const rows = result.rows.map(v => `
      <tr>
        <td>${v.id}</td>
        <td>${escapeHtml(v.name)}</td>
        <td>${escapeHtml(v.phone)}</td>
        <td>${escapeHtml(v.email || '-')}</td>
        <td>${escapeHtml(v.address || '-')}</td>
        <td>${escapeHtml(v.purpose || '-')}</td>
        <td>${new Date(v.visited_at).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    const exportQuery = search ? `?search=${encodeURIComponent(search)}` : '';

    res.send(`
<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Dashboard</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
  body { background: #f3f4f6; padding: 20px; }
  .header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
  h1 { font-size: 22px; color: #1f2937; }
  .stats { font-size: 14px; color: #6b7280; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .btn { padding: 8px 14px; border-radius: 6px; border: none; font-size: 14px; cursor: pointer; text-decoration: none; display: inline-block; }
  .btn-primary { background: #2563eb; color: #fff; }
  .btn-success { background: #16a34a; color: #fff; }
  .btn-secondary { background: #6b7280; color: #fff; }
  .search-bar { margin-bottom: 16px; display: flex; gap: 8px; }
  .search-bar input { flex: 1; max-width: 320px; padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
  th, td { padding: 10px 12px; font-size: 13px; text-align: left; border-bottom: 1px solid #e5e7eb; }
  th { background: #f9fafb; color: #374151; font-weight: 600; }
  tr:hover td { background: #f9fafb; }
  .table-wrap { overflow-x: auto; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Visitor Dashboard</h1>
      <p class="stats">Total Visitors: ${totalVisitors}</p>
    </div>
    <div class="actions">
      <a class="btn btn-success" href="/admin/export/excel${exportQuery}">Export Excel</a>
      <a class="btn btn-primary" href="/admin/export/pdf${exportQuery}">Export PDF</a>
      <a class="btn btn-secondary" href="/admin/logout">Logout</a>
    </div>
  </div>

  <form class="search-bar" method="GET" action="/admin/dashboard">
    <input type="text" name="search" placeholder="Search by name, phone, email or purpose" value="${escapeHtml(search)}">
    <button class="btn btn-primary" type="submit">Search</button>
    ${search ? '<a class="btn btn-secondary" href="/admin/dashboard">Clear</a>' : ''}
  </form>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Purpose</th><th>Visited At</th>
        </tr>
      </thead>
      <tbody>
        ${rows || '<tr><td colspan="7" style="text-align:center; padding:20px;">No records found.</td></tr>'}
      </tbody>
    </table>
  </div>
</body>
</html>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading dashboard.');
  }
});

// Export to Excel
router.get('/admin/export/excel', requireLogin, async (req, res) => {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const { clause, params } = buildSearchClause(search);

    const result = await pool.query(
      `SELECT id, name, phone, email, address, purpose, visited_at FROM visitors ${clause} ORDER BY visited_at DESC`,
      params
    );

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Visitors');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Phone', key: 'phone', width: 16 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Address', key: 'address', width: 35 },
      { header: 'Purpose', key: 'purpose', width: 25 },
      { header: 'Visited At', key: 'visited_at', width: 22 },
    ];

    sheet.getRow(1).font = { bold: true };

    result.rows.forEach(v => {
      sheet.addRow({
        id: v.id,
        name: v.name,
        phone: v.phone,
        email: v.email || '',
        address: v.address || '',
        purpose: v.purpose || '',
        visited_at: new Date(v.visited_at).toLocaleString('en-IN'),
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=visitors.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Error exporting Excel.');
  }
});

// Export to PDF
router.get('/admin/export/pdf', requireLogin, async (req, res) => {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const { clause, params } = buildSearchClause(search);

    const result = await pool.query(
      `SELECT id, name, phone, email, address, purpose, visited_at FROM visitors ${clause} ORDER BY visited_at DESC`,
      params
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=visitors.pdf');

    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    doc.pipe(res);

    doc.fontSize(16).text('Visitor Report', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(9).fillColor('#666').text(`Generated: ${new Date().toLocaleString('en-IN')}  |  Total Records: ${result.rows.length}`, { align: 'center' });
    doc.moveDown(1);
    doc.fillColor('#000');

    const colX = { id: 30, name: 70, phone: 220, email: 320, address: 460, purpose: 650, visited: 760 };
    const rowHeight = 20;

    function drawHeader(y) {
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('ID', colX.id, y);
      doc.text('Name', colX.name, y);
      doc.text('Phone', colX.phone, y);
      doc.text('Email', colX.email, y);
      doc.text('Address', colX.address, y);
      doc.text('Purpose', colX.purpose, y);
      doc.text('Visited At', colX.visited, y);
      doc.font('Helvetica');
      doc.moveTo(30, y + 15).lineTo(810, y + 15).strokeColor('#ccc').stroke();
    }

    let y = doc.y;
    drawHeader(y);
    y += rowHeight;

    result.rows.forEach(v => {
      if (y > 540) {
        doc.addPage();
        y = 40;
        drawHeader(y);
        y += rowHeight;
      }
      doc.fontSize(8);
      doc.text(String(v.id), colX.id, y, { width: 35 });
      doc.text(v.name, colX.name, y, { width: 145 });
      doc.text(v.phone, colX.phone, y, { width: 95 });
      doc.text(v.email || '-', colX.email, y, { width: 135 });
      doc.text(v.address || '-', colX.address, y, { width: 185 });
      doc.text(v.purpose || '-', colX.purpose, y, { width: 105 });
      doc.text(new Date(v.visited_at).toLocaleString('en-IN'), colX.visited, y, { width: 80 });
      y += rowHeight;
    });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Error exporting PDF.');
  }
});

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = router;
