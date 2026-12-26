// Tik ile Işıl: bölümler. Her parça: x,z sol üst karenin yeri, y yüksekliği, m haritası, n haritadaki harflerin nesneleri.
// Zemin: '.' taş  ',' yosun  '=' tahta  'a b c 1' çeyrek çeyrek yükselen basamak  '#' duvar  'I' parmaklık (Işıl geçer)
const P = { t: 'parilti' };
const BOLUM = [
  {
    ad: 'Uyanış', ozet: 'Işıl yuvaya girince köprü kalkar. Çıkış lambasına birlikte varın.', gok: 'safak',
    giris: 'Gökyüzünün feneri söndü. Işığından geriye tek bir kıvılcım kaldı: Işıl. Rıhtımda uyuyan son bakım makinesini, Tik’i uyandırdı.',
    son: 'Tik’in ekranı yandı. Işıl çevresinde bir tur attı. Fener çok yukarıda, ama artık iki kişiler.',
    ipucu: 'Işıl boşluğun üstünden uçar ama orada yavaş yavaş söner. Tik ağırdır, plakalara basabilir. Parmaklıktan yalnız Işıl geçer.',
    parca: [
      { x: 1, z: 11, m: ['.......', '.,,..,.', ',,T.Y..', '.,.....', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } }, sus: 'rihtim' },
      { x: 10, z: 9, m: [',..', '.S.', '..,'], n: { S: { t: 'soket', s: 's1' } } },
      { x: 3, z: 8, y: -3, m: ['==', '==', '=='], kay: { s: 's1', y: 3, sure: 1, gizli: 1 } },
      { x: -1, z: -1, m: ['.,.........', '.....X...,.', '..,......o.', '#####.#I###', '#...#......', '#.S.#...,..', '##K##...P..', '.,.......,.', ' ......... '], n: { X: { t: 'cikis' }, S: { t: 'soket', s: 's2' }, K: { t: 'kalkan', s: 'p1' }, P: { t: 'plaka', s: 'p1', kalici: 1 }, o: P } },
      { x: 4, z: 2, m: ['#'], kay: { s: 's2', y: -1.7, sure: .6, kapi: 1 } },
      { x: -5, z: 10, y: .4, m: ['.,', 'o.'], n: { o: P } }, { x: 12, z: 2, y: .3, m: ['.o', ',.'], n: { o: P } }
    ]
  },
  {
    ad: 'Sal', ozet: 'Işıl dümene girince salı sürer. Sandığı karşı kıyıdaki plakaya götürün.', gok: 'sabah', ates: 1,
    giris: 'Rıhtımın ötesinde yol yok, yalnız eski bir taşıma salı var. Motoru ölü. Işıl içine girince titredi.',
    son: 'Sal kıyıya yanaştı. Tik ilk kez bir şeyi tek başına kaldıramayacağını, birlikte ise taşıyabildiklerini gördü.',
    ipucu: 'Önce kuzeydeki kristali vurup sandığın kapısını açın. Tik sandığı sala doğru iter. Dümeni bırakınca sal en yakın yere kendiliğinden oturur.',
    parca: [
      { x: 0, z: 6, m: ['..,....', '.,.....', '.T.Y...', '.....,.', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } }, sus: 'rihtim' },
      { x: 7, z: 7, m: ['===', '===', 'D=='], n: { D: { t: 'dumen' } }, sur: { x: [7, 20], z: [-5, 11] }, sal: 1 },
      { x: 1, z: -2, m: ['.,...#', '..B...', '.....#', 'o,...#'], n: { B: { t: 'kutu' }, o: P } },
      { x: 6, z: -1, m: ['#'], kay: { s: 'k1', y: -1.7, sure: .6, kapi: 1 } },
      { x: 10, z: -8, m: ['K'], n: { K: { t: 'kristal', s: 'k1' } } },
      { x: 13, z: 1, y: .2, m: ['2,', '32', '22', ',3', '32', '23', '22', ',2', '32', '23', '22'], kaya: 1 },
      { x: 19, z: -8, y: .2, m: ['22', '32', ',2', '23', '32', '22', '2,', '32', '22'], kaya: 1 },
      { x: 23, z: 2, m: ['..,.#,..', '....#...', '.,..#...', '.P....X.', '....#.,.', '.,..#...', '...,#...'], n: { P: { t: 'plaka', s: 'p1' }, X: { t: 'cikis' } } },
      { x: 27, z: 5, m: ['#'], kay: { s: 'p1', y: -1.7, sure: .6, kapi: 1 } },
      { x: 16, z: 13, m: ['.o'], n: { o: P } }, { x: 15, z: -8, m: ['o,'], n: { o: P } }
    ]
  },
  {
    ad: 'Çarklar', ozet: 'Işıl çarkın miline girip döndürür. Tik’e yol açın, kolu çekip kuzeye çıkın.', gok: 'ikindi',
    giris: 'Fenerin eski saat odası gökyüzüne dağılmış. Dört büyük çark hâlâ yerinde. İkisi birbirine bağlı, biri dönünce öteki ters döner.',
    son: 'Son çark yerine oturdu. Yıllar sonra ilk kez, uzaktaki kulede bir dişli kıpırdadı.',
    ipucu: 'Tik çarkın üstündeyken de döndürebilirsiniz. Işıl milin içindeyken sağa ya da sola bastıkça çark çeyrek tur döner. Kol doğudaki adada.',
    parca: [
      { x: 1, z: 7, m: ['  .  ', '.,...', '.T.Y.', ',..,.', ' ... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { id: 'c1', x: 0, z: 0, rot: 1, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c3' }, cark: 1 },
      { id: 'c2', x: 7, z: 0, rot: 1, m: ['   =   ', '   =   ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c4' }, cark: 1 },
      { id: 'c3', x: 7, z: -7, rot: 0, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c1' }, cark: 1 },
      { id: 'c4', x: 0, z: -7, rot: 2, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c2' }, cark: 1 },
      { x: 14, z: 1, m: [' .,.', '...o', '..L.', ',...', ' .. '], n: { L: { t: 'kol', s: 'k' }, o: P } },
      { x: 0, z: -12, m: ['.,.....', '...X.,.', '###.###', '.......', ' ,...  '], n: { X: { t: 'cikis' } } },
      { x: 3, z: -10, m: ['#'], kay: { s: 'k', y: -1.7, sure: .6, kapi: 1 } },
      { x: -4, z: -5, m: ['.,', ',o'], n: { o: P } }, { x: 16, z: -5, y: .5, m: ['o.', '.,'], n: { o: P } }
    ]
  },
  {
    ad: 'Karanlık Bahçe', ozet: 'Işıl lambaya girince ışın yanar. Tik aynaları çevirip ışını alıcıya ulaştırsın.', gok: 'gece', karanlik: 1,
    giris: 'Kulenin eteğinde bir bahçe vardı. Fener sönünce gölgeler oraya yerleşti. Işıl’ın ışığından korkuyorlar, Tik’ten korkmuyorlar.',
    son: 'Işın bahçenin öbür ucuna ulaştı. Gölgeler duvarların içine çekildi. Yukarıda, kulenin kapısı aralandı.',
    ipucu: 'Tik aynanın yanında düğmeye bastıkça ayna döner. Yoldaki sandığı itin. Gölgeler Işıl’a yaklaşınca erir, ama Işıl lambadayken Tik yalnız kalır.',
    parca: [
      { x: 0, z: 0, m: ['..,.......,#...', '..,A....R....X.', '.,.........#..,', '......G..,.####', '...A.........F.', '..,..,C....,..G', '#######.#######', '.,.........,...', '...L......,A.,.', '..,....B.......', '.T...,.........', '..Y..,.....R1..'.replace('R1', 'Q.'), ' .,.....,..... '],
        n: { T: { t: 'tik' }, Y: { t: 'isil' }, L: { t: 'fener', yon: 1 }, A: { t: 'ayna', yon: 0 }, Q: { t: 'alici', s: 'r1', kalici: 1 }, R: { t: 'alici', s: 'r2', kalici: 1 }, F: { t: 'fener', yon: 3 }, C: { t: 'kayit' }, G: { t: 'golge' }, X: { t: 'cikis' }, B: { t: 'sus' } } },
      { x: 7, z: 6, m: ['#'], kay: { s: 'r1', y: -1.7, sure: .8, kapi: 1 } }, { x: 11, z: 1, m: ['#'], kay: { s: 'r2', y: -1.7, sure: .8, kapi: 1 } },
      { x: -4, z: 3, m: ['.o', ',.'], n: { o: P } }, { x: 17, z: 9, m: [',.', 'o.'], n: { o: P } }, { x: 4, z: 15, m: ['.o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Fener', ozet: 'Kulenin çevresinden yukarı çıkın, feneri birlikte yakın.', gok: 'gunbatimi', ates: 1, kule: 1,
    giris: 'Kule. Merdivenleri kopmuş, asansörleri durmuş. En tepede, camların arkasında, karanlık bir fener bekliyor.',
    son: 'Işıl fenere girdi, Tik merceği çevirdi. Işık bütün adaların üzerinden geçti. Rıhtımda, çarklarda, bahçede birer lamba yandı. Işıl feneri bırakıp Tik’in yanına döndü. Fener bu kez sönmedi.',
    ipucu: 'Asansörlerin yuvaları kulenin dışındaki adacıklarda. Kuzeydeki köprü kristali vurunca kısa süre açık kalır. Batıdaki salı Işıl sürer.',
    parca: [
      { x: -6, z: 4, m: ['..,......abc1', '.......T.abc1', '.,.....Y.abc1'], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 4, z: -1, y: 1, m: ['..,', '.C.', ',..', '...', '...'], n: { C: { t: 'kayit' } } },
      { x: 4, z: -4, y: 1, m: ['===', '===', '==='], kay: { s: 'a1', y: 1.5, sure: 1.6 } },
      { x: 9, z: -4, y: 1.4, m: [',.', 'S.', '.,'], n: { S: { t: 'soket', s: 'a1' } } },
      { x: 4, z: -6, y: 2.5, m: ['.C,', '...'], n: { C: { t: 'kayit' } } },
      { x: 1, z: -6, y: -.5, m: ['===', '==='], kay: { s: 'k1', y: 3, sure: .7, gizli: 1 } },
      { x: 3, z: -13, y: 2.5, m: ['K'], n: { K: { t: 'kristal', s: 'k1', sure: 6 } } },
      { x: -6, z: -6, y: 2.5, m: ['.C...,.', '....,..', '...,...'], n: { C: { t: 'kayit' } } },
      { x: -6, z: -3, y: 2.5, m: ['===', '=D=', '==='], n: { D: { t: 'dumen' } }, sur: { x: [-6, -6], z: [-3, 1], v: 2.6 }, sal: 1 },
      { x: -6, z: 4, y: 2.5, m: ['..abc1', '..abc1', 'C.abc1'], n: { C: { t: 'kayit' } } },
      { x: 0, z: 4, y: 3.5, m: ['===', '===', '==='], kay: { s: 'a2', y: 1.4, sure: 1.6 } },
      { x: 1, z: 9, y: 3.6, m: ['.S.'], n: { S: { t: 'soket', s: 'a2' } } },
      { x: -3, z: -3, y: 4.9, kalin: 7, m: ['.......', '.......', '.......', '...X...', '.......', '.......', '.......'], n: { X: { t: 'cikis', fener: 1 } }, govde: 1 },
      { x: 9, z: 3, y: 1, m: ['.o'], n: { o: P } }, { x: -1, z: -11, y: 2.6, m: ['o,'], n: { o: P } }, { x: -10, z: 1, y: 3, m: [',o'], n: { o: P } }
    ]
  }
];
if (typeof module !== 'undefined') module.exports = { BOLUM };
