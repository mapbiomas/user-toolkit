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
 *    1.1.0 - Irrigated Agriculture - Collection 6.0
 *    1.2.0 - Irrigated Agriculture - Collection 7.0
 *    1.3.0 - Irrigated Agriculture - Collection 8.0
 *    1.3.1 - Minor issues
 *    1.4.0 - Irrigated Agriculture - Collection 9.0
 *    1.5.0 - Irrigation systems - Collection 11.0
 *          - Territories from the MapBiomas platform
 *    1.5.1 - Collection 11.0 legend (codes 2 and 3 changed); link to legend files
 *    1.5.2 - New toolkit logo; single link to the legend files on GitHub
 *    1.5.3 - Link to the region's download page, in place of the hard-coded download links
 *    1.5.4 - Base map styles and legend come from core/v1, not from a personal account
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
 *    2.2.0 - Collection 11.0 gets the other layers of the agriculture module: second
 *            crop (2000-2025), annual cropping frequency (2017-2025) and mean
 *            cropping frequency (2017-2025), with the platform legends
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
var Collections = require('users/mapbiomas/user-toolkit:data/collections-irrigation.js');
var Panel = require('users/mapbiomas/user-toolkit:core/v1/panel.js');
var Exports = require('users/mapbiomas/user-toolkit:core/v1/export.js');


/**
 * 
 */
var App = {

    options: {

        version: '2.2.0',

        logo: {
            image: Logos.toolkit
        },

        tables: Territories.pick([
            'mapbiomas-brazil'
        ]),

        collections: Collections.pick([
            'mapbiomas-brazil'
        ]),

        bandsNames: {
            'irrigated_agriculture': 'irrigated_agriculture',
            'second_crop': 'second_crop',
            'annual_cropping_frequency': 'annual_cropping_frequency',
            'mean_cropping_frequency': 'mean_cropping_frequency',
        },

        dataType: 'irrigated_agriculture',

        data: {
            'irrigated_agriculture': null,
        },

        fileDimensions: {
            'irrigated_agriculture': 256 * 124,
            'second_crop': 256 * 124,
            'annual_cropping_frequency': 256 * 124,
            'mean_cropping_frequency': 256 * 124,
        },

        ranges: {
            'irrigated_agriculture': {
                'min': 1,
                'max': 3
            },
            'second_crop': {
                'min': 1,
                'max': 62
            },
            'annual_cropping_frequency': {
                'min': 1,
                'max': 3
            },
            'mean_cropping_frequency': {
                'min': 1,
                'max': 5
            },

        },

        palette: {
            'irrigated_agriculture': [
                '#F605E9', // 1. Irrigation center pivot
                '#3D0841', // 2. Irrigated rice
                '#8B1DB9', // 3. Other irrigation systems
            ],

            // second crop codes are 1, 41 and 62: the palette runs over 1-62 and
            // only those three colours are ever drawn
            'second_crop': (function () {
                var colours = {1: '#9A572F', 41: '#E57DC2', 62: '#C3B146'};
                var palette = [];
                for (var value = 1; value <= 62; value++) {
                    palette.push(colours[value] || '#000000');
                }
                return palette;
            })(),

            'annual_cropping_frequency': ['#CBEEF3', '#F26A8D', '#880D1E'],

            'mean_cropping_frequency': ['#c8f0f4', '#f5b3c8', '#f54ca9', '#9c0027', '#6e000e'],

        },

        vector: null,
        activeFeature: null,
        activeName: '',

        taskid: 1,

        bufferDistance: 0,

        className: {

            'irrigated_agriculture': {
                1: 'Irrigation center pivot',
                2: 'Irrigated rice',
                3: 'Other irrigation systems',
            },

            // from the platform legends of the agriculture theme (English names)
            'second_crop': {
                1: 'Second crop corn',
                41: 'Other second crops / cover crops',
                62: 'Second crop cotton',
            },

            'annual_cropping_frequency': {
                1: '1 cycle',
                2: '2 cycles',
                3: '3 cycles',
            },

            'mean_cropping_frequency': {
                1: '0.5 - 1.0 cycle',
                2: '1.0 - 1.5 cycles',
                3: '1.5 - 2.0 cycles',
                4: '2.0 - 2.5 cycles',
                5: '2.5 - 3.0 cycles',
            },

        },

        // the legends of the data types other than irrigation, which has two
        // (c11 and legacy) and is set by setLegendSet()
        legends: {
            'second_crop': {
                "title": 'Legend',
                "layers": [
                    ['#9A572F', 1, 'Second crop corn'],
                    ['#E57DC2', 41, 'Other second crops / cover crops'],
                    ['#C3B146', 62, 'Second crop cotton'],
                ],
                "orientation": "vertical"
            },
            'annual_cropping_frequency': {
                "title": 'Legend',
                "layers": [
                    ['#CBEEF3', 1, '1 cycle'],
                    ['#F26A8D', 2, '2 cycles'],
                    ['#880D1E', 3, '3 cycles'],
                ],
                "orientation": "vertical"
            },
            'mean_cropping_frequency': {
                "title": 'Legend (mean cycles per year, 2017-2025)',
                "layers": [
                    ['#c8f0f4', 1, '0.5 - 1.0 cycle'],
                    ['#f5b3c8', 2, '1.0 - 1.5 cycles'],
                    ['#f54ca9', 3, '1.5 - 2.0 cycles'],
                    ['#9c0027', 4, '2.0 - 2.5 cycles'],
                    ['#6e000e', 5, '2.5 - 3.0 cycles'],
                ],
                "orientation": "vertical"
            }
        },

        // Coleção 11: 2 passou a ser "outros sistemas" e 3 "inundação" (arroz).
        // Fonte: legenda "Irrigation systems" da plataforma MapBiomas.
        c11: {
            palette: ['#9724cc', '#51e5ff', '#ec368d'],
            className: {
                1: 'Center pivot irrigation',
                2: 'Other irrigation systems',
                3: 'Flooding (irrigated rice)',
            },
            legend: {
                "title": 'Legend',
                "layers": [
                    ['#9724cc', 1, 'Center pivot irrigation',],
                    ['#51e5ff', 2, 'Other irrigation systems',],
                    ['#ec368d', 3, 'Flooding (irrigated rice)',],
                ],
                "orientation": "vertical"
            }
        },

        legend: {
            params: {
                "title": 'Legend',
                "layers": [
                    ['#F605E9', 1, 'Irrigation center pivot',],
                    ['#3D0841', 2, 'Irrigated rice',],
                    ['#8B1DB9', 3, 'Other irrigation systems',],
                ],
                "orientation": "vertical"
            }
        }
    },

    init: function () {

        // guarda a legenda original (coleções até a 9.0) para alternar com a da C11
        App.options.legacy = {
            'palette': App.options.palette.irrigated_agriculture,
            'className': App.options.className.irrigated_agriculture,
            'legend': App.options.legend.params
        };

        this.ui.init();

    },

    setLegendSet: function (collection) {

        var set = collection.legend === 'c11' ? App.options.c11 : App.options.legacy;

        App.options.palette.irrigated_agriculture = set.palette;
        App.options.className.irrigated_agriculture = set.className;
        App.options.legend.params = set.legend;

        App.showLegend(App.options.dataType);
    },

    /**
     * The legend of a data type under the panel.
     */
    showLegend: function (dataType) {

        var params = dataType === 'irrigated_agriculture' ?
            App.options.legend.params : App.options.legends[dataType];

        App.ui.form.panelLegend.clear();
        App.ui.form.panelLegend.add(Legend.getLegend(params));
    },

    /**
     * One data type of a collection, with one band per period named
     * `<data type>_<period>`.
     *
     * - irrigation: collection 11 stores the class (1-3); older collections
     *   store class * 100 + coverage;
     * - mean cropping frequency: a single continuous band (mean cycles per
     *   year), sorted into the platform's 0.5-cycle classes. A value on the
     *   boundary of two classes (1.5, 2.0...) goes to the class it starts, so
     *   2.0 cycles is "2.0 - 2.5 cycles";
     * - the rest are classification_YYYY, with 0 where there is nothing.
     */
    loadAsset: function (collection, key) {

        var image = ee.Image(collection.assets[key]);

        if (key === 'irrigated_agriculture') {
            image = image.regexpRename('^classification', key);

            return collection.encoding === 'raw' ? image : image.divide(100).byte();
        }

        if (key === 'mean_cropping_frequency') {
            var mean = image.select(0);

            return mean.multiply(0).add(1)
                .add(mean.gte(1)).add(mean.gte(1.5)).add(mean.gte(2)).add(mean.gte(2.5))
                .byte()
                .rename(key + '_' + collection.periods[key][0]);
        }

        return image.regexpRename('^classification', key).selfMask();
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

        Map.centerObject(App.options.data.irrigated_agriculture, 5);

        var imageLayer = ui.Map.Layer({
            'eeObject': App.options.data.irrigated_agriculture,
            'visParams': {
                'bands': ['irrigated_agriculture_' + year],
                'palette': App.options.palette.irrigated_agriculture,
                'min': App.options.ranges.irrigated_agriculture.min,
                'max': App.options.ranges.irrigated_agriculture.max,
                'format': 'png'
            },
            'name': 'Irrigated Agriculture',
            'shown': true,
            'opacity': 1.0
        });

        App.ui.clear();

        Map.add(imageLayer);

    },

    formatName: function (name) {
        return Naming.formatName(name);
    },

    ui: {

        init: function () {

            this.form.init();

        },

        clear: function () {
            Map.clear();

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
                            var keys = Object.keys(collection.assets);

                            App.options.data = {};

                            keys.forEach(function (key) {
                                App.options.data[key] = App.loadAsset(collection, key);
                            });

                            // collection 11 has the other layers of the agriculture
                            // module; the older ones only irrigation
                            App.ui.setDataType('irrigated_agriculture');
                            App.ui.form.selectDataType.items().reset(keys);

                            App.setLegendSet(collection);

                            var year = App.options.collections[regionName][collectioName]
                                .periods.irrigated_agriculture.slice(-1)[0];

                            App.startMap(year);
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

            App.ui.clear();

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

                            App.ui.makeLayersList(
                                featureName,
                                App.options.activeFeature,
                                App.options.collections[regionName][collectionName]
                                    .periods[App.options.dataType]);
                            App.ui.form.selectDataType.setDisabled(false);
                        }
                    );

                    App.ui.loadingBox();
                });

        },

        loadFeature: function (name) {

            App.options.activeFeature = App.options.table
                .filterMetadata(App.options.propertyName, 'equals', name);

            App.ui.clear();

            Territory.highlight(App.options.activeFeature, name);

        },

        addImageLayer: function (period, label, region) {


            var image = App.options.data[App.options.dataType]
                .select([App.options.bandsNames[App.options.dataType] + '_' + period])
                .clip(region);

            var imageLayer = ui.Map.Layer({
                'eeObject': image.selfMask(),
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

                    var data = App.options.data[App.options.dataType]
                        .select([App.options.bandsNames[App.options.dataType] + '_' + period]);

                    var region = Exports.regionOf(
                        App.options.activeFeature, App.options.bufferDistance);

                    data = data.clip(region);

                    Exports.image({
                        'image': data,
                        'name': fileName,
                        'region': region.bounds(),
                        'fileDimensions': App.options.fileDimensions[App.options.dataType]
                    });

                    bandIds.push(App.options.bandsNames[App.options.dataType] + '_' + period);
                }
            }

            // Export table
            var territory = ee.Image().paint({
                'featureCollection': ee.FeatureCollection(App.options.activeFeature),
                'color': 1
            });

            var geometry = App.options.activeFeature.geometry().bounds();

            var areas = bandIds.map(
                function (band) {

                    var image = App.options.data[App.options.dataType].select(band);

                    var area = Area.calculate({
                        "image": image,
                        "territory": territory,
                        "geometry": geometry,
                        "scale": 30,
                        "factor": 1000000,
                        "areaColumn": 'area_km2'
                    });

                    area = ee.FeatureCollection(area).map(
                        function (feature) {

                            var className = ee.Dictionary(App.options.className[App.options.dataType])
                                .get(ee.Number(feature.get('class')));

                            return feature
                                .set('class_name', className)
                                .set('band', band);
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

        form: {

            init: function () {

                App.ui.form.panelLogo.add(ui.Label({
                    imageUrl: App.options.logo.image
                }));
                
                this.panelMain.add(this.panelLogo);
                this.panelMain.add(this.labelTitle);
                this.panelMain.add(this.labelSubtitle);
                this.panelMain.add(this.labelLegendFiles);
                this.panelMain.add(this.labelDownloads);
                // this.panelMain.add(this.labelLink);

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

                this.panelLegend.add(Legend.getLegend(App.options.legend.params));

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

                ui.root.add(this.panelMain);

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
                    'margin': '10px 0px 5px 15px',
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

            panelDataType: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
                },
            }),

            panelLegend: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'vertical',
                    'position': 'bottom-left'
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

            labelSubtitle: ui.Label('Agriculture', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
                'fontSize': '14px'
            }),

            // arquivos de legenda da coleção mais recente (legend-colors/ no GitHub)
            labelLegendFiles: ui.Label('Legend files (QGIS, ArcGIS Pro, SLD, CSV)', {
                'fontSize': '10px'
            },
                'https://github.com/mapbiomas/user-toolkit/tree/master/legend-colors/brazil-collection-11'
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
                    // 'mapbiomas-amazon',
                    // 'mapbiomas-atlantic-forest',
                    'mapbiomas-brazil',
                    // 'mapbiomas-chaco',
                    // 'mapbiomas-indonesia',
                    // 'mapbiomas-pampa',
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
                    'irrigated_agriculture',
                ],
                'placeholder': 'Data type',
                'style': {
                    'stretch': 'horizontal'
                },
                'disabled': true,
                'onChange': function (dataType) {

                    var regionName = App.ui.form.selectRegion.getValue();
                    var collectionName = App.ui.form.selectCollection.getValue();

                    App.ui.setDataType(dataType);

                    App.showLegend(dataType);

                    App.ui.makeLayersList(
                        App.tableShortName(),
                        App.options.activeFeature,
                        App.options.collections[regionName][collectionName].periods[dataType]);

                },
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

        },
    }
};

App.init();

App.setVersion();