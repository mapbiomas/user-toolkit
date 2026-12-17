/**
 * @name
 *      data/collections-urban.js
 *
 * @description
 *      The urban collections each region offers: the assets behind each data
 *      type and the periods its bands hold.
 *
 *      Only the collections whose classes have a legend on the MapBiomas
 *      platform are here: Brazil's collection 3 (built on land cover collection
 *      11) with the heat island beta, and Argentina's collection 1 (built on
 *      land cover collection 3). Brazil's urban collections 1 and 2 (in
 *      lulc/collection9, lulc/collection10 and urban/collection2) use other
 *      class codes and have no legend on the platform, so they are left out
 *      until they do. The night lights of collection 3 are left out too: the
 *      public asset holds classes 1-22 and the platform legend has 14.
 *
 *      Several data types need the script to build them:
 *
 *      - `urban_area` is class 24 (urbanized area) of the land cover asset;
 *      - `urbanization_periods` has a single band, labelled with the years it
 *        spans;
 *      - the heat island assets are ImageCollections with one image per season
 *        (`load: 'by-season'`); `heat_island_intensity` is in °C and the script
 *        sorts it into the platform's 2.5 °C classes.
 *
 *      The periods were read from the assets' bands. build_patches.py in the
 *      private `mapbiomas-pipeline` repository doesn't cover urban yet, so this
 *      file is kept by hand until it does.
 *
 * @author
 *      João Siqueira
 *      contato@mapbiomas.org
 *
 * @see
 *      https://github.com/mapbiomas/user-toolkit
 */

var YEARS_1985_2025 = [
    '1985', '1986', '1987', '1988', '1989', '1990', '1991', '1992',
    '1993', '1994', '1995', '1996', '1997', '1998', '1999', '2000',
    '2001', '2002', '2003', '2004', '2005', '2006', '2007', '2008',
    '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016',
    '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024',
    '2025'
];

var collections = {
    'mapbiomas-brazil': {
        // the platform shows it in the urban theme as beta: the five-year mean
        // (2020-2024) of the surface urban heat island, for summer and winter
        'heat-island-beta': {
            'load': 'by-season',
            'assets': {
                'heat_island_classification': 'projects/mapbiomas-public/assets/brazil/lulc/collection10_1/mapbiomas_brazil_collection10_1_urban_heat_island_classification_v1',
                'heat_island_intensity': 'projects/mapbiomas-public/assets/brazil/lulc/collection10_1/mapbiomas_brazil_collection10_1_urban_heat_island_intensity_v1'
            },
            'periods': {
                'heat_island_classification': ['summer', 'winter'],
                'heat_island_intensity': ['summer', 'winter']
            }
        },
        // published with land cover collection 11; the platform badges it "col. 11"
        'collection-3': {
            'assets': {
                'urban_area': 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3',
                'urbanization_periods': 'projects/mapbiomas-public/assets/brazil/urban/collection3/mapbiomas_brazil_collection3_urban_periods_v1',
                'urban_vegetation': 'projects/mapbiomas-public/assets/brazil/urban/collection3/mapbiomas_brazil_collection3_urban_vegetation_v1',
                'urban_slope': 'projects/mapbiomas-public/assets/brazil/urban/collection3/mapbiomas_brazil_collection3_urban_slope_v1',
                'height_above_nearest_drainage': 'projects/mapbiomas-public/assets/brazil/urban/collection3/mapbiomas_brazil_collection3_urban_hand_v1'
            },
            'periods': {
                'urban_area': YEARS_1985_2025,
                'urbanization_periods': ['1985_2025'],
                'urban_vegetation': YEARS_1985_2025,
                'urban_slope': YEARS_1985_2025,
                'height_above_nearest_drainage': YEARS_1985_2025
            }
        }
    },
    'mapbiomas-argentina': {
        // built on Argentina's land cover collection 3
        'collection-1': {
            'assets': {
                'urban_area': 'projects/mapbiomas-public/assets/argentina/lulc/collection3/mapbiomas_argentina_collection3_coverage_v1',
                'urbanization_periods': 'projects/mapbiomas-public/assets/argentina/urban/collection1/mapbiomas_argentina_collection1_urban_periods_v1',
                'urban_vegetation': 'projects/mapbiomas-public/assets/argentina/urban/collection1/mapbiomas_argentina_collection1_urban_vegetation_v1',
                'urban_slope': 'projects/mapbiomas-public/assets/argentina/urban/collection1/mapbiomas_argentina_collection1_urban_slope_v1',
                'height_above_nearest_drainage': 'projects/mapbiomas-public/assets/argentina/urban/collection1/mapbiomas_argentina_collection1_urban_hand_v1'
            },
            'periods': {
                'urban_area': YEARS_1985_2025,
                'urbanization_periods': ['1985_2025'],
                'urban_vegetation': YEARS_1985_2025,
                'urban_slope': YEARS_1985_2025,
                'height_above_nearest_drainage': YEARS_1985_2025
            }
        }
    }
};

/**
 * The collections of the given regions, in the shape `App.options.collections`
 * expects. A toolkit asks for the regions it covers, so its region list and its
 * collection list can't drift apart.
 *
 * @param {Array<string>} regions
 * @returns {Object}
 */
var pick = function (regions) {

    var picked = {};

    regions.forEach(
        function (region) {
            picked[region] = collections[region] || {};
        }
    );

    return picked;
};

exports.collections = collections;
exports.pick = pick;
