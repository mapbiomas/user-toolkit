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
 *    1.0.0 - First release: Brazil collection 2 (beta), 25 layers of temperature,
 *            precipitation and air quality (annual 1985-2025, monthly and the
 *            1991-2020 temperature trend), in continuous colours on the
 *            uneven scale of the platform legends
 *
 */

/**
 * @description
 *    What the map shows and what is exported are not the same thing:
 *
 *    - the map shows the continuous values, coloured on the scale of the
 *      platform legend: its classes are uneven (0.1 °C wide where most of
 *      the data are, several degrees at the extremes), so each class gets an
 *      equal stretch of the colour ramp and the colour moves linearly with the
 *      value inside it. The platform draws the same classes as flat colours;
 *      here the colours blend, and keep the platform's breaks;
 *    - the GeoTIFF has the continuous values (°C, mm, days, µg/m³), in the
 *      assets' 0.1° grid (about 11 km). It covers the bounding box of the
 *      territory, unmasked: a 0.1° pixel is larger than many municipalities,
 *      and masking it to the border would drop the territory's own pixels;
 *    - the CSV has, for each period, the mean, minimum and maximum of the
 *      continuous value inside the territory, at 1 km (the value of the 0.1°
 *      cell under each 1 km pixel), as the platform statistics do. It doesn't
 *      have the standard area columns: the data are continuous, not classes.
 */

var Logos = require('users/mapbiomas/user-toolkit:core/v1/logos.js');
var Naming = require('users/mapbiomas/user-toolkit:core/v1/naming.js');
var Layers = require('users/mapbiomas/user-toolkit:core/v1/layers.js');
var Territory = require('users/mapbiomas/user-toolkit:core/v1/territory.js');

var Territories = require('users/mapbiomas/user-toolkit:data/territories.js');
var Downloads = require('users/mapbiomas/user-toolkit:data/downloads.js');
var Collections = require('users/mapbiomas/user-toolkit:data/collections-atmosphere.js');
var Disclaimers = require('users/mapbiomas/user-toolkit:data/disclaimers.js');
var Panel = require('users/mapbiomas/user-toolkit:core/v1/panel.js');
var Exports = require('users/mapbiomas/user-toolkit:core/v1/export.js');

/**
 * The platform legends of each data type (Brazil, collection 2):
 * [class, rule, from, to, name, colour].
 *
 * The rules and colours are copied from the legends' `aggregations` and items
 * on the platform; the names are written from the numbers, because some of the
 * platform's names don't match its own ranges. A `range` holds the values from
 * `from` to `to`, both included, as on the platform; a value on the boundary
 * of two ranges falls where they meet on the colour scale, so it gets the same
 * colour from either side. A `value` holds that exact value and wins over a
 * range. knotsOf() turns them into the colour scale of the map.
 */
var LEGEND = {
    // annual-land-surface-temperature-4y02oq
    'air_temperature_mean': {'unit': "°C", 'classes': [
        [1, "range", 12, 18.4, "12 to 18.4 °C", '#30123B'],
        [2, "range", 18.4, 19.8, "18.4 to 19.8 °C", '#392A73'],
        [3, "range", 19.8, 21.1, "19.8 to 21.1 °C", '#4040A2'],
        [4, "range", 21.1, 22.3, "21.1 to 22.3 °C", '#4456C7'],
        [5, "range", 22.3, 23.1, "22.3 to 23.1 °C", '#466BE3'],
        [6, "range", 23.1, 23.7, "23.1 to 23.7 °C", '#4680F6'],
        [7, "range", 23.7, 24.1, "23.7 to 24.1 °C", '#4294FF'],
        [8, "range", 24.1, 24.4, "24.1 to 24.4 °C", '#37A8FA'],
        [9, "range", 24.4, 24.6, "24.4 to 24.6 °C", '#28BCEB'],
        [10, "range", 24.6, 24.8, "24.6 to 24.8 °C", '#1CCDD8'],
        [11, "range", 24.8, 24.9, "24.8 to 24.9 °C", '#18DDC2'],
        [12, "range", 24.9, 25, "24.9 to 25 °C", '#1FE9AF'],
        [13, "range", 25, 25.1, "25 to 25.1 °C", '#32F298'],
        [14, "range", 25.1, 25.2, "25.1 to 25.2 °C", '#4EF97D'],
        [15, "range", 25.2, 25.3, "25.2 to 25.3 °C", '#6DFE62'],
        [16, "range", 25.3, 25.4, "25.3 to 25.4 °C", '#8BFF4B'],
        [17, "range", 25.4, 25.5, "25.4 to 25.5 °C", '#A4FC3C'],
        [18, "range", 25.5, 25.6, "25.5 to 25.6 °C", '#B9F635'],
        [19, "range", 25.6, 25.7, "25.6 to 25.7 °C", '#CDEC34'],
        [20, "range", 25.7, 25.9, "25.7 to 25.9 °C", '#DFDF37'],
        [21, "range", 25.9, 26, "25.9 to 26 °C", '#EECF3A'],
        [22, "range", 26, 26.1, "26 to 26.1 °C", '#F8BE39'],
        [23, "range", 26.1, 26.2, "26.1 to 26.2 °C", '#FDAC34'],
        [24, "range", 26.2, 26.4, "26.2 to 26.4 °C", '#FE962B'],
        [25, "range", 26.4, 26.6, "26.4 to 26.6 °C", '#FB7E21'],
        [26, "range", 26.6, 26.8, "26.6 to 26.8 °C", '#F46617'],
        [27, "range", 26.8, 27, "26.8 to 27 °C", '#EB500E'],
        [28, "range", 27, 27.2, "27 to 27.2 °C", '#DF3F08'],
        [29, "range", 27.2, 27.5, "27.2 to 27.5 °C", '#D02F05'],
        [30, "range", 27.5, 27.9, "27.5 to 27.9 °C", '#BE2102'],
        [31, "range", 27.9, 28.4, "27.9 to 28.4 °C", '#A91601'],
        [32, "range", 28.4, 29.2, "28.4 to 29.2 °C", '#920B01'],
        [33, "range", 29.2, 34, "29.2 to 34 °C", '#7A0403']
    ]},
    // anomalia-de-temperatura-c-5ffwt9ba
    'temperature_anomaly': {'unit': "°C", 'classes': [
        [8, "range", -2.6, -2.3, "-2.6 to -2.3 °C", '#0000E6'],
        [9, "range", -2.3, -2, "-2.3 to -2 °C", '#0000FD'],
        [10, "range", -2, -1.8, "-2 to -1.8 °C", '#1D1DFF'],
        [11, "range", -1.8, -1.5, "-1.8 to -1.5 °C", '#3D3DFF'],
        [12, "range", -1.5, -1.2, "-1.5 to -1.2 °C", '#5D5DFF'],
        [13, "range", -1.2, -1, "-1.2 to -1 °C", '#7D7DFF'],
        [14, "range", -1, -0.7, "-1 to -0.7 °C", '#9D9DFF'],
        [15, "range", -0.7, -0.4, "-0.7 to -0.4 °C", '#BDBDFF'],
        [16, "range", -0.4, -0.1, "-0.4 to -0.1 °C", '#DDDDFF'],
        [17, "range", -0.1, 0.1, "-0.1 to 0.1 °C", '#FDFDFF'],
        [18, "range", 0.1, 0.5, "0.1 to 0.5 °C", '#FFE1E1'],
        [19, "range", 0.5, 0.8, "0.5 to 0.8 °C", '#FFC1C1'],
        [20, "range", 0.8, 1.1, "0.8 to 1.1 °C", '#FFA1A1'],
        [21, "range", 1.1, 1.5, "1.1 to 1.5 °C", '#FF8181'],
        [22, "range", 1.5, 1.8, "1.5 to 1.8 °C", '#FF6161'],
        [23, "range", 1.8, 2.1, "1.8 to 2.1 °C", '#FF4141'],
        [24, "range", 2.1, 2.5, "2.1 to 2.5 °C", '#FF2121'],
        [25, "range", 2.5, 2.8, "2.5 to 2.8 °C", '#FF0101'],
        [26, "range", 2.8, 3.2, "2.8 to 3.2 °C", '#F00000']
    ]},
    // temperatura-maxima-anual-do-ar-c-9s7jic4v
    'air_temperature_maximum': {'unit': "°C", 'classes': [
        [1, "range", 21.9, 27.9, "21.9 to 27.9 °C", '#313695'],
        [2, "range", 27.9, 29, "27.9 to 29 °C", '#374A9F'],
        [3, "range", 29, 29.7, "29 to 29.7 °C", '#3E5EA8'],
        [4, "range", 29.7, 30.2, "29.7 to 30.2 °C", '#4471B2'],
        [5, "range", 30.2, 30.6, "30.2 to 30.6 °C", '#5183BB'],
        [6, "range", 30.6, 30.9, "30.6 to 30.9 °C", '#6095C4'],
        [7, "range", 30.9, 31.1, "30.9 to 31.1 °C", '#6EA6CE'],
        [8, "range", 31.1, 31.3, "31.1 to 31.3 °C", '#7FB6D6'],
        [9, "range", 31.3, 31.5, "31.3 to 31.5 °C", '#90C3DD'],
        [10, "range", 31.5, 31.6, "31.5 to 31.6 °C", '#A1D1E5'],
        [11, "range", 31.6, 31.7, "31.6 to 31.7 °C", '#B2DDEB'],
        [12, "range", 31.7, 31.8, "31.7 to 31.8 °C", '#C3E5F0'],
        [13, "range", 31.8, 31.9, "31.8 to 31.9 °C", '#D4EDF4'],
        [14, "range", 31.9, 32.1, "31.9 to 32.1 °C", '#E2F4F4'],
        [15, "range", 32.1, 32.2, "32.1 to 32.2 °C", '#ECF8E2'],
        [16, "range", 32.2, 32.3, "32.2 to 32.3 °C", '#F6FBD0'],
        [17, "range", 32.3, 32.4, "32.3 to 32.4 °C", '#FFFEBE'],
        [18, "range", 32.4, 32.5, "32.4 to 32.5 °C", '#FFF5AF'],
        [19, "range", 32.5, 32.6, "32.5 to 32.6 °C", '#FEEBA1'],
        [20, "range", 32.6, 32.7, "32.6 to 32.7 °C", '#FEE192'],
        [21, "range", 32.7, 32.8, "32.7 to 32.8 °C", '#FED283'],
        [22, "range", 32.8, 32.9, "32.8 to 32.9 °C", '#FDC374'],
        [23, "range", 32.9, 33.1, "32.9 to 33.1 °C", '#FDB366'],
        [24, "range", 33.1, 33.2, "33.1 to 33.2 °C", '#FBA05B'],
        [25, "range", 33.2, 33.3, "33.2 to 33.3 °C", '#F88C51'],
        [26, "range", 33.3, 33.5, "33.3 to 33.5 °C", '#F57748'],
        [27, "range", 33.5, 33.6, "33.5 to 33.6 °C", '#EF633F'],
        [28, "range", 33.6, 33.8, "33.6 to 33.8 °C", '#E65036'],
        [29, "range", 33.8, 34, "33.8 to 34 °C", '#DD3D2D'],
        [30, "range", 34, 34.3, "34 to 34.3 °C", '#D22B27'],
        [31, "range", 34.3, 34.6, "34.3 to 34.6 °C", '#C21C27'],
        [32, "range", 34.6, 35.1, "34.6 to 35.1 °C", '#B30D26'],
        [33, "range", 35.1, 39, "35.1 to 39 °C", '#A50026']
    ]},
    // temperatura-minima-anual-do-ar-c-vn92onni
    'air_temperature_minimum': {'unit': "°C", 'classes': [
        [1, "range", 2, 8.1, "2 to 8.1 °C", '#313695'],
        [2, "range", 8.1, 10.7, "8.1 to 10.7 °C", '#374A9F'],
        [3, "range", 10.7, 12.8, "10.7 to 12.8 °C", '#3E5EA8'],
        [4, "range", 12.8, 14, "12.8 to 14 °C", '#4471B2'],
        [5, "range", 14, 14.9, "14 to 14.9 °C", '#5183BB'],
        [6, "range", 14.9, 15.6, "14.9 to 15.6 °C", '#6095C4'],
        [7, "range", 15.6, 16.2, "15.6 to 16.2 °C", '#6EA6CE'],
        [8, "range", 16.2, 16.7, "16.2 to 16.7 °C", '#7FB6D6'],
        [9, "range", 16.7, 17.3, "16.7 to 17.3 °C", '#90C3DD'],
        [10, "range", 17.3, 17.8, "17.3 to 17.8 °C", '#A1D1E5'],
        [11, "range", 17.8, 18.3, "17.8 to 18.3 °C", '#B2DDEB'],
        [12, "range", 18.3, 18.7, "18.3 to 18.7 °C", '#C3E5F0'],
        [13, "range", 18.7, 19.1, "18.7 to 19.1 °C", '#D4EDF4'],
        [14, "range", 19.1, 19.5, "19.1 to 19.5 °C", '#E2F4F4'],
        [15, "range", 19.5, 19.8, "19.5 to 19.8 °C", '#ECF8E2'],
        [16, "range", 19.8, 20, "19.8 to 20 °C", '#F6FBD0'],
        [17, "range", 20, 20.2, "20 to 20.2 °C", '#FFFEBE'],
        [18, "range", 20.2, 20.4, "20.2 to 20.4 °C", '#FFF5AF'],
        [19, "range", 20.4, 20.6, "20.4 to 20.6 °C", '#FEEBA1'],
        [20, "range", 20.6, 20.8, "20.6 to 20.8 °C", '#FEE192'],
        [21, "range", 20.8, 20.9, "20.8 to 20.9 °C", '#FED283'],
        [22, "range", 20.9, 21.1, "20.9 to 21.1 °C", '#FDC374'],
        [23, "range", 21.1, 21.2, "21.1 to 21.2 °C", '#FDB366'],
        [24, "range", 21.2, 21.4, "21.2 to 21.4 °C", '#FBA05B'],
        [25, "range", 21.4, 21.5, "21.4 to 21.5 °C", '#F88C51'],
        [26, "range", 21.5, 21.6, "21.5 to 21.6 °C", '#F57748'],
        [27, "range", 21.6, 21.8, "21.6 to 21.8 °C", '#EF633F'],
        [28, "range", 21.8, 21.9, "21.8 to 21.9 °C", '#E65036'],
        [29, "range", 21.9, 22.1, "21.9 to 22.1 °C", '#DD3D2D'],
        [30, "range", 22.1, 22.3, "22.1 to 22.3 °C", '#D22B27'],
        [31, "range", 22.3, 22.5, "22.3 to 22.5 °C", '#C21C27'],
        [32, "range", 22.5, 22.8, "22.5 to 22.8 °C", '#B30D26'],
        [33, "range", 22.8, 27, "22.8 to 27 °C", '#A50026']
    ]},
    // numero-anual-de-dias-de-onda-de-calor-v1-so35fr
    'heatwave_days': {'unit': "days", 'classes': [
        [1, "value", 0, 0, "0 days", '#F2FB88'],
        [2, "range", 0, 25, "0 to 25 days", '#ED8359'],
        [14, "range", 25, 50, "25 to 50 days", '#E37362'],
        [15, "range", 50, 75, "50 to 75 days", '#D9646B'],
        [16, "range", 75, 100, "75 to 100 days", '#CF5574'],
        [17, "range", 100, 126, "100 to 126 days", '#C4457D'],
        [18, "range", 126, 151, "126 to 151 days", '#BA3686'],
        [19, "range", 151, 176, "151 to 176 days", '#B0278F'],
        [20, "range", 176, 201, "176 to 201 days", '#A61798'],
        [21, "range", 201, 226, "201 to 226 days", '#9C08A1']
    ]},
    // temperatura-media-mensal-do-ar-c-7hoqgm7q
    'air_temperature_mean_monthly': {'unit': "°C", 'classes': [
        [1, "range", 17, 19.6, "17 to 19.6 °C", '#392a73'],
        [2, "range", 19.6, 21.1, "19.6 to 21.1 °C", '#4040a2'],
        [3, "range", 21.1, 22.2, "21.1 to 22.2 °C", '#4456c7'],
        [4, "range", 22.2, 22.9, "22.2 to 22.9 °C", '#466be3'],
        [5, "range", 22.9, 23.5, "22.9 to 23.5 °C", '#4680f6'],
        [6, "range", 23.5, 23.8, "23.5 to 23.8 °C", '#4294ff'],
        [7, "range", 23.8, 24.1, "23.8 to 24.1 °C", '#37a8fa'],
        [8, "range", 24.1, 24.3, "24.1 to 24.3 °C", '#28bceb'],
        [9, "range", 24.3, 24.5, "24.3 to 24.5 °C", '#1ccdd8'],
        [10, "range", 24.5, 24.7, "24.5 to 24.7 °C", '#18ddc2'],
        [11, "range", 24.7, 24.8, "24.7 to 24.8 °C", '#1fe9af'],
        [12, "range", 24.8, 24.9, "24.8 to 24.9 °C", '#32f298'],
        [13, "range", 24.9, 25.1, "24.9 to 25.1 °C", '#4ef97d'],
        [14, "range", 25.1, 25.2, "25.1 to 25.2 °C", '#6dfe62'],
        [15, "range", 25.2, 25.3, "25.2 to 25.3 °C", '#8bff4b'],
        [16, "range", 25.3, 25.4, "25.3 to 25.4 °C", '#a4fc3c'],
        [17, "range", 25.4, 25.6, "25.4 to 25.6 °C", '#b9f635'],
        [18, "range", 25.6, 25.7, "25.6 to 25.7 °C", '#cdec34'],
        [19, "range", 25.7, 25.8, "25.7 to 25.8 °C", '#dfdf37'],
        [20, "range", 25.8, 26, "25.8 to 26 °C", '#eecf3a'],
        [21, "range", 26, 26.1, "26 to 26.1 °C", '#f8be39'],
        [22, "range", 26.1, 26.3, "26.1 to 26.3 °C", '#fdac34'],
        [23, "range", 26.3, 26.5, "26.3 to 26.5 °C", '#fe962b'],
        [24, "range", 26.5, 26.8, "26.5 to 26.8 °C", '#fb7e21'],
        [25, "range", 26.8, 27, "26.8 to 27 °C", '#f46617'],
        [26, "range", 27, 27.3, "27 to 27.3 °C", '#eb500e'],
        [27, "range", 27.3, 27.7, "27.3 to 27.7 °C", '#df3f08'],
        [28, "range", 27.7, 28.2, "27.7 to 28.2 °C", '#d02f05'],
        [29, "range", 28.2, 28.7, "28.2 to 28.7 °C", '#be2102'],
        [30, "range", 28.7, 29.5, "28.7 to 29.5 °C", '#a91601'],
        [31, "range", 29.5, 30.7, "29.5 to 30.7 °C", '#920b01'],
        [32, "range", 30.7, 39, "30.7 to 39 °C", '#7a0403']
    ]},
    // anomalia-de-temperatura-c-ix7yh49t
    'temperature_anomaly_monthly': {'unit': "°C", 'classes': [
        [1, "range", -4.5, -4.2, "-4.5 to -4.2 °C", '#00004c'],
        [2, "range", -4.2, -4, "-4.2 to -4 °C", '#000060'],
        [3, "range", -4, -3.7, "-4 to -3.7 °C", '#000077'],
        [4, "range", -3.7, -3.4, "-3.7 to -3.4 °C", '#00008d'],
        [5, "range", -3.4, -3.1, "-3.4 to -3.1 °C", '#0000a3'],
        [6, "range", -3.1, -2.9, "-3.1 to -2.9 °C", '#0000ba'],
        [7, "range", -2.9, -2.6, "-2.9 to -2.6 °C", '#0000d0'],
        [8, "range", -2.6, -2.3, "-2.6 to -2.3 °C", '#0000e6'],
        [9, "range", -2.3, -2, "-2.3 to -2 °C", '#0000fd'],
        [10, "range", -2, -1.8, "-2 to -1.8 °C", '#1d1dff'],
        [11, "range", -1.8, -1.5, "-1.8 to -1.5 °C", '#3d3dff'],
        [12, "range", -1.5, -1.2, "-1.5 to -1.2 °C", '#5d5dff'],
        [13, "range", -1.2, -1, "-1.2 to -1 °C", '#7d7dff'],
        [14, "range", -1, -0.7, "-1 to -0.7 °C", '#9d9dff'],
        [15, "range", -0.7, -0.4, "-0.7 to -0.4 °C", '#bdbdff'],
        [16, "range", -0.4, -0.1, "-0.4 to -0.1 °C", '#ddddff'],
        [17, "range", -0.1, 0.1, "-0.1 to 0.1 °C", '#fdfdff'],
        [18, "range", 0.1, 0.5, "0.1 to 0.5 °C", '#ffe1e1'],
        [19, "range", 0.5, 0.8, "0.5 to 0.8 °C", '#ffc1c1'],
        [20, "range", 0.8, 1.1, "0.8 to 1.1 °C", '#ffa1a1'],
        [21, "range", 1.1, 1.5, "1.1 to 1.5 °C", '#ff8181'],
        [22, "range", 1.5, 1.8, "1.5 to 1.8 °C", '#ff6161'],
        [23, "range", 1.8, 2.1, "1.8 to 2.1 °C", '#ff4141'],
        [24, "range", 2.1, 2.5, "2.1 to 2.5 °C", '#ff2121'],
        [25, "range", 2.5, 2.8, "2.5 to 2.8 °C", '#ff0101'],
        [26, "range", 2.8, 3.2, "2.8 to 3.2 °C", '#f00000'],
        [27, "range", 3.2, 3.5, "3.2 to 3.5 °C", '#e00000'],
        [28, "range", 3.5, 3.8, "3.5 to 3.8 °C", '#d00000'],
        [29, "range", 3.8, 4.2, "3.8 to 4.2 °C", '#c00000'],
        [30, "range", 4.2, 4.5, "4.2 to 4.5 °C", '#b00000'],
        [31, "range", 4.5, 4.8, "4.5 to 4.8 °C", '#a00000'],
        [32, "range", 4.8, 5.2, "4.8 to 5.2 °C", '#900000'],
        [33, "range", 5.2, 5.5, "5.2 to 5.5 °C", '#800000']
    ]},
    // temperatura-minima-mensal-do-ar-c-i7oal8uw
    'air_temperature_minimum_monthly': {'unit': "°C", 'classes': [
        [1, "range", -9, 6.4, "-9 to 6.4 °C", '#313695'],
        [2, "range", 6.4, 9.7, "6.4 to 9.7 °C", '#374A9F'],
        [3, "range", 9.7, 11.7, "9.7 to 11.7 °C", '#3E5EA8'],
        [4, "range", 11.7, 13.2, "11.7 to 13.2 °C", '#4471B2'],
        [5, "range", 13.2, 14.4, "13.2 to 14.4 °C", '#5183BB'],
        [6, "range", 14.4, 15.4, "14.4 to 15.4 °C", '#6095C4'],
        [7, "range", 15.4, 16.2, "15.4 to 16.2 °C", '#6EA6CE'],
        [8, "range", 16.2, 17, "16.2 to 17 °C", '#7FB6D6'],
        [9, "range", 17, 17.6, "17 to 17.6 °C", '#90C3DD'],
        [10, "range", 17.6, 18.1, "17.6 to 18.1 °C", '#A1D1E5'],
        [11, "range", 18.1, 18.6, "18.1 to 18.6 °C", '#B2DDEB'],
        [12, "range", 18.6, 19.1, "18.6 to 19.1 °C", '#C3E5F0'],
        [13, "range", 19.1, 19.5, "19.1 to 19.5 °C", '#D4EDF4'],
        [14, "range", 19.5, 19.8, "19.5 to 19.8 °C", '#E2F4F4'],
        [15, "range", 19.8, 20.1, "19.8 to 20.1 °C", '#ECF8E2'],
        [16, "range", 20.1, 20.3, "20.1 to 20.3 °C", '#F6FBD0'],
        [17, "range", 20.3, 20.5, "20.3 to 20.5 °C", '#FFFEBE'],
        [18, "range", 20.5, 20.7, "20.5 to 20.7 °C", '#FFF5AF'],
        [19, "range", 20.7, 20.9, "20.7 to 20.9 °C", '#FEEBA1'],
        [20, "range", 20.9, 21.1, "20.9 to 21.1 °C", '#FEE192'],
        [21, "range", 21.1, 21.2, "21.1 to 21.2 °C", '#FED283'],
        [22, "range", 21.2, 21.4, "21.2 to 21.4 °C", '#FDC374'],
        [23, "range", 21.4, 21.5, "21.4 to 21.5 °C", '#FDB366'],
        [24, "range", 21.5, 21.6, "21.5 to 21.6 °C", '#FBA05B'],
        [25, "range", 21.6, 21.8, "21.6 to 21.8 °C", '#F88C51'],
        [26, "range", 21.8, 21.9, "21.8 to 21.9 °C", '#F57748'],
        [27, "range", 21.9, 22, "21.9 to 22 °C", '#EF633F'],
        [28, "range", 22, 22.2, "22 to 22.2 °C", '#E65036'],
        [29, "range", 22.2, 22.4, "22.2 to 22.4 °C", '#DD3D2D'],
        [30, "range", 22.4, 22.5, "22.4 to 22.5 °C", '#D22B27'],
        [31, "range", 22.5, 22.8, "22.5 to 22.8 °C", '#C21C27'],
        [32, "range", 22.8, 23.2, "22.8 to 23.2 °C", '#B30D26'],
        [33, "range", 23.2, 29, "23.2 to 29 °C", '#A50026']
    ]},
    // temperatura-maxima-mensal-do-ar-c-f9b34f0d-6182-49c1-8df7-dcdc2aa983c8
    'air_temperature_maximum_monthly': {'unit': "°C", 'classes': [
        [1, "range", 14, 26.7, "14 to 26.7 °C", '#313695'],
        [2, "range", 26.7, 28.2, "26.7 to 28.2 °C", '#374a9f'],
        [3, "range", 28.2, 29, "28.2 to 29 °C", '#3e5ea8'],
        [4, "range", 29, 29.5, "29 to 29.5 °C", '#4471b2'],
        [5, "range", 29.5, 29.9, "29.5 to 29.9 °C", '#5183bb'],
        [6, "range", 29.9, 30.2, "29.9 to 30.2 °C", '#6095c4'],
        [7, "range", 30.2, 30.4, "30.2 to 30.4 °C", '#6ea6ce'],
        [8, "range", 30.4, 30.6, "30.4 to 30.6 °C", '#7fb6d6'],
        [9, "range", 30.6, 30.8, "30.6 to 30.8 °C", '#90c3dd'],
        [10, "range", 30.8, 31, "30.8 to 31 °C", '#a1d1e5'],
        [11, "range", 31, 31.2, "31 to 31.2 °C", '#b2ddeb'],
        [12, "range", 31.2, 31.3, "31.2 to 31.3 °C", '#c3e5f0'],
        [13, "range", 31.3, 31.5, "31.3 to 31.5 °C", '#d4edf4'],
        [14, "range", 31.5, 31.6, "31.5 to 31.6 °C", '#e2f4f4'],
        [15, "range", 31.6, 31.8, "31.6 to 31.8 °C", '#ecf8e2'],
        [16, "range", 31.8, 31.9, "31.8 to 31.9 °C", '#f6fbd0'],
        [17, "range", 31.9, 32.1, "31.9 to 32.1 °C", '#fffebe'],
        [18, "range", 32.1, 32.2, "32.1 to 32.2 °C", '#fff5af'],
        [19, "range", 32.2, 32.4, "32.2 to 32.4 °C", '#feeba1'],
        [20, "range", 32.4, 32.6, "32.4 to 32.6 °C", '#fee192'],
        [21, "range", 32.6, 32.8, "32.6 to 32.8 °C", '#fed283'],
        [22, "range", 32.8, 33, "32.8 to 33 °C", '#fdc374'],
        [23, "range", 33, 33.3, "33 to 33.3 °C", '#fdb366'],
        [24, "range", 33.3, 33.5, "33.3 to 33.5 °C", '#fba05b'],
        [25, "range", 33.5, 33.9, "33.5 to 33.9 °C", '#f88c51'],
        [26, "range", 33.9, 34.2, "33.9 to 34.2 °C", '#f57748'],
        [27, "range", 34.2, 34.6, "34.2 to 34.6 °C", '#ef633f'],
        [28, "range", 34.6, 35, "34.6 to 35 °C", '#e65036'],
        [29, "range", 35, 35.4, "35 to 35.4 °C", '#dd3d2d'],
        [30, "range", 35.4, 35.9, "35.4 to 35.9 °C", '#d22b27'],
        [31, "range", 35.9, 36.5, "35.9 to 36.5 °C", '#c21c27'],
        [32, "range", 36.5, 37.3, "36.5 to 37.3 °C", '#b30d26'],
        [33, "range", 37.3, 52, "37.3 to 52 °C", '#a50026']
    ]},
    // numero-mensal-de-dias-de-onda-de-calor-b73371fd-9526-45c3-8500-e6683e77b986
    'heatwave_days_monthly': {'unit': "days", 'classes': [
        [1, "value", 0, 0, "0 days", '#0796E9'],
        [2, "range", 0, 4, "0 to 4 days", '#4586B9'],
        [3, "range", 4, 8, "4 to 8 days", '#837589'],
        [4, "range", 8, 12, "8 to 12 days", '#C16459'],
        [5, "range", 12, 16, "12 to 16 days", '#DC5347'],
        [6, "range", 16, 19, "16 to 19 days", '#E64044'],
        [7, "range", 19, 23, "19 to 23 days", '#CE2B5F'],
        [8, "range", 23, 27, "23 to 27 days", '#B5177A'],
        [9, "range", 27, 31, "27 to 31 days", '#9D0295']
    ]},
    // temperature-rate-of-change-mqfsy9
    'air_temperature_trend_mean': {'unit': "°C/decade", 'classes': [
        [1, "range", -1, -0.01, "-1 to -0.01 °C/decade", '#7fb6d6'],
        [2, "range", -0.01, 0.01, "-0.01 to 0.01 °C/decade", '#ffffff'],
        [3, "range", 0.01, 0.05, "0.01 to 0.05 °C/decade", '#dddddd'],
        [4, "range", 0.05, 0.1, "0.05 to 0.1 °C/decade", '#e8e898'],
        [5, "range", 0.1, 0.15, "0.1 to 0.15 °C/decade", '#f2f252'],
        [6, "range", 0.15, 0.2, "0.15 to 0.2 °C/decade", '#fdfd0d'],
        [7, "range", 0.2, 0.25, "0.2 to 0.25 °C/decade", '#ffd100'],
        [8, "range", 0.25, 0.3, "0.25 to 0.3 °C/decade", '#ff9a00'],
        [9, "range", 0.3, 0.35, "0.3 to 0.35 °C/decade", '#ff6600'],
        [10, "range", 0.35, 0.4, "0.35 to 0.4 °C/decade", '#ff3200'],
        [11, "range", 0.4, 0.45, "0.4 to 0.45 °C/decade", '#fe0000'],
        [12, "range", 0.45, 0.5, "0.45 to 0.5 °C/decade", '#de0000'],
        [13, "range", 0.5, 0.55, "0.5 to 0.55 °C/decade", '#be0000'],
        [14, "range", 0.55, 0.6, "0.55 to 0.6 °C/decade", '#9e0000'],
        [15, "range", 0.6, 0.65, "0.6 to 0.65 °C/decade", '#7e0000'],
        [16, "range", 0.75, 0.9, "0.75 to 0.9 °C/decade", '#1e0000']
    ]},
    // temperature-rate-of-change-07np6v
    'air_temperature_trend_minimum': {'unit': "°C/decade", 'classes': [
        [1, "range", -1, -0.01, "-1 to -0.01 °C/decade", '#7fb6d6'],
        [2, "range", -0.01, 0.01, "-0.01 to 0.01 °C/decade", '#ffffff'],
        [3, "range", 0.01, 0.05, "0.01 to 0.05 °C/decade", '#dddddd'],
        [4, "range", 0.05, 0.1, "0.05 to 0.1 °C/decade", '#e8e898'],
        [5, "range", 0.1, 0.15, "0.1 to 0.15 °C/decade", '#f2f252'],
        [6, "range", 0.15, 0.2, "0.15 to 0.2 °C/decade", '#fdfd0d'],
        [7, "range", 0.2, 0.25, "0.2 to 0.25 °C/decade", '#ffd100'],
        [8, "range", 0.25, 0.3, "0.25 to 0.3 °C/decade", '#ff9a00'],
        [9, "range", 0.3, 0.35, "0.3 to 0.35 °C/decade", '#ff6600'],
        [10, "range", 0.35, 0.4, "0.35 to 0.4 °C/decade", '#ff3200'],
        [11, "range", 0.4, 0.45, "0.4 to 0.45 °C/decade", '#fe0000'],
        [12, "range", 0.45, 0.5, "0.45 to 0.5 °C/decade", '#de0000'],
        [13, "range", 0.5, 0.55, "0.5 to 0.55 °C/decade", '#be0000'],
        [14, "range", 0.55, 0.6, "0.55 to 0.6 °C/decade", '#9e0000'],
        [15, "range", 0.6, 0.65, "0.6 to 0.65 °C/decade", '#7e0000'],
        [16, "range", 0.75, 0.9, "0.75 to 0.9 °C/decade", '#1e0000']
    ]},
    // temperature-rate-of-change-1hl09k
    'air_temperature_trend_maximum': {'unit': "°C/decade", 'classes': [
        [1, "range", -1, -0.01, "-1 to -0.01 °C/decade", '#7fb6d6'],
        [2, "range", -0.01, 0.01, "-0.01 to 0.01 °C/decade", '#ffffff'],
        [3, "range", 0.01, 0.05, "0.01 to 0.05 °C/decade", '#dddddd'],
        [4, "range", 0.05, 0.1, "0.05 to 0.1 °C/decade", '#e8e898'],
        [5, "range", 0.1, 0.15, "0.1 to 0.15 °C/decade", '#f2f252'],
        [6, "range", 0.15, 0.2, "0.15 to 0.2 °C/decade", '#fdfd0d'],
        [7, "range", 0.2, 0.25, "0.2 to 0.25 °C/decade", '#ffd100'],
        [8, "range", 0.25, 0.3, "0.25 to 0.3 °C/decade", '#ff9a00'],
        [9, "range", 0.3, 0.35, "0.3 to 0.35 °C/decade", '#ff6600'],
        [10, "range", 0.35, 0.4, "0.35 to 0.4 °C/decade", '#ff3200'],
        [11, "range", 0.4, 0.45, "0.4 to 0.45 °C/decade", '#fe0000'],
        [12, "range", 0.45, 0.5, "0.45 to 0.5 °C/decade", '#de0000'],
        [13, "range", 0.5, 0.55, "0.5 to 0.55 °C/decade", '#be0000'],
        [14, "range", 0.55, 0.6, "0.55 to 0.6 °C/decade", '#9e0000'],
        [15, "range", 0.6, 0.65, "0.6 to 0.65 °C/decade", '#7e0000'],
        [16, "range", 0.75, 0.9, "0.75 to 0.9 °C/decade", '#1e0000']
    ]},
    // annual-precipitation-rw7fup
    'precipitation': {'unit': "mm", 'classes': [
        [1, "range", 42, 592, "42 to 592 mm", '#800000'],
        [2, "range", 592, 743, "592 to 743 mm", '#A40000'],
        [3, "range", 743, 873, "743 to 873 mm", '#C80000'],
        [4, "range", 873, 987, "873 to 987 mm", '#ED0400'],
        [5, "range", 987, 1085, "987 to 1085 mm", '#FF2200'],
        [6, "range", 1085, 1170, "1085 to 1170 mm", '#FF3F00'],
        [7, "range", 1170, 1241, "1170 to 1241 mm", '#FF5D00'],
        [8, "range", 1241, 1302, "1241 to 1302 mm", '#FF7A00'],
        [9, "range", 1302, 1356, "1302 to 1356 mm", '#FF9800'],
        [10, "range", 1356, 1406, "1356 to 1406 mm", '#FFB600'],
        [11, "range", 1406, 1454, "1406 to 1454 mm", '#FFD300'],
        [12, "range", 1454, 1503, "1454 to 1503 mm", '#FBF100'],
        [13, "range", 1503, 1552, "1503 to 1552 mm", '#E1FF16'],
        [14, "range", 1552, 1601, "1552 to 1601 mm", '#C7FF30'],
        [15, "range", 1601, 1652, "1601 to 1652 mm", '#ADFF49'],
        [16, "range", 1652, 1704, "1652 to 1704 mm", '#94FF63'],
        [17, "range", 1704, 1758, "1704 to 1758 mm", '#7AFF7D'],
        [18, "range", 1758, 1813, "1758 to 1813 mm", '#60FF97'],
        [19, "range", 1813, 1870, "1813 to 1870 mm", '#46FFB1'],
        [20, "range", 1870, 1928, "1870 to 1928 mm", '#2CFFCA'],
        [21, "range", 1928, 1987, "1928 to 1987 mm", '#13FCE4'],
        [22, "range", 1987, 2049, "1987 to 2049 mm", '#00DCFE'],
        [23, "range", 2049, 2113, "2049 to 2113 mm", '#00BCFF'],
        [24, "range", 2113, 2184, "2113 to 2184 mm", '#009CFF'],
        [25, "range", 2184, 2264, "2184 to 2264 mm", '#007DFF'],
        [26, "range", 2264, 2352, "2264 to 2352 mm", '#005DFF'],
        [27, "range", 2352, 2448, "2352 to 2448 mm", '#003DFF'],
        [28, "range", 2448, 2553, "2448 to 2553 mm", '#001DFF'],
        [29, "range", 2553, 2675, "2553 to 2675 mm", '#0000FF'],
        [30, "range", 2675, 2831, "2675 to 2831 mm", '#0000E8'],
        [31, "range", 2831, 3081, "2831 to 3081 mm", '#0000C4'],
        [32, "range", 3081, 7807, "3081 to 7807 mm", '#00009F'],
        [33, "range", 7807, 9250, "7807 to 9250 mm", '#000080']
    ]},
    // precipitation-anomaly-a8phy6
    'precipitation_anomaly': {'unit': "mm", 'classes': [
        [1, "range", -10000, -1000, "less than -1000 mm", '#8B0000'],
        [2, "range", -1000, -920, "-1000 to -920 mm", '#A10000'],
        [3, "range", -920, -840, "-920 to -840 mm", '#B70000'],
        [5, "range", -840, -760, "-840 to -760 mm", '#E20000'],
        [6, "range", -760, -680, "-760 to -680 mm", '#F80000'],
        [7, "range", -680, -600, "-680 to -600 mm", '#FF1500'],
        [8, "range", -600, -520, "-600 to -520 mm", '#FF3400'],
        [10, "range", -520, -440, "-520 to -440 mm", '#FF7300'],
        [11, "range", -440, -360, "-440 to -360 mm", '#FF9200'],
        [12, "range", -360, -280, "-360 to -280 mm", '#FFAB12'],
        [13, "range", -280, -200, "-280 to -200 mm", '#FFBC42'],
        [15, "range", -200, -120, "-200 to -120 mm", '#FFDEA2'],
        [16, "range", -120, -40, "-120 to -40 mm", '#FFEFD2'],
        [17, "range", -40, 40, "-40 to 40 mm", '#FEFFFF'],
        [18, "range", 40, 120, "40 to 120 mm", '#EFF7FA'],
        [19, "range", 120, 200, "120 to 200 mm", '#DFF0F5'],
        [21, "range", 200, 280, "200 to 280 mm", '#C0E1EC'],
        [22, "range", 280, 360, "280 to 360 mm", '#B1DAE7'],
        [23, "range", 360, 440, "360 to 440 mm", '#99CEEA'],
        [24, "range", 440, 520, "440 to 520 mm", '#7EC0EE'],
        [26, "range", 520, 600, "520 to 600 mm", '#48A5F8'],
        [27, "range", 600, 680, "600 to 680 mm", '#2D98FC'],
        [28, "range", 680, 760, "680 to 760 mm", '#1c84f5'],
        [29, "range", 760, 840, "760 to 840 mm", '#1669E0'],
        [31, "range", 840, 920, "840 to 920 mm", '#0B33B4'],
        [32, "range", 920, 1000, "920 to 1000 mm", '#05189e'],
        [33, "range", 1000, 10000, "more than 1000 mm", '#00008b']
    ]},
    // annual-number-of-days-without-rain-lsxawv
    'rain_free_days': {'unit': "days", 'classes': [
        [1, "range", -1, 10, "-1 to 10 days", '#4169E1'],
        [2, "range", 10, 20, "10 to 20 days", '#4A76E4'],
        [3, "range", 20, 30, "20 to 30 days", '#5382E7'],
        [4, "range", 30, 40, "30 to 40 days", '#5B8FEA'],
        [5, "range", 40, 50, "40 to 50 days", '#649CEE'],
        [6, "range", 50, 60, "50 to 60 days", '#6DA8F1'],
        [7, "range", 60, 70, "60 to 70 days", '#76B5F4'],
        [8, "range", 70, 80, "70 to 80 days", '#7EC2F7'],
        [9, "range", 80, 90, "80 to 90 days", '#87CEFA'],
        [10, "range", 90, 100, "90 to 100 days", '#95D1EC'],
        [11, "range", 100, 110, "100 to 110 days", '#A2D4DE'],
        [12, "range", 110, 120, "110 to 120 days", '#AFD7D0'],
        [13, "range", 120, 130, "120 to 130 days", '#BCDAC2'],
        [14, "range", 130, 140, "130 to 140 days", '#C9DDB5'],
        [15, "range", 140, 150, "140 to 150 days", '#D6E0A7'],
        [16, "range", 150, 160, "150 to 160 days", '#E4E399'],
        [17, "range", 160, 170, "160 to 170 days", '#F0E58B'],
        [18, "range", 170, 180, "170 to 180 days", '#EBD982'],
        [19, "range", 180, 190, "180 to 190 days", '#E7CD78'],
        [20, "range", 190, 200, "190 to 200 days", '#E3C16E'],
        [21, "range", 200, 210, "200 to 210 days", '#DEB565'],
        [22, "range", 210, 220, "210 to 220 days", '#DAA85B'],
        [23, "range", 220, 230, "220 to 230 days", '#D59C51'],
        [24, "range", 230, 240, "230 to 240 days", '#D19048'],
        [25, "range", 240, 250, "240 to 250 days", '#CC843E'],
        [26, "range", 250, 260, "250 to 260 days", '#C47C39'],
        [27, "range", 260, 270, "260 to 270 days", '#BC7433'],
        [28, "range", 270, 280, "270 to 280 days", '#B36C2E'],
        [29, "range", 280, 290, "280 to 290 days", '#AB6428'],
        [30, "range", 290, 300, "290 to 300 days", '#A35C23'],
        [31, "range", 300, 310, "300 to 310 days", '#9B541D'],
        [32, "range", 310, 320, "310 to 320 days", '#924C18'],
        [33, "range", 320, 366, "320 to 366 days", '#8B4513']
    ]},
    // numero-anual-de-dias-com-chuva-persistente-p676e3
    'persistent_rain': {'unit': "days", 'classes': [
        [1, "range", -1, 0.9, "-1 to 0.9 days", '#F0F921'],
        [2, "range", 1, 1.9, "1 to 1.9 days", '#F5EB27'],
        [3, "range", 2, 2.9, "2 to 2.9 days", '#F9DD25'],
        [4, "range", 3, 3.9, "3 to 3.9 days", '#FCD025'],
        [5, "range", 4, 4.9, "4 to 4.9 days", '#FDC328'],
        [6, "range", 5, 5.9, "5 to 5.9 days", '#FEB72D'],
        [7, "range", 6, 6.9, "6 to 6.9 days", '#FDAB33'],
        [8, "range", 7, 7.9, "7 to 7.9 days", '#FB9F3A'],
        [9, "range", 8, 8.9, "8 to 8.9 days", '#F89441'],
        [10, "range", 9, 9.9, "9 to 9.9 days", '#F48948'],
        [11, "range", 10, 10.9, "10 to 10.9 days", '#F07F4F'],
        [12, "range", 11, 11.9, "11 to 11.9 days", '#EB7556'],
        [13, "range", 12, 12.9, "12 to 12.9 days", '#E56B5D'],
        [14, "range", 13, 13.9, "13 to 13.9 days", '#DF6263'],
        [15, "range", 14, 14.9, "14 to 14.9 days", '#D9586A'],
        [16, "range", 15, 15.9, "15 to 15.9 days", '#D24F71'],
        [17, "range", 16, 16.9, "16 to 16.9 days", '#CB4679'],
        [18, "range", 17, 17.9, "17 to 17.9 days", '#C33D80'],
        [19, "range", 18, 18.9, "18 to 18.9 days", '#BB3488'],
        [20, "range", 19, 19.9, "19 to 19.9 days", '#B22B8F'],
        [21, "range", 20, 20.9, "20 to 20.9 days", '#A82296'],
        [22, "range", 21, 21.9, "21 to 21.9 days", '#9E199D'],
        [23, "range", 22, 22.9, "22 to 22.9 days", '#9410A2'],
        [24, "range", 23, 23.9, "23 to 23.9 days", '#8808A6'],
        [25, "range", 24, 24.9, "24 to 24.9 days", '#7D03A8'],
        [26, "range", 25, 25.9, "25 to 25.9 days", '#7100A8'],
        [27, "range", 26, 26.9, "26 to 26.9 days", '#6400A7'],
        [28, "range", 27, 27.9, "27 to 27.9 days", '#5801A4'],
        [29, "range", 28, 28.9, "28 to 28.9 days", '#4B03A1'],
        [30, "range", 29, 29.9, "29 to 29.9 days", '#3E049C'],
        [31, "range", 28, 60.9, "28 to 60.9 days", '#2F0596'],
        [32, "range", 61, 90.9, "61 to 90.9 days", '#20068F'],
        [33, "range", 91, 366, "91 to 366 days", '#0D0887']
    ]},
    // precipitacao-mensal-hk3i79og
    'precipitation_monthly': {'unit': "mm", 'classes': [
        [1, "range", -1, 0.7, "-1 to 0.7 mm", '#800000'],
        [2, "range", 0.7, 2.2, "0.7 to 2.2 mm", '#a40000'],
        [3, "range", 2.2, 6.3, "2.2 to 6.3 mm", '#c80000'],
        [4, "range", 6.3, 12, "6.3 to 12 mm", '#ed0400'],
        [5, "range", 12, 18, "12 to 18 mm", '#ff2200'],
        [6, "range", 18, 26, "18 to 26 mm", '#ff3f00'],
        [7, "range", 26, 34, "26 to 34 mm", '#ff5d00'],
        [8, "range", 34, 42, "34 to 42 mm", '#ff7a00'],
        [9, "range", 42, 51, "42 to 51 mm", '#ff9800'],
        [10, "range", 51, 61, "51 to 61 mm", '#ffb600'],
        [11, "range", 61, 71, "61 to 71 mm", '#ffd300'],
        [12, "range", 71, 81, "71 to 81 mm", '#fbf100'],
        [13, "range", 81, 91, "81 to 91 mm", '#e1ff16'],
        [14, "range", 91, 102, "91 to 102 mm", '#c7ff30'],
        [15, "range", 102, 120, "102 to 120 mm", '#adff49'],
        [16, "range", 113, 124, "113 to 124 mm", '#94ff63'],
        [17, "range", 124, 135, "124 to 135 mm", '#7aff7d'],
        [18, "range", 135, 147, "135 to 147 mm", '#60ff97'],
        [19, "range", 147, 158, "147 to 158 mm", '#46ffb1'],
        [20, "range", 158, 171, "158 to 171 mm", '#2cffca'],
        [21, "range", 171, 184, "171 to 184 mm", '#13fce4'],
        [22, "range", 184, 197, "184 to 197 mm", '#00dcfe'],
        [23, "range", 197, 211, "197 to 211 mm", '#00bcff'],
        [24, "range", 211, 225, "211 to 225 mm", '#009cff'],
        [25, "range", 225, 241, "225 to 241 mm", '#007dff'],
        [26, "range", 241, 258, "241 to 258 mm", '#005dff'],
        [27, "range", 258, 276, "258 to 276 mm", '#003dff'],
        [28, "range", 276, 297, "276 to 297 mm", '#001dff'],
        [29, "range", 297, 322, "297 to 322 mm", '#0000ff'],
        [30, "range", 322, 355, "322 to 355 mm", '#0000e8'],
        [31, "range", 355, 405, "355 to 405 mm", '#0000c4'],
        [32, "range", 405, 1427, "405 to 1427 mm", '#00009f'],
        [33, "range", 1427, 1700, "1427 to 1700 mm", '#000080']
    ]},
    // anomalia-de-precipitacao-fjvqu0gf
    'precipitation_anomaly_monthly': {'unit': "mm", 'classes': [
        [1, "range", -10000, -100, "less than -100 mm", '#8B0000'],
        [2, "range", -100, -94, "-100 to -94 mm", '#A10000'],
        [3, "range", -94, -87, "-94 to -87 mm", '#B70000'],
        [4, "range", -87, -81, "-87 to -81 mm", '#CD0000'],
        [5, "range", -81, -74, "-81 to -74 mm", '#E20000'],
        [6, "range", -74, -68, "-74 to -68 mm", '#F80000'],
        [7, "range", -68, -61, "-68 to -61 mm", '#FF1500'],
        [8, "range", -61, -55, "-61 to -55 mm", '#FF3400'],
        [9, "range", -55, -48, "-55 to -48 mm", '#FF5300'],
        [10, "range", -48, -42, "-48 to -42 mm", '#FF7300'],
        [11, "range", -42, -35, "-42 to -35 mm", '#FF9200'],
        [12, "range", -35, -29, "-35 to -29 mm", '#FFAB12'],
        [13, "range", -29, -23, "-29 to -23 mm", '#FFBC42'],
        [14, "range", -23, -16, "-23 to -16 mm", '#FFCD72'],
        [15, "range", -16, -10, "-16 to -10 mm", '#FFDEA2'],
        [16, "range", -10, -3, "-10 to -3 mm", '#FFEFD2'],
        [17, "range", -3, 3, "-3 to 3 mm", '#FEFFFF'],
        [18, "range", 3, 10, "3 to 10 mm", '#EFF7FA'],
        [19, "range", 10, 16, "10 to 16 mm", '#DFF0F5'],
        [20, "range", 16, 23, "16 to 23 mm", '#D0E9F1'],
        [21, "range", 23, 29, "23 to 29 mm", '#C0E1EC'],
        [22, "range", 29, 35, "29 to 35 mm", '#B1DAE7'],
        [23, "range", 35, 42, "35 to 42 mm", '#99CEEA'],
        [24, "range", 42, 48, "42 to 48 mm", '#7EC0EE'],
        [25, "range", 48, 55, "48 to 55 mm", '#63B3F3'],
        [26, "range", 55, 61, "55 to 61 mm", '#48A5F8'],
        [27, "range", 61, 68, "61 to 68 mm", '#2D98FC'],
        [28, "range", 68, 74, "68 to 74 mm", '#1c84f5'],
        [29, "range", 74, 81, "74 to 81 mm", '#1669E0'],
        [30, "range", 81, 87, "81 to 87 mm", '#104ECA'],
        [31, "range", 87, 94, "87 to 94 mm", '#0B33B4'],
        [32, "range", 94, 100, "94 to 100 mm", '#05189e'],
        [33, "range", 100, 10000, "more than 100 mm", '#00008b']
    ]},
    // numero-mensal-de-dias-sem-chuva-vwphbm72
    'rain_free_days_monthly': {'unit': "days", 'classes': [
        [1, "range", -0.5, 0.5, "-0.5 to 0.5 days", '#4169e1'],
        [2, "range", 0.5, 1.5, "0.5 to 1.5 days", '#4a76e4'],
        [3, "range", 1.5, 2.5, "1.5 to 2.5 days", '#5382e7'],
        [4, "range", 2.5, 3.5, "2.5 to 3.5 days", '#5b8fea'],
        [5, "range", 3.5, 4.5, "3.5 to 4.5 days", '#649cee'],
        [6, "range", 4.5, 5.5, "4.5 to 5.5 days", '#6da8f1'],
        [7, "range", 5.5, 6.5, "5.5 to 6.5 days", '#76b5f4'],
        [8, "range", 6.5, 7.5, "6.5 to 7.5 days", '#7ec2f7'],
        [9, "range", 7.5, 8.5, "7.5 to 8.5 days", '#87cefa'],
        [10, "range", 8.5, 9.5, "8.5 to 9.5 days", '#95d1ec'],
        [11, "range", 9.5, 10.5, "9.5 to 10.5 days", '#a2d4de'],
        [12, "range", 10.5, 11.5, "10.5 to 11.5 days", '#afd7d0'],
        [13, "range", 11.5, 12.5, "11.5 to 12.5 days", '#bcdac2'],
        [14, "range", 12.5, 13.5, "12.5 to 13.5 days", '#c9ddb5'],
        [15, "range", 13.5, 14.5, "13.5 to 14.5 days", '#d6e0a7'],
        [16, "range", 14.5, 15.5, "14.5 to 15.5 days", '#e4e399'],
        [17, "range", 15.5, 16.5, "15.5 to 16.5 days", '#f0e58b'],
        [18, "range", 16.5, 17.5, "16.5 to 17.5 days", '#ebd982'],
        [19, "range", 17.5, 18.5, "17.5 to 18.5 days", '#e7cd78'],
        [20, "range", 18.5, 19.5, "18.5 to 19.5 days", '#e3c16e'],
        [21, "range", 19.5, 20.5, "19.5 to 20.5 days", '#deb565'],
        [22, "range", 20.5, 21.5, "20.5 to 21.5 days", '#daa85b'],
        [23, "range", 21.5, 22.5, "21.5 to 22.5 days", '#d59c51'],
        [24, "range", 22.5, 23.5, "22.5 to 23.5 days", '#d19048'],
        [25, "range", 23.5, 24.5, "23.5 to 24.5 days", '#cc843e'],
        [26, "range", 24.5, 25.5, "24.5 to 25.5 days", '#c47c39'],
        [27, "range", 25.5, 26.5, "25.5 to 26.5 days", '#bc7433'],
        [28, "range", 26.5, 27.5, "26.5 to 27.5 days", '#b36c2e'],
        [29, "range", 27.5, 28.5, "27.5 to 28.5 days", '#ab6428'],
        [30, "range", 28.5, 29.5, "28.5 to 29.5 days", '#a35c23'],
        [31, "range", 29.5, 30.5, "29.5 to 30.5 days", '#9b541d'],
        [32, "range", 30.5, 31.5, "30.5 to 31.5 days", '#924c18']
    ]},
    // numero-mensal-de-dias-com-chuva-persistente-x8263mg3
    'persistent_rain_monthly': {'unit': "days", 'classes': [
        [1, "range", -0.5, 0.5, "-0.5 to 0.5 days", '#F2D43C'],
        [2, "range", 0.5, 1.5, "0.5 to 1.5 days", '#F1DD67'],
        [3, "range", 1.5, 2.5, "1.5 to 2.5 days", '#EFE58C'],
        [4, "range", 2.5, 3.5, "2.5 to 3.5 days", '#E8E494'],
        [5, "range", 3.5, 4.5, "3.5 to 4.5 days", '#E1E29C'],
        [6, "range", 4.5, 5.5, "4.5 to 5.5 days", '#DAE1A3'],
        [7, "range", 5.5, 6.5, "5.5 to 6.5 days", '#D2DFAB'],
        [8, "range", 6.5, 7.5, "6.5 to 7.5 days", '#CBDDB3'],
        [9, "range", 7.5, 8.5, "7.5 to 8.5 days", '#C4DCBA'],
        [10, "range", 8.5, 9.5, "8.5 to 9.5 days", '#BDDAC1'],
        [11, "range", 9.5, 10.5, "9.5 to 10.5 days", '#B6D9C9'],
        [12, "range", 10.5, 11.5, "10.5 to 11.5 days", '#AFD7D0'],
        [13, "range", 11.5, 12.5, "11.5 to 12.5 days", '#A7D5D8'],
        [14, "range", 12.5, 13.5, "12.5 to 13.5 days", '#A0D4E0'],
        [15, "range", 13.5, 14.5, "13.5 to 14.5 days", '#99D2E7'],
        [16, "range", 14.5, 15.5, "14.5 to 15.5 days", '#92D0EF'],
        [17, "range", 15.5, 16.5, "15.5 to 16.5 days", '#8ACFF7'],
        [18, "range", 16.5, 17.5, "16.5 to 17.5 days", '#84CAF9'],
        [19, "range", 17.5, 18.5, "17.5 to 18.5 days", '#7FC4F7'],
        [20, "range", 18.5, 19.5, "18.5 to 19.5 days", '#7BBDF6'],
        [21, "range", 19.5, 20.5, "19.5 to 20.5 days", '#76B5F4'],
        [22, "range", 20.5, 21.5, "20.5 to 21.5 days", '#71AEF2'],
        [23, "range", 21.5, 22.5, "21.5 to 22.5 days", '#6CA7F1'],
        [24, "range", 22.5, 23.5, "22.5 to 23.5 days", '#67A1EF'],
        [25, "range", 23.5, 24.5, "23.5 to 24.5 days", '#639AED'],
        [26, "range", 24.5, 25.5, "24.5 to 25.5 days", '#5E93EB'],
        [27, "range", 25.5, 26.5, "25.5 to 26.5 days", '#598CE9'],
        [28, "range", 26.5, 27.5, "26.5 to 27.5 days", '#5585E8'],
        [29, "range", 27.5, 28.5, "27.5 to 28.5 days", '#507EE6'],
        [30, "range", 28.5, 29.5, "28.5 to 29.5 days", '#4B77E4'],
        [31, "range", 29.5, 30.5, "29.5 to 30.5 days", '#4670E3'],
        [32, "range", 30.5, 31.5, "30.5 to 31.5 days", '#4169E1']
    ]},
    // annual-fine-particulate-matter-pm2-5-9uj0g6
    'pm2p5': {'unit': "µg/m³", 'classes': [
        [1, "range", 3, 3.4, "3 to 3.4 µg/m³", '#FFFFFF'],
        [2, "range", 3.4, 3.8, "3.4 to 3.8 µg/m³", '#FFFFDF'],
        [3, "range", 3.8, 4.3, "3.8 to 4.3 µg/m³", '#FFFFC0'],
        [4, "range", 4.3, 4.8, "4.3 to 4.8 µg/m³", '#FFFFA0'],
        [5, "range", 4.8, 5.4, "4.8 to 5.4 µg/m³", '#FFFF81'],
        [6, "range", 5.4, 6.1, "5.4 to 6.1 µg/m³", '#FFFF61'],
        [7, "range", 6.1, 6.9, "6.1 to 6.9 µg/m³", '#FFFF42'],
        [8, "range", 6.9, 7.7, "6.9 to 7.7 µg/m³", '#FFFF22'],
        [9, "range", 7.7, 8.7, "7.7 to 8.7 µg/m³", '#FFFF03'],
        [10, "range", 8.7, 9.8, "8.7 to 9.8 µg/m³", '#FFEC00'],
        [11, "range", 9.8, 11, "9.8 to 11 µg/m³", '#FFD700'],
        [12, "range", 11, 12, "11 to 12 µg/m³", '#FFC200'],
        [13, "range", 12, 14, "12 to 14 µg/m³", '#FFAD00'],
        [14, "range", 14, 16, "14 to 16 µg/m³", '#FF9800'],
        [15, "range", 16, 18, "16 to 18 µg/m³", '#FF8300'],
        [16, "range", 18, 20, "18 to 20 µg/m³", '#FF6E00'],
        [17, "range", 20, 22, "20 to 22 µg/m³", '#FF5900'],
        [18, "range", 22, 25, "22 to 25 µg/m³", '#FF4400'],
        [19, "range", 25, 28, "25 to 28 µg/m³", '#FF2F00'],
        [20, "range", 28, 32, "28 to 32 µg/m³", '#FF1A00'],
        [21, "range", 32, 36, "32 to 36 µg/m³", '#FF0500'],
        [22, "range", 36, 41, "36 to 41 µg/m³", '#EF0000'],
        [23, "range", 41, 46, "41 to 46 µg/m³", '#DA0000'],
        [24, "range", 46, 52, "46 to 52 µg/m³", '#C50000'],
        [25, "range", 52, 58, "52 to 58 µg/m³", '#B00000'],
        [26, "range", 58, 65, "58 to 65 µg/m³", '#9B0000'],
        [27, "range", 65, 74, "65 to 74 µg/m³", '#860000'],
        [28, "range", 74, 83, "74 to 83 µg/m³", '#710000'],
        [29, "range", 83, 93, "83 to 93 µg/m³", '#5C0000'],
        [30, "range", 93, 105, "93 to 105 µg/m³", '#470000'],
        [31, "range", 105, 118, "105 to 118 µg/m³", '#320000'],
        [32, "range", 118, 133, "118 to 133 µg/m³", '#1D0000'],
        [33, "range", 133, 150, "133 to 150 µg/m³", '#0B0000']
    ]},
    // annual-inhalable-particulate-matter-pm10-5z2fgz
    'pm10': {'unit': "µg/m³", 'classes': [
        [1, "range", 4.8, 5.4, "4.8 to 5.4 µg/m³", '#FFFFFF'],
        [2, "range", 5.4, 6, "5.4 to 6 µg/m³", '#FFFFDF'],
        [3, "range", 6, 6.8, "6 to 6.8 µg/m³", '#FFFFC0'],
        [4, "range", 6.8, 7.6, "6.8 to 7.6 µg/m³", '#FFFFA0'],
        [5, "range", 7.6, 8.5, "7.6 to 8.5 µg/m³", '#FFFF81'],
        [6, "range", 8.5, 9.5, "8.5 to 9.5 µg/m³", '#FFFF61'],
        [7, "range", 9.5, 11, "9.5 to 11 µg/m³", '#FFFF42'],
        [8, "range", 11, 12, "11 to 12 µg/m³", '#FFFF22'],
        [9, "range", 12, 13, "12 to 13 µg/m³", '#FFFF03'],
        [10, "range", 13, 15, "13 to 15 µg/m³", '#FFEC00'],
        [11, "range", 15, 17, "15 to 17 µg/m³", '#FFD700'],
        [12, "range", 17, 19, "17 to 19 µg/m³", '#FFC200'],
        [13, "range", 19, 21, "19 to 21 µg/m³", '#FFAD00'],
        [14, "range", 21, 24, "21 to 24 µg/m³", '#FF9800'],
        [15, "range", 24, 26, "24 to 26 µg/m³", '#FF8300'],
        [16, "range", 26, 30, "26 to 30 µg/m³", '#FF6E00'],
        [17, "range", 30, 33, "30 to 33 µg/m³", '#FF5900'],
        [18, "range", 33, 37, "33 to 37 µg/m³", '#FF4400'],
        [19, "range", 37, 42, "37 to 42 µg/m³", '#FF2F00'],
        [20, "range", 42, 47, "42 to 47 µg/m³", '#FF1A00'],
        [21, "range", 47, 52, "47 to 52 µg/m³", '#FF0500'],
        [22, "range", 52, 59, "52 to 59 µg/m³", '#EF0000'],
        [23, "range", 59, 66, "59 to 66 µg/m³", '#DA0000'],
        [24, "range", 66, 74, "66 to 74 µg/m³", '#C50000'],
        [25, "range", 74, 82, "74 to 82 µg/m³", '#B00000'],
        [26, "range", 82, 92, "82 to 92 µg/m³", '#9B0000'],
        [27, "range", 92, 104, "92 to 104 µg/m³", '#860000'],
        [28, "range", 104, 116, "104 to 116 µg/m³", '#710000'],
        [29, "range", 116, 130, "116 to 130 µg/m³", '#5C0000'],
        [30, "range", 130, 146, "130 to 146 µg/m³", '#470000'],
        [31, "range", 146, 163, "146 to 163 µg/m³", '#320000'],
        [32, "range", 163, 183, "163 to 183 µg/m³", '#1D0000'],
        [33, "range", 183, 205, "183 to 205 µg/m³", '#0B0000']
    ]},
    // material-particulado-fino-mensal-mp-2-5-k5ztty0e
    'pm2p5_monthly': {'unit': "µg/m³", 'classes': [
        [1, "range", 1, 1.2, "1 to 1.2 µg/m³", '#ffffff'],
        [2, "range", 1.2, 1.5, "1.2 to 1.5 µg/m³", '#ffffdf'],
        [3, "range", 1.5, 1.8, "1.5 to 1.8 µg/m³", '#ffffc0'],
        [4, "range", 1.8, 2.2, "1.8 to 2.2 µg/m³", '#ffffa0'],
        [5, "range", 2.2, 2.7, "2.2 to 2.7 µg/m³", '#ffff81'],
        [6, "range", 2.7, 3.4, "2.7 to 3.4 µg/m³", '#ffff61'],
        [7, "range", 3.4, 4.1, "3.4 to 4.1 µg/m³", '#ffff42'],
        [8, "range", 4.1, 5, "4.1 to 5 µg/m³", '#ffff22'],
        [9, "range", 5, 6.1, "5 to 6.1 µg/m³", '#ffff03'],
        [10, "range", 6.1, 7.5, "6.1 to 7.5 µg/m³", '#ffec00'],
        [11, "range", 7.5, 9.2, "7.5 to 9.2 µg/m³", '#ffd700'],
        [12, "range", 9.2, 11, "9.2 to 11 µg/m³", '#ffc200'],
        [13, "range", 11, 14, "11 to 14 µg/m³", '#ffad00'],
        [14, "range", 14, 17, "14 to 17 µg/m³", '#ff9800'],
        [15, "range", 17, 21, "17 to 21 µg/m³", '#ff8300'],
        [16, "range", 21, 25, "21 to 25 µg/m³", '#ff6e00'],
        [17, "range", 25, 31, "25 to 31 µg/m³", '#ff5900'],
        [18, "range", 31, 38, "31 to 38 µg/m³", '#ff4400'],
        [19, "range", 38, 46, "38 to 46 µg/m³", '#ff2f00'],
        [20, "range", 46, 56, "46 to 56 µg/m³", '#ff1a00'],
        [21, "range", 56, 69, "56 to 69 µg/m³", '#ff0500'],
        [22, "range", 69, 84, "69 to 84 µg/m³", '#ef0000'],
        [23, "range", 84, 103, "84 to 103 µg/m³", '#da0000'],
        [24, "range", 103, 126, "103 to 126 µg/m³", '#c50000'],
        [25, "range", 126, 154, "126 to 154 µg/m³", '#b00000'],
        [26, "range", 154, 189, "154 to 189 µg/m³", '#9b0000'],
        [27, "range", 189, 231, "189 to 231 µg/m³", '#860000'],
        [28, "range", 231, 283, "231 to 283 µg/m³", '#710000'],
        [29, "range", 283, 346, "283 to 346 µg/m³", '#5c0000'],
        [30, "range", 346, 423, "346 to 423 µg/m³", '#470000'],
        [31, "range", 423, 518, "423 to 518 µg/m³", '#320000'],
        [32, "range", 518, 634, "518 to 634 µg/m³", '#1d0000'],
        [33, "range", 634, 775, "634 to 775 µg/m³", '#0b0000']
    ]},
    // material-particulado-inalavel-mensal-mp-10-ty8lildm
    'pm10_monthly': {'unit': "µg/m³", 'classes': [
        [1, "range", 1, 1.2, "1 to 1.2 µg/m³", '#ffffff'],
        [2, "range", 1.2, 1.5, "1.2 to 1.5 µg/m³", '#ffffdf'],
        [3, "range", 1.5, 1.9, "1.5 to 1.9 µg/m³", '#ffffc0'],
        [4, "range", 1.9, 2.3, "1.9 to 2.3 µg/m³", '#ffffa0'],
        [5, "range", 2.3, 2.9, "2.3 to 2.9 µg/m³", '#ffff81'],
        [6, "range", 2.9, 3.6, "2.9 to 3.6 µg/m³", '#ffff61'],
        [7, "range", 3.6, 4.4, "3.6 to 4.4 µg/m³", '#ffff42'],
        [8, "range", 4.4, 5.5, "4.4 to 5.5 µg/m³", '#ffff22'],
        [9, "range", 5.5, 6.8, "5.5 to 6.8 µg/m³", '#ffff03'],
        [10, "range", 6.8, 8.3, "6.8 to 8.3 µg/m³", '#ffec00'],
        [11, "range", 8.3, 10, "8.3 to 10 µg/m³", '#ffd700'],
        [12, "range", 10, 13, "10 to 13 µg/m³", '#ffc200'],
        [13, "range", 13, 16, "13 to 16 µg/m³", '#ffad00'],
        [14, "range", 16, 20, "16 to 20 µg/m³", '#ff9800'],
        [15, "range", 20, 24, "20 to 24 µg/m³", '#ff8300'],
        [16, "range", 24, 30, "24 to 30 µg/m³", '#ff6e00'],
        [17, "range", 30, 37, "30 to 37 µg/m³", '#ff5900'],
        [18, "range", 37, 46, "37 to 46 µg/m³", '#ff4400'],
        [19, "range", 46, 56, "46 to 56 µg/m³", '#ff2f00'],
        [20, "range", 56, 70, "56 to 70 µg/m³", '#ff1a00'],
        [21, "range", 70, 86, "70 to 86 µg/m³", '#ff0500'],
        [22, "range", 86, 107, "86 to 107 µg/m³", '#ef0000'],
        [23, "range", 107, 132, "107 to 132 µg/m³", '#da0000'],
        [24, "range", 132, 163, "132 to 163 µg/m³", '#c50000'],
        [25, "range", 163, 201, "163 to 201 µg/m³", '#b00000'],
        [26, "range", 201, 249, "201 to 249 µg/m³", '#9b0000'],
        [27, "range", 249, 308, "249 to 308 µg/m³", '#860000'],
        [28, "range", 308, 381, "308 to 381 µg/m³", '#710000'],
        [29, "range", 381, 471, "381 to 471 µg/m³", '#5c0000'],
        [30, "range", 471, 582, "471 to 582 µg/m³", '#470000'],
        [31, "range", 582, 720, "582 to 720 µg/m³", '#320000'],
        [32, "range", 720, 890, "720 to 890 µg/m³", '#1d0000'],
        [33, "range", 890, 1100, "890 to 1100 µg/m³", '#0b0000']
    ]}
};

/** The 0.1° grid of the assets, in metres, for the GeoTIFF. */
var EXPORT_SCALE = 11132;

/** The columns of the CSV. */
var STATISTICS_COLUMNS = ['band', 'unit', 'mean', 'min', 'max'];

/** The scale of the CSV statistics: the 0.1° cells read at 1 km. */
var STATISTICS_SCALE = 1000;

/** Open-ended classes ("less than", "more than") have bounds this far out. */
var OPEN_BOUND = 9999;

/**
 * The colour scale of a data type: its classes as knots of a piecewise linear
 * scale. Class i covers the stretch [i, i + 1) of the scale whatever its width
 * in the data, so narrow classes get as much of the colour ramp as wide ones,
 * the way the platform's legend spaces them; inside a class the colour moves
 * linearly with the value. Each class's own colour sits at its middle, i + 0.5.
 *
 * - a `value` class (an exact value, such as 0 days) is a point, at i + 0.5;
 * - where two platform ranges overlap, the first ends where the next begins;
 * - an open-ended class takes the width of its neighbour, and anything beyond
 *   gets the class's end colour.
 *
 * @returns {Array} [{'kind', 'from', 'to', 'at'}], in the order of the classes
 */
var knotsOf = function (classes) {
    return classes.map(function (c, i) {
        var from = c[2];
        var to = c[3];
        var next = classes[i + 1];
        var previous = classes[i - 1];

        if (c[1] === 'range') {
            if (next && next[1] === 'range' && next[2] > from && next[2] < to) {
                to = next[2];
            }
            if (from <= -OPEN_BOUND && next) {
                from = to - (next[3] - next[2]);
            }
            if (to >= OPEN_BOUND && previous) {
                to = from + (previous[3] - previous[2]);
            }
        }

        return {'kind': c[1], 'from': from, 'to': to, 'at': i};
    });
};

/**
 * Where each pixel falls on the colour scale of `knots`: a number from 0 to the
 * number of classes. Keeps the mask of the continuous image.
 */
var scaleOf = function (image, knots) {
    var out = image.multiply(0).float();

    // in ascending order, each range takes over from where it starts; values in
    // a gap between two ranges stay at the end of the lower one
    knots.forEach(function (k) {
        if (k.kind === 'range') {
            out = out.where(image.gte(k.from),
                image.subtract(k.from).divide(k.to - k.from).min(1).add(k.at));
        }
    });

    knots.forEach(function (k) {
        if (k.kind === 'value') {
            out = out.where(image.eq(k.from), k.at + 0.5);
        }
    });

    return out;
};

/**
 * The value at a point of the colour scale, for the colour bar labels.
 */
var valueAt = function (knots, position) {
    var i = Math.min(Math.floor(position), knots.length - 1);
    var k = knots[i];

    if (k.kind === 'value') {
        return k.from;
    }

    return k.from + Math.min(1, position - i) * (k.to - k.from);
};

/** A label number: whole above 100, otherwise up to two decimals. */
var formatValue = function (value) {
    var digits = Math.abs(value) >= 100 ? 1 : 100;
    return String(Math.round(value * digits) / digits);
};

/**
 * The visualization of a data type: the class colours at the middle of each
 * class on the scale, blended in between.
 */
var visOf = function (dataType) {
    var classes = LEGEND[dataType].classes;

    return {
        'min': 0.5,
        'max': classes.length - 0.5,
        'palette': classes.map(function (c) { return c[5]; })
    };
};

var App = {

    options: {

        version: '1.0.0',

        logo: {
            image: Logos.atmosfera
        },

        tables: Territories.pick([
            'mapbiomas-brazil'
        ]),

        collections: Collections.pick([
            'mapbiomas-brazil'
        ]),

        disclaimers: Disclaimers.pick('atmosphere', [
            'mapbiomas-brazil'
        ]),

        dataType: 'air_temperature_mean',

        vector: null,
        activeFeature: null,
        activeName: '',

        mapbiomasRegion: '',

        taskid: 1,

        bufferDistance: 0,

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

        return (App.options.collections[regionName] || {})[collectionName];
    },

    /**
     * The continuous values of one period of a data type, as a single band
     * named `<data type>_<period>`. Built on demand: a monthly data type has
     * about 500 periods, too many to stack up front.
     */
    image: function (key, period) {

        var collection = App.collection();
        var assetId = collection.assets[key];
        var load = collection.load[key];
        var image;

        if (load === 'by-month') {
            var parts = period.split('_');

            image = ee.Image(ee.ImageCollection(assetId)
                .filter(ee.Filter.eq('year', parseInt(parts[0], 10)))
                .filter(ee.Filter.eq('month', parts[1]))
                .first());
        } else if (load === 'single') {
            image = ee.Image(assetId);
        } else {
            image = ee.Image(assetId).select('.*_' + period + '$');
        }

        return image.rename(key + '_' + period);
    },

    /**
     * One row of the CSV: the mean, minimum and maximum of the continuous value
     * of one period inside the territory.
     */
    statistics: function (image, region, band) {

        var stats = image.rename('value').reduceRegion({
            'reducer': ee.Reducer.mean().combine(ee.Reducer.minMax(), '', true),
            'geometry': region,
            'scale': STATISTICS_SCALE,
            'maxPixels': 1e13,
            'tileScale': 4
        });

        return ee.Feature(null, {
            'band': band,
            'unit': LEGEND[App.options.dataType].unit,
            'mean': stats.get('value_mean'),
            'min': stats.get('value_min'),
            'max': stats.get('value_max')
        });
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

        App.ui.form.labelTitle.setValue('MapBiomas-Atmosphere User Toolkit ' + App.options.version);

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

            App.ui.loadCollectionList(regionName);
            App.ui.loadTablesNames(regionName);

        },

        setDataType: function (dataType) {

            App.options.dataType = dataType;

            App.ui.form.panelColorBar.widgets().reset([App.ui.colorBar(dataType)]);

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

                            App.ui.setDataType(Object.keys(collection.periods)[0]);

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
                                App.ui.loadTable(tableName);

                                // the collection may not be chosen yet: with no
                                // periods the list stays empty instead of failing
                                var collection = App.collection();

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
                            App.ui.loadFeature(featureName);

                            if (App.ui.form.selectDataType.getValue() !== null) {
                                App.ui.makeLayersList(
                                    featureName,
                                    App.options.activeFeature,
                                    App.collection().periods[App.options.dataType]);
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

                    App.ui.form.selectDataType = ui.Select({
                        'items': Object.keys(App.collection().periods),
                        'placeholder': 'select data type',
                        'onChange': function (dataType) {

                            App.ui.setDataType(dataType);

                            if (App.ui.form.selectDataType.getValue() !== null) {
                                App.ui.makeLayersList(
                                    App.tableShortName(),
                                    App.options.activeFeature,
                                    App.collection().periods[App.options.dataType]);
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

            var dataType = App.options.dataType;
            var vis = visOf(dataType);

            var image = scaleOf(App.image(dataType, period), knotsOf(LEGEND[dataType].classes))
                .multiply(ee.Image().paint(region).eq(0));

            var imageLayer = ui.Map.Layer({
                'eeObject': image,
                'visParams': {
                    'palette': vis.palette,
                    'min': vis.min,
                    'max': vis.max,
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

        /**
         * The colour scale of a data type, drawn on the same scale as the map,
         * so the classes are evenly spaced and the values under it are not: the
         * labels show where the platform's uneven breaks fall. Five labels, in
         * five equal cells: the ends, and the middles of the three inner cells.
         */
        colorBar: function (dataType) {

            var legend = LEGEND[dataType];
            var classes = legend.classes;
            var knots = knotsOf(classes);
            var n = classes.length;
            var vis = visOf(dataType);

            var bar = ui.Thumbnail({
                'image': ee.Image.pixelLonLat().select(0).multiply(n),
                'params': {
                    'bbox': [0, 0, 1, 0.1],
                    'dimensions': '330x10',
                    'format': 'png',
                    'min': vis.min,
                    'max': vis.max,
                    'palette': vis.palette
                },
                'style': {'stretch': 'horizontal', 'margin': '0px 8px', 'maxHeight': '24px'}
            });

            var first = classes[0];
            var last = classes[n - 1];

            // days, rain and particles can't be negative: the -1 or -0.5 some
            // platform legends start at is only there to catch the zeros
            var nonNegative = legend.unit.indexOf('°C') < 0 && dataType.indexOf('anomaly') < 0;

            var cells = [
                [0, 'left'], [0.3, 'center'], [0.5, 'center'], [0.7, 'center'], [1, 'right']
            ].map(function (cell) {
                var value = valueAt(knots, cell[0] * n);

                if (nonNegative) {
                    value = Math.max(0, value);
                }
                if (legend.unit === 'days') {
                    value = Math.round(value);
                }

                var text = formatValue(value);

                if (cell[0] === 0 && first[2] <= -OPEN_BOUND) {
                    text = '< ' + formatValue(first[3]);
                }
                if (cell[0] === 1 && last[3] >= OPEN_BOUND) {
                    text = '> ' + formatValue(last[2]);
                }

                return ui.Label(text, {
                    'margin': '2px 8px', 'fontSize': '11px',
                    'textAlign': cell[1], 'stretch': 'horizontal'
                });
            });

            return ui.Panel({
                'widgets': [
                    bar,
                    ui.Panel(cells, ui.Panel.Layout.flow('horizontal'), {'stretch': 'horizontal'}),
                    ui.Label(legend.unit, {'margin': '0px 8px 4px 8px', 'textAlign': 'center', 'stretch': 'horizontal'})
                ],
                'style': {'stretch': 'horizontal'}
            });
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
            var periods = App.collection().periods[dataType];

            // Exports.fileName normalizes; the raw label goes here
            var featureName = App.ui.form.selectFeature.getValue() || '';

            var region = Exports.regionOf(
                App.options.activeFeature, App.options.bufferDistance);

            var rows = [];

            for (var i = 0; i < layers.length(); i++) {

                if (layers.get(i).getValue()) {

                    var period = periods[i];

                    var data = App.image(dataType, period);

                    Exports.image({
                        'image': data,
                        'name': Exports.fileName([
                            regionName, collectionName, dataType, featureName, period]),
                        'region': region.bounds(),
                        'scale': EXPORT_SCALE
                    });

                    rows.push(App.statistics(data, region, App.bandName(period)));
                }
            }

            if (rows.length === 0) {
                return;
            }

            var tableName = Exports.fileName([
                regionName, collectionName, dataType, featureName, 'statistics']);

            Exports.table(ee.FeatureCollection(rows), tableName, STATISTICS_COLUMNS);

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
                App.ui.form.panel1.add(App.ui.form.panelColorBar);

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

            // the colour bar of the selected data type, set by setDataType
            panelColorBar: ui.Panel({
                'layout': ui.Panel.Layout.flow('vertical'),
                'style': {
                    'stretch': 'horizontal'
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

            labelSubtitle: ui.Label('Climate and air quality', {
                'fontSize': '14px'
            }),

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
