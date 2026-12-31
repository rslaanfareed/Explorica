import { useState } from 'react';
import { FileDown, LoaderCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import '@fontsource/noto-nastaliq-urdu/400.css';
import api from '../services/api';

// Keep Unicode intact. Urdu is rendered by the browser (which supports RTL
// shaping) and embedded into the PDF as an image, because jsPDF's built-in
// fonts cannot correctly shape Urdu script.
const pdfText = value => String(value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-');

const containsUrdu = value => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(value ?? ''));

async function addPdfText(doc, value, x, y, widthMm, options = {}) {
    const text = pdfText(value);
    const fontSize = options.fontSize || 9;
    const color = options.color || '#2d373e';
    const bold = Boolean(options.bold);
    const align = options.align || 'left';
    const lineHeight = options.lineHeight || 1.65;

    if (!containsUrdu(text)) {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(fontSize);
        doc.setTextColor(color);
        const lines = doc.splitTextToSize(text, widthMm);
        doc.text(lines, x, y, { align });
        return Math.max(4.2, lines.length * fontSize * 0.42);
    }

    await document.fonts.load(`${fontSize * 1.25}px "Noto Nastaliq Urdu"`);
    const pxPerMm = 96 / 25.4;
    const element = document.createElement('div');
    element.textContent = text;
    Object.assign(element.style, {
        position: 'fixed', left: '-100000px', top: '0',
        boxSizing: 'border-box',
        width: `${widthMm * pxPerMm}px`,
        // Nastaliq has tall ascenders and deep descenders. Extra vertical
        // padding prevents html2canvas from cutting off the glyphs.
        padding: `${fontSize * 1.15}px 4px ${fontSize * 1.45}px`,
        margin: '0',
        background: '#ffffff', color, fontFamily: '"Noto Nastaliq Urdu", Arial, sans-serif',
        fontSize: `${fontSize * 1.25}px`, fontWeight: bold ? '700' : '400',
        lineHeight: '2.35',
        direction: 'auto', unicodeBidi: 'plaintext',
        textAlign: 'start', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
        height: 'auto', minHeight: `${fontSize * 3.5}px`
    });
    document.body.appendChild(element);
    try {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const canvas = await html2canvas(element, {
            backgroundColor: '#ffffff',
            scale: 3,
            logging: false,
            useCORS: true
        });
        const heightMm = canvas.height / 3 / pxPerMm;
        // Place the full padded canvas; do not crop its top or bottom.
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', x, y - 1, widthMm, heightMm);
        return Math.max(heightMm, 7);
    } finally {
        element.remove();
    }
}

const money = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
const dateText = value => {
    if (!value) return 'Not provided';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Not provided' : date.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
};
const durationText = seconds => {
    const minutes = Math.round(Number(seconds || 0) / 60);
    return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
};
const distanceText = metres => Number(metres || 0) >= 1000
    ? `${(Number(metres) / 1000).toFixed(2)} km`
    : `${Math.round(Number(metres || 0))} m`;

function drawRouteMap(doc, route, stops, baseLocation, pageWidth, top) {
    const coords = route?.geometry?.coordinates
        ?.map(([lng, lat]) => [Number(lng), Number(lat)])
        .filter(([lng, lat]) => Number.isFinite(lng) && Number.isFinite(lat)) || [];
    const stopCoords = stops
        .filter(p => Number.isFinite(Number(p.longitude)) && Number.isFinite(Number(p.latitude)))
        .map(p => [Number(p.longitude), Number(p.latitude)]);
    const all = [...coords, ...stopCoords];
    if (baseLocation && Number.isFinite(Number(baseLocation.longitude)) && Number.isFinite(Number(baseLocation.latitude))) {
        all.push([Number(baseLocation.longitude), Number(baseLocation.latitude)]);
    }

    const width = pageWidth - 30;
    const height = 78;
    doc.setDrawColor(220, 225, 229);
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(15, top, width, height, 3, 3, 'FD');

    if (all.length) {
        const minX = Math.min(...all.map(p => p[0]));
        const maxX = Math.max(...all.map(p => p[0]));
        const minY = Math.min(...all.map(p => p[1]));
        const maxY = Math.max(...all.map(p => p[1]));
        const pad = 8;
        const scale = Math.min(
            (width - pad * 2) / Math.max(maxX - minX, 0.00001),
            (height - pad * 2) / Math.max(maxY - minY, 0.00001)
        );
        const usedW = (maxX - minX) * scale;
        const usedH = (maxY - minY) * scale;
        const offsetX = 15 + (width - usedW) / 2;
        const offsetY = top + (height - usedH) / 2;
        const point = ([lng, lat]) => [offsetX + (lng - minX) * scale, offsetY + (maxY - lat) * scale];

        if (coords.length > 1) {
            doc.setDrawColor(232, 117, 67);
            doc.setLineWidth(1.1);
            for (let i = 1; i < coords.length; i++) {
                const a = point(coords[i - 1]);
                const b = point(coords[i]);
                doc.line(a[0], a[1], b[0], b[1]);
            }
        } else {
            const fallbackPath = [];
            if (baseLocation && Number.isFinite(Number(baseLocation.longitude)) && Number.isFinite(Number(baseLocation.latitude))) {
                fallbackPath.push([Number(baseLocation.longitude), Number(baseLocation.latitude)]);
            }
            fallbackPath.push(...stopCoords);
            if (fallbackPath.length > 1) {
                doc.setDrawColor(232, 117, 67);
                doc.setLineWidth(1.1);
                for (let i = 1; i < fallbackPath.length; i++) {
                    const a = point(fallbackPath[i - 1]);
                    const b = point(fallbackPath[i]);
                    doc.line(a[0], a[1], b[0], b[1]);
                }
            }
        }

        if (baseLocation && Number.isFinite(Number(baseLocation.longitude)) && Number.isFinite(Number(baseLocation.latitude))) {
            const [bx, by] = point([Number(baseLocation.longitude), Number(baseLocation.latitude)]);
            doc.setFillColor(232, 117, 67);
            doc.circle(bx, by, 3, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(5.5);
            doc.text('B', bx, by + 0.8, { align: 'center' });
        }

        stopCoords.forEach((coord, index) => {
            const [x, y] = point(coord);
            doc.setFillColor(23, 43, 58);
            doc.circle(x, y, 2.5, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(6);
            doc.text(String(index + 1), x, y + 0.8, { align: 'center' });
        });
    } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 105, 110);
        doc.text('No coordinates are available for this day.', 20, top + 33);
    }

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 85, 90);
    doc.setFontSize(7);
    doc.text('Route diagram - numbered markers follow the stop list', 15, top + height + 5);
    return height + 11;
}

function TripPdfExport({ trip, itinerary, totalDays }) {
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const [selectedDayValue, setSelectedDayValue] = useState('1');

    const getDayDate = day => {
        const date = new Date(trip.startDate);
        date.setDate(date.getDate() + day - 1);
        return dateText(date);
    };

    const exportPdf = async selectedDay => {
        const mode = selectedDay ? `day-${selectedDay}` : 'trip';
        try {
            setBusy(mode);
            setError('');
            const doc = new jsPDF({ unit: 'mm', format: 'a4' });
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const left = 15;
            const right = pageWidth - 15;
            let y = 18;

            const newPage = () => {
                doc.addPage();
                y = 18;
            };
            const ensureSpace = needed => {
                if (y + needed > pageHeight - 17) newPage();
            };
            const heading = async (title, subtitle) => {
                ensureSpace(30);
                const titleH = await addPdfText(doc, title, left, y, pageWidth - 30, { fontSize: 20, bold: true, color: '#172b3a' });
                y += titleH + 2;
                const subtitleH = await addPdfText(doc, subtitle, left, y, pageWidth - 30, { fontSize: 9, color: '#696e73' });
                y += subtitleH + 3;
                doc.setDrawColor(232, 117, 67);
                doc.setLineWidth(0.8);
                doc.line(left, y, right, y);
                y += 7;
            };
            const line = async (label, value) => {
                const labelWidth = 48;
                const valueX = 68;
                const labelH = await addPdfText(doc, `${label}:`, left, y, labelWidth, { fontSize: 8.2, bold: true });
                const valueH = await addPdfText(doc, value ?? 'Not provided', valueX, y, pageWidth - valueX - 15, { fontSize: 8.5 });
                const rowHeight = Math.max(labelH, valueH) + 2;
                ensureSpace(rowHeight);
                y += rowHeight;
            };

            const addDay = async day => {
                if (selectedDay === null || day !== selectedDay) newPage();
                const dayStops = itinerary.filter(item => Number(item.dayNumber) === day);
                let route = null;
                let savedRoute = false;
                try {
                    const response = await api.get(`/routes/${trip._id || trip.id}/${day}/saved`);
                    route = response.data;
                    savedRoute = true;
                } catch (err) {
                    if (err.response?.status !== 404) throw err;
                }

                // If no saved route exists, calculate one for the PDF only.
                if (!route && dayStops.length > 0) {
                    try {
                        const response = await api.get(`/routes/${trip._id || trip.id}/${day}`);
                        route = response.data;
                    } catch (err) {
                        console.warn(`Could not calculate route for day ${day}:`, err);
                    }
                }

                await heading(`Day ${day} - ${trip.destination}`, getDayDate(day));
                await line('Base location', trip.baseLocation?.name || 'Not set');
                if (trip.baseLocation?.address) await line('Base address', trip.baseLocation.address);
                await line('Stops', dayStops.length);
                await line('Estimated attraction costs', money(dayStops.reduce((sum, item) => sum + Number(item.estimatedCost || 0), 0)));
                await line('Route distance', route?.distance != null ? distanceText(route.distance) : 'Not available');
                await line('Estimated driving time', route?.duration != null ? durationText(route.duration) : 'Not available');
                await line('Route status', savedRoute ? 'Saved optimized route' : (route ? 'Calculated for this PDF' : 'Route unavailable'));

                ensureSpace(82);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.setTextColor(23, 43, 58);
                doc.text('Route map', left, y + 2);
                y += 7;
                const orderedStops = route?.places?.length ? route.places : dayStops;
                y += drawRouteMap(doc, route, orderedStops, trip.baseLocation, pageWidth, y);
                y += 5;

                ensureSpace(12);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.setTextColor(23, 43, 58);
                doc.text('Stops and details', left, y);
                y += 7;

                if (!orderedStops.length) {
                    ensureSpace(8);
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(9);
                    doc.text('No places have been added for this day.', left, y);
                    y += 8;
                }

                for (const [index, item] of orderedStops.entries()) {
                    const title = `${index + 1}. ${item.placeName || item.name || 'Unnamed stop'}`;
                    const details = [
                        item.category,
                        item.address,
                        item.notes ? `Notes: ${item.notes}` : '',
                        `Estimated cost: ${money(item.estimatedCost)}`
                    ].filter(Boolean).join(' | ');
                    ensureSpace(18);
                    const titleH = await addPdfText(doc, title, left, y, pageWidth - 30, { fontSize: 9.5, bold: true, color: '#172b3a' });
                    y += titleH + 1;
                    const detailsH = await addPdfText(doc, details || 'No additional details', left + 4, y, pageWidth - 38, { fontSize: 8, color: '#4b5055' });
                    y += detailsH + 5;
                }
            };

            if (selectedDay !== null) {
                await addDay(Number(selectedDay));
            } else {
                await heading(trip.destination, 'Complete trip itinerary');
                await line('Travel dates', `${dateText(trip.startDate)} to ${dateText(trip.endDate)}`);
                await line('Travellers', trip.travellers);
                await line('Total budget', money(trip.budget));
                await line('Base location', trip.baseLocation?.name || 'Not set');
                await line('Total planned stops', itinerary.length);
                await line('Estimated attraction costs', money(itinerary.reduce((sum, item) => sum + Number(item.estimatedCost || 0), 0)));
                for (let day = 1; day <= totalDays; day++) await addDay(day);
            }

            const pageCount = doc.getNumberOfPages();
            for (let page = 1; page <= pageCount; page++) {
                doc.setPage(page);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7.5);
                doc.setTextColor(130, 130, 130);
                doc.text('Explorica | Plan smarter, explore more.', left, pageHeight - 8);
                doc.text(`${page} / ${pageCount}`, right, pageHeight - 8, { align: 'right' });
            }

            const safeName = String(trip.destination || 'trip').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
            doc.save(selectedDay ? `explorica-${safeName}-day-${selectedDay}.pdf` : `explorica-${safeName}-complete-trip.pdf`);
        } catch (err) {
            console.error('PDF export failed:', err);
            setError(err.response?.data?.message || 'Unable to generate the PDF. Please try again.');
        } finally {
            setBusy('');
        }
    };

    return (
        <section className="pdf-export-section">
            <div>
                <span className="section-tag">TAKE YOUR PLAN WITH YOU</span>
                <h3>Export itinerary</h3>
                <p>Download a PDF with trip information, daily stops, costs and route maps.</p>
            </div>
            <div className="pdf-export-actions">
                <label htmlFor="pdf-day-select">Choose a day</label>
                <select id="pdf-day-select" value={selectedDayValue} onChange={event => setSelectedDayValue(event.target.value)}>
                    {Array.from({ length: totalDays }, (_, index) => (
                        <option key={index + 1} value={index + 1}>Day {index + 1}</option>
                    ))}
                </select>
                <button type="button" className="secondary-button" disabled={Boolean(busy)} onClick={() => exportPdf(Number(selectedDayValue))}>
                    {busy?.startsWith('day-') ? <LoaderCircle size={16} /> : <FileDown size={16} />}
                    Export selected day
                </button>
                <button type="button" className="primary-button" disabled={Boolean(busy)} onClick={() => exportPdf(null)}>
                    {busy === 'trip' ? <LoaderCircle size={16} /> : <FileDown size={16} />}
                    Export whole trip
                </button>
            </div>
            {error && <p className="pdf-export-error">{error}</p>}
        </section>
    );
}

export default TripPdfExport;
