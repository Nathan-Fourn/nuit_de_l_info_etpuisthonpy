import { DATA } from "../config.js";

function normalizeMuseumPayload(payload) {
    const rooms = Array.isArray(payload?.rooms) ? payload.rooms : [];
    const items = Array.isArray(payload?.items) ? payload.items : [];
    return { rooms, items };
}

export async function loadMuseumData(fetcher = fetch) {
    const response = await fetcher(DATA.museum, { headers: { Accept: "application/json" } });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} on ${DATA.museum}`);
    }
    return normalizeMuseumPayload(await response.json());
}
