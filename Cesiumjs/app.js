Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI4NmY2YWJlYi1lMzMwLTRjMTgtYWE3NC04NzgwYzI3MDZiMDQiLCJpZCI6MzkzMzA5LCJpYXQiOjE3NzE4NDY1MzJ9.n9EOifFH9zgaBXDK2gq9Dknj9gQvJMmKbRitS-Wr5jA";

const targetLat = 3.869313889;
const targetLon = 11.49653333;
const targetAlt = 2000;
const renderRadius = 200000;
// Modal interface
const geomSelect = document.querySelector('input[name="geometry"]:checked');
const sphereDiv = document.getElementById('sphereParams');
const ellipsoidDiv = document.getElementById('ellipsoidParams');
const ellipsoidPreset = document.getElementById('ellipsoidPreset');
const customEllipsoidDiv = document.getElementById('customEllipsoid');

document.querySelectorAll('input[name="geometry"]').forEach(radio => {
    radio.addEventListener('change', e => {
        if(e.target.value === 'sphere'){
            sphereDiv.style.display = 'block';
            ellipsoidDiv.style.display = 'none';
        } else {
            sphereDiv.style.display = 'none';
            ellipsoidDiv.style.display = 'block';
        }
    });
});

ellipsoidPreset.addEventListener('change', e => {
    customEllipsoidDiv.style.display = e.target.value === 'Custom' ? 'block' : 'none';
});

// Bouton Lancer
document.getElementById('launchBtn').addEventListener('click', async () => {
    let ellipsoid;
    const selectedGeom = document.querySelector('input[name="geometry"]:checked').value;

    if(selectedGeom === 'sphere'){
        const r = parseFloat(document.getElementById('sphereRadius').value);
        ellipsoid = new Cesium.Ellipsoid(r, r, r);
    } else {
        const preset = ellipsoidPreset.value;
        switch(preset){
            case 'WGS84': ellipsoid = Cesium.Ellipsoid.WGS84; break;
            case 'GRS80': ellipsoid = Cesium.Ellipsoid.GRS80; break;
            case 'Clarke1866': ellipsoid = new Cesium.Ellipsoid(6378206.4, 6356583.8, 6356583.8); break;
            case 'Custom':
                const a = parseFloat(document.getElementById('a').value);
                const b = parseFloat(document.getElementById('b').value);
                ellipsoid = new Cesium.Ellipsoid(a, b, b);
                break;
        }
    }

    // Créer viewer
    const viewer = new Cesium.Viewer('cesiumContainer', {
        globe: new Cesium.Globe(ellipsoid),
        terrain: Cesium.Terrain.fromWorldTerrain(),
        scene3DOnly: true,
        shouldAnimate: true
    });

    viewer.scene.globe.depthTestAgainstTerrain = true;

    // Ajouter bâtiments
    const buildings = await Cesium.createOsmBuildingsAsync();
    viewer.scene.primitives.add(buildings);

    // Filtrage strict par distance
    viewer.scene.postRender.addEventListener(() => {
        const centerCart = Cesium.Cartesian3.fromDegrees(targetLon, targetLat);
        viewer.scene.primitives._primitives.forEach(primitive => {
            if(primitive.boundingVolume){
                const dist = Cesium.Cartesian3.distance(centerCart, primitive.boundingVolume.boundingVolume.center);
                primitive.show = dist <= renderRadius;
            }
        });
    });

    // Caméra verticale sur le point
    viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(targetLon, targetLat, targetAlt),
        orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-90),
            roll: 0
        },
        duration: animationDuration
    });

    // Point rouge
    viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(targetLon, targetLat, 0),
        point: { pixelSize: 10, color: Cesium.Color.RED }
    });

    // Masquer modal
    document.getElementById('setupModal').style.display = 'none';
});