const sep = ';';

/* Renvoie sous forme d'une liste les valeurs contenues 
dans une chaîne de caractère en utilisant le séparateur
défini en constante. */
function getCsvValuesFromLine(line) {
    return line.split(sep).map(value => value.replace(/\"/g, '').trim());
}

/* Renvoie sous forme d'une liste d'objets les informations
contenues dans un fichier CSV passé sous la forme
d'une liste de chaînes de caractères. */
function getLinesFromHTML(lines) {
    const headers = getCsvValuesFromLine(lines[0]); // Première ligne comme en-tête
    lines.shift(); // Retirer la ligne d'en-tête
    const data = [];
    for (const line of lines) {
        if (line.trim() === '') continue; // Ignorer les lignes vides
        const lineValues = getCsvValuesFromLine(line);
        const entry = {};
        for (let j = 0; j < headers.length; j++) {
            entry[headers[j]] = lineValues[j];
        }
        data.push(entry);
    }
    return data;
}

// Variable globale pour le contenu (texte) du CSV
let CSVcontent;

// Filereader pour le flux de lecture
const fileInput = document.getElementById('csv');
const readFile = () => {
    const reader = new FileReader();
    reader.onload = () => {
        CSVcontent = reader.result;
    };
    reader.readAsText(fileInput.files[0]); 
};

const comparaisonprivepublic = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lines = CSVcontent.split('\n');
    const data = getLinesFromHTML(lines);

    let publicIps = [];
    let privateIps = [];
    data.forEach(entry => {
        const secteur = entry['Secteur']?.toLowerCase() || '';
        const ips = parseFloat(entry['IPS']);
        if (!isNaN(ips)) {
            if (secteur.includes('public')) publicIps.push(ips);
            else if (secteur.includes('privé')) privateIps.push(ips);
        }
    });

    // Calcul des moyennes
    const moyennePublic = publicIps.length > 0 ? (publicIps.reduce((acc, ips) => acc + ips, 0) / publicIps.length).toFixed(2) : 0;
    const moyennePrive = privateIps.length > 0 ? (privateIps.reduce((acc, ips) => acc + ips, 0) / privateIps.length).toFixed(2) : 0;

    // Données pour le graphique
    const chartData = [{
        x: ['Public', 'Privé'],
        y: [moyennePublic, moyennePrive],
        type: 'bar',
        marker: {
            color: ['#80d0ff', '#ffcc80']
        }
    }];
    const layout = {
        xaxis: { title: 'Secteur' },
        yaxis: { title: 'Moyenne des IPS' }
    };

    Plotly.newPlot('chart', chartData, layout);
};


let fm; 

const pourcentageseuil = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lignes = CSVcontent.split('\n');
    const donnees = getLinesFromHTML(lignes);


    const seuil = parseFloat(document.getElementById('threshold').value);


    let totalEcoles = 0;
    let auDessusDuSeuil = 0;

    donnees.forEach(entree => {
        const ips = parseFloat(entree['IPS']);
        if (!isNaN(ips)) {
            totalEcoles++;
            if (ips > seuil) {
                auDessusDuSeuil++;
            }
        }
    });

    const pourcentage = totalEcoles > 0 ? (auDessusDuSeuil / totalEcoles) * 100 : 0;
    if (!fm) {
        fm = new FluidMeter();
        fm.init({
            targetContainer: document.getElementById("fluid-meter"),
            fillPercentage: pourcentage,
            options: {
                fontFamily: "Raleway",
                drawPercentageSign: true,
                drawBubbles: true,
                size: 300,
                borderWidth: 19,
                backgroundColor: "#e2e2e2",
                foregroundColor: "#fafafa",
                foregroundFluidLayer: {
                    fillStyle: "#80d0ff",
                    angularSpeed: 100,
                    maxAmplitude: 12,
                    frequency: 30,
                    horizontalSpeed: -150,
                },
                backgroundFluidLayer: {
                    fillStyle: "#ffcc80",
                    angularSpeed: 100,
                    maxAmplitude: 9,
                    frequency: 30,
                    horizontalSpeed: 150,
                },
            },
        });
    } else {
        fm.setPercentage(pourcentage);
    }
};

const afficherSeuilEtLegende = () => {
    const seuilContainer = document.getElementById('seuil-container');
    const legend = document.getElementById('legend');
    seuilContainer.style.display = 'block';
    legend.style.display = 'block';
};

const seuilInput = document.getElementById('threshold');
const valeurSeuilAffichee = document.getElementById('threshold-value');
seuilInput.addEventListener('input', () => {
    valeurSeuilAffichee.textContent = seuilInput.value;
    pourcentageseuil();
});


const afficherMoyenneDansJauge = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lignes = CSVcontent.split('\n');
    const donnees = getLinesFromHTML(lignes);

    let sommeIPS = 0;
    let nombreEcoles = 0;

    donnees.forEach(entree => {
        const ips = parseFloat(entree['IPS']);
        if (!isNaN(ips)) {
            sommeIPS += ips;
            nombreEcoles++;
        }
    });

    const moyenneIPS = nombreEcoles > 0 ? (sommeIPS / nombreEcoles).toFixed(2) : 0; 

    const gaugeData = [{
        type: 'indicator',
        mode: 'gauge+number',
        value: moyenneIPS,
        gauge: {
            axis: { range: [null, 150], tickwidth: 2, tickcolor: '#00bcd4' }, 
            bar: { color: '#FFB74D' },  
            bgcolor: "#f0f8ff",  
            borderwidth: 2,
            bordercolor: "gray",
            steps: [
                { range: [0, 50], color: "#FF8A65" },  
                { range: [50, 100], color: "#FFCC80" }, 
                { range: [100, 150], color: "#80d0ff" } 
            ]
        }
    }];
    

    const layout = {
        width: 400,
        height: 300,
        margin: { t: 25, r: 25, b: 25, l: 25 }
    };

    Plotly.newPlot('gauge-container', gaugeData, layout);  
};

const afficherNuageDePoints = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lignes = CSVcontent.split('\n');
    const donnees = getLinesFromHTML(lignes);

    const ips = [];
    const effectifs = [];

    donnees.forEach((entree, index) => {
        const ipsValue = parseFloat(entree['IPS']);
        const effectifsValue = parseInt(entree['Effectifs']);
        if (!isNaN(ipsValue) && !isNaN(effectifsValue) && index % 10 === 0) {
            ips.push(ipsValue);
            effectifs.push(effectifsValue);
        }
    });

    const trace = {
        x: ips,
        y: effectifs,
        mode: 'markers',
        type: 'scatter',
        marker: {
            color: '#007bff',
            size: 3,         
            opacity: 0.15,    
            line: {
                width: 0.2,
                color: '#003366'
            }
        },
        hovertemplate: "IPS: %{x}<br>Effectifs: %{y}<extra></extra>"
    };

    const layout = {
        xaxis: { title: 'IPS' },
        yaxis: { title: 'Effectifs d\'élèves' },
        hovermode: 'closest',
        showlegend: false,
        dragmode: 'pan',
        margin: { t: 50, r: 50, b: 50, l: 50 }
    };

    Plotly.newPlot('nuage-de-points-container', [trace], layout);
};


const departementPositions = {
    'AIN': [46.1333, 5.3167],
    'AISNE': [49.5000, 3.5000],
    'ALLIER': [46.3333, 3.0000],
    'ALPES-DE-HAUTE-PROVENCE': [44.1667, 6.2500],
    'ALPES-DE-HTE-PROVENCE': [44.1667, 6.2500],
    'ALPES-MARITIMES': [43.9333, 7.1833],
    'ARDECHE': [44.7500, 4.5000],
    'ARDENNES': [49.7500, 4.5000],
    'ARIEGE': [42.9833, 1.5833],
    'AUBE': [48.3167, 4.0833],
    'AUDE': [43.1667, 2.5833],
    'AVEYRON': [44.3500, 2.5667],
    'BAS-RHIN': [48.5833, 7.7500],
    'BOUCHES-DU-RHONE': [43.5333, 5.0833],
    'CALVADOS': [49.1833, -0.3500],
    'CANTAL': [45.0333, 2.6667],
    'CHARENTE': [45.6333, 0.1500],
    'CHARENTE-MARITIME': [45.7500, -0.8333],
    'CHER': [47.0833, 2.5000],
    'CORREZE': [45.2667, 1.8000],
    'CORSE-DU-SUD': [41.9333, 8.7333],
    "COTE D'OR": [47.3333, 4.8333],
    "COTES D'ARMOR": [48.4667, -3.1667],
    'CREUSE': [46.1000, 1.8333],
    'DEUX-SEVRES': [46.3167, -0.4667],
    'DORDOGNE': [45.1833, 0.7167],
    'DOUBS': [47.2500, 6.1667],
    'DROME': [44.7500, 5.3333],
    'ESSONNE': [48.5333, 2.2500],
    'EURE': [49.0167, 1.1667],
    'EURE-ET-LOIR': [48.4500, 1.5000],
    'FINISTERE': [48.4000, -4.0833],
    'GARD': [43.9500, 4.4167],
    'GERS': [43.6667, 0.5833],
    'GIRONDE': [44.8333, -0.5667],
    'GUADELOUPE': [16.2500, -61.5833],
    'GUYANE': [4.0000, -53.0000],
    'HAUT-RHIN': [47.8333, 7.3333],
    'HAUTE SAVOIE': [46.0000, 6.5000],
    'HAUTE-CORSE': [42.4167, 9.0000],
    'HAUTE-GARONNE': [43.5000, 1.5000],
    'HAUTE-LOIRE': [45.0500, 3.8833],
    'HAUTE-MARNE': [48.1000, 5.2000],
    'HAUTE-SAONE': [47.6667, 6.2500],
    'HAUTE-SAVOIE': [46.0000, 6.5000],
    'HAUTE-VIENNE': [45.8333, 1.2500],
    'HAUTES-ALPES': [44.6667, 6.3333],
    'HAUTES-PYRENEES': [43.0833, 0.0833],
    'HAUTS-DE-SEINE': [48.8833, 2.2333],
    'HERAULT': [43.6667, 3.5000],
    'ILLE-ET-VILAINE': [48.1167, -1.6667],
    'INDRE': [46.8333, 1.6667],
    'INDRE-ET-LOIRE': [47.3833, 0.6833],
    'ISERE': [45.3000, 5.5833],
    'JURA': [46.6667, 5.7500],
    'LA REUNION': [-21.1167, 55.5333],
    'LANDES': [44.0000, -0.7500],
    'LOIR-ET-CHER': [47.5833, 1.3333],
    'LOIRE': [45.6167, 4.0667],
    'LOIRE-ATLANTIQUE': [47.3833, -1.6833],
    'LOIRET': [47.9167, 2.0000],
    'LOT': [44.5833, 1.5833],
    'LOT-ET-GARONNE': [44.3167, 0.5000],
    'LOZERE': [44.5167, 3.5000],
    'MAINE-ET-LOIRE': [47.5000, -0.4167],
    'MANCHE': [49.1667, -1.3333],
    'MARNE': [49.0000, 4.2500],
    'MARTINIQUE': [14.6667, -61.0000],
    'MAYENNE': [48.1667, -0.7667],
    'MAYOTTE': [-12.8333, 45.1667],
    'MEURTHE-ET-MOSELLE': [48.8333, 6.1667],
    'MEUSE': [49.0000, 5.4167],
    'MORBIHAN': [47.8333, -2.8333],
    'MOSELLE': [49.0833, 6.6667],
    'NIEVRE': [47.0000, 3.5000],
    'NORD': [50.5000, 3.3333],
    'OISE': [49.5000, 2.5000],
    'ORNE': [48.7500, -0.0833],
    'PARIS': [48.8566, 2.3522],
    'PAS-DE-CALAIS': [50.5000, 2.5000],
    'PUY-DE-DOME': [45.7500, 3.0833],
    'PYRENEES-ATLANTIQUES': [43.2500, -0.5000],
    'PYRENEES-ORIENTALES': [42.6667, 2.8333],
    'RHONE': [45.7500, 4.8333],
    'SAONE-ET-LOIRE': [46.6667, 4.6667],
    'SARTHE': [48.0000, 0.2000],
    'SAVOIE': [45.5000, 6.3333],
    'SEINE MARITIME': [49.5000, 0.8333],
    'SEINE-ET-MARNE': [48.6167, 2.6667],
    'SEINE-SAINT-DENIS': [48.9167, 2.4667],
    'SOMME': [49.9167, 2.3333],
    'ST-PIERRE-ET-MIQUELON': [46.8333, -56.3333],
    'TARN': [43.9167, 2.1667],
    'TARN-ET-GARONNE': [44.0833, 1.2167],
    'TERRITOIRE DE BELFORT': [47.6333, 6.8667],
    "VAL-D'OISE": [49.0500, 2.1000],
    'VAL-DE-MARNE': [48.8000, 2.4500],
    'VAR': [43.4167, 6.0000],
    'VAUCLUSE': [44.0333, 5.0500],
    'VENDEE': [46.6667, -1.0000],
    'VIENNE': [46.5833, 0.3333],
    'VOSGES': [48.2500, 6.5833],
    'YONNE': [47.8333, 3.5000],
    'YVELINES': [48.8167, 1.8167],
};



const afficherHeatmapDepartements = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lignes = CSVcontent.split('\n');
    const donnees = getLinesFromHTML(lignes);

    const aggregation = {};

    donnees.forEach(entree => {
        const departement = entree['Département'];
        const ips = parseFloat(entree['IPS']);

        if (departement && !isNaN(ips) && departementPositions[departement]) {
            if (!aggregation[departement]) {
                aggregation[departement] = { totalIPS: 0, count: 0 };
            }
            aggregation[departement].totalIPS += ips;
            aggregation[departement].count += 1;
        }
    });

    const latitudes = [];
    const longitudes = [];
    const intensites = [];
    const textes = [];

    Object.keys(aggregation).forEach(departement => {
        const moyenneIPS = aggregation[departement].totalIPS / aggregation[departement].count;
        const [lat, lon] = departementPositions[departement];

        latitudes.push(lat);
        longitudes.push(lon);
        intensites.push(moyenneIPS);
        textes.push(`${departement} - IPS moyen : ${moyenneIPS.toFixed(2)}`);
    });

    const data = [{
        type: 'densitymapbox',
        lat: latitudes,
        lon: longitudes,
        z: intensites,
        radius: 40,
        colorscale: [
            [0, '#2c7bb6'],     
            [0.25, '#abd9e9'],  
            [0.5, '#ffffbf'],   
            [0.75, '#fdae61'], 
            [1, '#d7191c']      
        ],
        zmin: 45,   
        zmax: 180,   
        hoverinfo: 'text',
        text: textes
    }];
    

    const layout = {
        mapbox: {
            style: 'open-street-map',
            center: { lat: 46.5, lon: 2.5 },
            zoom: 5
        },
        margin: { t: 50, b: 0, l: 0, r: 0 },
        height: 600
    };

    Plotly.newPlot('heatmap-container', data, layout);
};


const afficherHistogrammeIPS = () => {
    if (!CSVcontent) {
        alert("Veuillez charger un fichier CSV avant de continuer.");
        return;
    }

    const lignes = CSVcontent.split('\n');
    const donnees = getLinesFromHTML(lignes);

    const aggregation = {};

    donnees.forEach(entree => {
        const departement = entree['Département'];
        const ips = parseFloat(entree['IPS']);

        if (departement && !isNaN(ips)) {
            if (!aggregation[departement]) {
                aggregation[departement] = { totalIPS: 0, count: 0 };
            }
            aggregation[departement].totalIPS += ips;
            aggregation[departement].count += 1;
        }
    });

    const departementMoyennes = Object.keys(aggregation).map(dep => ({
        departement: dep,
        moyenneIPS: aggregation[dep].totalIPS / aggregation[dep].count
    }));
    departementMoyennes.sort((a, b) => a.moyenneIPS - b.moyenneIPS);
    
    const departementPlusBas = departementMoyennes[0];
    const departementPlusHaut = departementMoyennes[departementMoyennes.length - 1];

    const trace = {
        y: [departementPlusHaut.departement, departementPlusBas.departement],
        x: [departementPlusHaut.moyenneIPS, departementPlusBas.moyenneIPS],
        type: 'bar',
        orientation: 'h',
        marker: {
            color: ['#FFB74D', '#C0DFEF'] 
        },
        text: [
            `IPS: ${departementPlusHaut.moyenneIPS.toFixed(2)}`,
            `IPS: ${departementPlusBas.moyenneIPS.toFixed(2)}`
        ],
        textposition: 'inside'
    };
    const layout = {
        xaxis: { title: 'IPS Moyen' },
        yaxis: { title: 'Département' },
        margin: { t: 50, r: 50, b: 50, l: 150 }
    };

    Plotly.newPlot('histogramme-container', [trace], layout);
};


const bouton = document.getElementById('loadBtn');
bouton.onclick = () => {
    document.getElementById('indicateurs').style.display = 'block'; // ➤ Affiche les indicateurs
    comparaisonprivepublic();
    pourcentageseuil();
    afficherMoyenneDansJauge();
    afficherNuageDePoints();
    afficherHeatmapDepartements();
    afficherHistogrammeIPS();
};

fileInput.addEventListener('change', readFile);
