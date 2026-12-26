// Tik ile Işıl: bölümler. Her parça: x,z sol üst karenin yeri, y yüksekliği, m haritası, n haritadaki harflerin nesneleri.
// Zemin: '.' taş  ',' yosun  '=' tahta  'a b c 1' çeyrek çeyrek yükselen basamak  '#' duvar  'I' parmaklık (Işıl geçer)
// Deniz (yalnız Gelgit): su: { y: alçak su, kat: { sinyal: yüksek su } }. yuz: yüzen parça, suyun bu kadar üstünde durur. iz: Işıl yakınında parlayınca uyanan gizli iz.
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
      { x: 5, z: 17, y: -.1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 1, z: 16, m: ['  =  ', '  =  ', ' .,. ', '.,A..', ' ... '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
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
      { x: 28, z: -4, m: ['.i,', ' . '], n: { i: { t: 'iz', s: 'z1' } } }, { x: 33, z: -6, y: .1, m: [' ,.. ', '..G..', ' .,Y '], n: { G: { t: 'gorunum', g: 'pas' }, Y: { t: 'yurek' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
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
      { x: -3, z: 2, m: ['.i', '.,', ',.'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -7, z: 2, m: [' ,..', 'A.,.', ' ...'], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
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
      { x: -2, z: 12, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -5, z: 9, m: [' .,..', '.G.,.', ' ,...'], n: { G: { t: 'gorunum', g: 'ay' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -4, z: 3, m: ['.o', ',.'], n: { o: P } }, { x: 17, z: 9, m: [',.', 'o.'], n: { o: P } }, { x: 4, z: 15, m: ['.o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Fener', ozet: 'Kulenin çevresinden yukarı çıkın, feneri birlikte yakın.', gok: 'gunbatimi', ates: 1, kule: 1,
    giris: 'Kule. Merdivenleri kopmuş, asansörleri durmuş. En tepede, camların arkasında, karanlık bir fener bekliyor.',
    son: 'Işıl fenere girdi, Tik merceği çevirdi. Işık bütün adaların üzerinden geçti. Rıhtımda, çarklarda, bahçede birer lamba yandı. Işıl feneri bırakıp Tik’in yanına döndü. Fener bu kez sönmedi.', sonBas: 'Fener yandı',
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
      { x: -12, z: 8, y: .2, m: ['i,'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -13, z: 3, y: .3, m: [' Y. ', '.,A.', ' .. '], n: { A: { t: 'anahtar' }, Y: { t: 'yurek' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 9, z: 3, y: 1, m: ['.o'], n: { o: P } }, { x: -1, z: -11, y: 2.6, m: ['o,'], n: { o: P } }, { x: -10, z: 1, y: 3, m: [',o'], n: { o: P } }
    ]
  },
  {
    ad: 'Gece Güvesi', ozet: 'Güve ışığa gelir. Işıl onu lambaya çeksin, Tik başını yandan vursun.', gok: 'gece', karanlik: 1, ates: 1,
    boss: { ev: [{ x: 6, z: 18 }, { x: 6, z: 5 }], iskele: { x: 6, z: -7.5 }, tur: 34 },
    asama: ['Güve ışığa gelir. Işıl onu lambaya çeksin, Tik başını yandan vursun.', 'Işını aynalarla çanın altındaki tüneğe taşıyın. Güve konunca Tik kolu çeksin.', 'Güve yere serildi. İkiniz de sırtına çıkın.', 'Işıl kora girince bir dikenin kalkanı düşer. Tik o dikeni vursun, rüzgârda plakaların arkasına saklansın.', 'Güve yuvasına indi. Tik plakaya bassın, Işıl yuvadaki lambayı yaksın.'],
    giris: 'Fenerin ışığı yalnız adaları uyandırmadı. Karanlıktan, ada kadar büyük bir güve havalandı. Sırtına üç kara diken saplanmış. Canı yanıyor ve gördüğü her ışığa saldırıyor.',
    son: 'Son diken de söküldü. Işıl yuvadaki eski lambayı yaktı, güve kanatlarını indirdi. O geceden sonra feneri üçü birlikte bekledi.', sonBas: 'Güve dindi',
    ipucu: 'Önden atılan ışık güvenin alnından seker, lambanın kuzeyine ya da güneyine geçip yandan vurun. Yerde halka görünce kaçın. Sırtındayken Işıl plakaların dışından uçup öne geçebilir.',
    parca: [
      { x: 0, z: 14, m: ['   .......   ', '   .....,.#  ', '...,..S...,  ', 'L...........M', '.....,....#..', '..,...C...,..', ' ..,.T.Y.... ', '  ..,......  '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' }, S: { t: 'sus' }, L: { t: 'lamba', kon: [-1, 0] }, M: { t: 'lamba', kon: [1, 0] } } },
      { x: 0, z: 14, m: [' ..', '.,.'], kay: { s: 'b1', y: -26, sure: 2.4, dus: 1 } }, { x: 11, z: 14, m: ['. ', ',.', '..'], kay: { s: 'b1', y: -26, sure: 2.8, dus: 1 } },
      { x: 5, z: 11, y: -3, m: ['===', '===', '==='], kay: { s: 'b1', y: 3, sure: 1, gizli: 1 } },
      { x: 0, z: 0, m: ['  .........  ', ' ,.........  ', '..,....V..,..', '..R......A...', '.,...........', '......S......', '..,...C...,..', ' ..........., ', '.F.......B.,.'], n: { V: { t: 'kol', s: 'cn', sure: 2 }, R: { t: 'alici', s: 'tn', tunek: 1, kon: [-1, 0] }, A: { t: 'ayna', yon: 0 }, B: { t: 'ayna', yon: 3 }, S: { t: 'sus' }, C: { t: 'kayit' }, F: { t: 'fener', yon: 1 } } },
      { x: 1, z: 9, m: ['.,..   ...,', '  ..   ..  '], kay: { s: 'b2', y: -26, sure: 2.4, dus: 1 } }, { x: 5, z: 9, m: ['...', '...'], kay: { s: 'b2', y: -26, sure: 3, dus: 1 } },
      { sirt: 1, x: 3, z: -14, m: ['  .3.  ', ' ..... ', ' ..#.. ', '...F...', '###2###', '.......', '.#...#.', '.......', '###1###', '.......', '..#.#..', '...E...', ' .G... ', '  ...  '], n: { 1: { t: 'kristal', diken: 1, kalk: 'e1' }, 2: { t: 'kristal', diken: 1, kalk: 'e2' }, 3: { t: 'kristal', diken: 1, kalk: 'e3' }, E: { t: 'soket', s: 'e1', kor: 1 }, F: { t: 'soket', s: 'e2', kor: 1 }, G: { t: 'soket', s: 'e3', kor: 1 } } },
      { x: -66, z: 0, m: ['  .....  ', ' .,...P. ', '....,....', ' ,..Y..  ', '  .,...  '], n: { P: { t: 'plaka', s: 'yv' }, Y: { t: 'yuva', s: 'yv' } } },
      { x: 16, z: 15, y: .2, m: ['Y.'], n: { Y: { t: 'yurek' } } }, { x: 6, z: 23, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 3, z: 25, m: [' .,.. ', '..G.,.', '  ..  '], n: { G: { t: 'gorunum', g: 'guve' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -5, z: 21, y: .4, m: ['.o', ',.'], n: { o: P } }, { x: 15, z: 7, y: .5, m: ['o,'], n: { o: P } }, { x: 17, z: 20, y: .3, m: ['o.'], n: { o: P } }
    ]
  },
  // --- 2. gezegen: Gelgit
  {
    ad: 'Kıyı', gez: 1, ozet: 'Ay taşı denizi kabartır. Yüksek su Tik’i kaldırır, alçak su Işıl’a yol açar.', gok: 'mercan', su: { y: -1.35, kat: { s1: -.35 }, v: .55 },
    giris: 'Fener yandıktan sonra uzaktan bir ışık yanıt verdi. Güve ikisini sırtına aldı, bütün gece uçtu. Sabah bir denizin kıyısındaydılar. Deniz kıpırdamıyordu.',
    son: 'Ay taşına dokununca deniz bir soluk aldı ve geri çekildi. Burada fener yok, ama biri ışıkla onları çağırmıştı.',
    ipucu: 'Işıl ay taşındayken su yükselir, yüzen yapraklar da onunla kalkar. Işıl çıkınca su çekilir ve alçaktaki kayalar görünür. Su altındaki yuvaya girilemez.',
    parca: [
      { x: 0, z: 6, m: ['..,....', '.,...,.', '.T.Y...', ',....,.', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 2, z: -2, y: -1, m: [',.,', '.,,', ',,.', ',.,', ',,,', 'aaa', 'bbb', 'ccc'] },
      { x: 2, z: -5, y: -1, m: ['===', '===', '==='], yuz: .15 },
      { x: 8, z: -1, y: .1, m: ['.S', ',.'], n: { S: { t: 'soket', s: 's1', ay: 1 } } },
      { x: 1, z: -10, m: ['.,...,', '......', '..C.,.', ',.....', '.,..,.'], n: { C: { t: 'kayit' } } },
      { x: 7, z: -9, y: -2.4, m: ['===', '===', '==='], yuz: .15 }, { x: 10, z: -10, y: -2.4, m: ['===', '===', '==='], yuz: .15 }, { x: 13, z: -9, y: -2.4, m: ['==', '=='], yuz: .15 },
      { x: 12, z: -5, y: -1, m: [',S,', ' , '], n: { S: { t: 'soket', s: 's2' } } },
      { x: 15, z: -12, m: ['...#...', '.,.#.,.', ',.....X', '...#...', '.,.#,..', '...###.'], n: { X: { t: 'cikis' } } },
      { x: 18, z: -10, m: ['#'], kay: { s: 's2', y: -1.7, sure: .6, kapi: 1 } },
      { x: 0, z: 0, y: -1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -5, z: -2, y: -1, m: [' ,.,  ', ',.A,,,', ' ,,.  '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 9, z: 5, y: .2, m: ['.o'], n: { o: P } }, { x: 12, z: -14, y: -1, m: ['o,'], n: { o: P } }, { x: 19, z: -4, y: .3, m: ['o.', '.,'], n: { o: P } }
    ]
  },
  {
    ad: 'Yengeç Körfezi', gez: 1, ozet: 'Yengeç ışığın peşinden gider. Işıl onu plakaya çeksin, Tik suyu yükseltsin.', gok: 'mercan', su: { y: -1.35, kat: { k: -.35 }, v: .6 },
    giris: 'Körfezin dibinde kaya kadar yengeçler yaşıyor. Karanlıktan sıkılmış olmalılar, gördükleri ilk ışığın peşine takılıyorlar.',
    son: 'Su çekilince yengeçler yine kıpırdadı. En büyüğü kıskacını kaldırdı. Tik de kolunu kaldırdı.',
    ipucu: 'Yengeçler su altında kalınca olduğu yerde uyur. Kolun biri çekilince ötekisi de döner. Işıl duvar oyuğundaki lambaya girerse yengeç önünde bekler.',
    parca: [
      { x: 0, z: 8, m: ['..,....', '.,...V.', '.T.Y.,.', ',......', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, V: { t: 'kol', s: 'k' } } },
      { x: 0, z: -3, y: -1, m: ['          #L# ', '  ,,,.,.,,.,, ', ' ,.,,,,,,,,P,,', ',,,.,,G,,,,,,,', '.,,,,,,.,,,,.,', ',,,.,,,,,,.,,,', ',,.,,,,,,,,,, ', ',,,.,,.,,,,,, ', ',,aaa,,,,,,,, ', ',,bbb,,.,,,,  ', ',,ccc,,,,,,   '], n: { L: { t: 'lamba', kon: [0, 1] }, P: { t: 'plaka', s: 'p1' }, G: { t: 'golge', tur: 'yengec' } } },
      { x: 7, z: 8, y: -1.2, m: ['===', '===', '==='], yuz: .15 }, { x: 10, z: 8, y: -1.2, m: ['===', '===', '==='], yuz: .15 }, { x: 13, z: 8, y: -1.2, m: ['==', '=='], yuz: .15 },
      { x: 15, z: 2, m: ['..,..,.', '..V....', '.,...,.', ',.,....', '###.###', '..,....', '.,.C..,', '....,..', ' .,... '], n: { V: { t: 'kol', s: 'k' }, C: { t: 'kayit' } } },
      { x: 18, z: 6, m: ['#'], kay: { s: 'p1', y: -1.7, sure: .7, kapi: 1 } },
      { x: 12, z: -9, y: -1, m: ['          #L#', '   ,,.,,,,,,,', ',cba,,,,,,.,,'.replace(',cba', 'cba,'), 'cba,,,.,,G,,,', 'cba,.,,,,,,,,', '   ,,,,,,.,,,', '   ,,.,,,,,, ', '    ,,,,,,,  ', '     aaa,,   ', '     bbb,    ', '     ccc     '], n: { L: { t: 'lamba', kon: [0, 1] }, G: { t: 'golge', tur: 'yengec' } } },
      { x: 5, z: -9, m: [' .,... ', '..X..,.', '.,.....', ',....,.', ' ..,.. '], n: { X: { t: 'cikis' } } },
      { x: -2, z: 12, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -7, z: 9, m: ['  ,,.  ', ' ,G.,,,', '  ,,,, '], n: { G: { t: 'gorunum', g: 'dalgic' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 25, z: 5, y: .3, m: ['.Y'], n: { Y: { t: 'yurek' } } },
      { x: -3, z: 2, y: -.6, m: ['o,'], n: { o: P } }, { x: 10, z: 14, y: .3, m: ['.o'], n: { o: P } }, { x: 8, z: -14, y: .2, m: ['o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Batık', gez: 1, ozet: 'Sandığı alçak suda hendeğin ucuna itin. Su yükselince sandık yüzer, plakaya çıkarın.', gok: 'firtina', ates: 1, su: { y: -1.35, kat: { m: -.12, p: -.12 }, v: .6 },
    giris: 'Kuma oturmuş eski bir gemi. Yelkeni yamalı, dümeni sağlam. Çağıran ışık, resiflerin ötesinden bir kez daha yandı.',
    son: 'Işıl dümeni bıraktı. Gemi yıllar sonra bir kıyıya yanaşmıştı. Güverteye bir kabuk düştü, içinde küçük bir ay ışığı vardı.',
    ipucu: 'Tik doğudaki rampadan hendeğe iner ve sandığı batıya iter. Tik yukarı çıktıktan sonra Işıl ay taşına girsin. Denizde kapıların zincir kristallerini Tik vurur, ikincisi kısa süre açık kalır.',
    parca: [
      { x: 0, z: 6, m: ['.....,....', '.,..C...,.', '..T.Y.,...', ',......,..', ' .,....., '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' } } },
      { x: 1, z: 5, y: -1, m: [',,.B,abc'], n: { B: { t: 'kutu' } } },
      { x: -3, z: 1, m: ['###...', '#Y#.,.', '#.Z..,', '####P.'], n: { P: { t: 'plaka', s: 'p' }, Z: { t: 'catlak' }, Y: { t: 'yurek' } } },
      { x: -4, z: 7, y: .1, m: ['.', 'S', ','], n: { S: { t: 'soket', s: 'm', ay: 1 } } },
      { x: 10, z: 4, y: -1.1, m: [' = ', '===', '=D=', '===', '===', '===', '==='], n: { D: { t: 'dumen' } }, yuz: .15, sur: { x: [10, 25], z: [-29, 5], v: 4 }, gemi: 1 },
      { x: 5, z: -4, y: -1.2, m: ['3,232', ' 32  ', ' 2   '], kaya: 1 }, { x: 14, z: -4, y: -1.2, m: ['23223322332323', ' 3223  3223 32', '  2     2    '], kaya: 1 },
      { x: 10, z: -4, m: ['####'], kay: { s: 'k1', y: -2.4, sure: .8, kapi: 1 } }, { x: 9, z: -1, y: .1, m: ['K'], n: { K: { t: 'kristal', s: 'k1' } } },
      { x: 6, z: -15, y: -1.2, m: [' 2', '32', '23', '32', '2 ', '3 '], kaya: 1 }, { x: 13, z: -15, y: -1.2, m: ['223 ', '3232'], kaya: 1 },
      { x: 9, z: -20, y: -1.2, m: ['32322322', ' 2232232', '  32  2 '], kaya: 1 }, { x: 22, z: -20, y: -1.2, m: ['232323', '3223 2', ' 22   '], kaya: 1 },
      { x: 17, z: -20, m: ['#####'], kay: { s: 'k2', y: -2.4, sure: .6, kapi: 1 } }, { x: 23, z: -16, y: .1, m: ['K'], n: { K: { t: 'kristal', s: 'k2', sure: 9 } } },
      { x: 15, z: -33, m: ['..,....,.', '.,..X....', '.....,...', ',...C..,.'], n: { X: { t: 'cikis' }, C: { t: 'kayit' } } },
      { x: 26, z: -9, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 28, z: -11, m: [' ,.,.', '.,A.,', ' ,,. '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 3, z: -8, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z2' } } }, { x: -3, z: -11, m: [' ,,. ', ',G.,,', ' ,,, '], n: { G: { t: 'gorunum', g: 'medusa' } }, kay: { s: 'z2', y: 0, sure: 1, gizli: 1 } },
      { x: 15, z: 9, y: .2, m: ['.o'], n: { o: P } }, { x: 3, z: -13, y: .1, m: ['o,'], n: { o: P } }, { x: 27, z: -23, y: .2, m: ['.o'], n: { o: P } }
    ]
  },
  {
    ad: 'Ay Kuyusu', gez: 1, ozet: 'Su kat kat yükselecek. Her katta bir mühür açın, yükselmeden önce Tik salda olsun.', gok: 'firtina', ates: 1, kuyu: 1, su: { y: -1.45, kat: { a: -.25, l: -.25, b: 1.25, c: 2.75 }, v: .5 },
    giris: 'Işık buradan geliyormuş. Denizin ortasında dibi görünmeyen bir kuyu, en tepesinde sönük bir ay küresi. Ay sönünce deniz de durmuş.',
    son: 'Küre yandı. Işığı denizin üzerinden geçti, ardından gökyüzündeki ay kıpırdadı. Kuyunun duvarlarında binlerce küçük ışık yandı. Onları çağıranlar bunlardı.', sonBas: 'Deniz uyandı',
    ipucu: 'Birinci kat: Işıl ay taşında beklerken Tik kolu çekip suyu kilitler. İkinci kat: Tik aynayı çevirir, sala döner, Işıl en son lambaya girer. Üçüncü kat: Işıl yuvaya girince kristalin kapağı iner, Tik saldan vurur.',
    parca: [
      { x: -2, z: -2, y: -1.3, m: ['=====', '=====', '=====', '=====', '====='], yuz: .15, yuvar: 1 },
      { x: -6, z: 1, y: -1.2, m: ['.,. ', 'T.Y.', '.,..', '.C,.', ' ...'], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' } } },
      { x: 3, z: 0, y: -.4, m: ['.,.', '.S.', ',..'], n: { S: { t: 'soket', s: 'a', ay: 1 } } },
      { x: -2, z: -5, m: ['..,V.', '.C...', ',...,'], n: { V: { t: 'kol', s: 'l' }, C: { t: 'kayit' } } },
      { x: 3, z: -6, m: ['.,..,.', '..,.A.', '.....,', '.  ...'], n: { A: { t: 'ayna', yon: 0 } } },
      { x: -7, z: -6, m: ['.,.. ', '.R,..', '.,...', ' ....'], n: { R: { t: 'alici', s: 'b', kalici: 1 } } },
      { x: 6, z: -2, m: ['..,', '.F.', ',..'], n: { F: { t: 'fener', yon: 0 } } },
      { x: -5, z: -2, y: 1.5, m: ['.,.', '.C.', ',..', '...'], n: { C: { t: 'kayit' } } },
      { x: 4, z: 3, y: 1.6, m: ['.S.', ' , '], n: { S: { t: 'soket', s: 'c1' } } },
      { x: 0, z: 8, y: 1.4, m: ['K'], n: { K: { t: 'kristal', s: 'c' } } }, { x: -1, z: 6, y: 1.4, m: ['###'], kay: { s: 'c1', y: -1.9, sure: .5, kapi: 1 } },
      { x: 3, z: -6, y: 3, m: ['.,  ', ',.  ', '..,.', '.,P.', '...,', '.,..'], n: { P: { t: 'plaka', s: 'pp', kalici: 1 } } },
      { x: -4, z: -11, y: 3, m: ['..,...,', '...X...', '.,.....', '###.###', '..,.,..', '.,...,.'], n: { X: { t: 'cikis', ay: 1 } } }, { x: -1, z: -8, y: 3, m: ['#'], kay: { s: 'pp', y: -1.7, sure: .7, kapi: 1 } },
      { x: 5, z: 6, y: -1.2, m: [',i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 1, z: 7, y: -1.2, m: [' ,.. ', '.A.,,', ' ,.. '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -10, z: 0, y: -1, m: ['o.'], n: { o: P } }, { x: 11, z: -4, y: .2, m: ['.o'], n: { o: P } }, { x: -9, z: -3, y: 2.8, m: ['o.'], n: { o: P } }
    ]
  },
  // --- gizli bölümler: gezegenin üç anahtarı bulununca açılır
  {
    ad: 'Kayıp Atölye', gizli: 0, odul: 'altin', ozet: 'Ortadaki çarkın aynası ışını iki alıcıya da göndersin. Çarkı Işıl döndürür, aynayı Tik.', gok: 'gece', atolye: 1,
    giris: 'Üç anahtar da aynı kapıya aitmiş. İçeride toz, durmuş bir çark ve raflarda sıra sıra uyuyan makineler var. Hepsi Tik’e benziyor.',
    son: 'Işın son alıcıya da değdi. Raflardaki ekranlar birer birer yandı. Tik uzun süre hiçbir şey yapmadan onlara baktı.', sonBas: 'Atölye uyandı',
    ipucu: 'Mil çarkı uzaktan döndürür. Tik çarkın göbeğine çıkıp aynayı çevirebilir. Çark dönünce ayna da döner. Alıcılar bir kez yanınca yanık kalır.',
    parca: [
      { x: 0, z: 7, m: ['..,...,..', '.,..F..,.', '.T.Y..M..', ',......,.', ' .,..... '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, F: { t: 'fener', yon: 0 }, M: { t: 'mil', hedef: 'q' } } },
      { id: 'q', x: 1, z: 0, rot: 1, m: ['       ', '       ', '  ===  ', '  =A===', '  ===  ', '   =   ', '   =   '], n: { A: { t: 'ayna', yon: 0 } }, don: {}, cark: 1 },
      { x: -4, z: 1, m: ['.,.', '...', '.R.', ',..', '...'], n: { R: { t: 'alici', s: 'r1', kalici: 1 } } }, { x: 10, z: 1, m: ['.,.', '...', '.R.', ',..', '...'], n: { R: { t: 'alici', s: 'r2', kalici: 1 } } },
      { x: 0, z: -6, m: ['.,.....,.', '...,X....', '.,.....,.', '####.####', '..,...,..', '.,.....,.'], n: { X: { t: 'cikis' } } }, { x: 4, z: -3, m: ['#'], kay: { s: 'r1+r2', y: -1.7, sure: 1, kapi: 1 } },
      { x: -5, z: 10, m: ['.o'], n: { o: P } }, { x: 12, z: -4, m: ['o,'], n: { o: P } }, { x: -4, z: -4, m: ['o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Ayın Arkası', gizli: 1, odul: 'kutup', ozet: 'Sekiz parıltının hepsini toplayın, kapı açılsın.', gok: 'ay', ay: 1,
    giris: 'Son anahtar bir kapıyı değil, gökyüzünü açtı. Şimdi ayın öbür yüzündeler. Gelgit aşağıda, mavi bir bilye kadar.',
    son: 'Sekiz parıltı bir araya geldi ve gökyüzüne yazıldı. Artık oradan bakan herkes iki küçük yıldız görecek, yan yana.', sonBas: 'Yan yana iki yıldız',
    ipucu: 'Uzak kayalara yalnız Işıl varır, aralarda durup enerjisini doldursun. Batıdaki kalkanı Tik plakada durarak açar. Doğudaki yuvaya Işıl girince basamak yükselir.',
    parca: [
      { x: 0, z: 0, m: ['   ..,...,..   ', '  ...... .....  '.slice(0, 15), '.o... ...,.....', '......   ......', '..,......P..o..', '.....,.........', '..   ....T.Y...', '.     ..,....,.', '..   ..........', ' ....,....,....', '   ........    '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, P: { t: 'plaka', s: 'p1' }, o: P } },
      { x: -4, z: 3, m: ['###', '#oK', '###'], n: { K: { t: 'kalkan', s: 'p1' }, o: P } }, { x: -1, z: 4, m: ['.'] },
      { x: 15, z: 4, y: -.02, m: ['==', '=='], kay: { s: 's1', y: 1.6, sure: 1.2 } }, { x: 17, z: 3, y: 1.6, m: [' .,', '.o.', '.. '], n: { o: P } }, { x: 17, z: 9, y: .2, m: ['.S'], n: { S: { t: 'soket', s: 's1' } } },
      { x: 3, z: -5, y: .3, m: ['.,', '..'] }, { x: -1, z: -8, y: .5, m: ['o.'], n: { o: P } }, { x: 11, z: -5, y: .4, m: ['.o'], n: { o: P } },
      { x: 2, z: 14, y: .2, m: ['.,'] }, { x: -3, z: 17, y: .4, m: ['o.'], n: { o: P } }, { x: 12, z: 14, y: .3, m: ['.o'], n: { o: P } },
      { x: 5, z: -4, m: [' ... ', '..X..', ' ... '], n: { X: { t: 'cikis' } } }, { x: 7, z: -1, m: ['#'], kay: { s: 'hepsi', y: -1.7, sure: 1, kapi: 1 } }, { x: 6, z: -1, m: ['# #'] }
    ]
  },
  {
    ad: 'Dipteki Dev', gez: 1, ozet: 'Kol Tik’in durduğu yere iner. Işıl mengenenin yuvasına girince kolu kıstırır.', gok: 'firtina', su: { y: -6.4, ilk: -.35, kat: { dolu: -.35 }, v: .8 },
    boss: { ahtapot: 1, ev: { x: 7, z: -9 }, orta: { x: 34, z: 4 }, sinir: [0, 14], zincir: [{ x: 43, z: -1 }, { x: 24, z: -2 }], iner: { x: 34, z: 16 }, dip: { z: 0 }, kol: [{ x: 28, z: 10.4 }, { x: 40, z: 8 }, { x: 36, z: 5.6 }], yuva: { y: 4, z: -7 } },
    asama: ['Tik mengenenin hizasında dursun, gölge belirince yana kaçsın. Işıl yuvadayken inen kol kıstırılır, Tik de kilidi açar.', 'Ada batıyor. İkiniz de gemiye binin.', 'Işıl gemiyi zincirli kayaya yanaştırsın. Tik zıpkının başına geçip zincire nişan alsın ve atsın. Saplanınca Tik asılsın, Işıl gemiyi kayadan uzağa sürsün. Kol inerken gemi yana kaysın, kol boşa insin. Gerilim dolunca zincir kopar.', 'Deniz çekildi, dev kuma oturdu. Artık saldırmıyor. Işıl kolların ışıklı ucunda parlasın, Tik altından geçip son kilide varsın.', 'Dev avucunu açtı, ikiniz de üstüne çıkın. Yukarıda Tik kolu çeksin, Işıl soluk yumurtaya girsin.'],
    giris: 'Ay yanınca deniz uyandı. Dipte uyuyan da. Kolları ada boyunda, üstlerinde batık gemilerin zincirleri var. Kuyuya, küçük ışıklara doğru geliyor.',
    son: 'Kuyudaki küçük ışıklar onun yavrularıymış. Tik ile Işıl’ı da annelerinin zincirlerini açsınlar diye çağırmışlar. Işıl en soluk yumurtaya dokundu, hepsi birden yandı. Dev, gözünü ilk kez kapattı.', sonBas: 'Dev uyudu',
    ipucu: 'Dev, Tik’in ağır adımlarını duyar, Işıl’ı fark etmez. Yerdeki kolun içinden geçilmez, kilide iki yanından da uzanılır. Girdabın ortasına yaklaşmayın.',
    parca: [
      { x: 0, z: 0, m: [' U,.,. ...,.U. ', '.,,...,,....,,.', '..,.....,......', '...K..,,...K..,', ',,......,,.....', '.,,,....,....,,', '.....T..Y...,,.', '.S..,,...,,..U.', ' .,,.... ..,.. '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, K: { t: 'mengene' }, U: { t: 'sus' }, S: { t: 'soket', s: 'm1' } } },
      { x: 11, z: 10, y: .1, m: [' . ', '.S,', ' , '], n: { S: { t: 'soket', s: 'm2' } } },
      { x: 5, z: 9, m: ['.,.,.', ' ... '], kay: { s: 'b1', y: -26, sure: 2.6, dus: 1 } }, { x: -1, z: 2, m: ['.', ',', '.', '.'], kay: { s: 'b1', y: -26, sure: 3, dus: 1 } },
      { x: 15, z: 2, y: -6, m: [' = ', '===', '=D=', '===', '=H=', '===', '==='], n: { D: { t: 'dumen' }, H: { t: 'kanca' } }, yuz: .15, sur: { x: [15, 50], z: [-9, 20], v: 4.6, s: 'b2' }, gemi: 1 },
      { x: 42, z: -2, y: -1.2, m: ['232', '333', '23 '], kaya: 1 }, { x: 23, z: -3, y: -1.2, m: ['323', '333', ' 32'], kaya: 1 },
      { cukur: 1, x: 26, z: -2, y: -6, m: ['    ,,,,,,,,,    ', '  ,,,,,,,,,,,,,  ', ' ,,,,,,,,,,,,,,, ', ' ,,,,,,,,,,,,,,, ', ',,,,,,,,,,,,,,,,,', ',,,,,,,,L,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',o,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,, ', ' ,,,,,,,,,,,,,,, ', '  ,,,,,,,,,,,,,  '], n: { L: { t: 'kilit' }, o: P } },
      { el: 1, x: 32, z: 2, y: -5.75, m: [' ... ', '.....', '.....', '.....', ' ... '] },
      { x: 30, z: -16, y: 4, kalin: 11, yuvasi: 1, m: ['  ..,..  ', ' .,...,. ', '....Y....', '.,......,', '.....V...', ',..,...,.', ' ..,.... '], n: { Y: { t: 'yuva', s: 'yv', yumurta: 1 }, V: { t: 'kol', s: 'yv' } } },
      { x: -4, z: 7, y: .1, m: ['i,'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -8, z: 8, m: [' ,.. ', '.,G.,', ' ,.. '], n: { G: { t: 'gorunum', g: 'kaptan' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 3, z: 12, y: .2, m: ['.o'], n: { o: P } }, { x: -5, z: 1, y: .3, m: ['o,'], n: { o: P } }, { x: 16, z: 11, y: .2, m: ['Y.'], n: { Y: { t: 'yurek' } } }
    ]
  }
];
// Gezegenler: b sırayla oynanan bölümler, gizli ise üç anahtarla açılan bölüm. Sıra numaraları kayıtta kullanılır, değişmemeli.
const DUNYA = [{ ad: 'Fener Adaları', b: [0, 1, 2, 3, 4, 5], gizli: 10 }, { ad: 'Gelgit', b: [6, 7, 8, 9, 12], gizli: 11 }];
if (typeof module !== 'undefined') module.exports = { BOLUM, DUNYA };
