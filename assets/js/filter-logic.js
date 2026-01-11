/**
 * Filter Logic for Account Parsing and Matching
 * Ported from Python filter_accounts.py to JavaScript
 */

// Rank hierarchy
const RANK_HIERARCHY = {
    'dong': 1, 'bronze': 1,
    'bac': 2, 'silver': 2,
    'vang': 3, 'gold': 3,
    'bach kim': 4, 'platinum': 4,
    'kim cuong': 5, 'diamond': 5,
    'tinh anh': 6, 'epic': 6,
    'cao thu': 7, 'legend': 7,
    'dai cao thu': 8, 'mythic': 8, 'mythical': 8,
    'chien tuong': 9, 'mythic glory': 9, 'mythical glory': 9,
    'chien than': 10, 'mythic honor': 10, 'mythical honor': 10
};

/**
 * Normalize text for comparison (remove diacritics, convert to lowercase, etc)
 */
function normalizeRankText(text) {
    if (!text) return '';
    
    // Remove diacritics using NFD normalization
    let normalized = text.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove combining diacritical marks
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ') // Keep only word chars and spaces
        .replace(/\s+/g, ' ')
        .trim();
    
    return normalized;
}

/**
 * Get numeric rank level for comparison
 */
function getRankLevel(rankStr) {
    if (!rankStr) return 0;
    
    const key = normalizeRankText(rankStr);
    if (!key) return 0;
    
    // Direct lookup
    if (key in RANK_HIERARCHY) {
        return RANK_HIERARCHY[key];
    }
    
    // Partial match
    for (const [knownKey, lvl] of Object.entries(RANK_HIERARCHY)) {
        if (key.includes(knownKey)) {
            return lvl;
        }
    }
    
    return 0;
}

/**
 * Find integer in text using multiple patterns
 */
function findInt(patterns, text) {
    if (!text) return null;
    
    for (const pattern of patterns) {
        const regex = new RegExp(pattern, 'i');
        const match = text.match(regex);
        if (match && match[1]) {
            try {
                return parseInt(match[1], 10);
            } catch (e) {
                continue;
            }
        }
    }
    return null;
}

/**
 * Find label value in text (e.g., "Level: 50")
 */
function findLabelValue(label, text) {
    if (!text) return null;
    
    const regex = new RegExp(`${label}\\s*[:=]\\s*([^,;|\\n]+)`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : null;
}

/**
 * Parse ban duration and determine if it's under 6 months
 * Returns 'NO' if ban duration is under 6 months, null otherwise
 * Supports formats like "5 Tháng", "5 months", "5m", "3 weeks", etc.
 * Also handles formats like "Yes [5 Tháng (10:58:49...)]"
 */
function parseBanDuration(text) {
    if (!text) return null;

    // Helper to parse dd-mm-yyyy (time optional)
    const parseDate = (s) => {
        const dateMatch = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
        if (!dateMatch) return null;
        let [_, d, m, y] = dateMatch;
        d = parseInt(d, 10);
        m = parseInt(m, 10) - 1;
        y = parseInt(y, 10);
        if (y < 100) y += 2000;

        let hh = 0, mm = 0, ss = 0;
        const timeMatch = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
        if (timeMatch) {
            hh = parseInt(timeMatch[1], 10);
            mm = parseInt(timeMatch[2], 10);
            ss = timeMatch[3] ? parseInt(timeMatch[3], 10) : 0;
        }
        return new Date(Date.UTC(y, m, d, hh, mm, ss));
    };

    // Try to detect two dates to compute ban window
    const dateTokens = (text.match(/\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/g) || []);
    if (dateTokens.length >= 2) {
        const start = parseDate(dateTokens[0]);
        const end = parseDate(dateTokens[1]);
        if (start && end && end > start) {
            const months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
                           (end.getUTCMonth() - start.getUTCMonth()) +
                           (end.getUTCDate() - start.getUTCDate()) / 30;
            return months < 6 ? 'NO' : 'YES';
        }
    }

    // Match: digits + whitespace + any non-digit, non-bracket characters
    const durationMatch = text.match(/(\d+)\s+([^\[\]0-9\s]+)/);
    if (!durationMatch) return null;

    const duration = parseInt(durationMatch[1], 10);

    // Get the unit and normalize (remove diacritics)
    let unit = durationMatch[2].normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .toLowerCase()
        .trim();

    // Determine months equivalent
    let monthsEquivalent = null;

    if (/^(thang|month|m)/.test(unit)) {
        monthsEquivalent = duration;
    } else if (/^(tuan|week|w)/.test(unit)) {
        monthsEquivalent = duration / 4.3; // 1 month ≈ 4.3 weeks
    } else if (/^(ngay|day|d)/.test(unit)) {
        monthsEquivalent = duration / 30; // 1 month ≈ 30 days
    } else if (/^(nam|year|y)/.test(unit)) {
        monthsEquivalent = duration * 12;
    }

    if (monthsEquivalent === null) return null;
    return monthsEquivalent < 6 ? 'NO' : 'YES';
}

/**
 * Parse a single line/record
 */
function parseLine(line) {
    const raw = (line || '').trim();
    const rec = { raw: raw };

    // Username
    let match = raw.match(/\bresult\s*[:=]\s*([^|\s:]+)/i);
    if (match) {
        rec.username = match[1].trim();
    } else {
        match = raw.match(/^([^:\s|]+):[^\s|]+/);
        rec.username = match ? match[1] : null;
    }

    // Numeric fields
    rec.level = findInt([
        /level\s*[:=]\s*(\d+)/i,
        /lv\s*[:=]\s*(\d+)/i
    ], raw);

    rec.so = findInt([
        /s[oòóôơ]\s*[:=]\s*(\d+)/i,
        /\bso\s*(\d+)\b/i
    ], raw);

    rec.qh = findInt([
        /qu[aâ]n\s*huy\s*[:=]\s*(\d+)/i,
        /qh\s*[:=]\s*(\d+)/i
    ], raw);

    rec.ss = findInt([/\bSS\b\s*[:=]\s*(\d+)/], raw);
    rec.sss = findInt([/\bSSS\b\s*[:=]\s*(\d+)/], raw);
    rec.anime = findInt([
        /\bANIME\b\s*[:=]\s*(\d+)/i,
        /\banime\b\s*[:=]\s*(\d+)/i
    ], raw);

    rec.heroes = findInt([
        /heroes?\s*[:=]\s*(\d+)/i,
        /(\d+)\s*heroes?\b/i,
        /hero\s*[:=]\s*(\d+)/i
    ], raw);

    rec.skins = findInt([
        /skins?\s*[:=]\s*(\d+)/i,
        /(\d+)\s*skins?\b/i,
        /skin\s*[:=]\s*(\d+)/i,
        /SKIN\s*[:=]\s*(\d+)/
    ], raw);

    // Parse key:value pairs
    const kvRegex = /([^:|]+?)\s*:\s*([^|]+)/g;
    let kvMatch;
    while ((kvMatch = kvRegex.exec(raw)) !== null) {
        const key = kvMatch[1].trim().toLowerCase();
        const val = kvMatch[2].trim();
        const normKey = normalizeRankText(key);

        if (['name', 'tên', 'nama'].includes(key)) {
            rec.name = val;
        } else if (normKey === 'uid') {
            const uidMatch = val.match(/(\d+)/);
            rec.uid = uidMatch ? uidMatch[1] : val;
        } else if (key.startsWith('rank')) {
            rec.rank = val;
        } else if (key === 'level') {
            const levelMatch = val.match(/(\d+)/);
            if (levelMatch) rec.level = parseInt(levelMatch[1], 10);
        } else if (['qh', 'quân huy', 'quoc huy'].includes(key)) {
            const qhMatch = val.match(/(\d+)/);
            if (qhMatch) rec.qh = parseInt(qhMatch[1], 10);
        } else if (['hero', 'heroes'].includes(key)) {
            const heroMatch = val.match(/(\d+)/);
            if (heroMatch) rec.heroes = parseInt(heroMatch[1], 10);
        } else if (['skin', 'skins'].includes(key)) {
            const skinMatch = val.match(/(\d+)/);
            if (skinMatch) rec.skins = parseInt(skinMatch[1], 10);
        } else if (key === 'ban') {
            // Check if it's a simple YES/NO first
            if (/\b(yes|y|true|1)\b/i.test(val)) {
                const banDurationResult = parseBanDuration(val);
                if (banDurationResult === 'NO') {
                    rec.ban = 'NO';
                } else {
                    rec.ban = 'YES';
                }
            } else if (/\b(no|n|false|0)\b/i.test(val)) {
                rec.ban = 'NO';
            } else {
                const banDurationResult = parseBanDuration(val);
                if (banDurationResult === 'NO') {
                    rec.ban = 'NO';
                } else if (banDurationResult === 'YES') {
                    rec.ban = 'YES';
                } else {
                    rec.ban = val; // Keep original value if unable to parse
                }
            }
        } else if (key === 'email') {
            if (/no\s+email/i.test(val) || /\bno\b/i.test(val)) {
                rec.email = 'NO';
            } else if (/@/.test(val) || /\byes\b/i.test(val)) {
                rec.email = 'YES';
            } else {
                rec.email = val;
            }
        } else if (['so', 'sò'].includes(normKey)) {
            const numMatch = val.match(/(\d+)/);
            if (numMatch) rec.so = parseInt(numMatch[1], 10);
        } else if (['sdt', 'số', 'so', 'sò'].includes(key) || normKey === 'sdt') {
            if (/\b(yes|no|y|n)\b/i.test(val)) {
                rec.sdt = /\b(yes|y)\b/i.test(val) ? 'YES' : 'NO';
            } else if (/([+]?\d|\*)/.test(val)) {
                rec.sdt = 'YES';
            }
        } else if (key === 'cmnd') {
            if (/\b(yes|no|y|n)\b/i.test(val)) {
                rec.cmnd = /\b(yes|y)\b/i.test(val) ? 'YES' : 'NO';
            }
        } else if (key === 'authen') {
            if (/\b(yes|no|y|n)\b/i.test(val)) {
                rec.authen = /\b(yes|y)\b/i.test(val) ? 'YES' : 'NO';
            }
        } else if (['fb', 'facebook'].includes(key)) {
            const valClean = val.replace(/\[.*\]/, '').trim();
            if (/\b(yes|live)\b/i.test(val)) {
                rec.facebook = 'YES';
            } else if (/\b(no|die)\b/i.test(val)) {
                rec.facebook = 'NO';
            } else {
                rec.facebook = valClean;
            }
        } else if (normKey === 'band') {
            // Some sources use BAND instead of BAN
            const banDurationResult = parseBanDuration(val);
            if (banDurationResult === 'NO') {
                rec.ban = 'NO';
            } else if (banDurationResult === 'YES') {
                rec.ban = 'YES';
            } else {
                rec.ban = /\b(no|0|false)\b/i.test(val) ? 'NO' : 'YES';
            }
        } else if (normKey.startsWith('tuong')) {
            const heroMatch = val.match(/(\d+)/);
            if (heroMatch) rec.heroes = parseInt(heroMatch[1], 10);
        } else if (normKey.includes('lich') && normKey.includes('nap')) {
            const timesMatch = val.match(/(\d+)/);
            if (timesMatch) rec.times_recharged = parseInt(timesMatch[1], 10);
        } else if (normKey === 'region') {
            rec.region = val;
            rec.countries = rec.countries || [];
            rec.countries.push(val);
        } else if (normKey.includes('cccd')) {
            if (/\b(yes|no|y|n)\b/i.test(val)) {
                rec.cmnd = /\b(yes|y)\b/i.test(val) ? 'YES' : 'NO';
            } else {
                rec.cmnd = val;
            }
        } else if (normKey === 'aov') {
            const aovMatch = val.match(/(\d+)/);
            if (aovMatch) rec.aov = parseInt(aovMatch[1], 10);
        } else if (normKey.includes('vo game') || normKey.includes('lan cuoi')) {
            rec.last_login = val;
        } else if (key === 'ss') {
            const ssMatch = val.match(/(\d+)/);
            if (ssMatch) {
                rec.ss = parseInt(ssMatch[1], 10);
            } else if (/\[.*\S.*\]/.test(val)) {
                rec.ss = 1;
            }
        } else if (key === 'sss') {
            const sssMatch = val.match(/(\d+)/);
            if (sssMatch) {
                rec.sss = parseInt(sssMatch[1], 10);
            } else if (/\bno\b/i.test(val) || /no\s*skin/i.test(val) || /none/i.test(val)) {
                rec.sss = 0;
            } else if (/\[.*\S.*\]/.test(val) || /[A-Za-z0-9]/.test(val)) {
                rec.sss = 1;
            }
        } else if (key === 'anime') {
            const animeMatch = val.match(/(\d+)/);
            if (animeMatch) {
                rec.anime = parseInt(animeMatch[1], 10);
            } else if (/\bno\b/i.test(val) || /no\s*skin/i.test(val) || /none/i.test(val)) {
                rec.anime = 0;
            } else if (/\[.*\S.*\]/.test(val) || /[A-Za-z0-9]/.test(val)) {
                rec.anime = 1;
            }
        } else if (['trạng thái', 'trang thai', 'status', 'statuses', 'tình trạng', 'tinh trang'].includes(key)) {
            rec.statuses = val.split(/[,;|\/]/).map(s => s.trim()).filter(s => s);
        } else if (key.startsWith('login')) {
            rec.last_login = val;
        } else if (['quốc gia', 'quoc gia', 'country', 'countries'].includes(key)) {
            rec.countries = val.split(/[,;|\/]/).map(c => c.trim()).filter(c => c);
        }
    }

    // Fallback lookups
    if (!rec.countries) {
        const countries = findLabelValue('countries', raw) || 
                         findLabelValue('country', raw) || 
                         findLabelValue('quoc gia', raw) || 
                         findLabelValue('quốc gia', raw);
        if (countries) {
            rec.countries = countries.split(/[,;|\/]/).map(c => c.trim()).filter(c => c);
        }
    }

    if (!rec.facebook) {
        const fb = findLabelValue('facebook', raw) || findLabelValue('fb', raw);
        if (fb) {
            if (/\b(yes|live)\b/i.test(fb)) {
                rec.facebook = 'YES';
            } else if (/\b(no|die)\b/i.test(fb)) {
                rec.facebook = 'NO';
            } else {
                rec.facebook = fb;
            }
        } else {
            if (/\bfb\s+(yes|live)\b|\bfacebook\s+(yes|live)\b/i.test(raw)) {
                rec.facebook = 'YES';
            } else if (/\bfb\s+(no|die)\b|\bfacebook\s+(no|die)\b/i.test(raw)) {
                rec.facebook = 'NO';
            }
        }
    }

    if (!rec.rank) {
        const rankVal = findLabelValue('rank', raw);
        if (rankVal) rec.rank = rankVal;
    }

    if (!rec.statuses) {
        const sts = findLabelValue('statuses', raw) || 
                   findLabelValue('status', raw) || 
                   findLabelValue('trạng thái', raw) || 
                   findLabelValue('tình trạng', raw);
        if (sts) {
            rec.statuses = sts.split(/[,;|\/]/).map(s => s.trim()).filter(s => s);
        }
    }

    // Flag detection function
    const flagRegex = (name) => {
        const regex = new RegExp(`\\b${name}\\b\\s*[:=]?\\s*(yes|no|y|n)\\b`, 'i');
        const match = raw.match(regex);
        if (match) {
            return match[1].toUpperCase().startsWith('Y') ? 'YES' : 'NO';
        }

        if (name.toLowerCase() === 'ban' && /\bbann?ed\b/i.test(raw)) {
            return 'YES';
        }
        if (name.toLowerCase() === 'email') {
            if (/no\s+email/i.test(raw)) return 'NO';
            if (/email\s*[:=]/i.test(raw) || /@/.test(raw)) return 'YES';
        }
        if (name.toLowerCase() === 'sdt') {
            if (/\+?\d[\d\s\-()]{6,}\d/.test(raw)) return 'YES';
        }
        return null;
    };

    rec.ban = rec.ban || flagRegex('ban');
    rec.email = rec.email || flagRegex('email');
    rec.cmnd = rec.cmnd || flagRegex('cmnd');
    rec.authen = rec.authen || flagRegex('authen');
    rec.sdt = rec.sdt || flagRegex('sdt');

    return rec;
}

/**
 * Parse range item (e.g., "1-120", ">=50", etc)
 */
function parseRangeItem(token) {
    token = token.trim();
    if (!token) return null;

    // Support operators: ">=N", ">N", "<=N", "<N"
    let match = token.match(/^(>=|<=|>|<)\s*(\d+)$/);
    if (match) {
        const op = match[1];
        const num = parseInt(match[2], 10);
        if (op === '>=') return [num, Infinity];
        if (op === '>') return [num + 1, Infinity];
        if (op === '<=') return [-Infinity, num];
        if (op === '<') return [-Infinity, num - 1];
    }

    // Support explicit ranges: "A-B"
    if (token.includes('-')) {
        const parts = token.split('-', 2);
        try {
            const low = parseInt(parts[0], 10);
            const high = parseInt(parts[1], 10);
            return [low, high];
        } catch (e) {
            return null;
        }
    }

    // Exact number with '=' prefix
    match = token.match(/^=\s*(\d+)$/);
    if (match) {
        const v = parseInt(match[1], 10);
        return [v, v];
    }

    // Bare single number -> interpret as minimum (>=)
    try {
        const v = parseInt(token, 10);
        return [v, Infinity];
    } catch (e) {
        return null;
    }
}

/**
 * Check if value is in ranges
 */
function valueInRanges(value, rangesStr) {
    if (rangesStr === null || rangesStr === undefined) return true;
    if (value === null || value === undefined) return false;

    const items = rangesStr.toString().split(',').map(t => t.trim()).filter(t => t);
    for (const item of items) {
        const r = parseRangeItem(item);
        if (r === null) continue;
        if (r[0] <= value && value <= r[1]) return true;
    }
    return false;
}

/**
// Default SSS banned skins list (tokens)
const DEFAULT_SSS_BANNED_SKINS = [
    'telannas',      // TelAnnas Thần sứ F.E.E-X1
    'than su',
    'f.e.e-x1',
    'bijan',         // Bijan Kình thiên Long Kỵ
    'kinh thien',
    'long ky',
    'trieu van',      // Triệu Vân Minh Chung Long Đế
    'minh chung',
    'long de',
    'violet',        // Violet Vọng nguyệt Long Cơ
    'vong nguyet',
    'long co'
];

/**
 * Filter SSS skins - removes specific skin names and filters by count
 * Returns false if record should be filtered out, true if it should be kept
 */
function filterSssSkins(rec, bannedSkins = DEFAULT_SSS_BANNED_SKINS) {
    
    const rawText = (rec.raw || '').toLowerCase();
    
    // Extract SSS skin information from raw text
    // Look for SSS skin names in brackets or after SSS label
    const sssMatch = rawText.match(/sss\s*[:=]?\s*(\[?[^\]]*\]?)/i);
    if (!sssMatch) {
        return true; // No SSS skins found, keep the record
    }
    
    const sssContent = sssMatch[1].trim();
    
    // Count how many banned skins are in the SSS content
    let hasBannedSkin = false;
    for (const skin of bannedSkins) {
        if (sssContent.includes(skin)) {
            hasBannedSkin = true;
            break;
        }
    }
    
    // If has a banned skin, check the count
    if (hasBannedSkin) {
        // Extract number of SSS skins
        const countMatch = sssContent.match(/\d+/);
        const sssCount = countMatch ? parseInt(countMatch[0], 10) : 1;
        
        // Remove if only 1 SSS, keep if 2 or more
        if (sssCount === 1) {
            return false; // Filter out this record
        }
    }
    
    return true; // Keep the record
}

/**
 * Check if record matches filter arguments
 */
function matches(rec, args) {
    try {
        // Check SSS skin filter first
        if (args.filter_sss) {
            const banned = (args.filter_sss_skins && args.filter_sss_skins.length)
                ? args.filter_sss_skins
                : DEFAULT_SSS_BANNED_SKINS;
            if (!filterSssSkins(rec, banned)) {
                return false;
            }
        }

        // Numeric minimum filters
        if (args.level_min !== null && args.level_min !== undefined) {
            if (!rec.level || rec.level < args.level_min) return false;
        }
        if (args.so_min !== null && args.so_min !== undefined) {
            if (!rec.so || rec.so < args.so_min) return false;
        }
        if (args.qh_min !== null && args.qh_min !== undefined) {
            if (!rec.qh || rec.qh < args.qh_min) return false;
        }
        if (args.ss_min !== null && args.ss_min !== undefined) {
            if (!rec.ss || rec.ss < args.ss_min) return false;
        }
        if (args.sss_min !== null && args.sss_min !== undefined) {
            if (!rec.sss || rec.sss < args.sss_min) return false;
        }
        if (args.anime_min !== null && args.anime_min !== undefined) {
            if (!rec.anime || rec.anime < args.anime_min) return false;
        }
        if (args.times_recharged_min !== null && args.times_recharged_min !== undefined) {
            if (!rec.times_recharged || rec.times_recharged < args.times_recharged_min) return false;
        }

        // Range filters
        if (args.heroes) {
            if (!valueInRanges(rec.heroes, args.heroes)) return false;
        }
        if (args.skins) {
            if (!valueInRanges(rec.skins, args.skins)) return false;
        }

        // Countries filter
        if (args.countries && args.countries.length > 0) {
            const countryList = rec.countries || [];
            const rawText = rec.raw || '';
            let ok = false;

            for (const c of args.countries) {
                const cNorm = normalizeRankText(c);
                for (const rc of countryList) {
                    if (cNorm === normalizeRankText(rc)) {
                        ok = true;
                        break;
                    }
                }
                if (ok) break;
                if (normalizeRankText(rawText).includes(cNorm)) {
                    ok = true;
                    break;
                }
            }
            if (!ok) return false;
        }

        // Facebook filter
        if (args.facebook) {
            const fbFilter = (args.facebook || '').trim().toUpperCase();
            const fbValue = (rec.facebook || '').trim().toUpperCase();
            if (['YES', 'NO'].includes(fbFilter)) {
                if (fbValue !== fbFilter) return false;
            }
        }

        // Rank filter
        if (args.rank) {
            const reqRankLevel = getRankLevel(args.rank);
            const recRank = rec.rank || '';
            const recRankLevel = getRankLevel(recRank);
            if (reqRankLevel > 0) {
                if (recRankLevel === 0 || recRankLevel < reqRankLevel) return false;
            } else {
                if (!recRank.toLowerCase().includes(args.rank.toLowerCase()) &&
                    !(rec.raw || '').toLowerCase().includes(args.rank.toLowerCase())) {
                    return false;
                }
            }
        }

        // Status filter
        if (args.statuses && args.statuses.length > 0) {
            const recStatuses = rec.statuses || [];
            let ok = false;

            const normFunc = (t) => normalizeRankText(t);
            const recStatusesNorm = new Set(recStatuses.map(normFunc));

            for (const s of args.statuses) {
                const sNorm = normFunc(s);
                if (recStatusesNorm.has(sNorm)) {
                    ok = true;
                    break;
                }
            }
            if (!ok) return false;
        }

        // Flag filters (ban, email, cmnd, authen, sdt)
        for (const flag of ['ban', 'email', 'cmnd', 'authen', 'sdt']) {
            const want = args[flag];
            if (want) {
                let wantNorm;
                if (typeof want === 'string') {
                    const w = want.trim().toLowerCase();
                    if (['yes', 'y', 'true', '1', 'co', 'có'].includes(w)) {
                        wantNorm = 'YES';
                    } else if (['no', 'n', 'false', '0', 'khong', 'không', 'ko'].includes(w)) {
                        wantNorm = 'NO';
                    } else {
                        wantNorm = want.trim().toUpperCase();
                    }
                } else {
                    wantNorm = want;
                }

                if (['YES', 'NO'].includes(wantNorm)) {
                    let have = rec[flag];

                    // Fallback: derive from raw
                    if (!have) {
                        const rawText = rec.raw || '';
                        if (flag === 'ban' && /\bbann?ed\b|\bban\s*[:=]?\s*(yes|y|true|1)\b/i.test(rawText)) {
                            have = 'YES';
                        } else if (flag === 'email') {
                            if (/no\s+email/i.test(rawText)) {
                                have = 'NO';
                            } else if (/@/.test(rawText) || /email\s*[:=]?\s*(yes|y|true|1)\b/i.test(rawText)) {
                                have = 'YES';
                            }
                        } else if (flag === 'sdt') {
                            if (/\+?\d[\d\s\-()]{6,}\d/.test(rawText)) {
                                have = 'YES';
                            }
                        }
                    }

                    if (!have) return false;

                    const haveNorm = typeof have === 'string' ? have.trim().toUpperCase() : have;
                    if (wantNorm !== haveNorm) return false;
                }
            }
        }

        return true;
    } catch (e) {
        console.error('Match error:', e);
        return false;
    }
}

/**
 * Read records from text
 */
function readRecordsFromText(txt) {
    if (!txt) return [];
    return txt.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
}

/**
 * Get standardized record
 */
function parsedRecordStandard(rec) {
    const keys = [
        'raw', 'uid', 'name', 'heroes', 'skins', 'level', 'so', 'qh', 'ss', 'sss', 'anime',
        'times_recharged', 'countries', 'region', 'facebook', 'statuses', 'rank',
        'ban', 'email', 'cmnd', 'authen', 'sdt', 'aov'
    ];
    const out = {};
    for (const k of keys) {
        out[k] = null;
    }
    if (rec) {
        for (const k of keys) {
            if (k in rec) {
                out[k] = rec[k];
            }
        }
    }
    return out;
}
