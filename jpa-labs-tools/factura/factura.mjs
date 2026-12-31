// Factura suiza con QR (swissqrbill, MIT). Uso: node factura.mjs datos.json salida.pdf
import { createWriteStream, readFileSync } from "node:fs";
import PDFDocument from "pdfkit";
import { SwissQRBill } from "swissqrbill/pdf";
const [,, inp = "ejemplo.json", out = "ejemplo.pdf"] = process.argv;
const d = JSON.parse(readFileSync(inp, "utf8"));
const T = {
  de: { t: "Rechnung", nr: "Rechnungsnummer", f: "Datum", v: "Zahlbar bis", p: ["Leistung", "Menge", "Preis", "Betrag"], s: "Zwischensumme", tot: "Total CHF", iva: "MWST", no: "Nicht MWST-pflichtig.", g: "Vielen Dank für Ihren Auftrag.", l: "DE" },
  es: { t: "Factura", nr: "Número", f: "Fecha", v: "Pagar antes del", p: ["Servicio", "Cant.", "Precio", "Importe"], s: "Subtotal", tot: "Total CHF", iva: "IVA", no: "No sujeto al IVA suizo.", g: "Gracias por tu confianza.", l: "EN" },
}[d.idioma ?? "de"];
const need = (v, n) => { if (v === undefined || v === "") throw new Error("Falta el dato: " + n); return v; };
const chf = c => { const [a, b] = (c / 100).toFixed(2).split("."); return a.replace(/\B(?=(\d{3})+$)/g, "'") + "." + b; };
const fecha = s => s.split("-").reverse().join(".");
need(d.numero, "numero"); need(d.fecha, "fecha"); need(d.vence, "vence"); need(d.emisor?.account, "emisor.account (IBAN)");
if (!d.lineas?.length) throw new Error("Falta al menos una línea");
// importes en céntimos para no arrastrar decimales
const lin = d.lineas.map(l => ({ ...l, tot: Math.round(l.precio * 100 * l.cantidad) }));
const sub = lin.reduce((a, l) => a + l.tot, 0), iva = d.iva ? Math.round(sub * d.iva.porcentaje / 100) : 0;
if (d.iva) need(d.iva.numero, "iva.numero (número MWST)");
const tot = Math.round((sub + iva) / 5) * 5; // redondeo suizo a 5 céntimos
const pdf = new PDFDocument({ size: "A4", margins: { top: 0, left: 0, right: 0, bottom: 0 }, info: { Title: `${T.t} ${d.numero}`, Author: d.emisor.name } });
pdf.pipe(createWriteStream(out));
const L = 57, R = 538, dir = p => `${p.name}\n${p.address} ${p.buildingNumber ?? ""}\n${p.zip} ${p.city}`;
pdf.rect(0, 0, 595, 8).fill("#C9A24B");
pdf.fillColor("#111").font("Helvetica-Bold").fontSize(20).text(d.emisor.name, L, 44);
pdf.font("Helvetica").fontSize(9).fillColor("#555").text([`${d.emisor.address} ${d.emisor.buildingNumber ?? ""}, ${d.emisor.zip} ${d.emisor.city}`, d.contacto].filter(Boolean).join("\n"), L, 70, { lineGap: 2 });
pdf.fillColor("#111").fontSize(11).text(dir(d.cliente), 350, 120, { lineGap: 3 });
pdf.font("Helvetica-Bold").fontSize(22).text(T.t, L, 190);
pdf.fontSize(9.5);
[[T.nr, d.numero], [T.f, fecha(d.fecha)], [T.v, fecha(d.vence)]].forEach(([a, b], i) => { pdf.font("Helvetica").fillColor("#555").text(a, L, 222 + i * 14); pdf.fillColor("#111").text(b, L + 105, 222 + i * 14); });
let y = 284; const col = [[L, 270, "left"], [330, 45, "right"], [380, 72, "right"], [457, 81, "right"]];
const row = (c, b) => { pdf.font(b ? "Helvetica-Bold" : "Helvetica").fontSize(10).fillColor("#111"); const h = pdf.heightOfString(c[0], { width: 270 }); c.forEach((t, i) => pdf.text(t, col[i][0], y, { width: col[i][1], align: col[i][2] })); y += h + 9; };
row(T.p, true); pdf.moveTo(L, y - 4).lineTo(R, y - 4).lineWidth(1).stroke("#C9A24B"); y += 4;
for (const l of lin) row([l.texto, String(l.cantidad), chf(Math.round(l.precio * 100)), chf(l.tot)]);
pdf.moveTo(L, y - 2).lineTo(R, y - 2).lineWidth(.5).stroke("#bbb"); y += 6;
const sum = (a, b, k) => { pdf.font(k ? "Helvetica-Bold" : "Helvetica").fontSize(k ? 12 : 10).fillColor("#111").text(a, 300, y, { width: 150, align: "right" }).text(b, 457, y, { width: 81, align: "right" }); y += k ? 20 : 15; };
if (iva) { sum(T.s, chf(sub)); sum(`${T.iva} ${d.iva.porcentaje}%`, chf(iva)); }
sum(T.tot, chf(tot), true);
pdf.font("Helvetica").fontSize(9).fillColor("#555").text([iva ? `${T.iva}-Nr. ${d.iva.numero}` : T.no, d.nota, T.g].filter(Boolean).join("\n"), L, y + 4, { width: 470, lineGap: 3 });
if (pdf.y > 520) throw new Error("La factura no cabe en una página: usa menos líneas");
if (d.demo) pdf.save().rotate(-30, { origin: [300, 300] }).font("Helvetica-Bold").fontSize(70).fillColor("#c00", .12).text("MUSTER", 130, 270, { lineBreak: false }).restore().fillOpacity(1);
const { account, name, address, buildingNumber, zip, city, country = "CH" } = d.emisor, c = d.cliente;
new SwissQRBill({ currency: "CHF", amount: tot / 100, creditor: { account, name, address, buildingNumber, zip, city, country }, debtor: { name: c.name, address: c.address, buildingNumber: c.buildingNumber, zip: c.zip, city: c.city, country: c.country ?? "CH" }, message: `${T.t} ${d.numero}` }, { language: T.l }).attachTo(pdf);
pdf.end(); console.log(`${out}: CHF ${chf(tot)}`);
