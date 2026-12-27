// ---------------------------------------------------------------------------
// KOVAL CITY — game data: vehicles, missions, family, businesses, districts
// ---------------------------------------------------------------------------

const VEHICLE_ROWS = {
  Supercar: [
    ['Koval', 'Vortex R', 32000, 310, 2.9], ['Koval', 'Vortex GT', 38500, 328, 2.6],
    ['Strada', 'F8 Tributo', 46000, 325, 2.8], ['Strada', 'Speciale Aperta', 58000, 340, 2.5],
    ['Apex', 'V10 Coupe', 52000, 330, 2.7], ['Apex', 'Roadster R', 61000, 336, 2.6],
    ['Noctis', 'SV', 67000, 345, 2.4], ['Solis', 'GT', 72000, 340, 2.5],
    ['Veloce', '12 Cilindri', 84000, 352, 2.3], ['Tempesta', 'Rossa R', 96000, 360, 2.2],
    ['Aurora', 'S Coupe', 110000, 365, 2.1], ['Corsa', 'Nero', 125000, 370, 2.0],
    ['Titan', 'X', 142000, 375, 1.9], ['Aurora', 'Spider', 155000, 360, 2.1],
    ['Regale', 'Coupe', 165000, 368, 2.0], ['Eclipse', 'GTR', 178000, 380, 1.9],
  ],
  Hypercar: [
    ['Koval', 'Hyper X', 240000, 400, 1.7], ['Meridian', 'One', 310000, 410, 1.6],
    ['Meridian', 'Ultima', 420000, 420, 1.5], ['Obsidian', 'Prime', 480000, 425, 1.5],
    ['Zenith', '001', 560000, 430, 1.4], ['Valkyra', 'Track Edition', 640000, 440, 1.4],
    ['Nova', 'Concept', 720000, 445, 1.3], ['Solaris', 'EV Hyper', 520000, 420, 1.5],
    ['Aether', 'Roadster', 690000, 438, 1.4], ['Sovereign', 'Hyper', 880000, 450, 1.3],
  ],
  Sports: [
    ['Aurelia', 'S7', 18500, 235, 6.4], ['Kestrel', 'GT', 22000, 245, 5.9],
    ['Kestrel', 'Turbo', 26000, 252, 5.4], ['Firenza', 'V6', 29000, 250, 5.6],
    ['Apex', 'Junior', 31000, 258, 5.2], ['Strada', 'Lusso', 34000, 262, 5.0],
    ['Veloce', 'Sport', 39000, 270, 4.8], ['Koval', 'Sprint R', 42000, 275, 4.6],
    ['Noctis', 'Touring', 45000, 268, 4.9], ['Aurora', 'Club Sport', 49000, 280, 4.4],
    ['Redline', 'RS', 54000, 285, 4.3], ['Kestrel', 'Drift Edition', 58000, 278, 4.5],
    ['Solis', 'Targa', 63000, 282, 4.4], ['Corsa', 'Leggera', 68000, 290, 4.1],
    ['Tempesta', 'S', 74000, 295, 4.0], ['Firenza', 'GTS', 79000, 292, 4.1],
    ['Eclipse', 'RS', 86000, 300, 3.9], ['Regale', 'Sport', 92000, 298, 4.0],
    ['Strada', 'Competizione', 98000, 305, 3.8], ['Koval', 'Track Special', 108000, 312, 3.6],
  ],
  Classic: [
    ['Aurelia', '280 SE', 26000, 190, 9.5], ['Kestrel', '1967 Fastback', 32000, 205, 8.2],
    ['Koval', 'Heritage Coupe', 36000, 210, 8.0], ['Firenza', '500 GT', 39000, 200, 8.8],
    ['Regale', 'Mark II', 44000, 195, 9.0], ['Solis', '911 Classic', 47000, 220, 6.8],
    ['Corsa', '2002 Turbo', 52000, 215, 7.2], ['Strada', '250 California', 58000, 230, 6.5],
    ['Strada', '308 GTS', 66000, 235, 6.6], ['Veloce', '365 Daytona', 74000, 250, 6.0],
    ['Apex', 'Roadster 1965', 84000, 240, 6.2], ['Meridian', '300 SL', 120000, 245, 6.1],
    ['Sovereign', 'Corniche', 135000, 210, 9.2], ['Noctis', '850 R', 28000, 225, 7.0],
  ],
  SUV: [
    ['Koval', 'Voyager', 28000, 195, 8.8], ['Firenza', 'Cross', 31000, 190, 9.0],
    ['Kestrel', 'Trek', 33000, 200, 8.4], ['Koval', 'Voyager L', 34000, 200, 8.6],
    ['Kestrel', 'Trail', 36000, 198, 8.8], ['Strada', 'Urbana', 38000, 205, 8.0],
    ['Koval', 'Family XL', 39000, 190, 9.4], ['Solis', 'Terrano', 41000, 200, 8.5],
    ['Apex', 'Summit', 45000, 210, 7.8], ['Noctis', 'Desert', 49000, 215, 7.4],
    ['Noctis', 'Ridge', 52000, 220, 7.2], ['Strada', 'Sport SUV', 55000, 225, 6.9],
    ['Veloce', 'Raider', 58000, 230, 6.4], ['Aurora', 'X7', 64000, 235, 6.2],
    ['Eclipse', 'Voyager EV', 69000, 240, 5.8], ['Tempesta', 'Titan', 72000, 238, 6.0],
    ['Titan', 'Excursion', 78000, 225, 6.8], ['Regale', 'Range', 86000, 240, 6.0],
    ['Meridian', 'G-Monarch', 118000, 245, 5.8], ['Sovereign', 'Cullinan', 165000, 250, 5.4],
  ],
  Truck: [
    ['Firenza', 'Workhorse', 27000, 165, 11.5], ['Koval', 'Hauler 1500', 32000, 180, 9.8],
    ['Strada', 'Pickup', 36000, 185, 9.2], ['Noctis', 'Ranger', 39000, 190, 8.9],
    ['Koval', 'Hauler HD', 42000, 178, 10.4], ['Kestrel', 'Dually', 46000, 180, 10.2],
    ['Solis', 'Electric Truck', 52000, 205, 6.8], ['Titan', 'Raptor', 58000, 210, 6.9],
    ['Apex', 'Overland', 64000, 195, 8.6], ['Meridian', 'Unimog', 88000, 170, 11.0],
  ],
  Family: [
    ['Firenza', 'City', 10500, 170, 11.2], ['Kestrel', 'Hatch', 11500, 175, 10.6],
    ['Strada', 'Compact', 12500, 180, 10.2], ['Koval', 'Mini EV', 13500, 160, 9.4],
    ['Strada', 'Metro', 14000, 182, 10.0], ['Firenza', 'Sedan', 15000, 188, 9.6],
    ['Koval', 'Cruiser S', 15500, 192, 9.2], ['Kestrel', 'Sedan', 16000, 190, 9.4],
    ['Strada', 'Familia', 17500, 195, 9.0], ['Kestrel', 'Eco', 18000, 185, 9.5],
    ['Koval', 'Cruiser LX', 19000, 200, 8.7], ['Aurelia', 'Comfort', 21000, 205, 8.5],
    ['Koval', 'Family Wagon', 22000, 200, 8.8], ['Noctis', 'Family', 23000, 202, 8.6],
    ['Solis', 'Hybrid', 24000, 200, 8.4], ['Koval', 'Cruiser EV', 25000, 210, 7.4],
    ['Koval', 'Estate Wagon', 26000, 205, 8.5], ['Eclipse', 'Family EV', 29000, 215, 7.0],
    ['Regale', 'Family', 32000, 220, 7.6], ['Aurora', 'Family SUV', 35000, 218, 7.8],
  ],
  Luxury: [
    ['Kestrel', 'Chairman', 54000, 240, 6.8], ['Tempesta', 'Stelvio', 57000, 245, 6.4],
    ['Strada', 'Quattroporte', 62000, 250, 5.9], ['Solis', 'Prestige', 66000, 248, 6.1],
    ['Koval', 'Regale L', 68000, 255, 5.7], ['Aurelia', 'A8', 74000, 250, 5.8],
    ['Eclipse', 'Executive', 79000, 255, 5.5], ['Regale', 'Continental', 88000, 260, 5.4],
    ['Aurora', '7 Series', 92000, 260, 5.3], ['Meridian', 'S-Class', 96000, 265, 5.1],
    ['Noctis', 'Maybach', 145000, 270, 4.9], ['Veloce', 'Ghost', 240000, 275, 4.7],
    ['Sovereign', 'Phantom', 320000, 280, 4.6], ['Sovereign', 'Coach', 380000, 285, 4.5],
  ],
  Motorcycle: [
    ['Firenza', 'Scooter', 3500, 110, 8.5], ['Firenza', 'Commuter', 5500, 150, 5.6],
    ['Koval', 'Falcon 300', 6500, 165, 5.2], ['Koval', 'Falcon 600', 9500, 195, 4.1],
    ['Noctis', 'Cafe Racer', 11000, 190, 4.4], ['Kestrel', 'Cruiser', 12000, 180, 5.0],
    ['Titan', 'Bobber', 13000, 185, 4.8], ['Solis', 'Electric Moto', 14000, 200, 3.4],
    ['Regale', 'Classic', 15000, 190, 4.6], ['Eclipse', 'Adventure', 16000, 205, 4.2],
    ['Strada', 'Moto GP', 18000, 260, 3.0], ['Apex', 'Streetfighter', 19000, 240, 3.2],
    ['Veloce', 'Diavel', 22000, 255, 3.1], ['Apex', 'Superbike', 24000, 275, 2.8],
    ['Tempesta', 'Turismo', 26000, 270, 2.9], ['Meridian', 'H2', 34000, 300, 2.5],
  ],
  Aircraft: [
    ['Koval', 'SkyJet 350', 1200000, 780, 0, 'jet'], ['Koval', 'Heli 2', 650000, 260, 0, 'heli'],
    ['Strada', 'Aero Turboprop', 720000, 520, 0, 'jet'], ['Koval', 'Heli Executive', 950000, 290, 0, 'heli'],
    ['Koval', 'SkyJet 500', 1800000, 850, 0, 'jet'], ['Koval', 'SkyJet 700', 2400000, 900, 0, 'jet'],
    ['Meridian', 'Global Jet', 3200000, 930, 0, 'jet'], ['Koval', 'Seaplane', 380000, 280, 0, 'jet'],
  ],
  Marine: [
    ['Strada', 'Runabout 22', 95000, 85, 0, 'yacht'], ['Koval', 'Electric Tender', 140000, 70, 0, 'yacht'],
    ['Koval', 'Sea Breeze 32', 280000, 95, 0, 'yacht'], ['Noctis', 'Sport Fish 40', 340000, 90, 0, 'yacht'],
    ['Koval', 'Azure 45', 450000, 110, 0, 'yacht'], ['Koval', 'Catamaran 50', 620000, 65, 0, 'yacht'],
    ['Koval', 'Sovereign 64', 1100000, 120, 0, 'yacht'], ['Koval', 'Mega Yacht 90', 2600000, 140, 0, 'yacht'],
  ],
}

const CATEGORY_META = {
  Supercar: { body: 'super', handling: 0.9, tag: 'SUPERCAR' },
  Hypercar: { body: 'hyper', handling: 0.94, tag: 'HYPERCAR' },
  Sports: { body: 'sports', handling: 0.84, tag: 'SPORTS' },
  Classic: { body: 'classic', handling: 0.68, tag: 'CLASSIC' },
  SUV: { body: 'suv', handling: 0.68, tag: 'SUV' },
  Truck: { body: 'truck', handling: 0.58, tag: 'TRUCK' },
  Family: { body: 'family', handling: 0.72, tag: 'FAMILY' },
  Luxury: { body: 'luxury', handling: 0.74, tag: 'LUXURY' },
  Motorcycle: { body: 'moto', handling: 0.9, tag: 'MOTORCYCLE' },
  Aircraft: { body: 'jet', handling: 0.7, tag: 'AIRCRAFT' },
  Marine: { body: 'yacht', handling: 0.6, tag: 'YACHT' },
}

export const VEHICLE_COLORS = [
  '#c9ced6', '#15191f', '#b3202b', '#1f5fbf', '#f0b429', '#16705a', '#f4f4f2',
  '#6b3fa0', '#ff6b2c', '#5f6c7b', '#7a0f1e', '#0d4d63', '#d7c29a', '#2c3e50',
]

export const VEHICLES = []
let _vid = 0
for (const [category, rows] of Object.entries(VEHICLE_ROWS)) {
  const meta = CATEGORY_META[category]
  for (const r of rows) {
    const [brand, model, price, topSpeed, accel, bodyOverride] = r
    _vid += 1
    const body = bodyOverride || meta.body
    const id = 'v' + _vid
    VEHICLES.push({
      id, brand, model, name: brand + ' ' + model, category, price, topSpeed,
      accel: accel || 0, body, handling: meta.handling,
      color: VEHICLE_COLORS[(_vid * 5 + category.length) % VEHICLE_COLORS.length],
      tag: meta.tag, index: _vid,
    })
  }
}
// A couple of hand-tuned hero vehicles
Object.assign(VEHICLES.find(v => v.name === 'Aurelia S7'), { price: 18500, topSpeed: 238, accel: 6.2, handling: 0.86, color: '#e8e3d8' })
Object.assign(VEHICLES.find(v => v.name === 'Koval Vortex R'), { price: 32000, topSpeed: 315, accel: 2.8, handling: 0.93, color: '#c91f2c' })
Object.assign(VEHICLES.find(v => v.name === 'Koval Sprint R'), { color: '#1f77d0' })
export const VEHICLE_BY_ID = Object.fromEntries(VEHICLES.map(v => [v.id, v]))
export const STARTING_VEHICLE_ID = VEHICLES.find(v => v.name === 'Aurelia S7').id
export const DRIVEABLE = v => !['jet', 'heli', 'yacht'].includes(v.body)
export const LAND_VEHICLE_CATEGORIES = ['Supercar', 'Hypercar', 'Sports', 'Classic', 'SUV', 'Truck', 'Family', 'Luxury', 'Motorcycle']

// ---------------------------------------------------------------------------
// THE KOVAL LEGACY — 20 connected story missions
// ---------------------------------------------------------------------------
const L = (who, text) => ({ who, text })

export const MISSIONS = [
  {
    id: 'welcome', title: 'Welcome Home', chapter: 'A NEW CHAPTER',
    desc: 'Your dream life starts at Koval Mansion. Walk up to the front door and step inside.',
    action: 'Enter Mansion', reward: 500,
    target: { x: -299, z: 183.5, r: 5.5, label: 'Walk up to your mansion entrance' },
    lines: [
      L('Lily', "Tymofii! You're finally home. Look at this place — it's ours."),
      L('Tymofii', "It's even better than I imagined. A new city, a new chapter, and a whole lot of unfinished dreams."),
      L('Lily', "Then let's start with breakfast. Everyone's waiting inside. Welcome home, Tymofii. ❤️"),
    ],
    done: [L('Tymofii', "Koval Mansion. This is where our legacy begins.")],
  },
  {
    id: 'breakfast', title: 'Family Breakfast', chapter: 'FAMILY FIRST',
    desc: 'The whole family is gathered around the dining table. Head into the dining room and join them.',
    action: 'Join Breakfast', reward: 350,
    target: { x: -288.5, z: 170.6, r: 2.9, label: 'Join the family at the dining table' },
    lines: [
      L('Mateo', "Fresh pastries, eggs, and my famous pancakes. Nobody leaves this table hungry!"),
      L('Mini', "Tymofii! Sit next to me — I saved you the seat with the best view of the pool."),
    ],
    done: [L('Lily', "This is what I missed most. All of us together."), L('Tymofii', "Best breakfast in Koval City.")],
  },
  {
    id: 'supercar', title: 'Buy a Supercar', chapter: 'KEYS TO THE CITY',
    desc: 'A fresh start needs a proper garage centerpiece. Visit Koval Motors and buy a new supercar (from $32,000).',
    action: 'Visit Dealership', reward: 1200,
    target: { x: 105, z: 126, r: 10, label: 'Visit Koval Motors showroom' },
    lines: [
      L('Dima', "A man can't explore Koval City on foot forever. Koval Motors has the keys to something special."),
      L('Tymofii', "Let's see what's on the showroom floor. I've got my eye on a Vortex R."),
    ],
    done: [L('Dima', "Now THAT is a proper welcome-home gift. Listen to that engine!")],
  },
  {
    id: 'explore', title: 'Explore Koval City', chapter: 'THE CITY IS YOURS',
    desc: 'Get to know your new home. Visit Downtown Plaza, Koval Beach Club and Koval Marina.',
    action: 'Explore', reward: 1500,
    targets: [
      { x: 35, z: 35, r: 13, label: 'Explore Downtown Plaza', action: 'Explore Downtown' },
      { x: 110, z: 326, r: 15, label: 'Visit Koval Beach', action: 'Explore the Beach' },
      { x: 316, z: 202, r: 11, label: 'Visit Koval Marina', action: 'Explore the Marina' },
    ],
    lines: [
      L('Lily', "Koval City is huge — skyscrapers, beaches, a marina, even a raceway. Let's get our bearings."),
      L('Tymofii', "Downtown, the beach and the marina first. I want to see every corner of our new home."),
    ],
    done: [L('Tymofii', "Skyscrapers, ocean air and yachts. Koval City really has it all.")],
  },
  {
    id: 'dima', title: "Dima's Surprise", chapter: 'BROTHERS',
    desc: "Dima is waiting at Koval Mall. Pick out a gift to thank him for helping with the move.",
    action: 'Meet Dima', reward: 500,
    target: { x: -175, z: -79.5, r: 11, label: 'Meet Dima at Koval Mall' },
    lines: [
      L('Dima', "Bro! Over here at Koval Mall. Don't tell anyone, but I've been planning something."),
      L('Tymofii', "You've been acting mysterious all week. Let's grab you something nice first."),
    ],
    done: [L('Dima', "Are you serious?! Best. Brother. Ever. I'll set it up tonight!"), L('Tymofii', "I can't wait to see what he's planning.")],
  },
  {
    id: 'motors', title: 'Open Koval Motors', chapter: 'THE FAMILY BUSINESS',
    desc: 'The showroom is ready for its grand opening. Go to Koval Motors and cut the ribbon.',
    action: 'Grand Opening', reward: 2000,
    target: { x: 105, z: 126, r: 10, label: 'Cut the ribbon at Koval Motors' },
    lines: [
      L('Freddy', "The showroom is detailed, the cars are gleaming, and the paperwork is signed. It's showtime, boss."),
      L('Tymofii', "Today we open Koval Motors. Let's make it the best dealership in the city."),
    ],
    done: [L('Freddy', "Welcome to Koval Motors! First customer just walked in."), L('Tymofii', "Koval Motors is officially open for business.")],
  },
  {
    id: 'firstvideo', title: 'Record Your First Video', chapter: 'CREATOR LIFE',
    desc: 'Your YouTube journey starts now. Go to the Creator Studio in the east wing, start recording and publish your first video to kingtymofii.',
    action: 'Start Recording', reward: 750,
    target: { x: -256, z: 168.4, r: 3.2, label: 'Use the stream deck in the Creator Studio' },
    lines: [
      L('Lia', "The lighting is perfect, the camera is charged, and the neon is humming. Say hello to your subscribers."),
      L('Tymofii', "What's up, everyone? Welcome to kingtymofii — let's make something unforgettable."),
    ],
    done: [L('Nova', "I just watched it! The comments are going crazy already."), L('Tymofii', "One video down. A million more to go.")],
  },
  {
    id: 'filmmotors', title: 'Film Koval Cars', chapter: 'TWO CHANNELS, ONE VISION',
    desc: 'Launch the Koval Cars channel. Record a video at Koval Motors and publish it to Koval Cars.',
    action: 'Film Koval Cars', reward: 1200,
    target: { x: 105, z: 126, r: 10, label: 'Head to Koval Motors and film a Koval Cars video' },
    lines: [
      L('Dima', "Kingtymofii is blowing up. Now let's show the world what Koval Cars is all about."),
      L('Tymofii', "A showroom full of supercars makes the perfect set. Cameras ready!"),
    ],
    done: [L('Dima', "The thumbnail alone is worth a million views. Koval Cars is live!")],
  },
  {
    id: 'livestream', title: 'Host a Livestream', chapter: 'GOING LIVE',
    desc: 'Your fans want to hang out in real time. Go to the Creator Studio and start a livestream from the stream deck.',
    action: 'Go Live', reward: 1500,
    target: { x: -254, z: 168.8, r: 3.2, label: 'Start a livestream from the stream deck' },
    lines: [
      L('Nova', "Chat is already asking when you're going live. The stream deck is warmed up!"),
      L('Tymofii', "Let's give them a show. Going live in 3... 2..."),
    ],
    done: [L('Nova', "Super chats are rolling in! That was your best stream yet.")],
  },
  {
    id: 'upgrade', title: 'Upgrade the Mansion', chapter: 'MAKE IT HOME',
    desc: 'Put your mark on the estate. Use the Mansion Control panel in the foyer to purchase an upgrade (from $2,000).',
    action: 'Mansion Control', reward: 1500,
    target: { x: -296.2, z: 173.1, r: 2.8, label: 'Open the Mansion Control panel in the foyer' },
    lines: [
      L('Lily', "The house is incredible, but I keep thinking about a poolside cabana and warm garden lights."),
      L('Tymofii', "Then let's make it happen. Mansion Control, do your thing."),
    ],
    done: [L('Lily', "Oh, Tymofii... it's perfect. This place finally feels like us.")],
  },
  {
    id: 'shopping', title: 'Family Shopping Day', chapter: 'THE KOVAL CREW',
    desc: 'Treat the family to a day at Koval Mall. Meet everyone at the main entrance and pick out something for each person.',
    action: 'Family Shopping', reward: 900,
    target: { x: -175, z: -79.5, r: 11, label: 'Meet the family at Koval Mall' },
    lines: [
      L('Ava', "Finally! I've been waiting all week for a proper shopping day. I'm styling everyone."),
      L('Mini', "Can we go to the toy store? Please, please, please?"),
    ],
    done: [L('Ava', "Everyone looks incredible. Family shopping day: a total success."), L('Mini', "Best day ever!")],
  },
  {
    id: 'roadtrip', title: 'Countryside Road Trip', chapter: 'OFF THE MAP',
    desc: 'Fuel up the car, visit the Koval Family Farm in the countryside, then drive north to Mountain Village.',
    action: 'Road Trip', reward: 1800,
    targets: [
      { x: 175, z: 198.5, r: 12, label: 'Fuel up at the gas station', action: 'Fuel Up & Snacks' },
      { x: -402, z: 107, r: 15, label: 'Visit Koval Family Farm', action: 'Explore the Farm' },
      { x: 20, z: -342, r: 15, label: 'Reach Mountain Village', action: 'Explore Mountain Village' },
    ],
    lines: [
      L('Lily', "Windows down, snacks packed, playlist ready. Road trip time!"),
      L('Mateo', "I hear the Mountain Village bakery makes the best apple strudel in the country. Just saying."),
    ],
    done: [L('Tymofii', "Fresh air, open roads and my favorite people. Let's do this more often."), L('Lily', "Deal. Same time next week?")],
  },
  {
    id: 'birthday', title: 'Birthday Celebration', chapter: 'A DAY TO REMEMBER',
    desc: 'Mini and Milan are planning a surprise birthday party. Go to the garden patio behind the mansion and set it up.',
    action: 'Plan the Party', reward: 2500,
    target: { x: -327, z: 147, r: 7.5, label: 'Set up the birthday party on the garden patio' },
    lines: [
      L('Mini', "Shhh! It's a surprise for Lily. Cake, balloons, fairy lights — we need everything!"),
      L('Tymofii', "Leave it to me. Nobody throws a party like the Kovals."),
    ],
    done: [L('Lily', "Is this... all for me? I love you all so much! 🎂"), L('Mini', "Surprise! Best birthday party ever!")],
  },
  {
    id: 'beach', title: 'Beach Vacation', chapter: 'ENDLESS SUMMER',
    desc: 'Trade the city for the sand and sea. Head to Koval Beach Club and kick off a family beach vacation.',
    action: 'Start Vacation', reward: 1400,
    target: { x: 110, z: 326, r: 15, label: 'Meet the family at Koval Beach Club' },
    lines: [
      L('Sasha', "Last one in the water buys smoothies for everyone!"),
      L('Tymofii', "A whole day of sun, sand and zero meetings? I'm in."),
    ],
    done: [L('Lily', "The sunset over the water was unreal. I'm never leaving this beach.")],
  },
  {
    id: 'movienight', title: 'Family Movie Night', chapter: 'COZY NIGHTS',
    desc: 'Popcorn, blankets and the big screen. Go to the home cinema in the west wing and start Family Movie Night.',
    action: 'Start Movie Night', reward: 600,
    target: { x: -342.5, z: 164.5, r: 3.2, label: 'Use the cinema room in the west wing' },
    lines: [
      L('Romy', "...meow."),
      L('Lily', "Even Romy picked a seat. Everyone's here — choose the movie, Tymofii!"),
    ],
    done: [L('Lily', "I laughed, I cried, I ate way too much popcorn. Perfect night.")],
  },
  {
    id: 'airport', title: 'Explore the Private Airport', chapter: 'HIGHER ALTITUDE',
    desc: 'Step inside the private jet terminal at Koval Airport and tour the Koval SkyJet fleet.',
    action: 'Tour Terminal', reward: 2000,
    target: { x: -400, z: -68, r: 16, label: 'Enter Koval Airport private terminal' },
    lines: [
      L('Eli', "A man who thinks big needs to travel big. Come see the private terminal."),
      L('Tymofii', "I've always wanted to see the city from above. Let's take a look."),
    ],
    done: [L('Eli', "The SkyJet is fueled and waiting. Wherever you want to go, it's closer than you think.")],
  },
  {
    id: 'island', title: 'Visit Luxury Island', chapter: 'PARADISE FOUND',
    desc: 'Cross the Koval Bridge to Luxury Island and visit the exclusive Island Club.',
    action: 'Visit Island Club', reward: 2600,
    target: { x: 488, z: 288, r: 15, label: 'Visit the Luxury Island Club' },
    lines: [
      L('Lily', "Everyone keeps talking about Luxury Island. White sand, palm trees and the most beautiful villas."),
      L('Tymofii', "Then that's where we're going next. Road trip over the bridge!"),
    ],
    done: [L('Lily', "Pinch me. This place doesn't feel real."), L('Tymofii', "One day we'll have a villa right here.")],
  },
  {
    id: 'race', title: 'Enter a Racing Competition', chapter: 'FULL THROTTLE',
    desc: 'Show them what Koval speed looks like. Head to Koval Raceway and win the Koval Grand Prix — 2 laps, 12 checkpoints.',
    action: 'Enter Grand Prix', reward: 4000,
    target: { x: 352, z: 24, r: 15, label: 'Enter the Koval Grand Prix at Koval Raceway' },
    lines: [
      L('Dima', "This is it, bro. The Koval Grand Prix. Two laps around the circuit — win it and the whole city knows your name."),
      L('Tymofii', "Finally, a place where all this horsepower makes sense. Let's race."),
    ],
    done: [L('Dima', "THE CHECKERED FLAG! You absolutely flew out there!"), L('Tymofii', "Koval Grand Prix champion. That trophy is going in the living room.")],
  },
  {
    id: 'celebration', title: 'Organize a Family Celebration', chapter: 'ALL OF US',
    desc: 'Life is better together. Go to the garden patio and organize a celebration for the whole Koval family.',
    action: 'Plan Celebration', reward: 3000,
    target: { x: -327, z: 147, r: 7.5, label: 'Organize the family celebration on the garden patio' },
    lines: [
      L('Milan', "A family this big needs a reason to celebrate. I've made my famous tiramisu."),
      L('Leo', "In my day we danced until sunrise. Let's see if you youngsters can keep up."),
    ],
    done: [L('Milan', "Look at this family. You've built something truly beautiful, Tymofii."), L('Tymofii', "We built it together.")],
  },
  {
    id: 'legacy', title: 'Complete the Koval Legacy', chapter: 'THE LEGACY',
    desc: "The whole city is watching. Visit Koval Tower Plaza in Downtown and present your family's legacy.",
    action: 'Complete the Legacy', reward: 10000,
    target: { x: 35, z: -79, r: 15, label: 'Visit Koval Tower Plaza in Downtown' },
    lines: [
      L('Lily', "From our first breakfast to everything we've built — look how far we've come."),
      L('Tymofii', "Koval Motors, two channels, a home full of laughter. And this is only the beginning."),
    ],
    done: [
      L('Eli', "Ladies and gentlemen — the Koval family!"),
      L('Tymofii', "This city gave us a home. We gave it a legacy. Thank you, everyone."),
    ],
  },
]

// ---------------------------------------------------------------------------
// Family, friends and pets
// ---------------------------------------------------------------------------
export const FAMILY = [
  { name: 'Tymofii', role: 'Player · Creator & Entrepreneur', age: 28, color: '#3f7fe0', skin: '#e7b98f', hair: '#3b2a20', personality: 'Ambitious, kind and always chasing the next big dream.', likes: 'Supercars, storytelling, family breakfasts', emoji: 'TK', isPlayer: true },
  { name: 'Lily', role: 'Partner · Creative Director', age: 27, color: '#e58a97', skin: '#f0c3a0', hair: '#7a4b2a', personality: 'Warm, thoughtful and the heart of the family.', likes: 'Sunrises, interior design, family dinners', emoji: 'LI' },
  { name: 'Dima', role: 'Brother · PR & Motors Partner', age: 24, color: '#e29a2d', skin: '#e6b58c', hair: '#2d211b', personality: 'Playful prankster with an encyclopedic knowledge of cars.', likes: 'Engines, road trips, filming stunts', emoji: 'DI' },
  { name: 'Mini', role: 'Little Sister', age: 11, color: '#f06fa5', skin: '#f3c9a8', hair: '#d9a441', personality: 'Bubbly, curious and impossible to say no to.', likes: 'Ice cream, video games, karaoke', emoji: 'MI' },
  { name: 'Coco', role: 'Family Dog · Golden Retriever', age: 4, color: '#d9a05b', skin: '#d9a05b', hair: '#e8bc70', personality: 'Loyal, food-motivated and convinced everyone is here to see him.', likes: 'Fetch, belly rubs, breakfast leftovers', emoji: 'CO', pet: 'dog' },
  { name: 'Romy', role: 'Family Cat · British Shorthair', age: 3, color: '#8d96a6', skin: '#8d96a6', hair: '#aab2c0', personality: 'Curious, independent and ruler of the best sunbeam in the house.', likes: 'Naps, laser pointers, quiet company', emoji: 'RO', pet: 'cat' },
  { name: 'Ava', role: 'Older Sister · Fashion Stylist', age: 30, color: '#9a6bd6', skin: '#d9a67e', hair: '#1f1a17', personality: 'Chic, honest and always two seasons ahead.', likes: 'Shopping trips, runway shows, espresso', emoji: 'AV' },
  { name: 'Sasha', role: 'Cousin · Personal Trainer', age: 26, color: '#27a98b', skin: '#d6a073', hair: '#4a3426', personality: 'Energetic, competitive and allergic to sleeping in.', likes: 'Gym sessions, beach runs, basketball', emoji: 'SA' },
  { name: 'Freddy', role: 'Best Friend · Head Mechanic', age: 29, color: '#5d718f', skin: '#8d5f42', hair: '#161311', personality: 'Laid-back, loyal and a wizard with a wrench.', likes: 'Restoring classics, BBQ, Koval Motors', emoji: 'FR' },
  { name: 'Nova', role: 'Younger Sister · Gamer & Streamer', age: 17, color: '#27b6d6', skin: '#e8bb95', hair: '#4b2c5f', personality: 'Witty, online and always three steps ahead in chat.', likes: 'Ranked matches, streaming, energy drinks', emoji: 'NO' },
  { name: 'Baby K', role: 'The Baby', age: 1, color: '#f4c04e', skin: '#f2caa9', hair: '#8a5c35', personality: 'Endlessly cute. Currently obsessed with peek-a-boo.', likes: 'Music, naps, being the center of attention', emoji: 'BK' },
  { name: 'Eli', role: 'Uncle · Investor & Mentor', age: 38, color: '#394b66', skin: '#caa07a', hair: '#2a2622', personality: 'Calm, strategic and full of advice worth listening to.', likes: 'Chess, aviation, long-term thinking', emoji: 'EL' },
  { name: 'Mateo', role: 'Cousin · Private Chef', age: 31, color: '#d5653f', skin: '#d49a70', hair: '#2b1e16', personality: 'Creative, generous and communicates through food.', likes: 'Farmers markets, family dinners, pastries', emoji: 'MA' },
  { name: 'Lia', role: 'Cousin · Photographer', age: 23, color: '#d58aa6', skin: '#e9bb94', hair: '#a0522d', personality: 'Artistic, observant and always chasing golden hour.', likes: 'Golden hour, beaches, thumbnails', emoji: 'LA' },
  { name: 'Leo', role: 'Grandfather', age: 69, color: '#617f58', skin: '#d8ae8a', hair: '#d8d5cf', personality: 'Storyteller with a twinkle in his eye.', likes: 'Chess, gardening, old family photos', emoji: 'LE' },
  { name: 'Milan', role: 'Grandmother', age: 66, color: '#c16a93', skin: '#e4b896', hair: '#b7b2ac', personality: 'Kind, wise and famous for her tiramisu.', likes: 'Baking, big family gatherings, dancing', emoji: 'MN' },
]
export const FAMILY_BY_NAME = Object.fromEntries(FAMILY.map(f => [f.name, f]))
export const FAMILY_NAMES = FAMILY.filter(f => !f.isPlayer).map(f => f.name)

// ---------------------------------------------------------------------------
// Districts, places and map metadata
// ---------------------------------------------------------------------------
export const DISTRICTS = [
  { name: 'KOVAL ESTATES', sub: 'YOUR HOME', x: -300, z: 160, r: 95 },
  { name: 'LUXURY ISLAND', sub: 'PRIVATE PARADISE', x: 495, z: 280, r: 105 },
  { name: 'KOVAL RACEWAY', sub: 'HOME OF SPEED', x: 404, z: 22, r: 82 },
  { name: 'KOVAL AIRPORT', sub: 'PRIVATE TERMINAL', x: -405, z: -160, r: 120 },
  { name: 'COUNTRYSIDE', sub: 'KOVAL FAMILY FARM', x: -402, z: 60, r: 90 },
  { name: 'MOUNTAIN VILLAGE', sub: 'FRESH AIR & ALPINE VIEWS', x: 40, z: -345, r: 82 },
  { name: 'KOVAL MARINA', sub: 'YACHTS & OCEAN BREEZE', x: 308, z: 198, r: 48 },
  { name: 'KOVAL BEACH', sub: 'SUN, SAND & SEA', x: 110, z: 328, r: 95 },
  { name: 'DOWNTOWN', sub: 'THE HEART OF KOVAL CITY', x: 35, z: -95, r: 165 },
]

// Points of interest that are always interactive in the world
export const WORLD_POIS = [
  { id: 'dealership', label: 'Koval Motors', action: 'Visit Koval Motors showroom', x: 105, z: 125.5, r: 9, icon: '◈' },
  { id: 'mall', label: 'Koval Mall', action: 'Enter Koval Mall', x: -175, z: -79.2, r: 9, icon: '▦' },
  { id: 'cafe', label: 'Koval Café', action: 'Visit Koval Café', x: 105, z: 61.5, r: 6.5, icon: '☕' },
  { id: 'repair', label: 'Koval Auto Works', action: 'Visit repair garage', x: -105, z: 199.2, r: 8, icon: '⚙' },
  { id: 'gas', label: 'Koval Fuel', action: 'Refuel & car wash', x: 175, z: 198.8, r: 8.5, icon: '⛽' },
  { id: 'airport', label: 'Koval Airport', action: 'Enter private terminal', x: -400, z: -68, r: 15, icon: '✈' },
  { id: 'marina', label: 'Koval Marina', action: 'Visit Koval Marina', x: 314, z: 199, r: 10, icon: '⚓' },
  { id: 'raceway', label: 'Koval Raceway', action: 'Enter Koval Raceway', x: 352, z: 24, r: 12, icon: '⚑' },
  { id: 'beach', label: 'Koval Beach Club', action: 'Visit Koval Beach Club', x: 110, z: 325, r: 12, icon: '☀' },
  { id: 'farm', label: 'Koval Family Farm', action: 'Visit the countryside farm', x: -402, z: 107, r: 13, icon: '❖' },
  { id: 'village', label: 'Mountain Village', action: 'Explore Mountain Village', x: 20, z: -342, r: 13, icon: '▲' },
  { id: 'island', label: 'Luxury Island Club', action: 'Enter the Island Club', x: 488, z: 288, r: 13, icon: '✦' },
  { id: 'tower', label: 'Koval Tower', action: 'Visit Koval Tower Plaza', x: 35, z: -79, r: 12, icon: '◆' },
  { id: 'gym', label: 'Iron Koval Gym', action: 'Visit Iron Koval Gym', x: 175, z: 61, r: 7, icon: '♜' },
  { id: 'park', label: 'Central Park', action: 'Relax in Central Park', x: 35, z: 190, r: 10, icon: '♣' },
]

// ---------------------------------------------------------------------------
// Jobs, businesses, investments, mansion upgrades
// ---------------------------------------------------------------------------
export const JOBS = [
  { id: 'barista', title: 'Barista', company: 'Koval Café', x: 105, z: 61.5, r: 12, pay: 160, icon: '☕', desc: 'Serve the morning rush on Koval Boulevard.', items: [['Espresso', '☕'], ['Latte', '🥛'], ['Croissant', '🥐'], ['Iced Tea', '🧋'], ['Muffin', '🧁'], ['Cocoa', '🍫']] },
  { id: 'sales', title: 'Sales Associate', company: 'Koval Motors', x: 105, z: 125.5, r: 12, pay: 240, icon: '◈', desc: 'Match customers with their dream car.', items: [['Vortex R', '🏎'], ['Voyager', '🚙'], ['Aurelia S7', '🚗'], ['Regale L', '🚘'], ['Hauler', '🛻'], ['Cruiser S', '🚗']] },
  { id: 'lifeguard', title: 'Beach Crew', company: 'Koval Beach Club', x: 110, z: 325, r: 15, pay: 180, icon: '☀', desc: 'Keep the beach safe and the guests happy.', items: [['Sunscreen', '🧴'], ['Umbrella', '⛱'], ['Smoothie', '🥤'], ['Towel', '🧺'], ['Surfboard', '🏄'], ['First Aid', '🩹']] },
  { id: 'courier', title: 'City Courier', company: 'Koval Tower Plaza', x: 35, z: -79, r: 15, pay: 200, icon: '◆', desc: 'Deliver express packages across Downtown.', items: [['Package A', '📦'], ['Package B', '📦'], ['Express', '⚡'], ['Fragile', '🏺'], ['Signed', '✍'], ['Priority', '★']] },
  { id: 'technician', title: 'Master Technician', company: 'Koval Auto Works', x: -105, z: 199.2, r: 12, pay: 280, icon: '⚙', desc: 'Diagnose, tune and detail performance cars.', items: [['Oil Change', '🛢'], ['Brake Pads', '🛞'], ['Tire Rotation', '⚙'], ['Detailing', '🧽'], ['Diagnostics', '🖥'], ['Tune-Up', '🔧']] },
]

export const INVESTMENTS = [
  { id: 'kovalmotors', kind: 'business', name: 'Koval Motors', icon: '◈', price: 0, income: 650, value: 120000, desc: 'Your flagship supercar dealership and showroom.', requires: 'motors' },
  { id: 'cafe', kind: 'business', name: 'Koval Café', icon: '☕', price: 18000, income: 280, value: 26000, desc: 'A busy corner café on Koval Boulevard.', requiresFlag: 'cafeBought' },
  { id: 'autoshop', kind: 'business', name: 'Koval Auto Works', icon: '⚙', price: 26000, income: 380, value: 38000, desc: 'Full-service repair and detailing garage.' },
  { id: 'beachclub', kind: 'business', name: 'Koval Beach Club', icon: '☀', price: 42000, income: 700, value: 65000, desc: 'Beachfront lounges, smoothie bar and water sports.' },
  { id: 'mediastudio', kind: 'business', name: 'Koval Media Studio', icon: '▶', price: 30000, income: 450, value: 45000, desc: 'Rent out production stages to creators and brands.' },
  { id: 'marina', kind: 'business', name: 'Marina Yacht Rentals', icon: '⚓', price: 65000, income: 900, value: 95000, desc: 'Luxury charters from Koval Marina.' },
  { id: 'villa', kind: 'property', name: 'Beachfront Villa', icon: '⌂', price: 95000, income: 500, value: 125000, desc: 'Private villa steps from Koval Beach.' },
  { id: 'chalet', kind: 'property', name: 'Mountain Chalet', icon: '⌂', price: 60000, income: 350, value: 82000, desc: 'Cozy alpine retreat in Mountain Village.' },
  { id: 'farmhouse', kind: 'property', name: 'Countryside Farmhouse', icon: '⌂', price: 35000, income: 180, value: 48000, desc: 'Rolling fields and fresh country air.' },
  { id: 'penthouse', kind: 'property', name: 'Koval Tower Penthouse', icon: '◆', price: 150000, income: 900, value: 210000, desc: 'Sky-high living above Downtown.' },
  { id: 'islandvilla', kind: 'property', name: 'Luxury Island Villa', icon: '✦', price: 240000, income: 1400, value: 320000, desc: 'The ultimate island address on Luxury Island.' },
]

export const MANSION_UPGRADES = [
  { id: 'lights', name: 'Smart Garden Lighting', icon: '✦', price: 2000, desc: 'Warm festoon lights across the garden and pool deck.' },
  { id: 'cabana', name: 'Poolside Cabana', icon: '⛱', price: 3500, desc: 'A shaded daybed lounge with curtains beside the pool.' },
  { id: 'gym', name: 'Home Gym', icon: '♜', price: 4000, desc: 'Professional training equipment in the garden pavilion.' },
  { id: 'outdoorcinema', name: 'Garden Cinema Screen', icon: '▶', price: 5500, desc: 'A huge outdoor screen for movie nights under the stars.' },
  { id: 'lounge', name: 'Rooftop Wine Lounge', icon: '♛', price: 6500, desc: 'Private rooftop bar and fire lounge with skyline views.' },
]

// Mansion interior interactive points (ground floor + estate)
export const MANSION_POIS = [
  { id: 'dining', label: 'Dining table', action: 'Join the family table', x: -288.5, z: 171.2, r: 2.6, icon: '♣' },
  { id: 'kitchen', label: 'Kitchen', action: 'Make breakfast & coffee', x: -283.5, z: 163.4, r: 2.4, icon: '☕' },
  { id: 'fridge', label: 'Refrigerator', action: 'Grab a snack', x: -279.3, z: 160.5, r: 2.0, icon: '❄' },
  { id: 'living', label: 'Living room', action: 'Relax in the living room', x: -313, z: 168.5, r: 3.3, icon: '♟' },
  { id: 'console', label: 'Mansion Control', action: 'Open Mansion Control', x: -296.2, z: 173.1, r: 2.2, icon: '⌘' },
  { id: 'lights', label: 'Light switch', action: 'Toggle mansion lights', x: -304.5, z: 174.6, r: 1.8, icon: '☀' },
  { id: 'piano', label: 'Grand piano', action: 'Play the piano', x: -268.5, z: 167.4, r: 2.6, icon: '♫' },
  { id: 'podcast', label: 'Podcast booth', action: 'Record a podcast', x: -271.8, z: 161.8, r: 2.4, icon: '🎙' },
  { id: 'studio', label: 'Creator Studio', action: 'Use the streaming deck', x: -256, z: 168.4, r: 2.6, icon: '▶' },
  { id: 'gaming', label: 'Gaming PC', action: 'Play on the gaming PC', x: -256, z: 160.4, r: 2.4, icon: '♞' },
  { id: 'cinema', label: 'Home cinema', action: 'Use the cinema room', x: -342.5, z: 165.2, r: 2.9, icon: '▶' },
  { id: 'bed', label: 'Master bedroom', action: 'Sleep in the master bedroom', x: -329.2, z: 168.6, r: 2.6, icon: '☾' },
  { id: 'closet', label: 'Walk-in closet', action: 'Open the walk-in closet', x: -334.2, z: 160.4, r: 2.3, icon: '♛' },
  { id: 'bath', label: 'Spa bathroom', action: 'Relax in the spa bathroom', x: -326.3, z: 160.2, r: 2.3, icon: '≈' },
  { id: 'pool', label: 'Swimming pool', action: 'Swim in the pool', x: -317, z: 144.6, r: 2.6, icon: '≈' },
  { id: 'hottub', label: 'Hot tub', action: 'Soak in the hot tub', x: -282.5, z: 142.4, r: 2.6, icon: '♨' },
  { id: 'tennis', label: 'Tennis court', action: 'Play tennis', x: -352, z: 140, r: 3.2, icon: '◎' },
  { id: 'hoops', label: 'Basketball court', action: 'Shoot some hoops', x: -264, z: 135.5, r: 3.2, icon: '●' },
  { id: 'patio', label: 'Garden patio', action: 'Host a garden gathering', x: -327, z: 147.5, r: 3.4, icon: '♣' },
  { id: 'garage', label: 'Underground garage', action: 'Open the underground garage', x: -345, z: 183.5, r: 3.2, icon: '▱' },
]

export const OUTFITS = [
  { id: 0, name: 'Street Luxe', top: '#efe9df', bottom: '#273247', shoes: '#f4f1ea', accent: '#d9a84e', desc: 'Cream bomber jacket, navy denim, clean sneakers.' },
  { id: 1, name: 'Boss Mode', top: '#18212f', bottom: '#1b1e24', shoes: '#111111', accent: '#c8a24a', desc: 'Black tailored overshirt with gold details.' },
  { id: 2, name: 'Creator Fit', top: '#e0633c', bottom: '#2c3442', shoes: '#f5f5f5', accent: '#191919', desc: 'Statement orange hoodie for shoot days.' },
  { id: 3, name: 'Island Breeze', top: '#37a8a0', bottom: '#e8dcc3', shoes: '#c98d58', accent: '#fff4dc', desc: 'Relaxed linen shirt and summer chinos.' },
  { id: 4, name: 'Race Day', top: '#c9202c', bottom: '#15181d', shoes: '#f1f1f1', accent: '#ffffff', desc: 'Koval Racing team jacket.' },
  { id: 5, name: 'Riviera', top: '#f4f1e8', bottom: '#cbb894', shoes: '#7b4b2b', accent: '#2f6f8f', desc: 'Lightweight resort set for Luxury Island.' },
]

export const MOVIES = [
  { id: 'midnight', title: 'Midnight in Koval', genre: 'Romance · Drama', rating: '8.7', color: '#243b6b', accent: '#f0b95a', desc: 'Two dreamers chase the sunrise across one unforgettable city night.' },
  { id: 'velocity', title: 'Velocity 9', genre: 'Action · Racing', rating: '8.3', color: '#6e1d1d', accent: '#ffb13b', desc: 'A retired driver returns for one last lap around Koval Raceway.' },
  { id: 'starlight', title: 'Starlight Family', genre: 'Adventure · Comedy', rating: '9.1', color: '#3f2a6b', accent: '#7fd8e8', desc: 'The Koval crew gets lost on Luxury Island — and finds treasure.' },
  { id: 'wild', title: 'Wild Horizons', genre: 'Nature · Documentary', rating: '8.9', color: '#1f4d3b', accent: '#f1d58a', desc: 'Breathtaking aerial footage of oceans, mountains and hidden beaches.' },
]

export const GIFT_OPTIONS = [
  { id: 'watch', name: 'Chrono GT Watch', icon: '⌚', price: 600, desc: 'Limited edition motorsport chronograph.' },
  { id: 'bag', name: 'Atelier Handbag', icon: '👜', price: 450, desc: 'Hand-stitched Italian leather tote.' },
  { id: 'tickets', name: 'Grand Prix VIP Passes', icon: '🎟', price: 350, desc: 'Paddock access for two at Koval Raceway.' },
]

export const PARTY_THEMES = [
  { id: 'gold', name: 'Golden Hour', icon: '✦', palette: ['#f4c35e', '#fff3d6', '#c98f38'], desc: 'Warm gold balloons, fairy lights and a three-tier cake.' },
  { id: 'garden', name: 'Secret Garden', icon: '❀', palette: ['#f39ab0', '#b9dfb3', '#fff4ec'], desc: 'Floral arches, pastel macarons and lemonade.' },
  { id: 'neon', name: 'Neon Nights', icon: '⚡', palette: ['#6c5cff', '#26d6d0', '#ff4f9a'], desc: 'Glow sticks, a DJ booth and a late-night dance floor.' },
]

export const CELEBRATION_PLANS = [
  { id: 'garden', name: 'Garden Gala', icon: '❀', price: 1800, desc: 'Long-table dinner under festoon lights with live acoustic music.' },
  { id: 'rooftop', name: 'Rooftop Soirée', icon: '✦', price: 2600, desc: 'Skyline cocktails, a string quartet and a firework finale.' },
  { id: 'pool', name: 'Poolside Fiesta', icon: '≈', price: 1400, desc: 'Floating lanterns, a taco bar and family salsa night.' },
]

export const CHANNELS = {
  kingtymofii: { id: 'kingtymofii', name: 'kingtymofii', handle: '@kingtymofii', color: '#ff5b6e', accent: '#ffd166', desc: 'Lifestyle, family adventures and the Koval dream.' },
  kovalcars: { id: 'kovalcars', name: 'Koval Cars', handle: '@KovalCars', color: '#2bb7d9', accent: '#f2c14e', desc: 'Supercars, dealership stories and full-throttle reviews.' },
}

export const EQUIPMENT = [
  { level: 0, name: 'Smartphone', icon: '▯', multiplier: 1.0, price: 0, desc: 'Good enough to start. Shaky, but authentic.' },
  { level: 1, name: 'Mirrorless Kit', icon: '◉', multiplier: 1.4, price: 1800, desc: 'Crisp 4K, clean audio and a proper vlog lens.' },
  { level: 2, name: 'Cinema Rig', icon: '◈', multiplier: 1.95, price: 6500, desc: 'Cinematic depth of field, gimbal and wireless mics.' },
  { level: 3, name: 'Koval Studio Pro', icon: '✦', multiplier: 2.8, price: 18000, desc: 'Multi-cam studio, pro lighting and a live switcher.' },
]

export const GENERIC_SCENE = {
  afternoon: 'The city hums around you — traffic glides past, palms sway and somewhere a radio plays.',
}
