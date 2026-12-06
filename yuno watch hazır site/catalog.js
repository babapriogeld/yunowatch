// IDs 1–12 are the legacy desktop protocol IDs.
// Scores and popularity are a site-local AniList snapshot from 2026-11-19.
export const titles = [
  {"id": 1, "name": "Solo Leveling", "aliases": ["Ore dake Level Up na Ken", "俺だけレベルアップな件"], "kind": "series", "year": 2024, "genres": ["action", "fantasy"], "score": 80, "popularity": 464350, "duration": 24, "description": "In a world where dungeons have opened, Sung Jinwoo, known as the weakest hunter, survives a deadly ambush. A system only he can see gives him a second chance to grow stronger step by step.", "anilist": 151807, "poster": "./assets/poster-1.webp", "banner": "./assets/banner-1.webp"},
  {"id": 2, "name": "One Piece", "aliases": ["ONE PIECE"], "kind": "series", "year": 1999, "genres": ["adventure", "comedy", "fantasy"], "score": 87, "popularity": 771385, "duration": 24, "description": "Monkey D. Luffy sets sail with the dream of becoming the Pirate King. With the Straw Hat crew, he searches the Grand Line for both a legendary treasure and his own path.", "anilist": 21, "poster": "./assets/poster-2.webp", "banner": ""},
  {"id": 3, "name": "Naruto: Shippuden", "aliases": ["NARUTO: Shippuuden", "NARUTO -ナルト- 疾風伝"], "kind": "series", "year": 2007, "genres": ["action", "adventure", "fantasy"], "score": 82, "popularity": 624633, "duration": 23, "description": "After years of training, Naruto returns to his village and keeps his promise to bring Sasuke back, all while facing the plans of Akatsuki.", "anilist": 1735, "poster": "./assets/poster-3.webp", "banner": ""},
  {"id": 4, "name": "Attack on Titan", "aliases": ["Shingeki no Kyojin", "進撃の巨人"], "kind": "series", "year": 2013, "genres": ["action", "drama", "mystery", "horror"], "score": 85, "popularity": 1080842, "duration": 24, "description": "Humanity lives behind giant walls to protect itself from the Titans. When an attack shatters that sense of safety, Eren and his friends set out to uncover the truth beyond the walls.", "anilist": 16498, "poster": "./assets/poster-4.webp", "banner": "./assets/banner-4.webp"},
  {"id": 5, "name": "Demon Slayer", "aliases": ["Kimetsu no Yaiba", "Demon Slayer: Kimetsu no Yaiba", "鬼滅の刃"], "kind": "series", "year": 2019, "genres": ["action", "fantasy", "drama"], "score": 82, "popularity": 1016581, "duration": 24, "description": "After his family is attacked, Tanjiro joins the Demon Slayer Corps to save his sister Nezuko, the only survivor.", "anilist": 101922, "poster": "./assets/poster-5.webp", "banner": "./assets/banner-5.webp"},
  {"id": 6, "name": "Jujutsu Kaisen", "aliases": ["JUJUTSU KAISEN", "呪術廻戦"], "kind": "series", "year": 2020, "genres": ["action", "fantasy", "horror"], "score": 84, "popularity": 998495, "duration": 24, "description": "Yuji Itadori swallows a cursed object to save his friends and finds himself in a world of sorcerers who battle curses.", "anilist": 113415, "poster": "./assets/poster-6.webp", "banner": ""},
  {"id": 7, "name": "Tokyo Revengers", "aliases": ["東京リベンジャーズ"], "kind": "series", "year": 2021, "genres": ["action", "drama", "mystery"], "score": 77, "popularity": 455792, "duration": 24, "description": "When Takemichi gets the chance to travel back in time, he returns to the gang wars of his youth to save the people he loves.", "anilist": 120120, "poster": "./assets/poster-7.webp", "banner": ""},
  {"id": 8, "name": "Blue Lock", "aliases": ["BLUE LOCK", "ブルーロック"], "kind": "series", "year": 2022, "genres": ["sports", "drama"], "score": 79, "popularity": 335651, "duration": 25, "description": "Blue Lock is founded to raise Japan's best striker. Young footballers must find their own path between team play and personal ambition.", "anilist": 137822, "poster": "./assets/poster-8.webp", "banner": ""},
  {"id": 9, "name": "Your Name", "aliases": ["Kimi no Na wa.", "Your Name.", "君の名は。"], "kind": "film", "year": 2016, "genres": ["romance", "drama", "fantasy"], "score": 85, "popularity": 730251, "duration": 107, "description": "Mitsuha and Taki live in different cities. One morning they wake up in each other's bodies, and the notes they leave behind pull them into an unexpected bond.", "anilist": 21519, "poster": "./assets/poster-9.webp", "banner": "./assets/banner-9.webp"},
  {"id": 10, "name": "Spirited Away", "aliases": ["Sen to Chihiro no Kamikakushi", "千と千尋の神隠し"], "kind": "film", "year": 2001, "genres": ["fantasy", "adventure", "drama"], "score": 86, "popularity": 490646, "duration": 125, "description": "To rescue her parents, Chihiro starts working in a bathhouse for spirits. The way home means learning the rules of this strange world.", "anilist": 199, "poster": "./assets/poster-10.webp", "banner": "./assets/banner-10.webp"},
  {"id": 11, "name": "Weathering With You", "aliases": ["Tenki no Ko", "天気の子"], "kind": "film", "year": 2019, "genres": ["romance", "fantasy", "drama"], "score": 81, "popularity": 363881, "duration": 115, "description": "Hodaka runs away to Tokyo and meets Hina, a girl who can briefly clear the rain clouds. Each time the rain stops, the two discover the price of her power.", "anilist": 106286, "poster": "./assets/poster-11.webp", "banner": "./assets/banner-11.webp"},
  {"id": 12, "name": "Howl’s Moving Castle", "aliases": ["Howl no Ugoku Shiro", "Howl‘s Moving Castle", "ハウルの動く城"], "kind": "film", "year": 2004, "genres": ["fantasy", "romance", "adventure"], "score": 85, "popularity": 371302, "duration": 119, "description": "After a spell turns her into an old woman, Sophie takes refuge in a moving castle. The secrets of its owner, Howl, draw her into the war growing across the land.", "anilist": 431, "poster": "./assets/poster-12.webp", "banner": "./assets/banner-12.webp"}
];

export const genres = {
  action: 'Action', adventure: 'Adventure', comedy: 'Comedy', drama: 'Drama',
  fantasy: 'Fantasy', horror: 'Horror', mystery: 'Mystery', romance: 'Romance',
  scifi: 'Sci-fi', sports: 'Sports',
};
export const kinds = { series: 'Series', film: 'Film' };
export const getTitle = (id) => titles.find((title) => title.id === id);
export const genreKeys = Object.keys(genres);
export const scoreText = (title) => (title.score / 10).toFixed(1);

export const orders = {
  featured: ['Featured', (a, b) => a.id - b.id],
  popular: ['Most popular', (a, b) => b.popularity - a.popularity],
  score: ['Highest rated', (a, b) => b.score - a.score || b.popularity - a.popularity],
  newest: ['Newest', (a, b) => b.year - a.year],
  name: ['By name', (a, b) => a.name.localeCompare(b.name, 'en')],
};

function searchable(value) {
  return value.toLocaleLowerCase('en').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function matchesQuery(title, query) {
  const words = searchable(query);
  if (!words) return query.trim().length === 0;
  const metadata = searchable([title.name, ...title.aliases, kinds[title.kind], title.year,
    ...title.genres.map((key) => genres[key])].join(' '));
  return words.split(' ').every((word) => metadata.includes(word));
}
