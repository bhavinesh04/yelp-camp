
mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: 'cluster-map',
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [78.9629, 20.5937], // India center
    zoom: 3
});
 
const geoJsonData = {
  type: 'FeatureCollection',
  features: campgrounds.map(c => ({
    type: 'Feature',
    geometry: c.geometry,
    properties: {
      popupMarkup: c.properties.popupMarkup
    }
  }))
};




// console.log('Total campgrounds:', campgrounds.length);
console.log('Valid map points:', geoJsonData.features.length);

console.log(geoJsonData);

map.on('load', () => {
console.log('MAP LOADED!!!')
    // 🔵 Add cluster source
    map.addSource('campgrounds', {
        type: 'geojson',
        data: geoJsonData,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
    });

    // 🔵 Cluster circles
    map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'campgrounds',
        filter: ['has', 'point_count'],
        paint: {
            "circle-color": [
                "step", ["get", "point_count"],
                "red", 10,
                "orange", 30,
                "yellow"
            ],
            "circle-radius": [
                "step", ["get", "point_count"],
                20, 10,
                30, 30,
                40
            ]
        }
    });

    // 🔵 Cluster numbers
    map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'campgrounds',
        filter: ['has', 'point_count'],
        layout: {
            "text-field": "{point_count_abbreviated}",
            "text-size": 12
        }
    });

    // 🔵 Unclustered points
    map.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'campgrounds',
        filter: ['!', ['has', 'point_count']],
        paint: {
            "circle-color": "#11b4da",
            "circle-radius": 8,
            "circle-stroke-color": "#fff",
            "circle-stroke-width": 1
        }
    });

    // 🔵 Clicking cluster → zoom in
    map.on('click', 'clusters', e => {
        const features = map.queryRenderedFeatures(e.point, {
            layers: ['clusters']
        });

        const clusterId = features[0].properties.cluster_id;

        map.getSource('campgrounds').getClusterExpansionZoom(
            clusterId,
            (err, zoom) => {
                if (err) return;

                map.easeTo({
                    center: features[0].geometry.coordinates,
                    zoom
                });
            }
        );
    });

    // 🔵 Clicking campground → popup
    map.on('click', 'unclustered-point', e => {
        const { popupMarkup }= e.features[0].properties;
        // console.log('UNCLUSTERED PIONT CLICKED!!')
        const coordinates = e.features[0].geometry.coordinates.slice();
        const mag = e.features[0].properties.mag;
        const { id, title } = e.features[0].properties;

            var tsunami;

            if(e.features[0].properties.tsunami===1){
                tsunami='yes'
            }else{
                tsunami='no'
            }

        new mapboxgl.Popup()
            .setLngLat(coordinates)
            .setHTML(popupMarkup)
            .addTo(map);
    });

    // 🔵 Change cursor to pointer
    map.on('mousemove', 'clusters', (e) => {
  console.log('MOUSING OVER A CLUSTER!!!', e.features[0].properties.point_count);
  map.getCanvas().style.cursor = 'pointer';
});

    map.on('mouseleave', 'clusters', () => {
        map.getCanvas().style.cursor = '';
    });
});

