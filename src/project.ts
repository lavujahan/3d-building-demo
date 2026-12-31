// Change names and contact here. Blank contact details hide their buttons.
export const project = {
  name: '3 BHK Duplex House',
  place: `28'6" × 43', two floors`,
  phone: '+919994312900', phoneShown: '99943 12900',
  whatsapp: '919994312900',    // country code first, no + or spaces
  instagram: 'alpha.info_tech', // account name only
  location: { lat: 11.348303, lng: 77.697699 } as null | { lat: number; lng: number }, // opens Google Maps
  message: 'Hello, I saw the 3D view of the 3 BHK duplex house and would like to know more.',
  roomPictures: false, // false: a tapped room opens in live 3D and you can walk on. true: shows the made pictures (they must be in public/rooms)
  position: null as null | { lat: number; lng: number; heading: number }, // fill in to switch on Street View
};
export const highlights: { title: string; detail: string; floor: 0 | 1 | 'all' }[] = [
  { title: 'Double-height living space', detail: `13'3" × 16'6", open up to the roof`, floor: 0 },
  { title: 'Three bedrooms', detail: 'One on the ground floor, two upstairs, each with its own toilet', floor: 1 },
  { title: `22'6" long living and dining`, detail: 'One open room from the front door to the kitchen', floor: 0 },
  { title: 'Separate pooja room', detail: `4'9" × 5'6", beside the dining area`, floor: 0 },
  { title: 'Walk-in dressing area', detail: 'Between the first floor master bedroom and its toilet', floor: 1 },
  { title: 'Sitout and garden', detail: `16' sitout with a 12'6" × 8' garden beside it`, floor: 0 },
  { title: 'Made in Erode', detail: 'Bhavani jamakkalam, Chennimalai handloom, Kangayam bull, turmeric, kolam and brass lamps', floor: 0 },
  { title: 'Drawings of Erode', detail: 'Gobichettipalayam paddy fields, Bhavani Kooduthurai, Kodiveri Falls, Sathyamangalam Hills, and a small wooden handloom', floor: 1 },
  { title: 'Bamboo car shed', detail: 'Bamboo frame, sloping red roof, creepers and a car charging point', floor: 0 },
  { title: 'Stone compound and garden', detail: `Low dark stone wall, sliding wood and bar gates, lawn and planting beds`, floor: 0 },
  { title: 'Terrace and balcony', detail: 'Each has its own door; stairs from the balcony lead to the roof', floor: 1 },
  { title: 'Night lighting', detail: 'Warm wall lights, lit steps, garden and path lights; press Night lights to see it', floor: 'all' },
  { title: 'Water tank and solar heater', detail: '1000 litre tank on a raised stand and a 200 litre solar water heater on the top terrace', floor: 'all' },
];
// Promises shown behind the shield button. icon: camera, tools, badge, rupee or list (drawn in src/app/ui/Ui.tsx)
export const trust: { icon: 'camera' | 'tools' | 'badge' | 'rupee' | 'list'; title: string }[] = [
  { icon: 'camera', title: 'CCTV monitored construction' },
  { icon: 'tools', title: '2 years maintenance' },
  { icon: 'badge', title: 'Quality construction' },
  { icon: 'rupee', title: 'No hidden cost' },
  { icon: 'list', title: 'Transparent pricing' },
];
// Shown behind the bricks button
export const materials: string[] = ['Wire-cut bricks', 'UltraTech cement', 'Finolex wires', 'Finolex pipes', 'Parryware fittings', 'Hall false ceiling', 'Bedroom false ceiling', 'MDF cupboard, wardrobe and interior works'];
