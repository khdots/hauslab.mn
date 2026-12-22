/**
 * HausLab чатботын хүсэлтүүдийг Google Sheet-д бичнэ.
 *
 * Суулгах:
 *  1. Шинэ Google Sheet үүсгэнэ → Extensions → Apps Script.
 *  2. Энэ кодыг Code.gs-д хуулна. Доорх SECRET-ийг санамсаргүй урт үгээр солино
 *     (Cloudflare-ийн SHEET_SECRET-тэй ижил байх ёстой).
 *  3. Deploy → New deployment → Web app:
 *       Execute as: Me,  Who has access: Anyone
 *  4. Гарсан ".../exec" хаягийг Cloudflare-ийн SHEET_WEBHOOK_URL болгоно.
 */
const SECRET = 'ЭНД-САНАМСАРГҮЙ-УРТ-ҮГ';
const HEADERS = ['Огноо', 'Суваг', 'Нэр', 'Утас', 'Байршил', 'Өрөө', 'Сонирхол', 'Тэмдэглэл', 'Messenger ID', 'Төлөв'];

function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  if (data.secret !== SECRET) {
    return ContentService.createTextOutput('forbidden');
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([
    new Date(),
    data.source || '',
    data.name || '',
    // утасны дугаарыг текст хэвээр хадгална (эхний 0 алдагдахгүй)
    "'" + (data.phone || ''),
    data.location || '',
    data.room || '',
    data.interest || '',
    data.notes || '',
    data.psid || '',
    'Шинэ',
  ]);
  return ContentService.createTextOutput('ok');
}
