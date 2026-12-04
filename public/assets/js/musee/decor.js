// Décors propres à chaque salle, posés sur les faces (coordonnées en px de la face).
// Mur du fond : 1504 × 562. Murs latéraux : 1202 × 562 (x = 0 : devant pour la gauche, fond pour la droite).

const hall = {
    back: `
        <div class="decor decor-title" style="left:452px;top:46px;width:600px">
            Musée des Réussites de l'Humanité<small>2006 — 2046</small>
        </div>
        <div class="decor decor-exit" style="left:1180px;top:150px">EXIT ⟶</div>`,
    ceiling: `
        <div class="decor decor-skylight" style="left:390px;top:340px;width:720px;height:420px"></div>`
};

const embarquement = {
    back: `
        <div class="decor decor-board" style="left:522px;top:30px;width:460px">
            <b>DÉPARTS · DEPARTURES</b>
            <span>🚄 Folkestone</span><span>35 min</span><span class="ok">À l'heure</span>
            <span>🚄 Futur 2046</span><span>∞</span><span class="ok">Embarquement</span>
        </div>
        <div class="decor decor-platform" style="left:40px;top:150px">QUAI 2046</div>`,
    right: `<div class="decor decor-platform" style="left:120px;top:150px">↔ Calais · Folkestone</div>`
};

const sport = {
    back: `
        <div class="decor decor-score" style="left:592px;top:62px;width:320px">
            <span>2006</span><b>⚡</b><span>2046</span>
        </div>
        <div class="decor decor-pennants" style="left:60px;top:0;width:1384px"></div>`
};

const automobile = {
    back: `
        <div class="decor decor-neon" style="left:452px;top:40px;width:600px">GARAGE DU FUTUR</div>
        <div class="decor decor-shutter" style="left:80px;top:150px;width:300px;height:412px"></div>`,
    floor: `<div class="decor decor-podium" style="left:552px;top:220px;width:400px;height:400px"></div>`
};

const DECORS = { hall, embarquement, sport, automobile };

export function decorFor(theme) {
    return DECORS[theme] ?? {};
}
