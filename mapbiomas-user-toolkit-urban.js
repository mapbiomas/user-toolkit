/**
 * @name
 *      Mapbiomas User Toolkit Download
 *
 *      This is a support tool for mapbiomas data users.
 *
 * @author
 *    João Siqueira
 *
 * @contact
 *      Tasso Azevedo, Marcos Rosa and João Siqueira
 *      contato@mapbiomas.org
 *
 * @see
 *      Get the MapBiomas exported data in your "Google Drive/MAPBIOMAS-EXPORT" folder
 *      Code and Tutorial - https://github.com/mapbiomas/user-toolkit
 *
 * @version
 *    1.0.0 - First release: Brazil collection 3 (annual urbanized area, urbanization
 *            periods, urban vegetation, urban slope and height above the nearest
 *            drainage, 1985-2025), Brazil's heat island beta (summer and winter) and
 *            Argentina collection 1. Classes and colours follow the platform legends
 *
 */

var Logos = require('users/mapbiomas/user-toolkit:core/v1/logos.js');
var Area = require('users/mapbiomas/user-toolkit:core/v1/area.js');
var Naming = require('users/mapbiomas/user-toolkit:core/v1/naming.js');
var Layers = require('users/mapbiomas/user-toolkit:core/v1/layers.js');
var Territory = require('users/mapbiomas/user-toolkit:core/v1/territory.js');

var Territories = require('users/mapbiomas/user-toolkit:data/territories.js');
var Downloads = require('users/mapbiomas/user-toolkit:data/downloads.js');
var Collections = require('users/mapbiomas/user-toolkit:data/collections-urban.js');
var Disclaimers = require('users/mapbiomas/user-toolkit:data/disclaimers.js');
var Panel = require('users/mapbiomas/user-toolkit:core/v1/panel.js');
var Exports = require('users/mapbiomas/user-toolkit:core/v1/export.js');

/**
 * Classes of the platform's urban legends, by region and data type:
 * [value, name, colour]. Copied from the platform's legend items (the English
 * names), not made up. Brazil's and Argentina's assets use different values.
 */
var LEGEND = {
    'mapbiomas-brazil': {
        'urban_area': [
            [24, "Urban Area", '#d4271e']
        ],
        'urbanization_periods': [
            [1, "Urbanized until 1985", '#d9d9d9'],
            [2, "Urbanized between 1986 and 1990", '#c0afc8'],
            [3, "Urbanized between 1991 and 1995", '#8da3e7'],
            [4, "Urbanized between 1996 and 2000", '#657fd0'],
            [5, "Urbanized between 2001 and 2005", '#4caf7d'],
            [6, "Urbanized between 2006 and 2010", '#83aa69'],
            [7, "Urbanized between 2011 and 2015", '#fdae61'],
            [8, "Urbanized between 2016 and 2020", '#f46d43'],
            [9, "Urbanized between 2021 and 2025", '#cc0000']
        ],
        'urban_vegetation': [
            [1, "Intra-urban vegetation", '#9bc0a1'],
            [2, "Urban green spaces and peri-urban vegetation", '#1f8c49'],
            [3, "Non-vegetated urbanized area", '#ff6766']
        ],
        'urban_slope': [
            [1, "Up to 10%", '#ffc6a8'],
            [2, "Between 10% and 20%", '#ff7a34'],
            [3, "Between 20% and 30%", '#e63b22'],
            [4, "Above 30%", '#8c1a14']
        ],
        'height_above_nearest_drainage': [
            [1, "Up to 3m", '#9cc8f2'],
            [2, "Between 3 and 6m", '#41ab5d'],
            [3, "Above 6m", '#d9b26f']
        ],
        'heat_island_classification': [
            [1, "Cooler and much cooler", '#81d4fa'],
            [2, "Near mean", '#bdbdbd'],
            [3, "Hotter and much hotter", '#ef9a9a']
        ],
        'heat_island_intensity': [
            [1, "≤ -7.5 °C", '#08306b'],
            [2, "between -7.5 and -5.0 °C", '#2171b5'],
            [3, "between -5.0 and -2.5 °C", '#6baed6'],
            [4, "between -2.5 and 0.0 °C", '#c6dbef'],
            [5, "between 0.0 and 2.5 °C", '#f7f7f7'],
            [6, "between 2.5 and 5.0 °C", '#fee08b'],
            [7, "between 5.0 and 7.5 °C", '#fdb863'],
            [8, "between 7.5 and 10.0 °C", '#f46d43'],
            [9, "between 10.0 and 12.5 °C", '#d73027'],
            [10, "between 12.5 and 15.0 °C", '#a50026'],
            [11, "≥ 15.0 °C", '#7f0000']
        ]
    },
    'mapbiomas-argentina': {
        'urban_area': [
            [24, "Urban area", '#d4271e']
        ],
        'urbanization_periods': [
            [1, "Urbanized in 1985", '#bfbfbf'],
            [2, "Urbanized 1986-1990", '#c0afc8'],
            [3, "Urbanized 1991-1995", '#a8a9db'],
            [4, "Urbanized 1996-2000", '#9f8ed2'],
            [5, "Urbanized 2001-2005", '#7d7ed3'],
            [6, "Urbanized 2006-2010", '#7a6fc9'],
            [7, "Urbanized 2011-2015", '#b05ea6'],
            [8, "Urbanized 2016-2020", '#b73875'],
            [9, "Urbanized 2021-2025", '#930000']
        ],
        // the platform groups these in three: urbanized areas (240-241),
        // non-urbanized areas (242-244) and peri-urban cover and use (245-248)
        'urban_vegetation': [
            [240, "Urbanized areas - Non-vegetated urban", '#d4271e'],
            [241, "Urbanized areas - Intra-urban vegetation", '#a9d18e'],
            [242, "Non-urbanized areas - Large green spaces", '#1f8d49'],
            [243, "Non-urbanized areas - Water", '#2532e4'],
            [244, "Non-urbanized areas - Other uses and covers surrounded by urbanization", '#999999'],
            [245, "Peri-urban cover and use - Peri-urban vegetation", '#e0e27c'],
            [246, "Peri-urban cover and use - Water", '#2532e4'],
            [247, "Peri-urban cover and use - Peri-urban non-vegetated area", '#db4d4f'],
            [248, "Peri-urban cover and use - Peri-urban agricultural and livestock use", '#ffefc3']
        ],
        'urban_slope': [
            [132, "Up to 10%", '#2ca02c'],
            [133, "10% - 20%", '#ff7f0e'],
            [134, "20% - 30%", '#d62728'],
            [135, "More than 30%", '#9467bd']
        ],
        'height_above_nearest_drainage': [
            [142, "0 to 1m (Very Low)", '#d7191c'],
            [143, "1 to 2m (Low)", '#fdae61'],
            [144, "2 to 3m (Medium)", '#ffffbf'],
            [145, "3 to 6m (High)", '#a6d96a'],
            [146, "> 6m (Very High)", '#1a9641']
        ]
    }
};

/**
 * Value v -> class 1 + (number of upper bounds below v), the classes of the
 * platform legend. Keeps the band names and the mask.
 */
var classify = function (image, upperBounds) {
    var classes = image.multiply(0).add(1);

    upperBounds.forEach(function (bound) {
        classes = classes.add(image.gt(bound));
    });

    return classes.int8();
};

/**
 * What each data type shows of its asset. Data types not listed show the asset
 * as it is, masked to the values of their legend.
 */
var Decode = {
    // class 24 of the land cover: urbanized area
    'urban_area': function (image) {
        return image.updateMask(image.eq(24));
    },
    // stored as a float
    'heat_island_classification': function (image) {
        return image.int8();
    },
    // surface urban heat island in °C, in the platform's 2.5 °C classes
    'heat_island_intensity': function (image) {
        return classify(image, [-7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10, 12.5, 15]);
    }
};

/**
 * Colours, ranges and class names of each data type of a region, for
 * `App.options`. The palette runs from the smallest to the largest value of
 * the legend, with a colour for every value in between.
 */
var legendOf = function (region) {
    var palette = {};
    var ranges = {};
    var className = {};
    var legend = LEGEND[region] || {};

    Object.keys(legend).forEach(function (key) {
        var classes = legend[key];
        var min = classes[0][0];
        var max = classes[classes.length - 1][0];
        var colours = {};

        classes.forEach(function (c) { colours[c[0]] = c[2]; });

        palette[key] = [];
        for (var value = min; value <= max; value++) {
            palette[key].push(colours[value] || '#000000');
        }

        ranges[key] = {'min': min, 'max': max};
        className[key] = {};
        classes.forEach(function (c) { className[key][String(c[0])] = c[1]; });
    });

    return {'palette': palette, 'ranges': ranges, 'className': className};
};

var App = {

    options: {

        version: '1.0.0',

        logo: {
            // MapBiomas Urbano has no logo of its own yet
            image: Logos.toolkit
        },

        tables: Territories.pick([
            'mapbiomas-brazil',
            'mapbiomas-argentina'
        ]),

        collections: Collections.pick([
            'mapbiomas-brazil',
            'mapbiomas-argentina'
        ]),

        disclaimers: Disclaimers.pick('urban', [
            'mapbiomas-brazil',
            'mapbiomas-argentina'
        ]),

        dataType: 'urban_area',

        data: {},

        // colours, ranges and {value: name} of each data type, filled per
        // region by App.setLegend()
        palette: {},

        ranges: {},

        className: {},

        vector: null,
        activeFeature: null,
        activeName: '',

        mapbiomasRegion: '',

        taskid: 1,

        bufferDistance: 0,

    },

    init: function () {

        App.setLegend('mapbiomas-brazil');

        this.ui.init();

    },

    /**
     * The classes and colours of the region's legends.
     */
    setLegend: function (region) {

        var legend = legendOf(region);

        App.options.palette = legend.palette;
        App.options.ranges = legend.ranges;
        App.options.className = legend.className;

    },

    /**
     * One data type of a collection, with one band per period named
     * `<data type>_<period>`, decoded and masked to the values of its legend.
     *
     * - annual assets: `classification_YYYY` -> `<data type>_YYYY`;
     * - a single band with no year (urbanization periods): named after its
     *   only period;
     * - `load: 'by-season'`: an ImageCollection with one image per season,
     *   whose system:index holds the season.
     */
    loadAsset: function (collection, key) {

        var assetId = collection.assets[key];
        var periods = collection.periods[key];
        var image;

        if (collection.load === 'by-season') {
            var seasons = ee.ImageCollection(assetId);

            image = ee.Image.cat(periods.map(function (season) {
                return ee.Image(seasons
                    .filter(ee.Filter.stringContains('system:index', season))
                    .first())
                    .rename(key + '_' + season);
            }));
        } else if (periods.length === 1 && !/^\d{4}$/.test(periods[0])) {
            image = ee.Image(assetId).rename(key + '_' + periods[0]);
        } else {
            image = ee.Image(assetId).regexpRename('^.*_(\\d{4})$', key + '_$1');
        }

        image = Decode[key] ? Decode[key](image) : image;

        var range = App.options.ranges[key];

        return range ?
            image.updateMask(image.gte(range.min).and(image.lte(range.max))) :
            image;
    },

    bandName: function (period) {
        return App.options.dataType + '_' + period;
    },

    /**
     * Short name of the active territory, for layers and exported files.
     */
    tableShortName: function () {
        return Naming.tableShortName(App.options.tables, App.options.activeName);
    },

    setVersion: function () {

        App.ui.form.labelTitle.setValue('MapBiomas-Urban User Toolkit ' + App.options.version);

    },

    formatLabelWithLinks: function (text, links, maxChars) {
        maxChars = maxChars || 60;

        var panel = ui.Panel({
            layout: ui.Panel.Layout.flow('horizontal', true),
            style: {margin: '0px'}
        });

        var txtStyle = {margin: '0px 2px 0px 2px'};
        var linkStyle = {
            margin: '0px 2px 0px 2px',
            color: 'blue',
            textDecoration: 'underline'
        };

        // **link** and the punctuation right after it
        var regex = /\*\*(.*?)\*\*([,.;:!?])?/g;

        function splitLong(txt) {
            var words = txt.split(' ');
            var lines = [];
            var curr = '';
            for (var i = 0; i < words.length; i++) {
                var w = words[i];
                if ((curr + ' ' + w).trim().length > maxChars) {
                    lines.push(curr.trim());
                    curr = w;
                } else {
                    curr = (curr + ' ' + w).trim();
                }
            }
            if (curr) lines.push(curr);
            return lines;
        }

        function addTextLine(str) {
            panel.add(ui.Label(str, txtStyle));
        }

        function addLink(labelText, url) {
            panel.add(ui.Label({
                value: labelText,
                targetUrl: url || null,
                style: url ? linkStyle : txtStyle
            }));
        }

        function addPieces(str) {
            var lastIndex = 0;
            var m;
            while ((m = regex.exec(str)) !== null) {
                if (m.index > lastIndex) {
                    var chunks = splitLong(str.substring(lastIndex, m.index));
                    for (var j = 0; j < chunks.length; j++) {
                        addTextLine(chunks[j]);
                    }
                }
                addLink(m[1] + (m[2] || ''), links[m[1]]);
                lastIndex = regex.lastIndex;
            }
            if (lastIndex < str.length) {
                var tailChunks = splitLong(str.substring(lastIndex));
                for (var k = 0; k < tailChunks.length; k++) {
                    addTextLine(tailChunks[k]);
                }
            }
        }

        links = links || {};
        addPieces(text);
        return panel;
    },

    /**
     * The widgets of one note from data/disclaimers.js: a heading in bold, and
     * each paragraph as a label, or through formatLabelWithLinks when it has links.
     */
    disclaimerWidgets: function (note) {
        return note.paragraphs.map(function (paragraph) {
            var links = {};
            var text = paragraph.parts.map(function (part) {
                if (typeof part === 'string') {
                    return part;
                }
                links[part.text] = part.url;
                return '**' + part.text + '**';
            }).join('');

            if (Object.keys(links).length > 0) {
                return App.formatLabelWithLinks(text, links);
            }

            return ui.Label(text, paragraph.heading ?
                {'margin': '8px 0px 4px 0px', 'fontWeight': 'bold'} :
                {'margin': '2px 0px'});
        });
    },

    ui: {

        init: function () {

            this.form.init();

        },

        setMapbiomasRegion: function (regionName) {

            App.ui.form.labelDownloads.setUrl(Downloads.pageOf(regionName));

            App.options.mapbiomasRegion = regionName;

            App.setLegend(regionName);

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
                'onChange': function (collectionName) {
                    ee.Number(1).evaluate(
                        function (a) {

                            var collection = App.options.collections[regionName][collectionName];
                            var keys = Object.keys(collection.assets);

                            App.options.data = {};

                            keys.forEach(function (key) {
                                App.options.data[key] = App.loadAsset(collection, key);
                            });

                            App.ui.setDataType(keys[0]);

                            App.ui.loadDataType();

                        }
                    );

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
                                var collectionName = App.ui.form.selectCollection.getValue();

                                App.ui.loadTable(tableName);

                                // a coleção ainda pode não ter sido escolhida: sem
                                // períodos a lista fica vazia, em vez de dar erro
                                var collection = App.options
                                    .collections[regionName][collectionName];

                                App.ui.makeLayersList(
                                    App.tableShortName(),
                                    App.options.activeFeature,
                                    collection && collection.periods[App.options.dataType]
                                );

                                App.ui.loadPropertiesNames();

                                App.ui.form.selectDataType.setDisabled(false);
                            }
                        );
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

            Map.layers().reset([]);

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

                    App.options.activeName = featureName;
                    App.options.featureName = featureName;

                    ee.Number(1).evaluate(
                        function (a) {
                            var regionName = App.ui.form.selectRegion.getValue();
                            var collectionName = App.ui.form.selectCollection.getValue();

                            App.ui.loadFeature(featureName);

                            if (App.ui.form.selectDataType.getValue() !== null) {
                                App.ui.makeLayersList(
                                    featureName,
                                    App.options.activeFeature,
                                    App.options.collections[regionName][collectionName]
                                        .periods[App.options.dataType]);
                            }
                            App.ui.form.selectDataType.setDisabled(false);
                        }
                    );
                });

        },

        loadDataType: function () {

            App.ui.form.selectDataType.setPlaceholder('loading data type list...');

            ee.Number(1).evaluate(
                function (number) {

                    var regionName = App.ui.form.selectRegion.getValue();
                    var collectionName = App.ui.form.selectCollection.getValue();

                    App.ui.form.selectDataType = ui.Select({
                        'items': Object.keys(App.options.collections[regionName][collectionName].periods),
                        'placeholder': 'select data type',
                        'onChange': function (dataType) {

                            App.ui.setDataType(dataType);

                            if (App.ui.form.selectDataType.getValue() !== null) {
                                App.ui.makeLayersList(
                                    App.tableShortName(),
                                    App.options.activeFeature,
                                    App.options.collections[regionName][collectionName]
                                        .periods[App.options.dataType]);
                            }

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
                .filter(ee.Filter.eq(App.options.propertyName, name));

            Map.layers().reset([]);

            Territory.highlight(App.options.activeFeature, name);

        },

        addImageLayer: function (period, label, region) {

            var image = App.options.data[App.options.dataType]
                .select([App.bandName(period)])
                .multiply(ee.Image().paint(region).eq(0));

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

        export2Drive: function () {

            var layers = App.ui.form.panelLayersList.widgets();

            var regionName = App.ui.form.selectRegion.getValue();
            var collectionName = App.ui.form.selectCollection.getValue();
            var dataType = App.options.dataType;

            // Exports.fileName normaliza; aqui vai o rótulo cru
            var featureName = App.ui.form.selectFeature.getValue() || '';

            var bandIds = [];

            for (var i = 0; i < layers.length(); i++) {

                var selected = layers.get(i).getValue();

                if (selected) {

                    var period = App.options.collections[regionName][collectionName]
                        .periods[dataType][i];

                    var fileName = Exports.fileName([
                        regionName, collectionName, dataType, featureName, period]);

                    var data = App.options.data[dataType]
                        .select([App.bandName(period)]);

                    var region = Exports.regionOf(
                        App.options.activeFeature, App.options.bufferDistance);

                    data = data.multiply(ee.Image().paint(region).eq(0));

                    Exports.image({
                        'image': data,
                        'name': fileName,
                        'region': region.bounds(),
                        'fileDimensions': 256 * 124
                    });

                    bandIds.push(App.bandName(period));
                }
            }

            // Export table
            var territory = ee.Image().paint({
                'featureCollection': ee.FeatureCollection(App.options.activeFeature),
                'color': 1
            });

            var geometry = App.options.activeFeature.geometry().bounds();

            var names = App.options.className[dataType];

            var areas = bandIds.map(
                function (band) {

                    var image = App.options.data[dataType].select(band);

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

                            var value = ee.Number(feature.get('class')).int().format('%d');

                            return feature
                                .set('class_name', ee.Dictionary(names).get(value, value))
                                .set('band', band);
                        }
                    );

                    return area;
                }
            );

            areas = ee.FeatureCollection(areas).flatten();

            var tableName = Exports.fileName([
                regionName, collectionName, dataType, featureName, 'area']);

            Exports.table(areas, tableName);

        },

        showDisclaimer: function () {
            var notes = App.options.disclaimers;

            if (notes.length === 0) {
                return;
            }

            App.ui.form.panelDisclaimer.widgets().reset([]);

            var panelDisclaimerText = ui.Panel({
                'widgets': App.disclaimerWidgets(notes[0]),
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {'stretch': 'both'},
            });

            var panelButtons = ui.Panel({'layout': ui.Panel.Layout.flow('horizontal', true)});

            // one button per note, only when there is more than one
            if (notes.length > 1) {
                notes.forEach(function (note) {
                    panelButtons.add(ui.Button({
                        "label": note.label,
                        "onClick": function () {
                            panelDisclaimerText.widgets().reset(App.disclaimerWidgets(note));
                        }
                    }));
                });
            }

            var buttonDisclaimerOk = ui.Button({
                "label": "Ok, I get it!",
                "onClick": function () {
                    Map.remove(App.ui.form.panelDisclaimer);
                    App.ui.form.buttonDisclaimerShow.setDisabled(false);
                },
                "disabled": false,
                "style": {
                    'stretch': 'horizontal'
                }
            });

            App.ui.form.panelDisclaimer.add(panelButtons);
            App.ui.form.panelDisclaimer.add(panelDisclaimerText);
            App.ui.form.panelDisclaimer.add(buttonDisclaimerOk);

            Map.add(App.ui.form.panelDisclaimer);

            App.ui.form.buttonDisclaimerShow.setDisabled(true);
        },

        form: {

            init: function () {

                App.ui.form.panelLogo.add(ui.Label({
                    imageUrl: App.options.logo.image
                }));

                App.ui.form.panelMain.add(App.ui.form.panelLogo);
                App.ui.form.panelMain.add(App.ui.form.labelTitle);
                App.ui.form.panelMain.add(App.ui.form.labelSubtitle);
                App.ui.form.panelMain.add(App.ui.form.labelLegendFiles);
                App.ui.form.panelMain.add(App.ui.form.labelDownloads);

                App.ui.form.panelMain.add(App.ui.form.panel1);

                App.ui.form.panelRegion.add(App.ui.form.labelRegion);
                App.ui.form.panelRegion.add(App.ui.form.selectRegion);

                App.ui.form.panelCollection.add(App.ui.form.labelCollection);
                App.ui.form.panelCollection.add(App.ui.form.selectCollection);

                App.ui.form.panelFeatureCollections.add(App.ui.form.labelTables);
                App.ui.form.panelFeatureCollections.add(App.ui.form.selectFeatureCollections);

                App.ui.form.panelProperties.add(App.ui.form.labelProperties);
                App.ui.form.panelProperties.add(App.ui.form.selectProperties);

                App.ui.form.panelFeature.add(App.ui.form.labelFeature);
                App.ui.form.panelFeature.add(App.ui.form.selectFeature);

                App.ui.form.panelDataType.add(App.ui.form.labelDataType);
                App.ui.form.panelDataType.add(App.ui.form.selectDataType);

                App.ui.form.panelBuffer.add(App.ui.form.labelBuffer);
                App.ui.form.panelBuffer.add(App.ui.form.selectBuffer);

                App.ui.form.panel1.add(App.ui.form.panelRegion);
                App.ui.form.panel1.add(App.ui.form.panelCollection);
                App.ui.form.panel1.add(App.ui.form.panelFeatureCollections);
                App.ui.form.panel1.add(App.ui.form.panelProperties);
                App.ui.form.panel1.add(App.ui.form.panelFeature);
                App.ui.form.panel1.add(App.ui.form.panelDataType);
                App.ui.form.panel1.add(App.ui.form.panelBuffer);

                App.ui.form.panel1.add(App.ui.form.labelLayers);
                App.ui.form.panel1.add(App.ui.form.panelLayersList);

                App.ui.form.panel1.add(App.ui.form.buttonExport2Drive);
                App.ui.form.panel1.add(App.ui.form.labelNotes);

                ui.root.add(App.ui.form.panelMain);

                App.ui.showDisclaimer();

                var Basemaps = require('users/mapbiomas/user-toolkit:core/v1/basemaps.js');

                Map.setOptions({
                    'styles': {
                        'Dark': Basemaps.getStyle('Dark'),
                        'Silver': Basemaps.getStyle('Silver'),
                        'Night': Basemaps.getStyle('Night'),
                    }
                });
                Map.setOptions('Silver');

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
                    'maxWidth': '70%',
                    'maxHeight': '90%',
                },
            }),

            labelRegion: ui.Label('Region', {
                'fontSize': '16px'
            }),

            labelCollection: ui.Label('Collection', {
                'fontSize': '16px'
            }),

            labelTitle: ui.Label('MapBiomas User Toolkit', {
                'fontWeight': 'bold',
                'fontSize': '16px'
            }),

            labelSubtitle: ui.Label('Urban areas', {
                'fontSize': '14px'
            }),

            // arquivos de legenda (legend-colors/ no GitHub)
            labelLegendFiles: ui.Label('Legend files (QGIS, ArcGIS Pro, SLD, CSV)', {
                'fontSize': '10px'
            },
                'https://github.com/mapbiomas/user-toolkit/tree/master/legend-colors'
            ),

            labelDownloads: ui.Label('Download full maps', {
                'fontSize': '10px'
            },
                Downloads.DEFAULT_PAGE
            ),

            labelTables: ui.Label('Tables:', {
                'fontSize': '16px'
            }),

            labelProperties: ui.Label('Properties:', {
                'fontSize': '16px'
            }),

            labelFeature: ui.Label('Features:', {
                'fontSize': '16px'
            }),

            labelDataType: ui.Label('Data Type:', {
                'fontSize': '16px'
            }),

            labelBuffer: ui.Label('Buffer:', {
                'fontSize': '16px'
            }),

            labelLayers: ui.Label('Layers:', {
                'fontSize': '16px'
            }),

            labelNotes: ui.Label('Click the RUN button in the TASK tab at the upper-right corner.', {
                'fontSize': '16px'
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
                    'mapbiomas-brazil',
                    'mapbiomas-argentina',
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
                'items': ['None'],
                'placeholder': 'None',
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
                    '10km',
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
                        '10km': 10000,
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
                    'stretch': 'horizontal'
                }
            }),

            panel1: ui.Panel({
                style: {
                    'stretch': 'both'
                }
            }),
        },
    }
};

App.init();

App.setVersion();
