/**
 * @name
 *      data/collections-atmosphere.js
 *
 * @description
 *      The atmosphere collections: the assets behind each data type and the
 *      periods its bands hold.
 *
 *      Collection 2 only, the one the MapBiomas platform shows: 25 layers in 0.1°
 *      (about 11 km), from ERA5-Land, GPM IMERG and CAMS. The data types follow
 *      the platform's order: temperature (annual, monthly, trend), precipitation
 *      (annual, monthly) and air quality.
 *
 *      How each asset is read (`load`):
 *
 *      - not listed: an Image with one band per year, `<variable>_<year>`;
 *      - `by-month`: an ImageCollection with one image per month, with the
 *        properties `year` (number) and `month` ('01'-'12'); 2026 is left out
 *        because its months are still partial;
 *      - `single`: an Image with one band, the temperature trend over 1991-2020.
 *
 *      The periods were read from the assets. build_patches.py in the private
 *      `mapbiomas-pipeline` repository doesn't cover atmosphere yet, so this file
 *      is kept by hand until it does.
 *
 * @author
 *      João Siqueira
 *      contato@mapbiomas.org
 *
 * @see
 *      https://github.com/mapbiomas/user-toolkit
 */

/**
 * '1985', '1986', ... up to `last`.
 */
var years = function (first, last) {
    var list = [];
    for (var year = first; year <= last; year++) {
        list.push(String(year));
    }
    return list;
};

/**
 * '1985_01', '1985_02', ... up to December of `last`.
 */
var months = function (first, last) {
    var list = [];
    for (var year = first; year <= last; year++) {
        for (var month = 1; month <= 12; month++) {
            list.push(year + '_' + (month < 10 ? '0' : '') + month);
        }
    }
    return list;
};

var collections = {
    'mapbiomas-brazil': {
        'collection-2': {
            'load': {
                'air_temperature_mean_monthly': 'by-month',
                'temperature_anomaly_monthly': 'by-month',
                'air_temperature_minimum_monthly': 'by-month',
                'air_temperature_maximum_monthly': 'by-month',
                'heatwave_days_monthly': 'by-month',
                'air_temperature_trend_mean': 'single',
                'air_temperature_trend_minimum': 'single',
                'air_temperature_trend_maximum': 'single',
                'precipitation_monthly': 'by-month',
                'precipitation_anomaly_monthly': 'by-month',
                'rain_free_days_monthly': 'by-month',
                'persistent_rain_monthly': 'by-month',
                'pm2p5_monthly': 'by-month',
                'pm10_monthly': 'by-month'
            },
            'assets': {
                'air_temperature_mean': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_annual_mean_v1',
                'temperature_anomaly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_temperature_anomaly_annual_v1',
                'air_temperature_maximum': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_annual_maximum_v1',
                'air_temperature_minimum': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_annual_minimum_v1',
                'heatwave_days': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_heatwave_days_annual_v1',
                'air_temperature_mean_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_monthly_mean_v1',
                'temperature_anomaly_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_temperature_anomaly_monthly_v1',
                'air_temperature_minimum_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_monthly_minimum_v1',
                'air_temperature_maximum_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_monthly_maximum_v1',
                'heatwave_days_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_heatwave_days_monthly_v1',
                'air_temperature_trend_mean': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_trend_mean_v2',
                'air_temperature_trend_minimum': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_trend_minimum_v2',
                'air_temperature_trend_maximum': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_air_temperature_trend_maximum_v2',
                'precipitation': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_precipitation_annual_v1',
                'precipitation_anomaly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_precipitation_anomaly_annual_v1',
                'rain_free_days': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_rain_free_days_annual_v1',
                'persistent_rain': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_persistent_rain_annual_v1',
                'precipitation_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_precipitation_monthly_v1',
                'precipitation_anomaly_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_precipitation_anomaly_monthly_v1',
                'rain_free_days_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_rain_free_days_monthly_v1',
                'persistent_rain_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_persistent_rain_monthly_v1',
                'pm2p5': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_pm2p5_annual_v1',
                'pm10': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_pm10_annual_v1',
                'pm2p5_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_pm2p5_monthly_v1',
                'pm10_monthly': 'projects/mapbiomas-public/assets/brazil/atmosphere/collection2/mapbiomas_brazil_collection2_pm10_monthly_v1'
            },
            'periods': {
                'air_temperature_mean': years(1985, 2025),
                'temperature_anomaly': years(1985, 2025),
                'air_temperature_maximum': years(1985, 2025),
                'air_temperature_minimum': years(1985, 2025),
                'heatwave_days': years(1985, 2025),
                'air_temperature_mean_monthly': months(1985, 2025),
                'temperature_anomaly_monthly': months(1985, 2025),
                'air_temperature_minimum_monthly': months(1985, 2025),
                'air_temperature_maximum_monthly': months(1985, 2025),
                'heatwave_days_monthly': months(1985, 2025),
                'air_temperature_trend_mean': ['1991_2020'],
                'air_temperature_trend_minimum': ['1991_2020'],
                'air_temperature_trend_maximum': ['1991_2020'],
                'precipitation': years(1985, 2025),
                'precipitation_anomaly': years(1985, 2025),
                'rain_free_days': years(1998, 2025),
                'persistent_rain': years(1998, 2025),
                'precipitation_monthly': months(1985, 2025),
                'precipitation_anomaly_monthly': months(1985, 2025),
                'rain_free_days_monthly': months(1998, 2025),
                'persistent_rain_monthly': months(1998, 2025),
                'pm2p5': years(2003, 2025),
                'pm10': years(2003, 2025),
                'pm2p5_monthly': months(2003, 2025),
                'pm10_monthly': months(2003, 2025)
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
