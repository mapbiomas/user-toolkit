/**
 * @name
 *      Mapbiomas User Toolkit Download
 * 
 * @description
 *      This is a support tool for mapbiomas data users.
 *  
 * @author
 *      João Siqueira
 *      contato@mapbiomas.org
 *
 * @version
 *    1.0.0 - First release
 *    1.1.0 - Brazil Collection 1.0
 *    1.2.0 - Brazil Collection 2.0
 *    1.3.0 - Amazon Collection 1.0
 *    1.4.0 - Bolvia Collection 1.0
 *          - Colombia Collection 1.0
 *          - Ecuador Collection 1.0
 *          - Peru Collection 1.0
 *          - Venezuela Collection 1.0
 *    1.5.0 - Brazil Collection 3.0
 *    1.6.0 - Brazil Collection 5.0 (annual water)
 *          - Territories from the MapBiomas platform
 *    1.6.1 - Link to legend files (QGIS, ArcGIS Pro, SLD, CSV)
 *    1.6.2 - single link to the legend files on GitHub
 *    1.6.3 - Link to the region's download page, in place of the hard-coded download links
 *    1.6.4 - Base map styles and legend come from core/v1, not from a personal account
 *    2.0.0 - Breaking: export names and CSV columns standardized; territory drawn in red
 *    2.0.1 - Property and feature selects come from core/v1/panel.js; the feature list no
 *    2.0.2 - Export plumbing comes from core/v1/export.js
 *    2.0.3 - Collections come from data/collections-<theme>.js
 *    2.1.0 - Removes the States dropdown: it threw an error when used, and the property
 *            and feature selects do the same filtering on any table
 *            longer repeats a name that several polygons share
 *            and centred in every toolkit
 *    2.1.1 - The logo loads from logos/ on GitHub instead of gs://mapbiomas-public,
 *            which stopped answering
 *    2.1.2 - The logo comes from core/v1/logos.js as a data URI: the Code Editor
 *            shows a blank label for an image URL on another site
 *    2.2.0 - Loads bolivia and ecuador 4.0, and paraguay and uruguay 1.0
 *            (annual water)
 *    2.3.0 - Loads colombia and peru 3.0, and venezuela 4.0 (annual water). The annual
 *            water is self-masked on load: colombia 3.0 stores 0 outside the water
 *    2.4.0 - Brazil collection 5.0 gets water body types (1985-2025), monthly water
 *            surface (1985-2025) and water surface trend (1989-2025), with the
 *            platform legends; a legend under the data type, and class names in
 *            the area CSV
 * 
 * @see
 *      Get the MapBiomas exported data in your "Google Drive/MAPBIOMAS-EXPORT" folder
 *      Code and Tutorial - https://github.com/mapbiomas/user-toolkit
 */

var palettes = require('users/mapbiomas/modules:Palettes.js');
var Logos = require('users/mapbiomas/user-toolkit:core/v1/logos.js');
var Basemaps = require('users/mapbiomas/user-toolkit:core/v1/basemaps.js');
var Legend = require('users/mapbiomas/user-toolkit:core/v1/legend.js');

var Area = require('users/mapbiomas/user-toolkit:core/v1/area.js');
var Naming = require('users/mapbiomas/user-toolkit:core/v1/naming.js');
var Layers = require('users/mapbiomas/user-toolkit:core/v1/layers.js');
var Territory = require('users/mapbiomas/user-toolkit:core/v1/territory.js');

var Territories = require('users/mapbiomas/user-toolkit:data/territories.js');
var Downloads = require('users/mapbiomas/user-toolkit:data/downloads.js');
var Collections = require('users/mapbiomas/user-toolkit:data/collections-water.js');
var Panel = require('users/mapbiomas/user-toolkit:core/v1/panel.js');
var Exports = require('users/mapbiomas/user-toolkit:core/v1/export.js');


/**
 * 
 */
var App = {

    options: {

        version: '2.4.0',


        logo: {
            image: Logos.agua
        },

        tables: Territories.pick([
            'mapbiomas-brazil',
            'mapbiomas-amazon',
            'mapbiomas-chaco',
            'mapbiomas-atlantic-forest',
            'mapbiomas-pampa',
            'mapbiomas-indonesia',
            'mapbiomas-peru',
            'mapbiomas-bolivia',
            'mapbiomas-colombia',
            'mapbiomas-venezuela',
            'mapbiomas-uruguay',
            'mapbiomas-ecuador',
            'mapbiomas-paraguay'
        ]),

        collections: Collections.pick([
            'mapbiomas-brazil',
            'mapbiomas-amazon',
            'mapbiomas-venezuela',
            'mapbiomas-bolivia',
            'mapbiomas-peru',
            'mapbiomas-colombia',
            'mapbiomas-ecuador',
            'mapbiomas-paraguay',
            'mapbiomas-uruguay'
        ]),

        bandsNames: {
            'annual_water_coverage': 'annual_water_coverage_',
            'water_frequency': 'water_frequency_',
            'water_bodies': 'water_bodies_',
            'monthly_water_coverage': 'monthly_water_coverage_',
            'water_trend': 'water_trend_',
            // 'cumulated_water_coverage': 'water_coverage_',
            // 'monthly_water_coverage': 'water_coverage_',
        },

        dataType: 'annual_water_coverage',

        data: {
            'annual_water_coverage': null,
            'water_frequency': null,
            // 'cumulated_water_coverage': null,
            // 'monthly_water_coverage': null,
        },

        fileDimensions: {
            'annual_water_coverage': 256 * 124,
            'water_frequency': 256 * 124,
            'water_bodies': 256 * 124,
            'monthly_water_coverage': 256 * 124,
            'water_trend': 256 * 124,
            // 'cumulated_water_coverage': 256 * 124,
            // 'monthly_water_coverage': 256 * 124,

        },

        ranges: {
            'annual_water_coverage': {
                'min': 0,
                'max': 1
            },
            'water_frequency': {
                'min': 1,
                'max': 36
            },
            'water_bodies': {
                'min': 1,
                'max': 6
            },
            'monthly_water_coverage': {
                'min': 1,
                'max': 12
            },
            'water_trend': {
                'min': 1,
                'max': 6
            },
            // 'cumulated_water_coverage': {
            //     'min': 0,
            //     'max': 1
            // },
            // 'monthly_water_coverage': {
            //     'min': 1,
            //     'max': 12
            // },
        },

        vector: null,
        activeFeature: null,
        activeName: '',

        palette: {
            'annual_water_coverage': [
                '#ffffff',
                '#0101c1'
            ],
            // 1 natural, 3 reservoir, 4 hydroelectric, 6 aquaculture (2 is the
            // "anthropogenic" group, never stored; 5 is unused)
            'water_bodies': ['#0000ff', '#00C4D9', '#00C4D9', '#E6528B', '#000000', '#091077'],
            // the value of each monthly image is its month
            'monthly_water_coverage': [
                '#E6F2FF', '#CCE5FF', '#B3D8FF', '#99CCFF', '#80BFFF', '#66B2FF',
                '#4DA6FF', '#3399FF', '#1A8CFF', '#007FFF', '#0066CC', '#004080'
            ],
            'water_trend': ['#B2182B', '#EF8A62', '#FDDBC7', '#D1E5F0', '#67A9CF', '#2166AC'],
            'water_frequency': [
                '#e5e5ff',
                '#ccccff',
                '#b2b2ff',
                '#9999ff',
                '#7f7fff',
                '#6666ff',
                '#4c4cff',
                '#3232ff',
                '#1919ff',
                '#0000ff',
            ],

            // 'monthly_water_coverage': [
            //     '#a900ff',
            //     '#6f02ff',
            //     '#020aff',
            //     '#0675ff',
            //     '#06ffff',
            //     '#ffee00',
            //     '#ff7700',
            //     '#ff0800',
            //     '#c20202',
            //     '#0aa602',
            //     '#0cff00'
            // ],
        },

        taskid: 1,

        bufferDistance: 0,

        // class names of the area CSV, from the platform legends (English
        // names); the data types not listed keep the class number
        classNames: {
            'annual_water_coverage': {1: 'Water'},
            'water_bodies': {
                1: 'Natural',
                3: 'Anthropogenic - Reservoir',
                4: 'Anthropogenic - Hydroelectric',
                6: 'Anthropogenic - Aquaculture'
            },
            'monthly_water_coverage': {
                1: 'January', 2: 'February', 3: 'March', 4: 'April', 5: 'May', 6: 'June',
                7: 'July', 8: 'August', 9: 'September', 10: 'October', 11: 'November', 12: 'December'
            },
            'water_trend': {
                1: '<= -0.66 - Sharp decline',
                2: '-0.66 to -0.33 - Moderate decrease',
                3: '-0.33 to 0 - Slight decrease',
                4: '0 to 0.33 - Slight increase',
                5: '0.33 to 0.66 - Moderate increase',
                6: '>= 0.66 - Sharp increase'
            }
        },

        // the legend under the data type select
        legends: {
            'annual_water_coverage': [
                ['#0101c1', 1, 'Water']
            ],
            'water_bodies': [
                ['#0000ff', 1, 'Natural'],
                ['#00C4D9', 3, 'Anthropogenic - Reservoir'],
                ['#E6528B', 4, 'Anthropogenic - Hydroelectric'],
                ['#091077', 6, 'Anthropogenic - Aquaculture']
            ],
            'monthly_water_coverage': [
                ['#80BFFF', null, 'Water in the month'],
            ],
            'water_trend': [
                ['#B2182B', 1, '<= -0.66 - Sharp decline'],
                ['#EF8A62', 2, '-0.66 to -0.33 - Moderate decrease'],
                ['#FDDBC7', 3, '-0.33 to 0 - Slight decrease'],
                ['#D1E5F0', 4, '0 to 0.33 - Slight increase'],
                ['#67A9CF', 5, '0.33 to 0.66 - Moderate increase'],
                ['#2166AC', 6, '>= 0.66 - Sharp increase']
            ]
        },

        className: {
            1: "Forest",
            2: "Natural Forest",
            3: "Forest Formation",
            4: "Savanna Formation",
            5: "Magrove",
            6: "Áreas Naturales Inundables - Leñosas (Bosque Inundable)",
            9: "Forest Plantation",
            10: "Non Forest Natural Formation",
            11: "Wetland",
            12: "Grassland (Pastizal, Formación Herbácea)",
            32: "Salt flat",
            29: "Rocky outcrop",
            13: "Other Non Forest Natural Formation",
            14: "Farming",
            15: "Pasture",
            18: "Agriculture",
            19: "Temporary Crops (Herbaceas - Agricultura)",
            39: "Soy Beans",
            20: "Sugar Cane",
            40: "Rice",
            41: "Mosaic of Crops",

            42: "Pastizal abierto", // Only for Chaco
            43: "Pastizal cerrado", // Only for Chaco
            44: "Pastizal disperso", // Only for Chaco
            45: "Leñosas dispersas", // Only for Chaco

            36: "Perennial Crops",
            21: "Mosaic of Agriculture and Pasture",
            22: "Non vegetated area",
            24: "Urban Infrastructure",
            30: "Mining",
            23: "Beach and Dune",
            25: "Other Non Vegetated Area",
            26: "Water",
            33: "River, Lake and Ocean",
            37: "Artificial Water Body",
            38: "Water Reservoirs",
            31: "Aquaculture",
            27: "Non Observed",
            0: "Non Observed",
        },
    },

    init: function () {

        this.ui.init();

    },

    /**
     * The collection the panel has selected.
     */
    collection: function () {
        var regionName = App.ui.form.selectRegion.getValue();
        var collectionName = App.ui.form.selectCollection.getValue();

        return App.options.collections[regionName][collectionName];
    },

    /**
     * One period of a data type, as a single band named `<data type>_<period>`.
     * The monthly water is an ImageCollection with one image per month, so
     * that one is read on demand: 492 months are too many to stack up front.
     */
    band: function (dataType, period) {

        var collection = App.collection();

        if ((collection.load || {})[dataType] === 'by-month') {
            var parts = period.split('_');

            return ee.Image(ee.ImageCollection(collection.assets[dataType])
                .filter(ee.Filter.eq('year', parseInt(parts[0], 10)))
                .filter(ee.Filter.eq('month', parts[1]))
                .first())
                .rename(App.options.bandsNames[dataType] + period);
        }

        return App.options.data[dataType].select([App.options.bandsNames[dataType] + period]);
    },

    /**
     * What the map draws and the area CSV counts. The water trend is a value
     * from -1 to 1, sorted into the platform's six classes; a value on the
     * boundary of two classes goes to the one it starts, so 0 is "slight
     * increase". The GeoTIFF keeps the value itself.
     */
    classesOf: function (dataType, image) {

        if (dataType !== 'water_trend') {
            return image;
        }

        return image.multiply(0).add(1)
            .add(image.gte(-0.66)).add(image.gte(-0.33)).add(image.gte(0))
            .add(image.gte(0.33)).add(image.gte(0.66))
            .byte();
    },

    /**
     * The legend of a data type under the data type select.
     */
    showLegend: function (dataType) {

        App.ui.form.panelLegend.clear();

        var layers = App.options.legends[dataType];

        if (layers) {
            App.ui.form.panelLegend.add(Legend.getLegend({
                'title': 'Legend',
                'layers': layers,
                'orientation': 'vertical'
            }));
        }
    },

    /**
     * Short name of the active territory, for layers and exported files.
     */
    tableShortName: function () {
        return Naming.tableShortName(App.options.tables, App.options.activeName);
    },

    setVersion: function () {

        App.ui.form.labelTitle.setValue('MapBiomas User Toolkit ' + App.options.version);

    },

    startMap: function (year) {

        Map.centerObject(App.options.data.annual_water_coverage, 5);

        var imageLayer = ui.Map.Layer({
            'eeObject': App.options.data.annual_water_coverage,
            'visParams': {
                'bands': [App.options.bandsNames.annual_water_coverage + year],
                'palette': App.options.palette.annual_water_coverage,
                'min': App.options.ranges.annual_water_coverage.min,
                'max': App.options.ranges.annual_water_coverage.max,
                'format': 'png'
            },
            'name': year,
            'shown': true,
            'opacity': 1.0
        });

        Map.clear();

        Map.setOptions({
            'styles': {
                'Dark': Basemaps.getStyle('Dark')
            }
        });

        Map.add(imageLayer);

    },

    formatName: function (name) {
        return Naming.formatName(name);
    },

    ui: {

        init: function () {

            App.ui.form.init();

            Map.setOptions({
                'styles': {
                    'Dark': Basemaps.getStyle('Dark')
                }
            });
        },

        setMapbiomasRegion: function (regionName) {

            App.ui.form.labelDownloads.setUrl(Downloads.pageOf(regionName));

            App.ui.loadCollectionList(regionName);
            App.ui.loadTablesNames(regionName);

        },

        setDataType: function (dataType) {

            App.options.dataType = dataType;

        },

        loadCollectionList: function (regionName) {

            App.ui.form.selectCollection.setPlaceholder('loading collections...');

            App.ui.form.selectCollection = ui.Select({
                'items': Object.keys(App.options.collections[regionName]).reverse(),
                'placeholder': 'select collection',
                'onChange': function (collectioName) {
                    ee.Number(1).evaluate(
                        function (a) {

                            var collection = App.options.collections[regionName][collectioName];
                            var assets = collection.assets;

                            // as coleções novas publicam as bandas como classification_YYYY (o Equador C4,
                            // annual_classification_YYYY) e não têm frequência
                            App.options.data = {};

                            Object.keys(assets).forEach(function (key) {
                                if ((collection.load || {})[key] === 'by-month') {
                                    return;  // lida por período, em App.band()
                                }

                                App.options.data[key] = ee.Image(assets[key])
                                    .regexpRename('^(annual_)?classification', key);
                            });

                            // a Colômbia C3 grava 0 fora da água; as demais já vêm mascaradas
                            App.options.data.annual_water_coverage =
                                App.options.data.annual_water_coverage.selfMask();

                            App.ui.setDataType('annual_water_coverage');
                            App.showLegend('annual_water_coverage');

                            var year = App.options.collections[regionName][collectioName].periods.annual_water_coverage.slice(-1)[0];

                            App.startMap(year);

                            App.ui.loadDataType();
                        }
                    );

                    App.ui.loadingBox();
                },
                'style': {
                    'stretch': 'horizontal'
                }
            });

            App.ui.form.panelCollection.widgets()
                .set(1, App.ui.form.selectCollection);

        },

        loadTablesNames: function (regionName) {

            App.ui.form.selectRegion.setPlaceholder('loading tables names...');

            var allTablesNames = App.options.tables[regionName]
                .concat(Territory.userTables());

            App.ui.form.selectFeatureCollections = ui.Select({
                'items': allTablesNames,
                'placeholder': 'select table',
                'onChange': function (tableName) {
                    if (tableName != 'None') {
                        App.options.activeName = tableName;
                        ee.Number(1).evaluate(
                            function (a) {
                                var collectioName = App.ui.form.selectCollection.getValue();

                                App.ui.loadTable(tableName);

                                // a coleção ainda pode não ter sido escolhida: sem
                                // períodos a lista fica vazia, em vez de dar erro
                                var collection = App.options
                                    .collections[regionName][collectioName];

                                App.ui.makeLayersList(
                                    App.tableShortName(),
                                    App.options.activeFeature,
                                    collection && collection.periods[App.options.dataType]
                                );

                                App.ui.loadPropertiesNames();

                                App.ui.form.selectDataType.setDisabled(false);
                            }
                        );

                        App.ui.loadingBox();
                    }
                },
                'style': {
                    'stretch': 'horizontal'
                }
            });

            App.ui.form.panelFeatureCollections.widgets()
                .set(1, App.ui.form.selectFeatureCollections);

        },


        loadTable: function (tableName) {

            App.options.table = ee.FeatureCollection(tableName);

            App.options.activeFeature = App.options.table;

            Map.clear();

            Map.setOptions({
                'styles': {
                    'Dark': Basemaps.getStyle('Dark')
                }
            });

            Territory.highlight(App.options.activeFeature, App.tableShortName());

        },

        loadPropertiesNames: function () {

            Panel.propertyNames(App.ui.form, 'selectProperties',
                App.ui.form.panelProperties, App.options.table,
                function (propertyName) {

                    App.options.propertyName = propertyName;

                    ee.Number(1).evaluate(
                        function (a) {
                            App.ui.loadFeatureNames(propertyName);
                            App.ui.form.selectDataType.setDisabled(false);
                        }
                    );
                });

        },

        loadFeatureNames: function () {

            Panel.featureNames(App.ui.form, 'selectFeature',
                App.ui.form.panelFeature, App.options.table, App.options.propertyName,
                function (featureName) {

                    App.options.featureName = featureName;

                    ee.Number(1).evaluate(
                        function (a) {
                            var regionName = App.ui.form.selectRegion.getValue();
                            var collectionName = App.ui.form.selectCollection.getValue();

                            App.ui.loadFeature(featureName);
                            App.options.activeName = featureName;

                            App.ui.makeLayersList(
                                App.options.activeName,
                                App.options.activeFeature,
                                App.options.collections[regionName][collectionName]
                                    .periods[App.options.dataType]);
                            App.ui.form.selectDataType.setDisabled(false);
                        }
                    );

                    App.ui.loadingBox();
                });

        },

        loadDataType: function () {

            App.ui.form.selectDataType.setPlaceholder('loading data type list...');

            ee.Number(1).evaluate(
                function (number) {

                    var regionName = App.ui.form.selectRegion.getValue();
                    var collectionName = App.ui.form.selectCollection.getValue();

                    App.ui.form.selectDataType = ui.Select({
                        // the order of the assets is the order of the platform theme
                        'items': Object.keys(App.options.collections[regionName][collectionName].assets),
                        'placeholder': 'select data type',
                        'onChange': function (dataType) {

                            App.ui.setDataType(dataType);

                            App.showLegend(dataType);

                            App.ui.makeLayersList(
                                App.tableShortName(),
                                App.options.activeFeature,
                                App.options.collections[regionName][collectionName].periods[dataType]);

                        },
                        'style': {
                            'stretch': 'horizontal'
                        }
                    });

                    App.ui.form.panelDataType.widgets()
                        .set(1, App.ui.form.selectDataType);
                }
            );

        },

        loadFeature: function (name) {

            App.options.activeFeature = App.options.table
                .filterMetadata(App.options.propertyName, 'equals', name);

            Map.clear();

            Map.setOptions({
                'styles': {
                    'Dark': Basemaps.getStyle('Dark')
                }
            });

            Territory.highlight(App.options.activeFeature, name);

        },

        addImageLayer: function (period, label, region) {

            var image = App.classesOf(App.options.dataType, App.band(App.options.dataType, period))
                .clip(region);

            var imageLayer = ui.Map.Layer({
                'eeObject': image,
                'visParams': {
                    'palette': App.options.palette[App.options.dataType],
                    'min': App.options.ranges[App.options.dataType].min,
                    'max': App.options.ranges[App.options.dataType].max,
                    'format': 'png'
                },
                'name': label,
                'shown': true,
                'opacity': 1.0
            });

            Map.layers().insert(
                Map.layers().length() - 1,
                imageLayer
            );

        },

        removeImageLayer: function (label) {
            Layers.removeByName(label);
        },

        manageLayers: function (checked, period, label, region) {

            if (checked) {
                App.ui.addImageLayer(period, label, region);
            } else {
                App.ui.removeImageLayer(label);
            }

        },

        makeLayersList: function (regionName, region, periods) {
            Layers.makeList(App.ui.form.panelLayersList, regionName, region,
                periods, App.ui.manageLayers);
        },

        loadingBox: function () {
            App.ui.form.loadingBox = ui.Panel();
            App.ui.form.loadingBox.add(ui.Label('Loading...'));

            Map.add(App.ui.form.loadingBox);
        },

        export2Drive: function () {

            var layers = App.ui.form.panelLayersList.widgets();

            var regionName = App.ui.form.selectRegion.getValue();
            var collectionName = App.ui.form.selectCollection.getValue();

            // Exports.fileName normaliza; aqui vai o rótulo cru
            var featureName = App.ui.form.selectFeature.getValue() || '';

            var bandIds = [];

            for (var i = 0; i < layers.length(); i++) {

                var selected = layers.get(i).getValue();

                if (selected) {

                    var period = App.options.collections[regionName][collectionName]
                        .periods[App.options.dataType][i];

                    var fileName = Exports.fileName(
                        [regionName, collectionName, App.options.dataType, featureName, period]);

                    var data = App.band(App.options.dataType, period);

                    var region = Exports.regionOf(
                        App.options.activeFeature, App.options.bufferDistance);

                    data = data.clip(region);

                    Exports.image({
                        'image': data,
                        'name': fileName,
                        'region': region.bounds(),
                        'fileDimensions': App.options.fileDimensions[App.options.dataType]
                    });

                    bandIds.push(period);
                }
            }

            // Export table
            var territory = ee.Image().paint({
                'featureCollection': ee.FeatureCollection(App.options.activeFeature),
                'color': 1
            });

            var geometry = App.options.activeFeature.geometry().bounds();

            var dataType = App.options.dataType;
            var names = App.options.classNames[dataType];

            var areas = bandIds.map(
                function (period) {

                    var band = App.options.bandsNames[dataType] + period;

                    var image = App.classesOf(dataType, App.band(dataType, period));

                    var area = Area.calculate({
                        "image": image,
                        "territory": territory,
                        "geometry": geometry,
                        "scale": 30,
                        "factor": 1000000,
                        "areaColumn": 'area_km2',
                    });

                    area = ee.FeatureCollection(area).map(
                        function (feature) {
                            var className;

                            // className = ee.Dictionary(App.options.className)
                            //     .get(ee.Number(feature.get('class')));

                            className = ee.Number(feature.get('class'));

                            if (names) {
                                var code = className.int().format('%d');
                                className = ee.Dictionary(names).get(code, code);
                            }

                            return feature.set('class_name', className).set('band', band);
                        }
                    );

                    return area;
                }
            );

            areas = ee.FeatureCollection(areas).flatten();
            // print(areas);

            var tableName = Exports.fileName(
                [regionName, collectionName, App.options.dataType, featureName, 'area']);

            Exports.table(areas, tableName);

        },

        showDisclaimer: function () {

            App.ui.form.panelDisclaimer.widgets().reset([]);
            App.ui.form.panelDisclaimerText.widgets().reset(App.ui.form.labelDisclaimer);
            App.ui.form.panelDisclaimer.add(App.ui.form.panelDisclaimerText);
            App.ui.form.panelDisclaimer.add(App.ui.form.buttonDisclaimerOk);

            Map.add(App.ui.form.panelDisclaimer);

            App.ui.form.buttonDisclaimerShow.setDisabled(true);
        },

        form: {

            init: function () {

                App.ui.form.panelLogo.add(ui.Label({
                    imageUrl: App.options.logo.image,
                    style: {
                        stretch: 'both'
                    }
                }));

                this.panelMain.add(this.panelLogo);
                // this.panelMain.add(this.labelLink);  // substituído pelo link único para os arquivos de legenda
                this.panelMain.add(this.labelLegendFiles);
                this.panelMain.add(this.labelDownloads);

                this.panelRegion.add(this.labelRegion);
                this.panelRegion.add(this.selectRegion);

                this.panelCollection.add(this.labelCollection);
                this.panelCollection.add(this.selectCollection);

                this.panelFeatureCollections.add(this.labelTables);
                this.panelFeatureCollections.add(this.selectFeatureCollections);

                this.panelProperties.add(this.labelProperties);
                this.panelProperties.add(this.selectProperties);

                this.panelFeature.add(this.labelFeature);
                this.panelFeature.add(this.selectFeature);

                this.panelDataType.add(this.labelDataType);
                this.panelDataType.add(this.selectDataType);

                this.panelBuffer.add(this.labelBuffer);
                this.panelBuffer.add(this.selectBuffer);

                // this.panelMain.add(this.panelType);
                this.panelMain.add(this.panelRegion);
                this.panelMain.add(this.panelCollection);
                this.panelMain.add(this.panelFeatureCollections);
                this.panelMain.add(this.panelProperties);
                this.panelMain.add(this.panelFeature);
                this.panelMain.add(this.panelDataType);
                this.panelMain.add(this.panelLegend);
                this.panelMain.add(this.panelBuffer);

                this.panelMain.add(this.labelLayers);
                this.panelMain.add(this.panelLayersList);

                this.panelMain.add(this.buttonExport2Drive);
                this.panelMain.add(this.labelNotes);
                // this.panelMain.add(this.buttonDisclaimerShow);

                ui.root.add(this.panelMain);

                // App.ui.showDisclaimer();

            },

            panelMain: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'width': '360px',
                    'position': 'bottom-left',
                    'margin': '0px 0px 0px 0px',
                },
            }),

            panelLogo: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal',
                    'margin': '0px 0px 5px 0px',
                },
            }),

            panelRegion: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelCollection: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelFeatureCollections: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelProperties: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelFeature: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelLegend: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelDataType: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelBuffer: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelLayersList: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'height': '200px',
                    'stretch': 'vertical',
                },
            }),

            panelDisclaimer: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    // 'width': '700px',
                    // 'height': '350px',
                },
            }),

            panelDisclaimerText: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'width': '700px',
                    'height': '300px',
                },
            }),

            labelRegion: ui.Label('Region', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelCollection: ui.Label('Collection', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelTitle: ui.Label('MapBiomas User Toolkit', {
                'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelSubtitle: ui.Label('Fire', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '14px'
            }),

            // arquivos de legenda da coleção mais recente (legend-colors/ no GitHub)
            labelLegendFiles: ui.Label('Legend files (QGIS, ArcGIS Pro, SLD, CSV)', {
                'fontSize': '10px'
            },
                'https://github.com/mapbiomas/user-toolkit/tree/master/legend-colors/water'
            ),

            labelDownloads: ui.Label('Download full maps', {
                'fontSize': '10px'
            },
                Downloads.DEFAULT_PAGE
            ),

            labelLink: ui.Label('Legend codes', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '10px'
            },
                'https://mapbiomas.org/codigos-de-legenda?cama_set_language=pt-BR'
            ),

            labelType: ui.Label('Type:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelTables: ui.Label('Tables:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelProperties: ui.Label('Properties:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelFeature: ui.Label('Features:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelDataType: ui.Label('Data Type:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelBuffer: ui.Label('Buffer:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelLayers: ui.Label('Layers:', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelNotes: ui.Label('Go to TASK tab in the up-rght corner and click RUN', {
                // 'padding': '1px',
                'fontSize': '16px'
            }),

            labelDisclaimer: [
                ui.Label('ATENÇÃO'),
                ui.Label('Esta é a primeira coleção completa do MapBiomas Água com o mapeamento da superfície de água do Brasil de 1985 a 2020, com dados anuais e mensais para todo o período incluindo: (i) dado no ano e acumulado em um período; (ii) frequência de ocorrência; (iii)  transições(ganhos e perdas) e(iv) classificação da cobertura do tipo de corpo d’água.\
                A descrição do método de mapeamento da superfície de água e da classificação de corpos hídricos está disponível  na seção de metodologias do MapBiomas.\
                Os mapas anuais de superfície de água e as tabelas estatísticas estão disponíveis na área de download do MapBiomas.\
                Para sugestões, críticas e ideias para aprimorar o trabalho, por favor, entre em contato pelo e- mail: contato@mapbiomas.org ou acesse o Fórum MapBiomas.\
                Os dados do MapBiomas são públicos, abertos e gratuitos sob licença Creative Commons CC - CY - SA e mediante a referência da fonte observando o seguinte formato: "Projeto MapBiomas – Mapeamento da Superfície de Água do Brasil Coleção 1, acessado em [DATA] através do link: [LINK]".'),

                ui.Label(''),
                ui.Label('ATTENTION'),
                ui.Label('This is the first complete collection of MapBiomas Water with the mapping of the water surface of Brazil from 1985 to 2020, with annual and monthly data for the whole time interval including (i) data in the year and accumulated in a time interval; (ii) frequency of occurrence; (iii) transitions (gain and loss) and (iv) classification of water body type.\
                The description of the water surface mapping method and the classification of water bodies is available in the methodology section of MapBiomas.\
                Annual water surface maps and statistical tables are available in the MapBiomas download area.\
                For suggestions, feedback, and ideas to improve the work, please contact us by email: contato@mapbiomas.org or visit the MapBiomas Forum.\
                MapBiomas data is public, open, and free under a Creative Commons CC - CY - SA license and by reference to the source, observing the following format: "MapBiomas Project – Mapping of the Water Surface of Brazil Collection 1, accessed in [DATE] through from the link: [LINK]".')
            ],

            selectName: ui.Select({
                'items': ['None'],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                }
            }),

            selectCollection: ui.Select({
                'items': [],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            selectRegion: ui.Select({
                'items': [
                    'mapbiomas-amazon',
                    // 'mapbiomas-atlantic-forest',
                    'mapbiomas-brazil',
                    'mapbiomas-bolivia',
                    // 'mapbiomas-chaco',
                    'mapbiomas-colombia',
                    'mapbiomas-ecuador',
                    // 'mapbiomas-indonesia',
                    // 'mapbiomas-pampa',
                    'mapbiomas-paraguay',
                    'mapbiomas-peru',
                    'mapbiomas-uruguay',
                    'mapbiomas-venezuela',
                ],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                },
                'onChange': function (region) {

                    ee.Number(1).evaluate(
                        function (a) {
                            App.ui.setMapbiomasRegion(region);
                        }
                    );

                },
            }),

            selectFeatureCollections: ui.Select({
                'items': ['None'],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                }
            }),

            selectFeature: ui.Select({
                'items': ['None'],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                }
            }),

            selectProperties: ui.Select({
                'items': ['None'],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                }
            }),

            selectDataType: ui.Select({
                'items': [
                    'annual_water_coverage',
                    'water_frequency'
                    // 'monthly_water_coverage',
                ],
                'placeholder': 'annual_water_coverage',
                'style': {
                    'stretch': 'horizontal'
                },
                'disabled': true,
            }),

            selectBuffer: ui.Select({
                'items': [
                    'None',
                    '1km',
                    '2km',
                    '3km',
                    '4km',
                    '5km',
                ],
                'placeholder': 'None',
                'style': {
                    'stretch': 'horizontal'
                },
                'onChange': function (distance) {
                    var distances = {
                        'None': 0,
                        '1km': 1000,
                        '2km': 2000,
                        '3km': 3000,
                        '4km': 4000,
                        '5km': 5000,
                    };

                    App.options.bufferDistance = distances[distance];
                },
            }),

            buttonExport2Drive: ui.Button({
                "label": "Export images to Google Drive",
                "onClick": function () {
                    App.ui.export2Drive();
                },
                "disabled": false,
                "style": {
                    // 'padding': '2px',
                    'stretch': 'horizontal'
                }
            }),

            buttonDisclaimerOk: ui.Button({
                "label": "Ok, I get it!",
                "onClick": function () {
                    Map.remove(App.ui.form.panelDisclaimer);
                    App.ui.form.buttonDisclaimerShow.setDisabled(false);
                },
                "disabled": false,
                "style": {
                    // 'padding': '2px',
                    'stretch': 'horizontal'
                }
            }),

            buttonDisclaimerShow: ui.Button({
                "label": "Show disclaimer",
                "onClick": function () {
                    App.ui.showDisclaimer();
                },
                "disabled": false,
                "style": {
                    // 'padding': '2px',
                    'stretch': 'horizontal'
                }
            }),

        },
    }
};

App.init();

App.setVersion();