// Каталог. Бағалар болжамды (желтоқсан 2026): дүкен растағаннан кейін price өрістерін ғана ауыстыру жеткілікті.
// approx: true болса, өлшем өндіруші бетінен тексерілмеген, сайтта «≈» белгісімен шығады.
// shop: true болса, бөлшек @fps_shopp жинақтарында қолданылған.

export const SHOP = {
  phone: '77757784312',
  instagram: 'https://www.instagram.com/fps_shopp/',
  cities: ['Астана', 'Актау'],
};

export const CATS = ['cpu', 'board', 'gpu', 'ram', 'ssd', 'psu', 'cooler', 'case']; // жүйелік блок
export const PERI = ['monitor', 'keyboard', 'mouse', 'headset', 'pad']; // периферия, міндетті емес
export const ALL = [...CATS, ...PERI];

const cpu = [
  { id: 'i3-12100f', brand: 'intel', name: 'Intel Core i3-12100F', mark: 'i3-12100F', socket: 'LGA1700', cores: 4, threads: 8, boost: 4.3, power: 89, igpu: false, mem: ['DDR4', 'DDR5'], game: 82, work: 46, price: 46000 },
  { id: 'i5-12400', brand: 'intel', name: 'Intel Core i5-12400', mark: 'i5-12400', socket: 'LGA1700', cores: 6, threads: 12, boost: 4.4, power: 117, igpu: true, mem: ['DDR4', 'DDR5'], game: 100, work: 68, price: 79000 },
  { id: 'i5-12600kf', brand: 'intel', name: 'Intel Core i5-12600KF', mark: 'i5-12600KF', socket: 'LGA1700', cores: 10, threads: 16, boost: 4.9, power: 150, igpu: false, mem: ['DDR4', 'DDR5'], game: 113, work: 96, price: 78000, shop: true },
  { id: 'i5-14400f', brand: 'intel', name: 'Intel Core i5-14400F', mark: 'i5-14400F', socket: 'LGA1700', cores: 10, threads: 16, boost: 4.7, power: 148, igpu: false, mem: ['DDR4', 'DDR5'], game: 108, work: 90, price: 95000, shop: true },
  { id: 'i5-14600kf', brand: 'intel', name: 'Intel Core i5-14600KF', mark: 'i5-14600KF', socket: 'LGA1700', cores: 14, threads: 20, boost: 5.3, power: 181, igpu: false, mem: ['DDR4', 'DDR5'], game: 133, work: 135, price: 122000 },
  { id: 'i7-14700kf', brand: 'intel', name: 'Intel Core i7-14700KF', mark: 'i7-14700KF', socket: 'LGA1700', cores: 20, threads: 28, boost: 5.6, power: 253, igpu: false, mem: ['DDR4', 'DDR5'], game: 143, work: 195, price: 189000 },
  { id: 'u5-225f', brand: 'intel', name: 'Intel Core Ultra 5 225F', mark: 'Ultra 5 225F', socket: 'LGA1851', cores: 10, threads: 10, boost: 4.9, power: 121, igpu: false, mem: ['DDR5'], game: 116, work: 108, price: 99000 },
  { id: 'u7-265kf', brand: 'intel', name: 'Intel Core Ultra 7 265KF', mark: 'Ultra 7 265KF', socket: 'LGA1851', cores: 20, threads: 20, boost: 5.5, power: 250, igpu: false, mem: ['DDR5'], game: 140, work: 205, price: 172000 },
  { id: 'u9-285k', brand: 'intel', name: 'Intel Core Ultra 9 285K', mark: 'Ultra 9 285K', socket: 'LGA1851', cores: 24, threads: 24, boost: 5.7, power: 250, igpu: true, mem: ['DDR5'], game: 143, work: 240, price: 318000 },
  { id: 'r5-5600', brand: 'amd', name: 'AMD Ryzen 5 5600', mark: 'Ryzen 5 5600', socket: 'AM4', cores: 6, threads: 12, boost: 4.4, power: 76, igpu: false, mem: ['DDR4'], game: 93, work: 64, price: 52000 },
  { id: 'r7-5700x3d', brand: 'amd', name: 'AMD Ryzen 7 5700X3D', mark: 'Ryzen 7 5700X3D', socket: 'AM4', cores: 8, threads: 16, boost: 4.1, power: 105, igpu: false, mem: ['DDR4'], game: 128, work: 76, price: 128000 },
  { id: 'r5-7500f', brand: 'amd', name: 'AMD Ryzen 5 7500F', mark: 'Ryzen 5 7500F', socket: 'AM5', cores: 6, threads: 12, boost: 5.0, power: 88, igpu: false, mem: ['DDR5'], game: 122, work: 84, price: 72000, shop: true },
  { id: 'r5-8600g', brand: 'amd', name: 'AMD Ryzen 5 8600G', mark: 'Ryzen 5 8600G', socket: 'AM5', cores: 6, threads: 12, boost: 5.0, power: 88, igpu: true, strongIgpu: true, mem: ['DDR5'], game: 100, work: 82, price: 96000 },
  { id: 'r5-9600x', brand: 'amd', name: 'AMD Ryzen 5 9600X', mark: 'Ryzen 5 9600X', socket: 'AM5', cores: 6, threads: 12, boost: 5.4, power: 88, igpu: true, mem: ['DDR5'], game: 136, work: 98, price: 108000 },
  { id: 'r7-7800x3d', brand: 'amd', name: 'AMD Ryzen 7 7800X3D', mark: 'Ryzen 7 7800X3D', socket: 'AM5', cores: 8, threads: 16, boost: 5.0, power: 162, igpu: true, mem: ['DDR5'], game: 172, work: 104, price: 192000 },
  { id: 'r7-9800x3d', brand: 'amd', name: 'AMD Ryzen 7 9800X3D', mark: 'Ryzen 7 9800X3D', socket: 'AM5', cores: 8, threads: 16, boost: 5.2, power: 162, igpu: true, mem: ['DDR5'], game: 193, work: 128, price: 238000 },
  { id: 'r7-9850x3d', brand: 'amd', name: 'AMD Ryzen 7 9850X3D', mark: 'Ryzen 7 9850X3D', socket: 'AM5', cores: 8, threads: 16, boost: 5.6, power: 162, igpu: true, mem: ['DDR5'], game: 200, work: 133, price: 269000, shop: true },
  { id: 'r9-9950x3d2', brand: 'amd', name: 'AMD Ryzen 9 9950X3D2 Dual Edition', mark: 'Ryzen 9 9950X3D2', socket: 'AM5', cores: 16, threads: 32, boost: 5.6, power: 250, igpu: true, mem: ['DDR5'], game: 200, work: 268, price: 498000, shop: true },
];

// vrm — тақта ұзақ уақыт сенімді ұстай алатын процессор қуаты, Вт (Claude бағасы)
const board = [
  { id: 'asus-h610m-k', maker: 'ASUS', name: 'ASUS Prime H610M-K D4', chipset: 'H610', socket: 'LGA1700', form: 'mATX', mem: 'DDR4', slots: 2, memMax: 3200, m2: 1, wifi: false, vrm: 120, color: 'black', sink: 'silver', price: 39000 },
  { id: 'asrock-b760m-pro-rs-d4', maker: 'ASRock', name: 'ASRock B760M Pro RS/D4', chipset: 'B760', socket: 'LGA1700', form: 'mATX', mem: 'DDR4', slots: 4, memMax: 5333, m2: 2, wifi: false, vrm: 200, color: 'black', sink: 'silver', price: 63000, shop: true },
  { id: 'asus-b760m-a-d4', maker: 'ASUS', name: 'ASUS Prime B760M-A WiFi D4', chipset: 'B760', socket: 'LGA1700', form: 'mATX', mem: 'DDR4', slots: 4, memMax: 5333, m2: 2, wifi: true, vrm: 190, color: 'black', sink: 'silver', price: 70000, shop: true },
  { id: 'msi-b760-p-d4', maker: 'MSI', name: 'MSI PRO B760-P WiFi DDR4', chipset: 'B760', socket: 'LGA1700', form: 'ATX', mem: 'DDR4', slots: 4, memMax: 5333, m2: 2, wifi: true, vrm: 215, color: 'black', sink: 'silver', price: 75000, shop: true },
  { id: 'msi-z790-tomahawk', maker: 'MSI', name: 'MSI MAG Z790 Tomahawk WiFi', chipset: 'Z790', socket: 'LGA1700', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 7200, m2: 4, wifi: true, vrm: 320, color: 'black', sink: 'black', accent: '#ffd83a', price: 134000 },
  { id: 'msi-b860m-a', maker: 'MSI', name: 'MSI PRO B860M-A WiFi', chipset: 'B860', socket: 'LGA1851', form: 'mATX', mem: 'DDR5', slots: 4, memMax: 8400, m2: 2, wifi: true, vrm: 250, color: 'black', sink: 'silver', price: 88000 },
  { id: 'rog-b860-a', maker: 'ASUS', name: 'ASUS ROG Strix B860-A Gaming WiFi', chipset: 'B860', socket: 'LGA1851', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 8600, m2: 4, wifi: true, vrm: 300, color: 'white', sink: 'white', accent: '#b9a7ff', price: 142000 },
  { id: 'tuf-z890', maker: 'ASUS', name: 'ASUS TUF Gaming Z890-Plus WiFi', chipset: 'Z890', socket: 'LGA1851', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 9000, m2: 4, wifi: true, vrm: 330, color: 'black', sink: 'graphite', accent: '#f0a32b', price: 168000 },
  { id: 'gigabyte-a520m-k', maker: 'GIGABYTE', name: 'Gigabyte A520M K V2', chipset: 'A520', socket: 'AM4', form: 'mATX', mem: 'DDR4', slots: 2, memMax: 5100, m2: 1, wifi: false, vrm: 110, color: 'black', sink: 'graphite', price: 31000 },
  { id: 'msi-b550m-vdh', maker: 'MSI', name: 'MSI B550M PRO-VDH WiFi', chipset: 'B550', socket: 'AM4', form: 'mATX', mem: 'DDR4', slots: 4, memMax: 4400, m2: 2, wifi: true, vrm: 170, color: 'black', sink: 'silver', price: 53000 },
  { id: 'gigabyte-a620m-h', maker: 'GIGABYTE', name: 'Gigabyte A620M H', chipset: 'A620', socket: 'AM5', form: 'mATX', mem: 'DDR5', slots: 2, memMax: 6400, m2: 1, wifi: false, vrm: 110, color: 'black', sink: 'graphite', price: 43000 },
  { id: 'asrock-b850m-pro-a', maker: 'ASRock', name: 'ASRock B850M Pro-A', chipset: 'B850', socket: 'AM5', form: 'mATX', mem: 'DDR5', slots: 4, memMax: 8000, m2: 2, wifi: false, vrm: 200, color: 'black', sink: 'silver', price: 79000, shop: true },
  { id: 'msi-b850-plus', maker: 'MSI', name: 'MSI B850 Gaming Plus WiFi', chipset: 'B850', socket: 'AM5', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 8200, m2: 3, wifi: true, vrm: 260, color: 'black', sink: 'black', accent: '#e4e4ea', price: 106000 },
  { id: 'rog-b850-i', maker: 'ASUS', name: 'ASUS ROG Strix B850-I Gaming WiFi', chipset: 'B850', socket: 'AM5', form: 'ITX', mem: 'DDR5', slots: 2, memMax: 8600, m2: 2, wifi: true, vrm: 220, color: 'black', sink: 'black', accent: '#ff4a55', price: 156000 },
  { id: 'aorus-x870-ice', maker: 'AORUS', name: 'Gigabyte X870 AORUS ELITE X3D ICE', chipset: 'X870', socket: 'AM5', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 8600, m2: 4, wifi: true, vrm: 320, color: 'white', sink: 'white', accent: '#7fc9ff', price: 172000, shop: true },
  { id: 'aorus-x870e', maker: 'AORUS', name: 'GIGABYTE X870E AORUS ELITE X3D', chipset: 'X870E', socket: 'AM5', form: 'ATX', mem: 'DDR5', slots: 4, memMax: 9000, m2: 4, wifi: true, vrm: 330, color: 'black', sink: 'graphite', accent: '#ff7a2f', price: 189000, shop: true },
];

// idx — ойындағы салыстырмалы жылдамдық, RTX 5060 = 100. psu — өндіруші кеңес беретін блок қуаты
const gpu = [
  { id: 'rtx3050-ventus', vendor: 'nvidia', name: 'MSI RTX 3050 Ventus 2X 6GB', chip: 'RTX 3050', vram: 6, len: 189, h: 109, t: 42, power: 70, psu: 300, plug: 'none', idx: 46, fans: 2, style: 'ventus', color: 'black', price: 98000, approx: true },
  { id: 'rtx5050-wind', vendor: 'nvidia', name: 'Gigabyte RTX 5050 Windforce OC 8GB', chip: 'RTX 5050', vram: 8, len: 208, h: 120, t: 40, power: 130, psu: 550, plug: '8', idx: 74, fans: 2, style: 'wind', color: 'black', price: 152000, approx: true },
  { id: 'arc-b580', vendor: 'intel', name: 'Intel Arc B580 Limited Edition 12GB', chip: 'ARC B580', vram: 12, len: 272, h: 115, t: 40, power: 190, psu: 600, plug: '8', idx: 93, fans: 2, style: 'arc', color: 'black', price: 158000, approx: true },
  { id: 'rtx5060-inf2', vendor: 'nvidia', name: 'Palit RTX 5060 Infinity 2 OC 8GB', chip: 'RTX 5060', vram: 8, len: 262, h: 126, t: 40, power: 150, psu: 550, plug: '8', idx: 100, fans: 2, style: 'infinity', color: 'black', price: 205000, shop: true },
  { id: 'rtx5060-dual-w', vendor: 'nvidia', name: 'ASUS RTX 5060 Dual White OC 8GB', chip: 'RTX 5060', vram: 8, len: 228, h: 123, t: 50, power: 150, psu: 550, plug: '8', idx: 100, fans: 2, style: 'dual', color: 'white', price: 212000, approx: true, shop: true },
  { id: 'rx9060xt-pulse', vendor: 'amd', name: 'Sapphire Pulse RX 9060 XT 16GB', chip: 'RX 9060 XT', vram: 16, len: 240, h: 124, t: 45, power: 160, psu: 550, plug: '8', idx: 109, fans: 2, style: 'pulse', color: 'black', price: 238000, approx: true },
  { id: 'rtx5060ti-dual', vendor: 'nvidia', name: 'Palit RTX 5060 Ti Dual 8GB', chip: 'RTX 5060 Ti', vram: 8, len: 262, h: 126, t: 40, power: 180, psu: 600, plug: '8', idx: 116, fans: 2, style: 'palit', color: 'black', price: 248000, shop: true },
  { id: 'rtx5070-ventus', vendor: 'nvidia', name: 'MSI RTX 5070 Ventus 2X OC 12GB', chip: 'RTX 5070', vram: 12, len: 236, h: 126, t: 50, power: 220, psu: 650, plug: '16', idx: 162, fans: 2, style: 'ventus', color: 'black', price: 362000, approx: true },
  { id: 'rx9070xt-pulse', vendor: 'amd', name: 'Sapphire Pulse RX 9070 XT 16GB', chip: 'RX 9070 XT', vram: 16, len: 320, h: 120, t: 61, power: 304, psu: 750, plug: '2x8', idx: 200, fans: 3, style: 'pulse', color: 'black', price: 446000, approx: true },
  { id: 'rtx5070ti-ice', vendor: 'nvidia', name: 'Gigabyte RTX 5070 Ti Eagle OC ICE 16GB', chip: 'RTX 5070 Ti', vram: 16, len: 304, h: 126, t: 50, power: 300, psu: 750, plug: '16', idx: 206, fans: 3, style: 'eagle', color: 'white', price: 562000, approx: true },
  { id: 'rtx5070ti-gps', vendor: 'nvidia', name: 'Palit RTX 5070 Ti GamingPro-S 16GB', chip: 'RTX 5070 Ti', vram: 16, len: 332, h: 127, t: 50, power: 300, psu: 750, plug: '16', idx: 206, fans: 3, style: 'gamingpro', color: 'black', rgb: true, price: 538000, shop: true },
  { id: 'rtx5080-fe', vendor: 'nvidia', name: 'NVIDIA RTX 5080 Founders Edition 16GB', chip: 'RTX 5080', vram: 16, len: 304, h: 137, t: 40, power: 360, psu: 850, plug: '16', idx: 238, fans: 2, style: 'fe', color: 'black', price: 798000, shop: true },
  { id: 'rtx5090-astral', vendor: 'nvidia', name: 'ASUS ROG Astral RTX 5090 OC 32GB', chip: 'RTX 5090', vram: 32, len: 358, h: 149, t: 76, power: 575, psu: 1000, plug: '16', idx: 338, fans: 3, style: 'astral', color: 'black', rgb: true, price: 2090000 },
];

const ram = [
  { id: 'd35-16', name: 'ADATA XPG Gammix D35 16GB', type: 'DDR4', size: 16, sticks: 2, mhz: 3200, cl: 16, h: 34, style: 'gammix', color: 'black', price: 108000, shop: true },
  { id: 'd35g-16', name: 'ADATA XPG Spectrix D35G RGB 16GB', type: 'DDR4', size: 16, sticks: 2, mhz: 3200, cl: 16, h: 40, style: 'spectrix', color: 'white', rgb: true, price: 114000, shop: true },
  { id: 'fury4-16', name: 'Kingston Fury Beast 16GB', type: 'DDR4', size: 16, sticks: 2, mhz: 3600, cl: 17, h: 34, style: 'fury', color: 'black', price: 112000 },
  { id: 'd35-32', name: 'ADATA XPG Gammix D35 32GB', type: 'DDR4', size: 32, sticks: 2, mhz: 3200, cl: 16, h: 34, style: 'gammix', color: 'black', price: 189000, shop: true },
  { id: 'fury5-16', name: 'Kingston Fury Beast 16GB', type: 'DDR5', size: 16, sticks: 2, mhz: 5600, cl: 40, h: 35, style: 'fury', color: 'black', price: 156000 },
  { id: 'blade-32-5600', name: 'ADATA XPG Lancer Blade 32GB', type: 'DDR5', size: 32, sticks: 2, mhz: 5600, cl: 46, h: 33, style: 'blade', color: 'black', price: 268000, shop: true },
  { id: 'blade-32-6000', name: 'ADATA XPG Lancer Blade 32GB', type: 'DDR5', size: 32, sticks: 2, mhz: 6000, cl: 30, h: 33, style: 'blade', color: 'black', price: 345000, shop: true },
  { id: 'blade-rgb-32', name: 'ADATA XPG Lancer Blade RGB 32GB', type: 'DDR5', size: 32, sticks: 2, mhz: 6000, cl: 30, h: 40, style: 'blade', color: 'white', rgb: true, price: 372000, shop: true },
  { id: 'fury5-rgb-32', name: 'Kingston Fury Beast RGB 32GB', type: 'DDR5', size: 32, sticks: 2, mhz: 6000, cl: 36, h: 42, style: 'fury', color: 'black', rgb: true, price: 354000 },
  { id: 'trident-64', name: 'G.Skill Trident Z5 Neo RGB 64GB', type: 'DDR5', size: 64, sticks: 2, mhz: 6000, cl: 30, h: 44, style: 'trident', color: 'black', rgb: true, price: 695000 },
];

const ssd = [
  { id: 'nv3-500', name: 'Kingston NV3 500GB', size: 0.5, gen: 4, read: 5000, write: 3000, style: 'nv3', price: 56000 },
  { id: 'nv3-1', name: 'Kingston NV3 1TB', size: 1, gen: 4, read: 6000, write: 4000, style: 'nv3', price: 92000, shop: true },
  { id: 'kc3000-1', name: 'Kingston KC3000 1TB', size: 1, gen: 4, read: 7000, write: 6000, style: 'kc', price: 122000, shop: true },
  { id: 'evo-plus-1', name: 'Samsung 990 EVO Plus 1TB', size: 1, gen: 4, read: 7150, write: 6300, style: 'evo', price: 126000, shop: true },
  { id: 'nv3-2', name: 'Kingston NV3 2TB', size: 2, gen: 4, read: 6000, write: 5000, style: 'nv3', price: 172000 },
  { id: '9100-2', name: 'Samsung 9100 PRO 2TB', size: 2, gen: 5, read: 14700, write: 13400, style: 'pro', price: 298000 },
];

const psu = [
  { id: 'pf500', name: 'DeepCool PF500', w: 500, cert: '80+', modular: false, len: 140, color: 'black', plug16: false, price: 17500 },
  { id: 'ha650', name: '1stPlayer HA-650AC1', w: 650, cert: '80+', modular: false, len: 140, color: 'black', plug16: false, price: 23000, shop: true },
  { id: 'vic650', name: 'FSP VIC-650BD', w: 650, cert: 'Bronze', modular: false, len: 140, color: 'black', plug16: false, price: 29000, shop: true },
  { id: 'pf700x', name: 'DeepCool GamerStorm PF700X-HD', w: 700, cert: 'Bronze', modular: false, len: 140, color: 'white', plug16: false, price: 33000, shop: true },
  { id: 'pn850m', name: 'DeepCool PN850M', w: 850, cert: 'Gold', modular: true, len: 140, color: 'black', plug16: true, price: 59000 },
  { id: 'sx850p', name: 'Lian Li SX0850P', w: 850, cert: 'Platinum', modular: true, len: 130, color: 'black', plug16: true, price: 92000, shop: true },
  { id: 'rs1000g', name: 'Lian Li RS1000G', w: 1000, cert: 'Gold', modular: true, len: 160, color: 'white', plug16: true, price: 104000, shop: true },
  { id: 'thor1200', name: 'ASUS ROG Thor 1200P2', w: 1200, cert: 'Platinum', modular: true, len: 190, color: 'black', plug16: true, oled: true, price: 215000 },
];

const SOCK = ['LGA1700', 'LGA1851', 'AM4', 'AM5'];
const cooler = [
  { id: 'box-intel', name: 'Intel Laminar RM1', type: 'box', h: 47, tdp: 95, sockets: ['LGA1700'], style: 'laminar', color: 'black', price: 5000 },
  { id: 'box-amd', name: 'AMD Wraith Stealth', type: 'box', h: 54, tdp: 90, sockets: ['AM4', 'AM5'], style: 'wraith', color: 'black', price: 5000 },
  { id: 'ag400', name: 'DeepCool AG400 ARGB', type: 'air', h: 150, tdp: 220, sockets: SOCK, towers: 1, fans: 1, style: 'ag', color: 'black', rgb: true, price: 14500 },
  { id: 'se224', name: 'ID-Cooling SE-224-XTS ARGB', type: 'air', h: 151, tdp: 220, sockets: SOCK, towers: 1, fans: 1, style: 'se', color: 'black', rgb: true, price: 17500, shop: true },
  { id: 'rt620', name: 'PCCooler RT620 ARGB', type: 'air', h: 157, tdp: 265, sockets: SOCK, towers: 2, fans: 2, style: 'rt', color: 'black', rgb: true, price: 23000, shop: true },
  { id: 'ag620w', name: 'DeepCool AG620 G2 WH ARGB', type: 'air', h: 156, tdp: 260, sockets: SOCK, towers: 2, fans: 2, style: 'ag', color: 'white', rgb: true, price: 29000, shop: true },
  { id: 'nhd15', name: 'Noctua NH-D15 G2', type: 'air', h: 168, tdp: 280, sockets: SOCK, towers: 2, fans: 2, style: 'noctua', color: 'silver', price: 82000 },
  { id: 'le520', name: 'DeepCool LE520 ARGB 240', type: 'aio', rad: 240, tdp: 280, sockets: SOCK, style: 'round', color: 'black', rgb: true, price: 44000 },
  { id: 'lf3-280', name: 'Arctic Liquid Freezer III 280', type: 'aio', rad: 280, tdp: 330, sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], style: 'arctic', color: 'black', price: 58000 },
  { id: 'vistek360', name: 'Cougar Poseidon Vistek Pro ARGB 360', type: 'aio', rad: 360, tdp: 340, sockets: SOCK, style: 'round', lcd: true, color: 'black', rgb: true, price: 88000, shop: true },
  { id: 'hydroshift', name: 'Lian Li HydroShift II LCD-C 360CL', type: 'aio', rad: 360, tdp: 350, sockets: SOCK, style: 'lcd', lcd: true, color: 'white', rgb: true, price: 148000, shop: true },
];

// rad: қай жерге қандай радиатор сияды. fans — зауыттан тұратын желдеткіштер
const kase = [
  { id: 's900', name: 'HuntKey S900', style: 'aquarium', D: 372, W: 270, H: 375, boards: ['ITX', 'mATX'], gpu: 320, cooler: 155, rad: { top: 240, side: 240 }, psu: 180, color: 'black', fanStyle: 'infinity', fans: { side: 2, top: 2, rear: 1 }, rgb: true, price: 31000, shop: true },
  { id: 'm100a', name: 'MSI MAG Forge M100A', style: 'mesh', D: 388, W: 200, H: 423, boards: ['ITX', 'mATX'], gpu: 300, cooler: 160, rad: { top: 240, front: 240 }, psu: 180, color: 'black', fanStyle: 'blades', fans: { front: 3, rear: 1 }, rgb: true, rainbow: true, price: 30000, shop: true },
  { id: 'c60b', name: 'Ocypus Gamma C60 BK ARGB', style: 'mesh', D: 392, W: 216, H: 463, boards: ['ITX', 'mATX', 'ATX'], gpu: 330, cooler: 165, rad: { top: 240, front: 360 }, psu: 170, color: 'black', fanStyle: 'blades', fans: { front: 3, rear: 1 }, rgb: true, price: 32000, shop: true, approx: true },
  { id: 'c60w', name: 'Ocypus Gamma C60 WH ARGB', style: 'mesh', D: 392, W: 216, H: 463, boards: ['ITX', 'mATX', 'ATX'], gpu: 330, cooler: 165, rad: { top: 240, front: 360 }, psu: 170, color: 'white', fanStyle: 'blades', fans: { front: 3, rear: 1 }, rgb: true, price: 34000, shop: true, approx: true },
  { id: 'cfv235', name: 'Cougar CFV235', style: 'aquarium', D: 460, W: 235, H: 493, boards: ['ITX', 'mATX', 'ATX'], gpu: 400, cooler: 175, rad: { top: 360 }, psu: 200, single: true, color: 'black', fanStyle: 'edge', fans: { side: 3, rear: 1 }, rgb: true, price: 52000, shop: true },
  { id: 'o11mini', name: 'Lian Li O11 Dynamic Mini V2 Flow', style: 'aquarium', D: 424, W: 273, H: 400, boards: ['ITX', 'mATX', 'ATX'], gpu: 400, cooler: 160, rad: { top: 360, side: 240 }, psu: 200, color: 'white', fanStyle: 'edge', fans: { side: 2, bottom: 3, rear: 1 }, rgb: true, price: 89000, shop: true },
  { id: 'north', name: 'Fractal Design North', style: 'wood', D: 447, W: 215, H: 469, boards: ['ITX', 'mATX', 'ATX'], gpu: 355, cooler: 170, rad: { top: 240, front: 360 }, psu: 255, color: 'black', fanStyle: 'plain', fans: { front: 2 }, price: 98000 },
  { id: 'ch160', name: 'DeepCool CH160', style: 'cube', D: 336, W: 200, H: 284, boards: ['ITX', 'mATX'], gpu: 305, cooler: 172, rad: {}, psu: 160, color: 'black', fanStyle: 'plain', fans: { rear: 1 }, price: 29000, approx: true },
];


// ── Периферия ──────────────────────────────────────────────────────────
// need: осы экранға жайлы ойнау үшін видеокартаның ең аз индексі
const monitor = [
  { id: 'xiaomi-g24i', name: 'Xiaomi G24i', diag: 23.8, res: '1920×1080', tag: 'Full HD', hz: 180, panel: 'IPS', need: 40, color: 'black', style: 'slim', price: 52000 },
  { id: 'msi-275qf', name: 'MSI MAG 275QF', diag: 27, res: '2560×1440', tag: '2K', hz: 180, panel: 'IPS', need: 95, color: 'black', style: 'tripod', price: 99000 },
  { id: 'odyssey-g5', name: 'Samsung Odyssey G5 34"', diag: 34, res: '3440×1440', tag: '2K Ultrawide', hz: 165, panel: 'VA', need: 115, wide: true, curved: true, color: 'black', style: 'slim', price: 205000 },
  { id: 'lg-27gr93u', name: 'LG UltraGear 27GR93U', diag: 27, res: '3840×2160', tag: '4K', hz: 144, panel: 'IPS', need: 160, color: 'black', style: 'tripod', price: 245000 },
  { id: 'xl2566k', name: 'ZOWIE XL2566K', diag: 24.5, res: '1920×1080', tag: 'Full HD', hz: 360, panel: 'TN', need: 100, color: 'black', style: 'esport', price: 265000 },
  { id: 'pg27aqwp', name: 'ASUS ROG Swift PG27AQWP-W', diag: 26.5, res: '2560×1440', tag: '2K', hz: 540, panel: 'OLED', need: 160, color: 'white', style: 'rog', price: 790000, shop: true },
];
const keyboard = [
  { id: 'aula-f75', name: 'AULA F75 Pro', size: 75, sw: 'mech', wireless: true, color: 'white', rgb: true, price: 29000 },
  { id: 'origins-core', name: 'HyperX Alloy Origins Core', size: 80, sw: 'mech', wireless: false, color: 'black', rgb: true, price: 42000 },
  { id: 'keychron-v1', name: 'Keychron V1', size: 75, sw: 'mech', wireless: false, color: 'black', rgb: true, price: 46000 },
  { id: 'tkl-rapid', name: 'Logitech G PRO X TKL Rapid', size: 80, sw: 'mag', wireless: false, color: 'black', rgb: true, price: 98000, shop: true },
  { id: 'huntsman-v3', name: 'Razer Huntsman V3 Pro TKL', size: 80, sw: 'mag', wireless: false, color: 'white', rgb: true, price: 112000 },
  { id: 'wooting-60he', name: 'Wooting 60HE+', size: 60, sw: 'mag', wireless: false, color: 'black', rgb: true, price: 115000 },
];
const mouse = [
  { id: 'g305', name: 'Logitech G305 Lightspeed', g: 99, wireless: true, shape: 'sym', color: 'white', price: 19000 },
  { id: 'haste2', name: 'HyperX Pulsefire Haste 2', g: 53, wireless: false, shape: 'sym', color: 'black', rgb: true, price: 24000 },
  { id: 'superlight2', name: 'Logitech G PRO X Superlight 2', g: 60, wireless: true, shape: 'sym', color: 'white', price: 68000 },
  { id: 'ec2-cw', name: 'ZOWIE EC2-CW', g: 77, wireless: true, shape: 'ergo', color: 'black', price: 72000 },
  { id: 'viper-v3', name: 'Razer Viper V3 Pro', g: 54, wireless: true, shape: 'sym', color: 'black', price: 76000 },
  { id: 'superstrike', name: 'Logitech G PRO X2 Superstrike', g: 61, approx: true, wireless: true, shape: 'sym', color: 'black', price: 92000, shop: true },
];
const headset = [
  { id: 'g435', name: 'Logitech G435 Lightspeed', wireless: true, g: 165, color: 'white', style: 'light', price: 31000 },
  { id: 'cloud2', name: 'HyperX Cloud II', wireless: false, g: 320, color: 'black', accent: '#c3202e', style: 'cloud', price: 36000 },
  { id: 'cloud3w', name: 'HyperX Cloud III Wireless', wireless: true, g: 330, color: 'black', accent: '#c3202e', style: 'cloud', price: 66000 },
  { id: 'nova7', name: 'SteelSeries Arctis Nova 7', wireless: true, g: 325, color: 'black', accent: '#5a5f6e', style: 'light', price: 82000 },
  { id: 'blackshark', name: 'Razer BlackShark V2 Pro', wireless: true, g: 320, color: 'black', accent: '#2fae4e', style: 'shark', price: 92000 },
  { id: 'gprox2', name: 'Logitech G PRO X 2 Lightspeed', wireless: true, g: 345, color: 'white', accent: '#8d919c', style: 'cloud', price: 118000, shop: true },
];
const pad = [
  { id: 'gigantus', name: 'Razer Gigantus V2 L', w: 450, d: 400, h: 3, color: 'black', ink: '#3fbf5f', price: 9000 },
  { id: 'g640', name: 'Logitech G640', w: 460, d: 400, h: 3, color: 'black', ink: '#aeb4c6', price: 15000 },
  { id: 'qck-xxl', name: 'SteelSeries QcK Heavy XXL', w: 900, d: 400, h: 4, color: 'black', ink: '#d6d9e4', price: 19000 },
  { id: 'gsr-se', name: 'ZOWIE G-SR-SE', w: 470, d: 390, h: 3.5, color: 'violet', ink: '#ffffff', price: 26000, shop: true },
  { id: 'g840', name: 'Logitech G840 XL', w: 900, d: 400, h: 3, color: 'black', ink: '#aeb4c6', price: 27000 },
  { id: 'mat-rgb', name: 'HyperX Pulsefire Mat RGB XL', w: 900, d: 420, h: 4, color: 'black', ink: '#e8eaf2', rgb: true, price: 32000 },
];

export const DB = { cpu, board, gpu, ram, ssd, psu, cooler, case: kase, monitor, keyboard, mouse, headset, pad };
export const byId = {};
for (const c of ALL) for (const it of DB[c]) { it.cat = c; byId[it.id] = it; }

// Дүкеннің Instagram жинақтары: құрамы мен бағасы посттан, күні посттың күні
export const BUILDS = [
  { id: 'fullhd', date: '2026-12-24', post: 'https://www.instagram.com/fps_shopp/p/DhU_engDWMh/', price: 646355, priceDate: '2026-12-11', rgb: 'magenta',
    title: { ru: 'Сборка для Full HD Gaming', kk: 'Full HD ойындарға арналған жинақ' },
    parts: { cpu: 'i5-12600kf', board: 'asrock-b760m-pro-rs-d4', gpu: 'rtx5060-inf2', ram: 'd35-16', ssd: 'nv3-1', psu: 'vic650', cooler: 'rt620', case: 's900' } },
  { id: 'ryzen5060ti', date: '2026-12-20', post: 'https://www.instagram.com/fps_shopp/p/DhKx6crDWY9/', price: 835000, rgb: 'rainbow',
    title: { ru: 'Ryzen 5 7500F и RTX 5060 Ti', kk: 'Ryzen 5 7500F және RTX 5060 Ti' },
    parts: { cpu: 'r5-7500f', board: 'asrock-b850m-pro-a', gpu: 'rtx5060ti-dual', ram: 'blade-32-5600', ssd: 'nv3-1', psu: 'vic650', cooler: 'se224', case: 'm100a' } },
  { id: 'mazhor', date: '2026-12-14', post: 'https://www.instagram.com/fps_shopp/p/Dg7TJ65DVi9/', price: null, rgb: 'ice',
    title: { ru: 'Сборка MVP Мажора', kk: 'Мажор MVP жинағы' },
    parts: { cpu: 'r9-9950x3d2', board: 'aorus-x870-ice', gpu: 'rtx5080-fe', ram: 'blade-rgb-32', ssd: 'kc3000-1', psu: 'rs1000g', cooler: 'hydroshift', case: 'o11mini' } },
  { id: 'shymkent', date: '2026-12-11', post: 'https://www.instagram.com/fps_shopp/reel/Dgzhk1ItGDS/', price: 2889000, priceDate: '2026-12-01', withSetup: true, rgb: 'violet',
    title: { ru: 'Топовый сет в Шымкент', kk: 'Шымкентке кеткен топ сет' },
    parts: { cpu: 'r7-9850x3d', board: 'aorus-x870e', gpu: 'rtx5070ti-gps', ram: 'blade-32-6000', ssd: 'evo-plus-1', psu: 'sx850p', cooler: 'vistek360', case: 'cfv235', monitor: 'pg27aqwp', keyboard: 'tkl-rapid', mouse: 'superstrike', headset: 'gprox2', pad: 'gsr-se' } },
  { id: 'work', date: '2026-11-02', post: 'https://www.instagram.com/fps_shopp/p/DfPTHltjUlD/', price: 689100, rgb: 'violet',
    title: { ru: 'Для игр и для работы', kk: 'Ойынға да, жұмысқа да' },
    parts: { cpu: 'i5-14400f', board: 'asus-b760m-a-d4', gpu: 'rtx5060-dual-w', ram: 'd35-32', ssd: 'nv3-1', psu: 'ha650', cooler: 'se224', case: 'c60b' } },
  { id: 'white', date: '2026-10-28', post: 'https://www.instagram.com/fps_shopp/p/DfCmG6SDRbQ/', price: 618310, rgb: 'mint',
    title: { ru: 'Белая сборка под заказ', kk: 'Тапсырыспен жиналған ақ компьютер' },
    parts: { cpu: 'i5-12600kf', board: 'msi-b760-p-d4', gpu: 'rtx5060-dual-w', ram: 'd35g-16', ssd: 'nv3-1', psu: 'pf700x', cooler: 'ag620w', case: 'c60w' } },
];
