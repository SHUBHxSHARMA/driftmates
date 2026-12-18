const shot = (file) => `/inspiration/${file}`;

export const inspirationHero = shot("hero-panchachuli.jpg");
export const deskPhoto = shot("desk-panchachuli.webp");

export const collections = [
  {
    journey: "munsiyari-johar",
    kicker: "A week under the Panchachuli",
    title: "Munsyari",
    image: shot("for-2027-munsyari.webp"),
    alt: "Stone houses in the Johar Valley, with a bird over the ridge",
  },
  {
    journey: "adi-kailash",
    kicker: "The road to Chhota Kailash",
    title: "Adi Kailash",
    image: shot("for-2027-adi-kailash.webp"),
    alt: "Adi Kailash beyond a shrine horse in the snow",
  },
  {
    journey: "darma-panchachuli",
    kicker: "Past the last town",
    title: "Darma Valley",
    image: shot("for-2027-darma.webp"),
    alt: "Darma Valley, green slopes and snow peaks above the river",
  },
];

export const gallery = [
  { src: shot("gallery-peaks-munsyari.webp"), alt: "The Panchachuli peaks from Munsyari at sunset" },
  { src: shot("gallery-khaliya.webp"), alt: "The stone path on the Khaliya trek in evening light" },
  { src: shot("gallery-darma.webp"), alt: "A village house in Darma Valley under the snow peaks" },
  { src: shot("gallery-vyas.webp"), alt: "A green meadow in the Vyas Valley" },
  { src: shot("gallery-om-parvat.webp"), alt: "Om Parvat under cloud" },
  { src: shot("gallery-terraces.webp"), alt: "Terraced fields and a village in the Kumaon hills" },
  { src: shot("gallery-birthi.webp"), alt: "Birthi Falls" },
  { src: shot("gallery-cairn.webp"), alt: "A stone cairn on a ridge above the clouds" },
  { src: shot("gallery-valley-bridge.webp"), alt: "A river bridge and buckwheat fields in a high valley" },
  { src: shot("gallery-brahmakamal.webp"), alt: "Brahma Kamal in bloom on a high slope" },
  { src: shot("gallery-local.webp"), alt: "A woman at a village doorway, with meat drying in the sun" },
  { src: shot("gallery-monal.webp"), alt: "A Himalayan monal on a snowy slope" },
  { src: shot("gallery-musk-deer.webp"), alt: "A musk deer in the forest" },
  { src: shot("gallery-kalij.webp"), alt: "A kalij pheasant" },
];

export const articles = [
  {
    slug: "why-munsiyari",
    kind: "journey",
    kicker: "Munsyari",
    title: "Why Munsyari is the Kumaon week we keep returning to",
    seoTitle: "Why Munsyari Is Worth a Kumaon Week | Driftmates",
    excerpt:
      "The Panchachuli stays in front of you for days, and the road up from the plains is slow enough to feel the climb.",
    date: "2026-10-18",
    dateLabel: "October 18, 2026",
    image: shot("why-munsyari.webp"),
    alt: "Snow peaks above a sea of cloud near Munsyari",
    journey: "munsiyari-johar",
    paragraphs: [
      "Munsyari works because it does not ask you to collect sights. You leave Delhi on an overnight Volvo, meet the group in Haldwani, and the Tempo Traveller climbs toward Chaukori before the week has properly started. Birthi Falls is on the way. None of that is the point. It is how the road teaches you to stop rushing.",
      "The point is Munsyari, and the way the Panchachuli sits over the town. On a clear morning the massif is close enough to feel impolite. On a cloudy one you wait, and the waiting is part of the trip. Three of the five hotel nights are here, with a full day for the walk to Khuliya Top, because a shorter cut turns it back into a checklist.",
      "What makes the week good is the mix of a real road journey and a valley that still has a village rhythm. You are not hopping viewpoints between breakfast and a flight. The group stays small, the nights are in the hills, and the last look at the range is usually better than the first.",
      "It is also the most forgiving of the three 2027 journeys. Munsyari can be walked in more than one season. The light, the snow line, and the clarity of the peaks change. The shape of the week does not. Maps often spell the town Munsiyari.",
    ],
  },
  {
    slug: "why-adi-kailash",
    kind: "journey",
    kicker: "Adi Kailash",
    title: "Adi Kailash, and the week the map gets serious",
    excerpt:
      "A riding week toward Chhota Kailash, close to the Nepal border, in the only months the road is honestly open.",
    date: "2026-09-22",
    dateLabel: "September 22, 2026",
    image: shot("why-adi-kailash.webp"),
    alt: "The trail toward Adi Kailash",
    journey: "adi-kailash",
    paragraphs: [
      "Adi Kailash is the journey for people who want the map to get quieter and the road to get more serious. It begins at Kathgodam and rides into the Kumaon Himalaya toward the Indo-Nepal border. The peak is often called Chhota Kailash, and the resemblance people talk about is not a marketing line. The geography up there feels set apart.",
      "The week is seven nights and eight days because the distance is real. This is a bike expedition, not a darshan with a photograph at the end. The riding is the travel. Villages thin out. Fuel, weather, and the day’s height start to matter in a way they do not on a highway.",
      "There are only two honest windows: May to June, and September to October. Outside them we do not pretend the road is a good idea. Inside them, the journey has room for both the sacred weight of the place and the plain pleasure of a long ride done properly.",
      "It earns a place in the 2027 three because nothing else we run feels quite like it. Munsyari is a valley you settle into. Darma is a road into a quieter world. Adi Kailash is the one that asks you to ride toward something people have walked toward for a very long time.",
    ],
  },
  {
    slug: "why-darma",
    kind: "journey",
    kicker: "Darma Valley",
    title: "Darma Valley is the road that still feels unfound",
    seoTitle: "Darma Valley is the unfound road | Driftmates",
    excerpt:
      "Temples, border towns, and the Panchachuli from the valley most travellers never turn into.",
    date: "2026-08-14",
    dateLabel: "August 14, 2026",
    image: shot("why-darma.webp"),
    alt: "Darma Valley, green slopes under snow peaks",
    journey: "darma-panchachuli",
    paragraphs: [
      "Darma is the Kumaon road that still surprises people who think they know the hills. The week leaves from Kathgodam and takes six nights and seven days to go properly in: mountain roads, old temples, border towns, and villages that are not arranged for a day trip.",
      "The valley itself is the reason. Panchachuli Base Camp country does not look like the Munsyari view you already have in your head. The range is the same family of peaks. The approach is different, longer, and much less visited. That is the whole argument for the journey.",
      "It is a road journey, paced for the distance rather than a list of stops. Some days are about a temple or a town. Some days are only the valley opening up. The group is small on purpose. A bigger convoy would change the feeling of arriving somewhere that still seems slightly aside from the map.",
      "Of the three journeys we are putting first in 2027, Darma is the one we would send a repeat guest on. If Munsyari was the introduction, this is the week that shows how much of Kumaon is still past the last familiar town.",
    ],
  },
  {
    slug: "munsiyari-through-the-year",
    kind: "season",
    kicker: "Season",
    title: "Munsyari through the year",
    excerpt:
      "The town can be visited in more than one season. What changes is the snow, the clarity, and how long you stand still looking at the range.",
    date: "2026-10-02",
    dateLabel: "October 2, 2026",
    image: "/journeys/munsiyari-johar/hero.webp",
    alt: "Prayer flags above the Panchachuli range at Munsyari",
    journey: "munsiyari-johar",
    paragraphs: [
      "Munsyari is one of the few weeks we run where the season changes the picture more than it changes the plan. You will also see the town written as Munsiyari. The road from Delhi, the nights in Kumaon, and the time in the Johar Valley stay. The Panchachuli does not.",
      "After the monsoon, into October, the air is at its clearest and the range looks close. Winter brings a harder cold and, when the weather allows, snow on the approaches. Spring is softer, greener, and less certain about the peaks. Summer is there, but it is not the week we would choose if the dates are flexible.",
      "Tell the desk which feeling you want. We will not sell every month as the same journey.",
    ],
  },
  {
    slug: "adi-kailash-windows",
    kind: "season",
    kicker: "Season",
    title: "The two windows for Adi Kailash",
    excerpt:
      "May to June, then September to October. Those are the months the road toward Chhota Kailash is honestly rideable.",
    date: "2026-09-04",
    dateLabel: "September 4, 2026",
    image: "/journeys/adi-kailash/hero.webp",
    alt: "A motorcycle parked below the snow peaks on the Adi Kailash ride",
    journey: "adi-kailash",
    paragraphs: [
      "Adi Kailash is not a journey we stretch across the calendar. The ride from Kathgodam toward the Nepal border depends on a road that closes, softens, or simply stops being wise. The working months are May to June, and again September to October.",
      "The early window is the one people imagine: high, bright, and still carrying the last of spring in the lower hills. The autumn window is the one riders who have done a monsoon elsewhere tend to prefer. The land has been washed, the air is sharp, and the days are honest about the cold once you are up.",
      "If your dates fall outside those months, we would rather point you to Munsyari or another week than promise a ride we would not take ourselves.",
    ],
  },
  {
    slug: "when-darma-is-open",
    kind: "season",
    kicker: "Season",
    title: "When Darma Valley is worth the drive",
    excerpt:
      "The valley rewards a clear week. Cloud on the Panchachuli is part of Kumaon, but this journey is built for the days the range actually shows.",
    date: "2026-08-28",
    dateLabel: "August 28, 2026",
    image: "/journeys/darma-panchachuli/hero.webp",
    alt: "Snow peaks and autumn slopes in Darma Valley",
    journey: "darma-panchachuli",
    paragraphs: [
      "Darma is a long road into a quiet valley, and it is at its best when the weather lets the Panchachuli be seen from the approach rather than guessed at. The journey leaves from Kathgodam and needs the full week. A rushed version in bad weather is just a bus ride with better intentions.",
      "The clearer months sit with the rest of inner Kumaon: late spring, and then the weeks after the monsoon has properly left. Early winter can be beautiful and severe. We plan the departure around a week that can absorb one cloudy day without losing the valley.",
      "If you are choosing between Darma and Munsyari in a doubtful month, say so. They look toward the same massif from different roads, and one of them will fit the forecast better than the other.",
    ],
  },
  {
    slug: "ladakh-after-the-passes-open",
    kind: "season",
    kicker: "Season",
    title: "Ladakh after the passes open",
    excerpt:
      "Umling La, Nubra, and Pangong are a summer road. The expedition starts when the high passes are actually open, not when the posters say they are.",
    date: "2026-06-16",
    dateLabel: "June 16, 2026",
    image: "/journeys/leh-ladakh-umling-la/hero.webp",
    alt: "A motorcycle beside a high lake in Ladakh, with prayer flags",
    journey: "leh-ladakh-umling-la",
    paragraphs: [
      "The Ladakh ride is a summer journey. Khardung La, the road to Pangong, the long way toward Hanle, and the climb to Umling La all depend on passes that spend half the year closed. We start from Leh once those roads are honestly open, usually from late spring into September.",
      "June and July are the classic weeks: long light, busy in Leh, quieter the moment you leave it. August can be the most stable riding. September is colder, clearer, and the one a lot of returning riders ask for. Before the passes open, there is no version of this itinerary we will sell.",
      "Acclimatisation is not a season, but it behaves like one. The first days in Leh are slow on purpose. The height of Umling La does not care how fit the rest of the year felt.",
    ],
  },
  {
    slug: "winter-spiti",
    kind: "season",
    kicker: "Season",
    title: "Winter Spiti, and who it is for",
    excerpt:
      "A frozen valley, a long road from Delhi, and a week that is beautiful exactly because most people stay away.",
    date: "2026-01-20",
    dateLabel: "January 20, 2026",
    image: shot("season-spiti-valley.webp"),
    alt: "A frozen Spiti valley at sunset",
    secondary: shot("season-spiti-monastery.webp"),
    secondaryAlt: "Key Monastery above the snow in Spiti",
    journey: "winter-spiti",
    paragraphs: [
      "Winter Spiti is not a softened version of the summer circuit. The valley is snowed in, the road from Kashmere Gate is long, and the cold is the subject of the week rather than a detail. That is why it is one of the journeys people remember, and why it is the wrong week for someone who wanted Himachal in the gentle months.",
      "The trip runs when the rest of the mountains are shut for riding. Nine days, a small group, and villages that are living through winter rather than performing it. You will be cold. The landscape pays that back without trying.",
      "If the dates are January or February and the group is up for a hard, quiet week, this is the one.",
    ],
  },
  {
    slug: "bhutan-two-seasons",
    kind: "season",
    kicker: "Season",
    title: "Bhutan in spring, and again in autumn",
    excerpt:
      "March to May, then September to November. The kingdom is worth the week in both, and they do not feel like the same trip.",
    date: "2026-03-11",
    dateLabel: "March 11, 2026",
    image: "/journeys/bhutan/season-spring.webp",
    alt: "Bhutan in spring",
    journey: "bhutan",
    paragraphs: [
      "Bhutan has two seasons we plan around. March to May is the spring crossing: valleys turning green, days lengthening, and the dzongs sitting in a softer light. September to November is the clear one. The air dries, the mountains come forward, and the week feels more precise.",
      "Both are flown or driven in from Bagdogra. The route through the valleys does not change with the month as much as the feeling does. Spring is generous. Autumn is sharp. Monsoon is neither, and we do not fill those dates for the sake of a departure.",
      "Say which of the two you are imagining. A group that wants flowers and a group that wants the high ridges in focus should not be booked onto the same week and told it will be identical.",
    ],
  },
];

export function getArticle(slug) {
  return articles.find((article) => article.slug === slug);
}
