const MOCK_DATA_URL = "data/mock-museum.json";

async function fetchJsonSafe(url, fetcher) {
    const response = await fetcher(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} on ${url}`);
    }
    return response.json();
}

function normalizeMuseumPayload(roomsPayload, itemsPayload) {
    const rooms = Array.isArray(roomsPayload) ? roomsPayload : roomsPayload?.rooms ?? [];
    const items = Array.isArray(itemsPayload) ? itemsPayload : itemsPayload?.items ?? [];
    return { rooms, items };
}

export async function loadMuseumData(fetcher = fetch) {
    try {
        const [roomsRes, itemsRes] = await Promise.all([
            fetchJsonSafe("api/rooms.php", fetcher),
            fetchJsonSafe("api/items.php", fetcher)
        ]);
        const normalized = normalizeMuseumPayload(roomsRes, itemsRes);
        if (normalized.rooms.length > 0) {
            return { ...normalized, source: "api" };
        }
    } catch {
        // Tant que l'API PHP n'est pas en ligne, repli propre vers le JSON de démonstration.
    }

    const mockPayload = await fetchJsonSafe(MOCK_DATA_URL, fetcher);
    const normalizedMock = normalizeMuseumPayload(mockPayload, mockPayload);
    return { ...normalizedMock, source: "mock" };
}
