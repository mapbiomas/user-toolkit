/**
 * @name
 *      data/collections-carbon.js
 *
 * @description
 *      The carbon collections each region offers: the assets behind each one
 *      and the periods its bands actually hold.
 *
 *      The periods are read from the real band names
 *      (`aboveground_biomass_carbon_YYYY`), not from the documentation. Only
 *      assets with public read access belong here, since that is what a toolkit
 *      user can open.
 *
 *      `coverage_reference` is the land cover asset the area CSV crosses the
 *      carbon with, as an asset id; the script builds the image.
 *
 *      build_patches.py in the private `mapbiomas-pipeline` repository doesn't
 *      cover carbon yet, so this file is kept by hand until it does.
 *
 * @author
 *      João Siqueira
 *      contato@mapbiomas.org
 *
 * @see
 *      https://github.com/mapbiomas/user-toolkit
 */

var collections = {
    'mapbiomas-brazil': {
        // Collection 1 (beta), published on 16/12/2026. Its numbering is the carbon
        // team's own; the land cover it starts from is collection 11.
        'collection1-beta': {
            'assets': {
                'aboveground_biomass_carbon': 'projects/mapbiomas-public/assets/brazil/carbon/collection1/mapbiomas_brazil_collection1_aboveground_biomass_carbon_v1',
            },
            'periods': {
                'aboveground_biomass_carbon': [
                    '2013', '2014', '2015', '2016', '2017', '2018',
                    '2019', '2020', '2021', '2022', '2023', '2024',
                    '2025'
                ],
            },
            'coverage_reference': 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3'
        },
    },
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
