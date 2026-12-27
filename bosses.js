// Road bosses: each crew character runs one or two Eden Roc roads.
// Standing with the boss makes their road friendly (cruise through) or unfriendly (get stopped, taxed or robbed).
// Reassign any road by changing the crew id. Roads not listed here are open ground with no boss.
export const ROAD_BOSS = {
  'Punahele Street': 'jessie',       'Ohia Avenue': 'jessie',
  'Jungle King Drive': 'ryan',       'Ala Naualani Road': 'ryan',
  'Waimaka O Pele Road': 'dirtyblakk', 'Apele Road': 'dirtyblakk',
  'Ohia-Lani Road': 'jeff',          'Lelia Street': 'jeff',
  'Kaleponi Road': 'dia',            'Ala Kapena': 'dia',
  'Ala Road': 'maxwell',             'South Oshiro Road': 'maxwell',
  'Kahikopele Street': 'vidu',       'Malia Aina Road': 'vidu',
  'Makoa Street': 'shockbot',        'Wailele Street': 'shockbot',
  'Omeka Road': 'tank',              'Ulei Street': 'tank',
  'Kokokahi Street': 'buffbro',      'Ahiukau Street': 'buffbro',
  'Pikake Street': 'pilot',          'Amakihi Street': 'pilot',
  'Apuakehau Road': 'erv',
  'Palainui Avenue': 'ipo',
  'Menpachi Street': 'monkey',
  'Pilo Street': 'fonk'
};
// Each character's ride and how many seats it has for goons (the driver not counted).
export const CARS = {
  jessie: { car: 'Jungle truck', seats: 4 },   ryan: { car: 'Flatbed', seats: 5 },
  dirtyblakk: { car: 'Black lowrider', seats: 3 }, jeff: { car: 'Old Tacoma', seats: 3 },
  dia: { car: 'Hatchback', seats: 3 },          maxwell: { car: 'Panel van', seats: 6 },
  vidu: { car: 'Jeep', seats: 3 },              shockbot: { car: 'Electric hot rod', seats: 1 },
  tank: { car: 'Armored truck', seats: 7 },     buffbro: { car: 'Lifted pickup', seats: 4 },
  erv: { car: 'Swamp buggy', seats: 2 },        ipo: { car: 'Pink scooter', seats: 0 },
  pilot: { car: 'Hover van', seats: 5 },        monkey: { car: 'Go-kart', seats: 0 },
  fonk: { car: 'Funky wagon', seats: 4 }
};
