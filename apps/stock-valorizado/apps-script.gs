// Instalar en la cuenta que recibe el correo e implementar como aplicación web.
const SUBJECT = 'Cubo zNube - Stock Valorizado diario mail';
function doGet() {
  try {
    const threads = GmailApp.search('subject:"' + SUBJECT + '" has:attachment filename:csv newer_than:60d', 0, 100);
    let latest = null;
    threads.forEach(t => t.getMessages().forEach(m => {
      if (m.getSubject().trim().toLowerCase() !== SUBJECT.toLowerCase()) return;
      m.getAttachments({includeInlineImages:false}).forEach(a => {
        if (/\.csv$/i.test(a.getName()) && (!latest || m.getDate() > latest.date)) latest = {date:m.getDate(), attachment:a};
      });
    }));
    if (!latest) throw new Error('No se encontró un correo con CSV en los últimos 60 días.');
    let csv = latest.attachment.getDataAsString('UTF-8');
    if (csv.indexOf('�') >= 0) csv = latest.attachment.getDataAsString('Windows-1252');
    return ContentService.createTextOutput(JSON.stringify({ok:true,csv:csv,filename:latest.attachment.getName(),date:Utilities.formatDate(latest.date,'America/Argentina/Buenos_Aires','dd/MM/yyyy HH:mm')})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(e.message || e)})).setMimeType(ContentService.MimeType.JSON); }
}
