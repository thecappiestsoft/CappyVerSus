/* Wczytuje pakiety i silnik do Node: wspólne dla testów */
'use strict';
const R = require('path').join(__dirname, '../js/');
for (const f of ['pakiety', 'gra', 'gen', 'gen-inf02', 'pakiety/wsp', 'pakiety/inf02', 'pakiety/inf03', 'pakiety/inf04', 'qtext', 'qwrite', 'questions', 'engine', 'modes', 'bots', 'kapi', 'figures', 'figures-inf02', 'season', 'store']) require(R + f + '.js');
module.exports = globalThis.KV;
