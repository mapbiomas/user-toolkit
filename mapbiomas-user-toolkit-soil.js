/**
 * @name
 *      Mapbiomas User Toolkit Download
 * 
 *      This is a support tool for mapbiomas data users.
 *  
 * @author
 *    João Siqueira and Wallace Silva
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
 *    1.0.0 - 
 *            First release
 *    1.1.0 - 
 *            Collection 2.0 soil
 *    1.1.1 - 2025-09-20
 *            Collection 2.1 soil
 *    1.1.2 - 2025-12-08
 *            Collection 3.0 soil
 *    1.1.3 - Territories from the MapBiomas platform
 *    1.1.4 - single link to the legend files on GitHub
 *    1.1.5 - Removes leftover debug prints from the console
 *    1.1.6 - Link to the region's download page, in place of the hard-coded download links
 *    1.1.7 - Base map styles and legend come from core/v1, not from a personal account
 *    2.0.0 - Breaking: export names and CSV columns standardized; territory drawn in red
 *    2.0.1 - Removes the legend links that were built at startup and never shown
 *    2.0.2 - Property and feature selects come from core/v1/panel.js
 *    2.0.3 - Export plumbing comes from core/v1/export.js; the Buffer setting is honoured
 *    2.0.4 - Collections come from data/collections-<theme>.js
 *    2.0.5 - Removes the leftover widgets of the States dropdown, which had no select
 *    2.1.0 - Shows the Buffer control, which now applies to the exported raster
 *            if it is ever shown on the panel, where it is commented out
 *            and centred in every toolkit
 *    2.1.1 - Fixes "carbon_2_1 is not defined": data/collections-soil.js holds asset
 *            ids only, and App.loadAsset() builds and renames the images
 *            Collection 2.1 no longer offers carbon for 2024, which its asset doesn't have
 *    2.1.2 - The logo loads from logos/ on GitHub instead of gs://mapbiomas-public,
 *            which stopped answering
 *    2.1.3 - The logo comes from core/v1/logos.js as a data URI: the Code Editor
 *            shows a blank label for an image URL on another site
 *    2.1.4 - Collection 3 stoniness reads v2, the version the pipeline publishes
 *    2.2.0 - Collection 4 (beta): carbon 1985-2025 crossed with land cover collection 11,
 *            particle size, texture and stoniness; the informational note comes from
 *            data/disclaimers.js, the same note the platform shows
 *    2.2.1 - The area CSV fills class_name and area_km2, empty since 2.0.3: carbon per
 *            land cover class of the same year with its stock (soc_gt), texture per
 *            class, particle size and stoniness with their mean per land cover class
 *            (mean_value); computed at 30 m instead of 500 m
 *    2.3.0 - Collection 4 (beta): distance to the nearest sample of carbon and of
 *            particle size, in metres; the area CSV carries its mean per land cover
 *            class (mean_value)
 * 
 */

/**
 * @description
 *    The area CSV of soil. Each row is one class of one band, with the standard
 *    columns `class, class_name, band, area_km2` plus one column of the soil value:
 *
 *    - carbon (soc_*): the class is the land cover of the same year, and `soc_gt`
 *      is the carbon stock of that class in gigatonnes (t/ha × ha / 1e9);
 *    - textural classes, subgroups and groups: the class is the product's own
 *      code, and there's no extra column;
 *    - particle size and stoniness, continuous: the class is the land cover of the
 *      last year of the reference, and `mean_value` is the area-weighted mean of
 *      the product in that class.
 *
 *    Until 2.2.0 this computed a column the export then dropped, so the CSV came
 *    out with `class_name` and `area_km2` empty.
 */
var Area = {

    /**
     * Area (km²) and the sum of `value` × area (ha) per class, in one pass.
     *
     * @param {Object} object
     *   image_class: ee.Image, the class of each pixel
     *   image_value: ee.Image|null, the value summed per hectare (t/ha, %)
     *   territory: ee.Image, 1 inside the territory
     *   geometry, scale
     * @returns {ee.List} one dictionary per class: {class, area, weighted}
     */
    calculate: function (object) {

        var hectares = ee.Image.pixelArea().divide(10000);
        var value = object.image_value ? object.image_value : ee.Image.constant(0);

        var valid = object.territory.mask()
            .and(object.image_class.mask())
            .and(object.image_value ? object.image_value.mask() : ee.Image.constant(1));

        var stack = hectares.divide(100)                // km²
            .addBands(value.multiply(hectares))         // value × ha
            .addBands(object.image_class.int())
            .updateMask(valid);

        var groups = stack.reduceRegion({
            reducer: ee.Reducer.sum().repeat(2).group(2, 'class'),
            geometry: object.geometry,
            scale: object.scale,
            maxPixels: 1e13,
            tileScale: 4
        }).get('groups');

        return ee.List(groups).map(
            function (group) {
                group = ee.Dictionary(group);
                var sums = ee.List(group.get('sum'));

                return ee.Dictionary({
                    'class': group.get('class'),
                    'area': sums.get(0),
                    'weighted': sums.get(1)
                });
            }
        );
    }

};
/**
 * 
 */
 
var palettes = require('users/mapbiomas/modules:Palettes.js');
// var fire_palettes = require('users/workspaceipam/packages:mapbiomas-toolkit/utils/palettes');

var Logos = require('users/mapbiomas/user-toolkit:core/v1/logos.js');
var Naming = require('users/mapbiomas/user-toolkit:core/v1/naming.js');
var Layers = require('users/mapbiomas/user-toolkit:core/v1/layers.js');
var Territory = require('users/mapbiomas/user-toolkit:core/v1/territory.js');

var Territories = require('users/mapbiomas/user-toolkit:data/territories.js');
var Downloads = require('users/mapbiomas/user-toolkit:data/downloads.js');
var Collections = require('users/mapbiomas/user-toolkit:data/collections-soil.js');
var Disclaimers = require('users/mapbiomas/user-toolkit:data/disclaimers.js');
var Panel = require('users/mapbiomas/user-toolkit:core/v1/panel.js');
var Exports = require('users/mapbiomas/user-toolkit:core/v1/export.js');
var Legends = require('users/mapbiomas/user-toolkit:data/legends.js');

var App = {

    options: {

        version: '2.3.0',

        logo: {
            image: Logos.solo
        },

        tables: Territories.pick([
            'mapbiomas-brazil'
        ]),

        collections: Collections.pick([
            'mapbiomas-brazil'
        ]),

        disclaimers: Disclaimers.pick('soil', [
            'mapbiomas-brazil'
        ]),

        bandsNames: {
            'soc_t_ha_000_030cm':'prediction_',
            'soc_kg_m2_000_030cm':'prediction_',
            'granulometry_clay_percent':'clay_',
            'granulometry_sand_percent':'sand_',
            'granulometry_silt_percent':'silt_',
            'textural_classes':'textural_classes_',
            'textural_groups':'textural_groups_',
            'textural_subgroups':'textural_subgroups_',
            'stoniness':'soil_depth_stoniness_',
            'carbon_distance_to_sample_m':'',
            'granulometry_distance_to_sample_m':''
        },

        dataType: 'soc_t_ha_000_030cm',

        data: {
          'soc_t_ha_000_030cm':null,
          'soc_kg_m2_000_030cm':null,
          'granulometry_clay_percent':null,
          'granulometry_sand_percent':null,
          'granulometry_silt_percent':null,
          'textural_classes':null,
          'textural_subgroups':null,
          'textural_groups':null,
          'stoniness':null,
          'carbon_distance_to_sample_m':null,
          'granulometry_distance_to_sample_m':null,
        },

        fileDimensions: {
          'soc_t_ha_000_030cm': 256 * 124,
          'soc_kg_m2_000_030cm': 256 * 124,
          'granulometry_clay_percent': 256 * 124,
          'granulometry_sand_percent': 256 * 124,
          'granulometry_silt_percent': 256 * 124,
          'textural_classes': 256 * 124,
          'textural_subgroups': 256 * 124,
          'textural_groups': 256 * 124,
          'stoniness': 256 * 124,
          'carbon_distance_to_sample_m': 256 * 124,
          'granulometry_distance_to_sample_m': 256 * 124,
        },

        ranges: {
          'soc_t_ha_000_030cm': {min:0, max:90},
          'soc_kg_m2_000_030cm': {min:0,  max:9},
          'granulometry_clay_percent': {min:0,  max:100},
          'granulometry_sand_percent': {min:0,  max:100},
          'granulometry_silt_percent': {min:0,  max:100},
          'textural_classes': {min:0, max:13},
          'textural_subgroups': {min:0, max:8},
          'textural_groups': {min:0,  max:5},
          'stoniness': {min:0,  max:100},
          'carbon_distance_to_sample_m': {min:0, max:100000},
          'granulometry_distance_to_sample_m': {min:0, max:100000},
        },

        vector: null,
        activeFeature: null,
        activeName: '',

        palette: {
          'soc_t_ha_000_030cm': ['ffffff','ffffe5','fff7bc','fee391','fec44f','fe9929','ec7014','cc4c02','993404','662506'],
          'soc_kg_m2_000_030cm': ['ffffff','ffffe5','fff7bc','fee391','fec44f','fe9929','ec7014','cc4c02','993404','662506'],
          'granulometry_clay_percent': ['#ffffff','DEBBBD','AA8686','956262','9C5050','8C3306','932703','7A1D03','6C1902','5C1402','4E1101'],
          'granulometry_sand_percent': ['#ffffff','ffe5d8','ffccb3','f7a886','ff9680','e08370','d67258','b05841','95413b','6a2a12','522010'],
          'granulometry_silt_percent': ['#ffffff','D1E9C9','A9D0A1','88C997','7DB78E','6A8E74','517A64','406A55','2E5A49','1F4A3C','123029'],
          'textural_classes': ['#ffffff','#a83800','#aa8686','#3481a7','#e9a9a9','#80b1d3','#c994c7','#f4a582','#d7c5a5','#F8D488','#E4B074','#fffe73','#298289','#ABBA7C'],
          'textural_subgroups': ['#ffffff','#a83800','#aa8686','#f4a582','#298289','#d7c5a5','#F8D488','#E4B074','#fffe73'],
          'textural_groups': ['#ffffff','#a83800','#aa8686','#b5d6ae','#fffe73','#d7c5a5'],
          'stoniness': ['#56008f','#7d00a3','#c300a9','#ff2f9a','#ff4f78','#ff6e63','#ff9678','#ffc5a1','#ffdfc6','#fff8eb','#fbf9f6'],
          'carbon_distance_to_sample_m': ['#0d0887','#5302a3','#8b0aa5','#b83289','#db5c68','#f48849','#febc2a','#f0f921'],
          'granulometry_distance_to_sample_m': ['#0d0887','#5302a3','#8b0aa5','#b83289','#db5c68','#f48849','#febc2a','#f0f921'],
        },

        taskid: 1,

        bufferDistance: 0,

    },

    init: function () {

        this.ui.init();

    },

    /**
     * Short name of the active territory, for layers and exported files.
     */
    tableShortName: function () {
        return Naming.tableShortName(App.options.tables, App.options.activeName);
    },

    /**
     * Loads one asset of a collection. The ones flagged `load: 'by-depth'`
     * (collections 2.1 and 3) publish carbon as an image with `carbon_` bands and
     * every other variable as an ImageCollection, one image per depth. Those are
     * flattened with toBands() and renamed to the band names the rest of the
     * script expects (`prediction_YYYY`, `clay_000_010cm`, `stoniness_deph_50vol`...).
     */
    loadAsset: function (collection, key) {

        var id = collection.assets[key];

        if (id === undefined) {
            return ee.Image(id);
        }

        // distance to the nearest sample (collection 4): one band, in metres
        if (key.indexOf('_distance_to_sample_m') !== -1) {
            return ee.Image(id).rename('distance');
        }

        if (collection.load !== 'by-depth') {
            return ee.Image(id);
        }

        // band names carry the asset version: '_v1_', '_v2_'
        var version = id.match(/_v\d+$/)[0] + '_';

        if (key === 'soc_t_ha_000_030cm') {
            var carbon = ee.Image(id);
            return carbon.rename(carbon.bandNames().map(function (str) {
                return ee.String(str).replace('carbon', 'prediction');
            }));
        }

        var image = ee.ImageCollection(id).toBands();

        if (key === 'stoniness') {
            return image.rename(image.bandNames().map(function (str) {
                return ee.String(str).replace(version + 'soil_depth_stoniness', 'vol', 'g');
            }));
        }

        // key: [new prefix, word dropped from the band name]
        var names = {
            'granulometry_clay_percent': ['clay', 'clay_fraction'],
            'granulometry_sand_percent': ['sand', 'sand_fraction'],
            'granulometry_silt_percent': ['silt', 'silt_fraction'],
            'textural_classes': ['textural_classes', 'textural_class'],
            'textural_subgroups': ['textural_subgroups', 'textural_subgroup'],
            'textural_groups': ['textural_groups', 'textural_group'],
        }[key];

        return image.rename(image.bandNames().map(function (str) {
            return ee.String(names[0]).cat(ee.String(str).replace(names[1], '', 'g')).replace(version, 'cm', 'g');
        }));
    },

    setVersion: function () {

        App.ui.form.labelTitle.setValue('MapBiomas-Soil User Toolkit ' + App.options.version);

    },

    formatName: function (input) {
          // Mapeamento de caracteres com acentos para caracteres simples
          var acentos = {
            'á': 'a', 'ã': 'a', 'â': 'a', 'à': 'a', 'ä': 'a',
            'é': 'e', 'ê': 'e', 'è': 'e', 'ë': 'e',
            'í': 'i', 'î': 'i', 'ì': 'i', 'ï': 'i',
            'ó': 'o', 'õ': 'o', 'ô': 'o', 'ò': 'o', 'ö': 'o',
            'ú': 'u', 'û': 'u', 'ù': 'u', 'ü': 'u',
            'ç': 'c',
            'Á': 'a', 'Ã': 'a', 'Â': 'a', 'À': 'a', 'Ä': 'a',
            'É': 'e', 'Ê': 'e', 'È': 'e', 'Ë': 'e',
            'Í': 'i', 'Î': 'i', 'Ì': 'i', 'Ï': 'i',
            'Ó': 'o', 'Õ': 'o', 'Ô': 'o', 'Ò': 'o', 'Ö': 'o',
            'Ú': 'u', 'Û': 'u', 'Ù': 'u', 'Ü': 'u',
            'Ç': 'c'
          };
          
          // Remove acentos
          var semAcentos = input.split('').map(function(char) {
            return acentos[char] || char;
          }).join('');
          
          // Converte para caixa baixa
          var minuscula = semAcentos.toLowerCase();
          
          // Substitui espaços por underscores
          var comUnderscores = minuscula.replace(/\s+/g, '_');
          
          // Substitui traço por underscores
          var comtraco = comUnderscores.replace(/-/g, '_');
          
          // Remove caracteres especiais
          var resultado = comtraco.replace(/[^a-z0-9_]/g, '');
          
          return resultado;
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

    formatLabelWithLinks: function(text, links, maxChars) {
      maxChars = maxChars || 60;  // ajuste conforme largura desejada
    
      // Painel em wrap horizontal
      var panel = ui.Panel({
        layout: ui.Panel.Layout.flow('horizontal', true),
        style: { margin: '0px' }
      });
    
      // Estilos
      var txtStyle  = { margin: '0px 2px 0px 2px' };
      var linkStyle = {
        margin:          '0px 2px 0px 2px',
        color:           'blue',
        textDecoration:  'underline'
      };
    
      // Regex que captura **link** + pontuação opcional logo após
      var regex = /\*\*(.*?)\*\*([,.;:!?])?/g;
    
      // 1) Função para quebrar textos muito longos em pedaços <= maxChars
      function splitLong(txt) {
        var words = txt.split(' ');
        var lines = [];
        var curr  = '';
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
    
      // 2) Função auxiliar para adicionar uma linha de texto simples
      function addTextLine(str) {
        panel.add(ui.Label(str, txtStyle));
      }
    
      // 3) Função auxiliar para adicionar um link (com pontuação já inclusa)
      function addLink(labelText, url) {
        panel.add(ui.Label({
          value:     labelText,
          targetUrl: url || null,
          style:     url ? linkStyle : txtStyle
        }));
      }
    
      // 4) Função que quebra o texto em link/non-link e adiciona ao painel
      function addPieces(str) {
        var lastIndex = 0;
        var m;
        while ((m = regex.exec(str)) !== null) {
          // 4.1) Texto antes do link
          if (m.index > lastIndex) {
            var before = str.substring(lastIndex, m.index);
            var chunks = splitLong(before);
            for (var j = 0; j < chunks.length; j++) {
              addTextLine(chunks[j]);
            }
          }
          // 4.2) O próprio link + pontuação
          var lblText = m[1] + (m[2] || '');
          var url     = links[m[1]];
          addLink(lblText, url);
    
          lastIndex = regex.lastIndex;
        }
        // 4.3) Resto do texto após o último link
        if (lastIndex < str.length) {
          var after = str.substring(lastIndex);
          var tailChunks = splitLong(after);
          for (var k = 0; k < tailChunks.length; k++) {
            addTextLine(tailChunks[k]);
          }
        }
      }
    
      // Executa
      links = links || {};
      addPieces(text);
      return panel;
    },

    ui: {

        init: function () {

            this.form.init();

        },

        setMapbiomasRegion: function (regionName) {

            App.ui.form.labelDownloads.setUrl(Downloads.pageOf(regionName));

            App.options.mapbiomasRegion = regionName;

            // App.setPalette(regionName);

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
                            
                            Object.keys(App.options.data).forEach(function(key){
                              App.options.data[key] = App.loadAsset(App.options.collections[regionName][collectioName], key);
                            });
                            
                            
                            //--------------------------------------------
                            var year = App.options.collections[regionName][collectioName].periods.soc_t_ha_000_030cm.slice(-1)[0];

                            // App.startMap(year);

                            App.ui.loadDataType();
                        }
                    );

                    // App.ui.loadingBox();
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

                        // App.ui.loadingBox();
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

                            if (App.ui.form.selectDataType.getValue() !== null){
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
                            
                            if (App.ui.form.selectDataType.getValue() !== null){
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
                .select([App.options.bandsNames[App.options.dataType] + period])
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

            if (checked !== false) {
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
                        .select([App.options.bandsNames[App.options.dataType] + period]);

                    // o buffer escolhido pelo usuário era ignorado aqui
                    var region = Exports.regionOf(
                        App.options.activeFeature, App.options.bufferDistance);

                    data = data.multiply(ee.Image().paint(region).eq(0));

                    Exports.image({
                        'image': data,
                        'name': fileName,
                        'region': region.bounds(),
                        'fileDimensions': 256 * 124
                    });

                    bandIds.push(App.options.bandsNames[App.options.dataType] + period);
                }
            }

            // Export table
            var territory = ee.Image().paint({
                'featureCollection': ee.FeatureCollection(App.options.activeFeature),
                'color': 1
            });

            var geometry = App.options.activeFeature.geometry().bounds();

            var collection = App.options.collections[regionName][collectionName];
            var coverage = collection.coverage_reference;
            var coverageNames = Legends.namesOf(regionName);
            var dataType = App.options.dataType;

            var isCarbon = dataType.indexOf('soc_') === 0;
            var isTexture = dataType.indexOf('textural_') === 0;

            // kg/m² × 10 = t/ha
            var carbonFactor = dataType === 'soc_kg_m2_000_030cm' ? 10 : 1;

            /**
             * The land cover band of a year, or the last one when the
             * reference doesn't reach that year.
             */
            var coverageOf = function (year) {
                var bands = coverage.bandNames();
                var matching = bands.filter(ee.Filter.stringEndsWith('item', year));

                return coverage.select([matching.cat(bands.slice(-1)).get(0)]);
            };

            var areas = bandIds.map(
                function (band) {

                    var observed = App.options.data[dataType].select(band);
                    var imageClass, imageValue;

                    if (isCarbon) {
                        imageClass = coverageOf(band.slice(-4));
                        imageValue = observed.multiply(carbonFactor);
                    } else if (isTexture) {
                        imageClass = observed;
                        imageValue = null;
                    } else {
                        imageClass = coverage.select([coverage.bandNames().get(-1)]);
                        imageValue = observed;
                    }

                    var rows = Area.calculate({
                        'image_class': imageClass,
                        'image_value': imageValue,
                        'territory': territory,
                        'geometry': geometry,
                        'scale': 30
                    });

                    return ee.FeatureCollection(rows.map(
                        function (row) {
                            row = ee.Dictionary(row);

                            var value = ee.Number(row.get('class')).int().format('%d');
                            var name = isTexture ? value : ee.Dictionary(coverageNames).get(value, value);
                            var area = ee.Number(row.get('area'));
                            var weighted = ee.Number(row.get('weighted'));

                            var feature = ee.Feature(null, {
                                'class': ee.Number(row.get('class')).int(),
                                'class_name': name,
                                'band': band,
                                'area_km2': area
                            });

                            if (isCarbon) {
                                // t/ha × ha = t; / 1e9 = Gt
                                feature = feature.set('soc_gt', weighted.divide(1e9));
                            }

                            if (!isCarbon && !isTexture) {
                                // km² × 100 = ha
                                feature = feature.set('mean_value', weighted.divide(area.multiply(100)));
                            }

                            return feature;
                        }
                    ));
                }
            );

            areas = ee.FeatureCollection(areas).flatten();

            var tableName = Exports.fileName(
                [regionName, collectionName, dataType, featureName, 'area']);

            var columns = Exports.AREA_COLUMNS.concat(
                isCarbon ? ['soc_gt'] : isTexture ? [] : ['mean_value']);

            Exports.table(areas, tableName, columns);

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
                // App.ui.form.panelMain.add(App.ui.form.labelLink);  // substituído pelo link único para os arquivos de legenda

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
                App.ui.form.panel1.add(App.ui.form.panelBuffer);
                App.ui.form.panel1.add(App.ui.form.panelDataType);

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
                    // 'Dark2':Basemaps.getStyle('Dark2'),
                    // 'Aubergine':Basemaps.getStyle('Aubergine'),
                    'Silver':Basemaps.getStyle('Silver'),
                    'Night':Basemaps.getStyle('Night'),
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
                    'backgroundColor': '#cccccc',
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

            labelSubtitle: ui.Label('Soil Maps', {
                // 'fontWeight': 'bold',
                // 'padding': '1px',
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

            labelLink: ui.Label('Legend codes:', {
                'fontSize': '10px'
            }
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

            labelNotes: ui.Label('Click the RUN button in the TASK tab at the upper-right corner.', {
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
                    'mapbiomas-brazil',
                    // 'mapbiomas-indonesia',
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

            

            panel1: ui.Panel({
                style: {
                    'stretch': 'both'
                }
            }),
          // Indonesia links
          // panel4: ui.Panel(),

        },
    }
};

App.init();

App.setVersion();
