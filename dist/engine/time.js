"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertValidDateString = assertValidDateString;
exports.parseSnapshotTimeIst = parseSnapshotTimeIst;
exports.parseExpiryIst = parseExpiryIst;
exports.timeToExpiryYears = timeToExpiryYears;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
const TZ_DATETIME_REGEX = /(Z|[+-]\d{2}:\d{2})$/i;
const MS_PER_DAY = 86_400_000;
const DAYS_PER_YEAR = 365;
function assertValidDateString(dateStr, label = 'date') {
    if (!DATE_ONLY_REGEX.test(dateStr)) {
        throw new Error(`${label} must be in YYYY-MM-DD format.`);
    }
    const parsed = new Date(`${dateStr}T00:00:00Z`);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateStr) {
        throw new Error(`${label} "${dateStr}" is not a valid calendar date.`);
    }
}
function parseSnapshotTimeIst(snapshotTime) {
    const trimmed = snapshotTime.trim();
    if (!trimmed) {
        throw new Error('Snapshot time is required.');
    }
    let normalized = trimmed;
    if (LOCAL_DATETIME_REGEX.test(trimmed)) {
        const datePart = trimmed.slice(0, 10);
        assertValidDateString(datePart, 'Snapshot date');
        normalized = trimmed.length === 16 ? `${trimmed}:00+05:30` : `${trimmed}+05:30`;
    }
    else if (!TZ_DATETIME_REGEX.test(trimmed)) {
        throw new Error('Snapshot time must be YYYY-MM-DDTHH:mm in IST or an ISO-8601 timestamp with timezone.');
    }
    const date = new Date(normalized);
    if (!Number.isFinite(date.getTime())) {
        throw new Error('Snapshot time is invalid.');
    }
    return date;
}
function parseExpiryIst(expiryDate) {
    const trimmed = expiryDate.trim();
    assertValidDateString(trimmed, 'Expiry date');
    const date = new Date(`${trimmed}T15:30:00+05:30`);
    if (!Number.isFinite(date.getTime())) {
        throw new Error(`Expiry date "${trimmed}" is invalid.`);
    }
    return date;
}
function timeToExpiryYears(snapshotTime, expiryDate) {
    const snap = parseSnapshotTimeIst(snapshotTime);
    const expiry = parseExpiryIst(expiryDate);
    const calendarDays = (expiry.getTime() - snap.getTime()) / MS_PER_DAY;
    if (calendarDays <= 0) {
        throw new Error(`Snapshot time is at or after expiry (${expiryDate} 15:30 IST).`);
    }
    return calendarDays / DAYS_PER_YEAR;
}
//# sourceMappingURL=time.js.map