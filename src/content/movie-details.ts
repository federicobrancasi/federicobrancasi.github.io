/** An official trailer on YouTube, played when the site has no file of its own for the film. */
export interface MovieVideo {
  id: string;
  title: string;
  /** Who uploaded it: KinoCheck's uploads open with a few seconds of its logo, which the player skips. */
  source: string;
}

/**
 * What the 3D films page shows of a film besides its entry in src/content/movies.ts. It's kept apart because the
 * classic films page, part of the homepage's bundle, reads that file: these load only with the 3D page.
 */
export interface MovieDetails {
  /** The poster's key color, for the film's accents. */
  color: string;
  directors: string[];
  year: number | null;
  /** In minutes. */
  runtime: number | null;
  genres: string[];
  countries: string[];
  youtube: MovieVideo | null;
}

/** Each film's details, by its id. Directors, years, running times, genres and countries are from Wikidata (CC0). */
export const MOVIE_DETAILS: Record<number, MovieDetails> = {
  // 1917
  1: {
    color: '#F3A14B',
    directors: ['Sam Mendes'],
    year: 2019,
    runtime: 119,
    genres: ['Drama', 'War'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // 2001: A Space Odyssey
  3: {
    color: '#CCC4BF',
    directors: ['Stanley Kubrick'],
    year: 1968,
    runtime: 143,
    genres: ['Mystery', 'Arthouse science fiction'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // A Clockwork Orange
  4: {
    color: '#AB512D',
    directors: ['Stanley Kubrick'],
    year: 1971,
    runtime: 136,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Alien
  5: {
    color: '#1A530F',
    directors: ['Ridley Scott'],
    year: 1979,
    runtime: 117,
    genres: ['Science fiction', 'Thriller'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // American History X
  6: {
    color: '#E6E6E3',
    directors: ['Tony Kaye'],
    year: 1998,
    runtime: 114,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // American Sniper
  7: {
    color: '#605A54',
    directors: ['Clint Eastwood'],
    year: 2014,
    runtime: 132,
    genres: ['Drama', 'War'],
    countries: ['USA'],
    youtube: null,
  },
  // Apocalypto
  8: {
    color: '#5E6662',
    directors: ['Mel Gibson'],
    year: 2006,
    runtime: 139,
    genres: ['Drama', 'Historical drama'],
    countries: ['USA', 'Mexico'],
    youtube: null,
  },
  // Arrival
  2: {
    color: '#E0CDB2',
    directors: ['Denis Villeneuve'],
    year: 2016,
    runtime: 116,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: { id: 'qCkkPfmtv7k', title: 'ARRIVAL Trailer 3 (2016)', source: 'KinoCheck' },
  },
  // Asteroid City
  9: {
    color: '#54D4C6',
    directors: ['Wes Anderson'],
    year: 2023,
    runtime: 105,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: { id: '9FXCSXuGTF4', title: 'Asteroid City - Official Trailer - In Select Theaters June 16, Everywhere June 23', source: 'Wikidata' },
  },
  // Baby Driver
  10: {
    color: '#DF526A',
    directors: ['Edgar Wright'],
    year: 2017,
    runtime: 113,
    genres: ['Action', 'Adventure'],
    countries: ['USA', 'UK'],
    youtube: { id: 'n9-x8B1s4i8', title: 'BABY DRIVER Trailer (2017)', source: 'KinoCheck' },
  },
  // Battle Royale
  11: {
    color: '#141318',
    directors: ['Kinji Fukasaku'],
    year: 2000,
    runtime: 113,
    genres: ['Drama', 'Thriller'],
    countries: ['Japan'],
    youtube: null,
  },
  // BlacKkKlansman
  13: {
    color: '#4D3529',
    directors: ['Spike Lee'],
    year: 2018,
    runtime: 135,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // Boiler Room
  46: {
    color: '#A0A19C',
    directors: ['Ben Younger'],
    year: 2000,
    runtime: 120,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // Captain Phillips
  47: {
    color: '#4D2F2D',
    directors: ['Paul Greengrass'],
    year: 2013,
    runtime: 134,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Chappie
  48: {
    color: '#CB9E5D',
    directors: ['Neill Blomkamp'],
    year: 2015,
    runtime: 120,
    genres: ['Science fiction', 'Thriller'],
    countries: ['USA', 'Mexico'],
    youtube: null,
  },
  // Citizen Kane
  49: {
    color: '#E7D75E',
    directors: ['Orson Welles'],
    year: 1941,
    runtime: 119,
    genres: ['Drama', 'Mystery'],
    countries: ['USA'],
    youtube: null,
  },
  // City of God
  14: {
    color: '#5F1C0C',
    directors: ['Kátia Lund', 'Fernando Meirelles'],
    year: 2002,
    runtime: 128,
    genres: ['Drama', 'Crime'],
    countries: ['France', 'Brazil'],
    youtube: null,
  },
  // Dallas Buyers Club
  50: {
    color: '#F5F3D1',
    directors: ['Jean-Marc Vallée'],
    year: 2013,
    runtime: 117,
    genres: ['Drama', 'Biographical'],
    countries: ['USA'],
    youtube: null,
  },
  // District 9
  51: {
    color: '#45392F',
    directors: ['Neill Blomkamp'],
    year: 2009,
    runtime: 112,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA', 'South Africa'],
    youtube: null,
  },
  // Django Unchained
  15: {
    color: '#EB3329',
    directors: ['Quentin Tarantino'],
    year: 2012,
    runtime: 165,
    genres: ['Drama', 'Western'],
    countries: ['USA'],
    youtube: null,
  },
  // DogMan
  52: {
    color: '#51172B',
    directors: ['Luc Besson'],
    year: 2023,
    runtime: 113,
    genres: ['Drama', 'Thriller'],
    countries: ['France'],
    youtube: null,
  },
  // Don't Look Up
  53: {
    color: '#E0C9B2',
    directors: ['Adam McKay'],
    year: 2021,
    runtime: 138,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: null,
  },
  // Dr. Strangelove
  37: {
    color: '#D10620',
    directors: ['Stanley Kubrick'],
    year: 1964,
    runtime: 93,
    genres: ['Comedy', 'War'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Dunkirk
  36: {
    color: '#253A45',
    directors: ['Christopher Nolan'],
    year: 2017,
    runtime: 106,
    genres: ['Drama', 'War'],
    countries: ['USA', 'Netherlands'],
    youtube: { id: 'VQ01tJ4EWeg', title: 'DUNKIRK Trailer (2017)', source: 'KinoCheck' },
  },
  // Elysium
  54: {
    color: '#513326',
    directors: ['Neill Blomkamp'],
    year: 2013,
    runtime: 109,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: null,
  },
  // Enemy
  55: {
    color: '#F3E8CC',
    directors: ['Denis Villeneuve'],
    year: 2013,
    runtime: 90,
    genres: ['Thriller', 'Mystery'],
    countries: ['Canada', 'Spain'],
    youtube: null,
  },
  // Ex Machina
  25: {
    color: '#493531',
    directors: ['Alex Garland'],
    year: 2014,
    runtime: 108,
    genres: ['Science fiction', 'Drama'],
    countries: ['UK'],
    youtube: null,
  },
  // Eye in the Sky
  56: {
    color: '#101C21',
    directors: ['Gavin Hood'],
    year: 2015,
    runtime: 102,
    genres: ['Drama', 'Thriller'],
    countries: ['UK'],
    youtube: null,
  },
  // Eyes Wide Shut
  39: {
    color: '#26032A',
    directors: ['Stanley Kubrick'],
    year: 1999,
    runtime: 159,
    genres: ['Drama', 'Thriller'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Fantastic Mr. Fox
  57: {
    color: '#5C1B12',
    directors: ['Wes Anderson'],
    year: 2009,
    runtime: 87,
    genres: ['Comedy', 'Action'],
    countries: ['USA'],
    youtube: null,
  },
  // F**** C***
  12: {
    color: '#F6D4A1',
    directors: ['David Fincher'],
    year: 1999,
    runtime: 139,
    genres: ['Drama', 'Thriller'],
    countries: ['USA', 'Germany'],
    youtube: null,
  },
  // Fear and Loathing in Las Vegas
  58: {
    color: '#EDD5A2',
    directors: ['Terry Gilliam'],
    year: 1998,
    runtime: 118,
    genres: ['Phantasmagoria', 'Comedy drama'],
    countries: ['USA'],
    youtube: null,
  },
  // For a Few Dollars More
  59: {
    color: '#5C2B23',
    directors: ['Sergio Leone'],
    year: 1965,
    runtime: 132,
    genres: ['Western', 'Action'],
    countries: ['Spain', 'Italy'],
    youtube: null,
  },
  // Ford v Ferrari
  60: {
    color: '#BE5D4D',
    directors: ['James Mangold'],
    year: 2019,
    runtime: 152,
    genres: ['Drama', 'Action'],
    countries: ['USA', 'France'],
    youtube: { id: 'HdSN7__uzyM', title: 'FORD v FERRARI Trailer (2019)', source: 'KinoCheck' },
  },
  // Full Metal Jacket
  38: {
    color: '#E2E39B',
    directors: ['Stanley Kubrick'],
    year: 1987,
    runtime: 116,
    genres: ['Drama', 'War'],
    countries: ['USA', 'UK'],
    youtube: { id: 'n2i917l5RFc', title: 'Full Metal Jacket | 4K Trailer | Warner Bros. Entertainment', source: 'Wikidata' },
  },
  // Fury
  61: {
    color: '#373B44',
    directors: ['David Ayer'],
    year: 2014,
    runtime: 135,
    genres: ['Drama', 'War'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Get the Gringo
  62: {
    color: '#E42F24',
    directors: ['Adrian Grünberg'],
    year: 2012,
    runtime: 96,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // Gone Girl
  32: {
    color: '#14344A',
    directors: ['David Fincher'],
    year: 2014,
    runtime: 149,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Goodfellas
  16: {
    color: '#57292E',
    directors: ['Martin Scorsese'],
    year: 1990,
    runtime: 146,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Good Time
  63: {
    color: '#942221',
    directors: ['Benny Safdie', 'Josh Safdie'],
    year: 2017,
    runtime: 99,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: { id: 'nrR-SbCRgCU', title: 'GOOD TIME Trailer (2017)', source: 'KinoCheck' },
  },
  // Good Will Hunting
  40: {
    color: '#E09B06',
    directors: ['Gus Van Sant'],
    year: 1997,
    runtime: 126,
    genres: ['Drama', 'Romance'],
    countries: ['USA'],
    youtube: null,
  },
  // Gran Torino
  64: {
    color: '#433B30',
    directors: ['Clint Eastwood'],
    year: 2008,
    runtime: 116,
    genres: ['Drama', 'Crime'],
    countries: ['USA', 'Germany'],
    youtube: null,
  },
  // Green Book
  65: {
    color: '#0B9CAE',
    directors: ['Peter Farrelly'],
    year: 2018,
    runtime: 130,
    genres: ['Drama', 'Comedy'],
    countries: ['USA'],
    youtube: null,
  },
  // Heat
  28: {
    color: '#13344F',
    directors: ['Michael Mann'],
    year: 1995,
    runtime: 171,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Her
  66: {
    color: '#CB1346',
    directors: ['Spike Jonze'],
    year: 2013,
    runtime: 126,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: { id: 'XsQqMwacZQw', title: 'Her - Official Trailer 1 [HD]', source: 'Wikidata' },
  },
  // Holy Motors
  67: {
    color: '#145A35',
    directors: ['Leos Carax'],
    year: 2012,
    runtime: 115,
    genres: ['Drama', 'Fantasy'],
    countries: ['France', 'Germany'],
    youtube: null,
  },
  // Inherent Vice
  68: {
    color: '#19384A',
    directors: ['Paul Thomas Anderson'],
    year: 2014,
    runtime: 149,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // La Haine
  69: {
    color: '#720606',
    directors: ['Mathieu Kassovitz'],
    year: 1995,
    runtime: 96,
    genres: ['Drama', 'Crime'],
    countries: ['France'],
    youtube: null,
  },
  // Léon: The Professional
  70: {
    color: '#E79D19',
    directors: ['Luc Besson'],
    year: 1994,
    runtime: 110,
    genres: ['Drama', 'Crime'],
    countries: ['USA', 'France'],
    youtube: null,
  },
  // Licorice Pizza
  71: {
    color: '#4C312E',
    directors: ['Paul Thomas Anderson'],
    year: 2021,
    runtime: 133,
    genres: ['Coming-of-age', 'Historical drama'],
    countries: ['USA'],
    youtube: { id: 'qG1shq_Gb58', title: 'LICORICE PIZZA Trailer (2021)', source: 'KinoCheck' },
  },
  // Life
  72: {
    color: '#203548',
    directors: ['Daniel Espinosa'],
    year: 2017,
    runtime: 104,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: { id: 'aailc2X3u88', title: 'LIFE Trailer 2 (2017)', source: 'KinoCheck' },
  },
  // Limitless
  73: {
    color: '#2B3748',
    directors: ['Neil Burger'],
    year: 2011,
    runtime: 105,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: null,
  },
  // Logan
  34: {
    color: '#4E3430',
    directors: ['James Mangold'],
    year: 2017,
    runtime: 137,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: { id: 'OHi0Mc4rd3A', title: 'LOGAN Trailer (2017) X-Men Wolverine', source: 'KinoCheck' },
  },
  // Logan Lucky
  74: {
    color: '#B81829',
    directors: ['Steven Soderbergh'],
    year: 2017,
    runtime: 119,
    genres: ['Comedy', 'Heist'],
    countries: ['USA'],
    youtube: { id: 'dXvDTXN2-pM', title: 'LOGAN LUCKY Trailer (2017)', source: 'KinoCheck' },
  },
  // Mad Max: Fury Road
  24: {
    color: '#FBE843',
    directors: ['George Miller'],
    year: 2015,
    runtime: 120,
    genres: ['Science fiction', 'Action'],
    countries: ['USA', 'Australia'],
    youtube: { id: 'hEJnMQG9ev8', title: 'Mad Max: Fury Road - Official Main Trailer [HD]', source: 'Wikidata' },
  },
  // Memento
  22: {
    color: '#EBA05B',
    directors: ['Christopher Nolan'],
    year: 2000,
    runtime: 113,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Mile 22
  75: {
    color: '#2C2C2C',
    directors: ['Peter Berg'],
    year: 2018,
    runtime: 94,
    genres: ['Thriller', 'Action'],
    countries: ['USA'],
    youtube: { id: 'to-rqxqZWjI', title: 'MILE 22 Trailer 3 (2018)', source: 'KinoCheck' },
  },
  // Million Dollar Baby
  76: {
    color: '#483435',
    directors: ['Clint Eastwood'],
    year: 2004,
    runtime: 132,
    genres: ['Drama', 'Boxing'],
    countries: ['USA'],
    youtube: null,
  },
  // Moneyball
  77: {
    color: '#8AA753',
    directors: ['Bennett Miller'],
    year: 2011,
    runtime: 133,
    genres: ['Drama', 'Biographical'],
    countries: ['USA'],
    youtube: null,
  },
  // Mulholland Drive
  20: {
    color: '#A24D2D',
    directors: ['David Lynch'],
    year: 2001,
    runtime: 147,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // New Paradise Cinema
  78: {
    color: '#F5E2A1',
    directors: ['Giuseppe Tornatore'],
    year: 1988,
    runtime: 155,
    genres: ['Drama', 'Coming-of-age'],
    countries: ['Italy', 'France'],
    youtube: null,
  },
  // No Country for Old Men
  19: {
    color: '#CF935F',
    directors: ['Ethan Coen', 'Joel Coen'],
    year: 2007,
    runtime: 122,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Nosferatu
  79: {
    color: '#2D3C44',
    directors: ['Robert Eggers'],
    year: 2024,
    runtime: 143,
    genres: ['Drama', 'Horror'],
    countries: ['USA'],
    youtube: { id: 'ibbPsMPrvMo', title: 'NOSFERATU Trailer 2 (2024) Willem Dafoe', source: 'KinoCheck' },
  },
  // Nymphomaniac
  80: {
    color: '#DEC8B6',
    directors: ['Lars von Trier'],
    year: 2013,
    runtime: 240,
    genres: ['Drama', 'Lgbtq-related'],
    countries: ['Belgium', 'Denmark'],
    youtube: { id: 'WJ7dXTHnp8M', title: 'Nymphomaniac (2014) Official Trailer', source: 'Wikidata' },
  },
  // Oldboy
  23: {
    color: '#54262B',
    directors: ['Park Chan-wook'],
    year: 2003,
    runtime: 116,
    genres: ['Drama', 'Thriller'],
    countries: ['Japan', 'South Korea'],
    youtube: null,
  },
  // Once Upon a Time... in Hollywood
  45: {
    color: '#E34E37',
    directors: ['Quentin Tarantino'],
    year: 2019,
    runtime: 161,
    genres: ['Drama', 'Crime'],
    countries: ['USA', 'UK'],
    youtube: { id: '4IGoTybJZy0', title: 'ONCE UPON A TIME IN HOLLYWOOD Trailer 2 (2019)', source: 'KinoCheck' },
  },
  // Overdrive
  81: {
    color: '#9D3D25',
    directors: ['Antonio Negret'],
    year: 2016,
    runtime: 94,
    genres: ['Thriller', 'Action'],
    countries: ['USA', 'Belgium'],
    youtube: null,
  },
  // Parasite
  21: {
    color: '#216355',
    directors: ['Bong Joon-ho'],
    year: 2019,
    runtime: 132,
    genres: ['Thriller', 'Black comedy'],
    countries: ['South Korea'],
    youtube: { id: 'CMvEWm5FYHc', title: 'PARASITE Trailer (2019)', source: 'KinoCheck' },
  },
  // Passengers
  82: {
    color: '#D8AB97',
    directors: ['Morten Tyldum'],
    year: 2015,
    runtime: 116,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA', 'Australia'],
    youtube: { id: '5O7VSW4TFBU', title: 'PASSENGERS Trailer (2016)', source: 'KinoCheck' },
  },
  // Patriots Day
  111: {
    color: '#25334C',
    directors: ['Peter Berg'],
    year: 2016,
    runtime: 133,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: { id: 'Tzir2cAPqmo', title: 'PATRIOTS DAY Trailer (2017)', source: 'KinoCheck' },
  },
  // Perfect Days
  83: {
    color: '#212A5A',
    directors: ['Wim Wenders'],
    year: 2023,
    runtime: 123,
    genres: ['Drama', 'Slice of life'],
    countries: ['Japan', 'Germany'],
    youtube: null,
  },
  // Planet of the Apes
  84: {
    color: '#F56306',
    directors: ['Franklin J. Schaffner'],
    year: 1968,
    runtime: 112,
    genres: ['Science fiction', 'Dystopian'],
    countries: ['USA'],
    youtube: null,
  },
  // Prisoners
  31: {
    color: '#273945',
    directors: ['Denis Villeneuve'],
    year: 2013,
    runtime: 153,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // Prometheus
  85: {
    color: '#193B44',
    directors: ['Ridley Scott'],
    year: 2012,
    runtime: 124,
    genres: ['Science fiction', 'Thriller'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Reservoir Dogs
  86: {
    color: '#D53721',
    directors: ['Quentin Tarantino'],
    year: 1992,
    runtime: 99,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Rush
  87: {
    color: '#9F1D24',
    directors: ['Ron Howard'],
    year: 2013,
    runtime: 123,
    genres: ['Drama', 'Action'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Shutter Island
  41: {
    color: '#213549',
    directors: ['Martin Scorsese'],
    year: 2010,
    runtime: 138,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Sicario
  33: {
    color: '#D9CEAF',
    directors: ['Denis Villeneuve'],
    year: 2015,
    runtime: 121,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Sicario: Day of the Soldado
  88: {
    color: '#4E2B1B',
    directors: ['Stefano Sollima'],
    year: 2018,
    runtime: 122,
    genres: ['Drama', 'Thriller'],
    countries: ['USA', 'Italy'],
    youtube: { id: 'cpiAzmA6Bh8', title: 'SICARIO 2: Soldado Trailer (2018)', source: 'KinoCheck' },
  },
  // Sin City
  89: {
    color: '#EE1C25',
    directors: ['Frank Miller', 'Robert Rodriguez'],
    year: 2005,
    runtime: 124,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Sinners
  90: {
    color: '#EA230A',
    directors: ['Ryan Coogler'],
    year: 2025,
    runtime: 137,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: { id: 'bKGxHflevuk', title: 'Sinners | Official Trailer', source: 'Wikidata' },
  },
  // Snowpiercer
  27: {
    color: '#2C3E41',
    directors: ['Bong Joon-ho'],
    year: 2013,
    runtime: 126,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA', 'France'],
    youtube: null,
  },
  // Sound of Metal
  91: {
    color: '#EC945B',
    directors: ['Darius Marder'],
    year: 2019,
    runtime: 120,
    genres: ['Drama'],
    countries: ['USA'],
    youtube: { id: 'DkmDGBIEkO4', title: 'SOUND OF METAL Trailer (2020)', source: 'KinoCheck' },
  },
  // Tenet
  112: {
    color: '#97B8C6',
    directors: ['Christopher Nolan'],
    year: 2020,
    runtime: 150,
    genres: ['Science fiction', 'Thriller'],
    countries: ['USA', 'UK'],
    youtube: { id: '-BplPeKclvw', title: 'TENET Trailer (2020)', source: 'KinoCheck' },
  },
  // The Big Lebowski
  42: {
    color: '#F1D1A6',
    directors: ['Ethan Coen', 'Joel Coen'],
    year: 1998,
    runtime: 117,
    genres: ['Crime', 'Comedy'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // The Big Short
  92: {
    color: '#6D4F24',
    directors: ['Adam McKay'],
    year: 2015,
    runtime: 130,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // The Brutalist
  93: {
    color: '#641E0C',
    directors: ['Brady Corbet'],
    year: 2024,
    runtime: 215,
    genres: ['Drama', 'Historical'],
    countries: ['USA', 'UK'],
    youtube: { id: 'b-Wek49_n-8', title: 'THE BRUTALIST Trailer (2024) Adrien Brody, New War Drama Movie', source: 'KinoCheck' },
  },
  // The Founder
  94: {
    color: '#FDC228',
    directors: ['John Lee Hancock'],
    year: 2017,
    runtime: 115,
    genres: ['Drama', 'Biographical'],
    countries: ['USA'],
    youtube: { id: '_2jqXeT72_o', title: 'THE FOUNDER Trailer 3 (2017)', source: 'KinoCheck' },
  },
  // The Grand Budapest Hotel
  44: {
    color: '#AC9795',
    directors: ['Wes Anderson'],
    year: 2014,
    runtime: 99,
    genres: ['Drama', 'Crime'],
    countries: ['USA', 'Germany'],
    youtube: { id: '1Fg5iWmQjwk', title: 'THE GRAND BUDAPEST HOTEL - Official Wolrdwide Trailer HD', source: 'Wikidata' },
  },
  // The Handmaiden
  95: {
    color: '#010001',
    directors: ['Park Chan-wook'],
    year: 2016,
    runtime: 145,
    genres: ['Drama', 'Romance'],
    countries: ['South Korea'],
    youtube: null,
  },
  // The Hunt
  96: {
    color: '#4E311A',
    directors: ['Thomas Vinterberg'],
    year: 2012,
    runtime: 111,
    genres: ['Drama'],
    countries: ['Sweden', 'Denmark'],
    youtube: null,
  },
  // The Imitation Game
  97: {
    color: '#0B161F',
    directors: ['Morten Tyldum'],
    year: 2014,
    runtime: 114,
    genres: ['Drama', 'War'],
    countries: ['USA'],
    youtube: null,
  },
  // The Lighthouse
  26: {
    color: '#9E9E9E',
    directors: ['Robert Eggers'],
    year: 2019,
    runtime: 109,
    genres: ['Drama', 'Horror'],
    countries: ['Canada', 'USA'],
    youtube: null,
  },
  // The Machinist
  98: {
    color: '#4C331C',
    directors: ['Brad Anderson'],
    year: 2004,
    runtime: 98,
    genres: ['Drama', 'Psychological thriller'],
    countries: ['Spain', 'USA'],
    youtube: null,
  },
  // The Martian
  35: {
    color: '#A6582A',
    directors: ['Ridley Scott'],
    year: 2015,
    runtime: 141,
    genres: ['Science fiction', 'Drama'],
    countries: ['USA'],
    youtube: null,
  },
  // The Mule
  99: {
    color: '#443B37',
    directors: ['Clint Eastwood'],
    year: 2018,
    runtime: 116,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: { id: 'FC26KrTVEug', title: 'THE MULE Trailer (2018)', source: 'KinoCheck' },
  },
  // The Northman
  100: {
    color: '#2F3B46',
    directors: ['Robert Eggers'],
    year: 2022,
    runtime: 137,
    genres: ['Thriller', 'Historical'],
    countries: ['USA', 'UK'],
    youtube: { id: 'rlIF6ETMdso', title: 'THE NORTHMAN Trailer (2022)', source: 'KinoCheck' },
  },
  // The Place Beyond the Pines
  101: {
    color: '#CB9970',
    directors: ['Derek Cianfrance'],
    year: 2012,
    runtime: 140,
    genres: ['Drama', 'Crime'],
    countries: ['USA'],
    youtube: null,
  },
  // The Revenant
  30: {
    color: '#502430',
    directors: ['Alejandro González Iñárritu'],
    year: 2015,
    runtime: 157,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: { id: '3kceM8z9WdQ', title: 'THE REVENANT Official 10th Anniversary Trailer (2026) Leonardo DiCaprio', source: 'KinoCheck' },
  },
  // There Will Be Blood
  18: {
    color: '#FF8331',
    directors: ['Paul Thomas Anderson'],
    year: 2007,
    runtime: 158,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // The Social Network
  17: {
    color: '#1D252C',
    directors: ['David Fincher'],
    year: 2010,
    runtime: 121,
    genres: ['Drama', 'Biographical'],
    countries: ['USA'],
    youtube: null,
  },
  // The Thing
  102: {
    color: '#05335C',
    directors: ['John Carpenter'],
    year: 1982,
    runtime: 109,
    genres: ['Science fiction', 'Drama'],
    countries: ['Canada', 'USA'],
    youtube: null,
  },
  // The Tragedy of Macbeth
  103: {
    color: '#262727',
    directors: ['Joel Coen'],
    year: 2021,
    runtime: 105,
    genres: ['Drama'],
    countries: ['USA'],
    youtube: { id: 'hHUCvxI2gP4', title: 'THE TRAGEDY OF MACBETH Trailer (2021) Apple TV+', source: 'KinoCheck' },
  },
  // The Witch
  104: {
    color: '#272727',
    directors: ['Robert Eggers'],
    year: 2015,
    runtime: 93,
    genres: ['Horror', 'Mystery'],
    countries: ['Canada', 'USA'],
    youtube: null,
  },
  // They Live
  105: {
    color: '#DC9568',
    directors: ['John Carpenter'],
    year: 1988,
    runtime: 94,
    genres: ['Science fiction', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Training Day
  43: {
    color: '#463A25',
    directors: ['Antoine Fuqua'],
    year: 2001,
    runtime: 118,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
  // Trainspotting
  106: {
    color: '#E0560A',
    directors: ['Danny Boyle'],
    year: 1996,
    runtime: 94,
    genres: ['Drama', 'Crime'],
    countries: ['UK'],
    youtube: null,
  },
  // Uncut Gems
  107: {
    color: '#CBC7BA',
    directors: ['Benny Safdie', 'Josh Safdie'],
    year: 2019,
    runtime: 135,
    genres: ['Drama', 'Thriller'],
    countries: ['USA', 'Sweden'],
    youtube: { id: '00MGr2iAWVY', title: 'UNCUT GEMS Trailer (2019)', source: 'KinoCheck' },
  },
  // V for Vendetta
  108: {
    color: '#E4352A',
    directors: ['James McTeigue'],
    year: 2005,
    runtime: 132,
    genres: ['Thriller', 'Dystopian'],
    countries: ['USA', 'UK'],
    youtube: null,
  },
  // Vice
  109: {
    color: '#EFDC2E',
    directors: ['Adam McKay'],
    year: 2018,
    runtime: 132,
    genres: ['Drama', 'Biographical'],
    countries: ['USA'],
    youtube: { id: 'hwqvplvAyUM', title: 'VICE Trailer (2018)', source: 'KinoCheck' },
  },
  // Whiplash
  29: {
    color: '#591619',
    directors: ['Damien Chazelle'],
    year: 2014,
    runtime: 106,
    genres: ['Drama', 'Musical'],
    countries: ['USA'],
    youtube: null,
  },
  // Wild at Heart
  110: {
    color: '#EE54A3',
    directors: ['David Lynch'],
    year: 1990,
    runtime: 120,
    genres: ['Drama', 'Thriller'],
    countries: ['USA'],
    youtube: null,
  },
};
