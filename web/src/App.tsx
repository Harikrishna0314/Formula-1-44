import { useEffect, useMemo, useState } from "react";
import podiumData from "./data/podiums.json";

type Driver = {
  position: string;
  points: string;
  wins: string;
  Driver: { driverId: string; code?: string; givenName: string; familyName: string; nationality?: string };
  Constructors?: { name: string }[];
};
type Constructor = {
  position: string;
  points: string;
  wins: string;
  Constructor: { constructorId: string; name: string; nationality?: string };
};
type Race = {
  round: string;
  raceName: string;
  date: string;
  Circuit: {
    circuitName: string;
    circuitId: string;
    Location: { locality: string; country: string };
  };
  Results?: { position: string; Driver: { givenName: string; familyName: string }; Constructor: { name: string } }[];
};
type ApiResponse<T> = { MRData?: { StandingsTable?: { StandingsLists?: { DriverStandings?: Driver[]; ConstructorStandings?: Constructor[] }[] }; RaceTable?: { Races?: T[] } } };

const API = "https://api.jolpi.ca/ergast/f1";
const sampleDrivers: Driver[] = [
  { position: "1", points: "395", wins: "9", Driver: { driverId: "verstappen", code: "VER", givenName: "Max", familyName: "Verstappen" }, Constructors: [{ name: "Red Bull" }] },
  { position: "2", points: "374", wins: "7", Driver: { driverId: "norris", code: "NOR", givenName: "Lando", familyName: "Norris" }, Constructors: [{ name: "McLaren" }] },
  { position: "3", points: "356", wins: "6", Driver: { driverId: "leclerc", code: "LEC", givenName: "Charles", familyName: "Leclerc" }, Constructors: [{ name: "Ferrari" }] },
  { position: "4", points: "292", wins: "4", Driver: { driverId: "piastri", code: "PIA", givenName: "Oscar", familyName: "Piastri" }, Constructors: [{ name: "McLaren" }] },
  { position: "5", points: "245", wins: "3", Driver: { driverId: "sainz", code: "SAI", givenName: "Carlos", familyName: "Sainz" }, Constructors: [{ name: "Ferrari" }] },
];
type GridDriver = { number: number; name: string; team: string; nationality: string; code: string };
type PodiumDriver = { driver: string; 2024: number; 2025: number; 2026: number; total: number };
const podiumDrivers = podiumData.drivers as PodiumDriver[];
const circuitLayouts: Record<string, string> = {
  albert_park: "melbourne-2", shanghai: "shanghai-1", suzuka: "suzuka-1",
  bahrain: "bahrain-3", jeddah: "jeddah-1", miami: "miami-1",
  imola: "imola-3", monaco: "monaco-6", catalunya: "catalunya-6",
  villeneuve: "montreal-1", red_bull_ring: "spielberg-1", silverstone: "silverstone-8",
  spa: "spa-francorchamps-1", hungaroring: "hungaroring-3", zandvoort: "zandvoort-1",
  monza: "monza-1", baku: "baku-1", marina_bay: "marina-bay-4",
  americas: "austin-1", rodriguez: "mexico-city-3", interlagos: "interlagos-2",
  vegas: "las-vegas-1", losail: "lusail-1", yas_marina: "yas-marina-1",
};
const circuitFacts: Record<string, { length: string; turns: string; first: string; fact: string }> = {
  albert_park: { length: "5.278 km", turns: "14", first: "1996", fact: "Albert Park blends fast lakeside straights with tight chicanes. It traditionally hosts the season-opening Australian Grand Prix." },
  shanghai: { length: "5.451 km", turns: "16", first: "2004", fact: "Its opening turns form a tightening spiral before the long back straight, creating one of the calendar's best overtaking opportunities." },
  suzuka: { length: "5.807 km", turns: "18", first: "1987", fact: "Suzuka is famous for its figure-eight layout, the Esses and the high-speed 130R corner. It is a favourite among drivers." },
  bahrain: { length: "5.412 km", turns: "15", first: "2004", fact: "The desert setting brings dramatic temperature changes after sunset, while heavy braking zones make the circuit a strong overtaking venue." },
  jeddah: { length: "6.174 km", turns: "27", first: "2021", fact: "Jeddah is one of F1's fastest street circuits, with sweeping high-speed corners running alongside the Red Sea." },
  miami: { length: "5.412 km", turns: "19", first: "2022", fact: "The circuit winds around the Hard Rock Stadium campus and features a tight, bumpy section beneath elevated roadway ramps." },
  imola: { length: "4.909 km", turns: "19", first: "1980", fact: "Imola follows the natural flow of the Santerno river valley. Its old-school layout includes the demanding Acque Minerali and Rivazza corners." },
  monaco: { length: "3.337 km", turns: "19", first: "1950", fact: "Monaco is the calendar's tightest and most unforgiving street circuit. The tunnel-to-chicane sequence is one of its signature sections." },
  barcelona: { length: "4.657 km", turns: "14", first: "1991", fact: "The Circuit de Barcelona-Catalunya combines a long main straight, technical middle sector and several different corner types." },
  villeneuve: { length: "4.361 km", turns: "14", first: "1978", fact: "The Circuit Gilles-Villeneuve is built on Notre-Dame Island. Its final chicane is famous for the 'Wall of Champions'." },
  red_bull_ring: { length: "4.318 km", turns: "10", first: "1970", fact: "Set in the Styrian hills, the Red Bull Ring is short, quick and defined by steep climbs and heavy-braking overtaking zones." },
  silverstone: { length: "5.891 km", turns: "18", first: "1950", fact: "Silverstone hosted the first Formula One World Championship Grand Prix in 1950. Copse, Maggotts and Becketts form a legendary fast sequence." },
  spa: { length: "7.004 km", turns: "19", first: "1950", fact: "Spa-Francorchamps is one of the longest circuits on the calendar. Eau Rouge and Raidillon climb sharply through a sweeping change of direction." },
  hungaroring: { length: "4.381 km", turns: "14", first: "1986", fact: "The Hungaroring is a narrow, twisty circuit where qualifying position and tyre strategy often matter because overtaking is difficult." },
  zandvoort: { length: "4.259 km", turns: "14", first: "1952", fact: "Zandvoort is known for its banked corners, especially the steep Hugenholtzbocht and final Arie Luyendykbocht." },
  monza: { length: "5.793 km", turns: "11", first: "1950", fact: "Known as the Temple of Speed, Monza has long full-throttle sections, low-downforce setups and the famous Parabolica (Curva Alboreto)." },
  baku: { length: "6.003 km", turns: "20", first: "2016", fact: "Baku pairs an extremely long seafront straight with a very narrow old-city section beside the medieval walls." },
  marina_bay: { length: "4.940 km", turns: "19", first: "2008", fact: "Singapore hosted F1's first night race in 2008. The humid street circuit is physically demanding and surrounded by the city skyline." },
  americas: { length: "5.513 km", turns: "20", first: "2012", fact: "The Circuit of The Americas rises steeply into Turn 1, then mixes inspired corner sequences with a long back straight." },
  rodriguez: { length: "4.304 km", turns: "17", first: "1963", fact: "The Autódromo Hermanos Rodríguez sits at high altitude. The stadium section through the Foro Sol baseball ground is unique on the calendar." },
  interlagos: { length: "4.309 km", turns: "15", first: "1973", fact: "Interlagos runs anti-clockwise and undulates dramatically. Its short lap and changeable weather often produce unpredictable races." },
  vegas: { length: "6.201 km", turns: "17", first: "2023", fact: "The Las Vegas Strip Circuit races past the city's famous hotels and landmarks, with a very long straight along the Strip." },
  losail: { length: "5.419 km", turns: "16", first: "2021", fact: "Lusail is a flowing, high-speed circuit with many medium- and high-speed corners that place sustained load on the tyres." },
  yas_marina: { length: "5.281 km", turns: "16", first: "2009", fact: "Yas Marina's race begins in daylight and finishes under lights. The circuit wraps around the marina and passes beneath the W Hotel." },
};
type HistoryEvent = { year: number; title: string; description: string; era: string };
const f1History: HistoryEvent[] = [
  {
    "year": 1950,
    "title": "The First-Ever F1 World Championship Race",
    "description": "Giuseppe Farina wins the inaugural British Grand Prix at Silverstone, beginning the Formula 1 World Championship era.",
    "era": "Foundations"
  },
  {
    "year": 1955,
    "title": "Stirling Moss Wins at Aintree",
    "description": "Moss wins the British Grand Prix in front of his home crowd, becoming the first British driver to win the race in the championship era.",
    "era": "Foundations"
  },
  {
    "year": 1961,
    "title": "Ferrari's First Dominant Championship",
    "description": "Phil Hill becomes America's first F1 World Champion, driving for Ferrari.",
    "era": "Foundations"
  },
  {
    "year": 1966,
    "title": "Jack Brabham's Historic Championship",
    "description": "Jack Brabham becomes the first driver to win a championship in a car carrying his own name.",
    "era": "Foundations"
  },
  {
    "year": 1968,
    "title": "Graham Hill Wins His Second Championship",
    "description": "Graham Hill triumphs in a season marked by the tragic loss of his teammate Jim Clark.",
    "era": "Foundations"
  },
  {
    "year": 1970,
    "title": "Jochen Rindt's Posthumous Championship",
    "description": "Rindt becomes the only driver in F1 history to win the World Championship posthumously.",
    "era": "Groundbreakers"
  },
  {
    "year": 1976,
    "title": "James Hunt vs Niki Lauda",
    "description": "One of the greatest rivalries in motorsport history. Lauda returns just weeks after his horrific Nürburgring crash to challenge Hunt.",
    "era": "Groundbreakers"
  },
  {
    "year": 1976,
    "title": "Lauda's Fuji Withdrawal",
    "description": "In dangerous wet conditions at Fuji, Lauda retires from the race, sacrificing his championship lead. Hunt eventually wins the title by one point.",
    "era": "Groundbreakers"
  },
  {
    "year": 1979,
    "title": "Gilles Villeneuve vs René Arnoux",
    "description": "Their extraordinary wheel-to-wheel battle at the French Grand Prix becomes one of the greatest racing duels ever.",
    "era": "Groundbreakers"
  },
  {
    "year": 1982,
    "title": "Keke Rosberg's Unexpected Championship",
    "description": "Rosberg wins the championship in a chaotic season featuring multiple race winners.",
    "era": "Groundbreakers"
  },
  {
    "year": 1986,
    "title": "Mansell's Championship Heartbreak",
    "description": "Nigel Mansell suffers a tyre failure in the Australian GP, losing his chance at the championship. Alain Prost takes the title.",
    "era": "Groundbreakers"
  },
  {
    "year": 1988,
    "title": "McLaren's Dominant Season",
    "description": "Senna and Prost win 15 of 16 races, creating one of the most dominant seasons in F1 history.",
    "era": "Icons"
  },
  {
    "year": 1989,
    "title": "Senna and Prost's Suzuka Collision",
    "description": "Their rivalry reaches breaking point when they collide at the Japanese Grand Prix.",
    "era": "Icons"
  },
  {
    "year": 1992,
    "title": "Mansell Finally Becomes Champion",
    "description": "After years of heartbreak, Nigel Mansell dominates the season and finally wins his first World Championship.",
    "era": "Icons"
  },
  {
    "year": 1993,
    "title": "Senna's Donington Masterclass",
    "description": "Senna produces an extraordinary opening lap in wet conditions, passing several rivals to take the lead.",
    "era": "Icons"
  },
  {
    "year": 1994,
    "title": "Michael Schumacher's First Championship",
    "description": "Schumacher wins his first title after a controversial collision with Damon Hill in Adelaide.",
    "era": "Icons"
  },
  {
    "year": 1996,
    "title": "Damon Hill's Emotional Championship",
    "description": "Hill becomes World Champion, following in the footsteps of his father Graham Hill.",
    "era": "Icons"
  },
  {
    "year": 1998,
    "title": "Mika Häkkinen Wins His First Championship",
    "description": "Häkkinen defeats Schumacher in a thrilling title battle, beginning a memorable rivalry.",
    "era": "Icons"
  },
  {
    "year": 1999,
    "title": "Ferrari Ends Its Constructors' Championship Drought",
    "description": "Ferrari wins its first Constructors' Championship since 1983.",
    "era": "Icons"
  },
  {
    "year": 2003,
    "title": "Kimi Räikkönen's Championship Challenge",
    "description": "Räikkönen pushes Schumacher to the final race, losing the championship by just two points.",
    "era": "Modern Era"
  },
  {
    "year": 2005,
    "title": "Alonso Ends Schumacher's Dominance",
    "description": "Fernando Alonso becomes the youngest World Champion at the time, ending Schumacher's five-year championship streak.",
    "era": "Modern Era"
  },
  {
    "year": 2007,
    "title": "Kimi Räikkönen's Incredible Comeback",
    "description": "Räikkönen wins the championship by one point after entering the final race third in the standings.",
    "era": "Modern Era"
  },
  {
    "year": 2009,
    "title": "Vettel's First F1 Victory",
    "description": "Sebastian Vettel wins the Chinese Grand Prix, delivering Red Bull Racing its first-ever victory.",
    "era": "Modern Era"
  },
  {
    "year": 2012,
    "title": "The Brazilian Grand Prix Finale",
    "description": "Vettel recovers from a difficult opening lap and finishes third, securing his third consecutive championship.",
    "era": "Modern Era"
  },
  {
    "year": 2014,
    "title": "Mercedes Begins Its Hybrid-Era Dominance",
    "description": "Lewis Hamilton wins the first of his championships with Mercedes, beginning a remarkable period of success.",
    "era": "Hybrid Era"
  },
  {
    "year": 2016,
    "title": "Nico Rosberg Finally Defeats Hamilton",
    "description": "Rosberg wins his first World Championship and announces his retirement just five days later.",
    "era": "Hybrid Era"
  },
  {
    "year": 2019,
    "title": "Charles Leclerc's Emotional First Victory",
    "description": "Leclerc wins the Belgian Grand Prix, dedicating his victory to his late friend Anthoine Hubert.",
    "era": "Hybrid Era"
  },
  {
    "year": 2020,
    "title": "Lewis Hamilton Equals Schumacher's Seven Titles",
    "description": "Hamilton wins the Turkish Grand Prix and secures his seventh World Championship.",
    "era": "Hybrid Era"
  },
  {
    "year": 2021,
    "title": "Daniel Ricciardo Wins at Monza",
    "description": "Ricciardo leads a McLaren one-two finish, delivering the team's first victory since 2012.",
    "era": "Modern Era"
  },
  {
    "year": 2024,
    "title": "Lewis Hamilton's Emotional Ferrari Announcement",
    "description": "Hamilton announces his move to Ferrari, marking the beginning of a new chapter in one of F1's greatest careers.",
    "era": "Modern Era"
  }
];
const currentGrid: GridDriver[] = [
  { number: 1, name: "Lando Norris", team: "McLaren", nationality: "British", code: "NOR" },
  { number: 81, name: "Oscar Piastri", team: "McLaren", nationality: "Australian", code: "PIA" },
  { number: 63, name: "George Russell", team: "Mercedes", nationality: "British", code: "RUS" },
  { number: 12, name: "Kimi Antonelli", team: "Mercedes", nationality: "Italian", code: "ANT" },
  { number: 3, name: "Max Verstappen", team: "Red Bull Racing", nationality: "Dutch", code: "VER" },
  { number: 6, name: "Isack Hadjar", team: "Red Bull Racing", nationality: "French", code: "HAD" },
  { number: 16, name: "Charles Leclerc", team: "Ferrari", nationality: "Monégasque", code: "LEC" },
  { number: 44, name: "Lewis Hamilton", team: "Ferrari", nationality: "British", code: "HAM" },
  { number: 23, name: "Alexander Albon", team: "Williams", nationality: "Thai", code: "ALB" },
  { number: 55, name: "Carlos Sainz", team: "Williams", nationality: "Spanish", code: "SAI" },
  { number: 41, name: "Arvid Lindblad", team: "Racing Bulls", nationality: "British", code: "LIN" },
  { number: 30, name: "Liam Lawson", team: "Racing Bulls", nationality: "New Zealander", code: "LAW" },
  { number: 14, name: "Fernando Alonso", team: "Aston Martin", nationality: "Spanish", code: "ALO" },
  { number: 18, name: "Lance Stroll", team: "Aston Martin", nationality: "Canadian", code: "STR" },
  { number: 51, name: "Rafael Câmara", team: "Haas", nationality: "Brazilian", code: "CAM" },
  { number: 87, name: "Oliver Bearman", team: "Haas", nationality: "British", code: "BEA" },
  { number: 27, name: "Nico Hülkenberg", team: "Audi", nationality: "German", code: "HUL" },
  { number: 5, name: "Gabriel Bortoleto", team: "Audi", nationality: "Brazilian", code: "BOR" },
  { number: 10, name: "Pierre Gasly", team: "Alpine", nationality: "French", code: "GAS" },
  { number: 43, name: "Franco Colapinto", team: "Alpine", nationality: "Argentine", code: "COL" },
  { number: 11, name: "Sergio Pérez", team: "Cadillac", nationality: "Mexican", code: "PER" },
  { number: 77, name: "Valtteri Bottas", team: "Cadillac", nationality: "Finnish", code: "BOT" },
];
const teamMark = (team: string) => ({ "McLaren": "MCL", "Mercedes": "MER", "Red Bull Racing": "RBR", "Ferrari": "FER", "Williams": "WIL", "Racing Bulls": "VCARB", "Aston Martin": "AMR", "Haas": "HAA", "Audi": "AUD", "Alpine": "ALP", "Cadillac": "CAD" }[team] ?? team.slice(0, 3).toUpperCase());
const nationalityFlag = (nationality: string) => ({ "British": "🇬🇧", "Australian": "🇦🇺", "Italian": "🇮🇹", "Dutch": "🇳🇱", "French": "🇫🇷", "Monégasque": "🇲🇨", "Thai": "🇹🇭", "Spanish": "🇪🇸", "New Zealander": "🇳🇿", "Canadian": "🇨🇦", "Brazilian": "🇧🇷", "German": "🇩🇪", "Argentine": "🇦🇷", "Mexican": "🇲🇽", "Finnish": "🇫🇮" }[nationality] ?? "🏁");
const sampleConstructors: Constructor[] = [
  { position: "1", points: "666", wins: "13", Constructor: { constructorId: "mclaren", name: "McLaren" } },
  { position: "2", points: "652", wins: "8", Constructor: { constructorId: "ferrari", name: "Ferrari" } },
  { position: "3", points: "589", wins: "9", Constructor: { constructorId: "red_bull", name: "Red Bull" } },
  { position: "4", points: "468", wins: "4", Constructor: { constructorId: "mercedes", name: "Mercedes" } },
  { position: "5", points: "94", wins: "0", Constructor: { constructorId: "aston_martin", name: "Aston Martin" } },
];
const sampleRaces: Race[] = [
  { round: "1", raceName: "Australian Grand Prix", date: "2025-03-16", Circuit: { circuitName: "Albert Park Grand Prix Circuit", circuitId: "albert_park", Location: { locality: "Melbourne", country: "Australia" } } },
  { round: "2", raceName: "Chinese Grand Prix", date: "2025-03-23", Circuit: { circuitName: "Shanghai International Circuit", circuitId: "shanghai", Location: { locality: "Shanghai", country: "China" } } },
  { round: "3", raceName: "Japanese Grand Prix", date: "2025-04-06", Circuit: { circuitName: "Suzuka International Racing Course", circuitId: "suzuka", Location: { locality: "Suzuka", country: "Japan" } } },
  { round: "4", raceName: "Bahrain Grand Prix", date: "2025-04-13", Circuit: { circuitName: "Bahrain International Circuit", circuitId: "bahrain", Location: { locality: "Sakhir", country: "Bahrain" } } },
  { round: "5", raceName: "Saudi Arabian Grand Prix", date: "2025-04-20", Circuit: { circuitName: "Jeddah Corniche Circuit", circuitId: "jeddah", Location: { locality: "Jeddah", country: "Saudi Arabia" } } },
  { round: "6", raceName: "Miami Grand Prix", date: "2025-05-04", Circuit: { circuitName: "Miami International Autodrome", circuitId: "miami", Location: { locality: "Miami", country: "USA" } } },
  { round: "7", raceName: "Emilia Romagna Grand Prix", date: "2025-05-18", Circuit: { circuitName: "Autodromo Enzo e Dino Ferrari", circuitId: "imola", Location: { locality: "Imola", country: "Italy" } } },
  { round: "8", raceName: "Monaco Grand Prix", date: "2025-05-25", Circuit: { circuitName: "Circuit de Monaco", circuitId: "monaco", Location: { locality: "Monte Carlo", country: "Monaco" } } },
];

function App() {
  const [showIntro, setShowIntro] = useState(true);
  useEffect(() => {
    const introTimer = window.setTimeout(() => setShowIntro(false), 2850);
    return () => window.clearTimeout(introTimer);
  }, []);
  const [season, setSeason] = useState("2026");
  const [page, setPage] = useState<"dashboard" | "explorer" | "drivers" | "podiums" | "history">("dashboard");
  const [drivers, setDrivers] = useState<Driver[]>(sampleDrivers);
  const [constructors, setConstructors] = useState<Constructor[]>(sampleConstructors);
  const [races, setRaces] = useState<Race[]>(sampleRaces);
  const [source, setSource] = useState<"api" | "sample" | "loading">("loading");
  const [search, setSearch] = useState("");
  const [selectedRace, setSelectedRace] = useState<Race | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadSeason() {
      setSource("loading");
      setError("");
      try {
        const [driverRes, constructorRes, raceRes] = await Promise.all([
          fetch(`${API}/${season}/driverStandings/1.json`),
          fetch(`${API}/${season}/constructorStandings/1.json`),
          fetch(`${API}/${season}/races.json?limit=100`),
        ]);
        if (!driverRes.ok || !constructorRes.ok || !raceRes.ok) throw new Error("The F1 data service is temporarily unavailable.");
        const [driverJson, constructorJson, raceJson] = await Promise.all([
          driverRes.json() as Promise<ApiResponse<Race>>,
          constructorRes.json() as Promise<ApiResponse<Race>>,
          raceRes.json() as Promise<ApiResponse<Race>>,
        ]);
        if (!active) return;
        const nextDrivers = driverJson.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? [];
        const nextConstructors = constructorJson.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings ?? [];
        const nextRaces = raceJson.MRData?.RaceTable?.Races ?? [];
        setDrivers(nextDrivers.length ? nextDrivers : sampleDrivers);
        setConstructors(nextConstructors.length ? nextConstructors : sampleConstructors);
        setRaces(nextRaces.length ? nextRaces : sampleRaces);
        setSource(nextDrivers.length && nextConstructors.length ? "api" : "sample");
      } catch {
        if (!active) return;
        setDrivers(sampleDrivers);
        setConstructors(sampleConstructors);
        setRaces(sampleRaces);
        setSource("sample");
        setError("Could not reach the live results service. Showing clearly labelled example data instead.");
      }
    }
    loadSeason();
    return () => { active = false; };
  }, [season]);

  const filteredRaces = useMemo(() => races.filter((race) =>
    `${race.raceName} ${race.Circuit.circuitName} ${race.Circuit.Location.country} ${race.Circuit.Location.locality}`.toLowerCase().includes(search.toLowerCase())
  ), [races, search]);

  const completedRaces = races.filter((race) => new Date(race.date) < new Date()).length;
  const leader = drivers[0];
  const maxPoints = Math.max(...drivers.map((d) => Number(d.points)), 1);

  return (
    <>
      {showIntro && <F1IntroAnimation />}
      <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setPage("dashboard"); }}>
          <span className="brand-mark">A</span><span>APEX<span className="brand-muted">REPLAY</span><small>F1 INTELLIGENCE</small></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <button className={`nav-link ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}><span>▦</span> Overview</button>
        <button className={`nav-link ${page === "explorer" ? "active" : ""}`} onClick={() => setPage("explorer")}><span>◎</span> Race & Circuit Explorer</button>
        <button className={`nav-link ${page === "drivers" ? "active" : ""}`} onClick={() => setPage("drivers")}><span>▤</span> All Drivers</button>
        <button className={`nav-link ${page === "podiums" ? "active" : ""}`} onClick={() => setPage("podiums")}><span>♛</span> Podium Records</button>
        <button className={`nav-link ${page === "history" ? "active" : ""}`} onClick={() => setPage("history")}><span>◷</span> F1 History</button>
        <div className="sidebar-bottom">
          <div className="status-dot" />
          <div><strong>DATA CONNECTION</strong><small>{source === "api" ? "Jolpica API connected" : source === "loading" ? "Connecting…" : "Sample mode"}</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">APEXREPLAY <span>/</span> {page === "dashboard" ? "OVERVIEW" : page === "explorer" ? "RACE EXPLORER" : page === "drivers" ? "ALL DRIVERS" : page === "podiums" ? "PODIUM RECORDS" : "F1 HISTORY"}</div>
          <div className="top-actions">
            <span className={`data-pill ${source}`}><i />{source === "api" ? "API DATA" : source === "loading" ? "LOADING" : "DEMO DATA"}</span>
            <label className="season-select"><span>SEASON</span><select value={season} onChange={(e) => setSeason(e.target.value)}><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option><option value="2023">2023</option></select></label>
          </div>
        </header>

        <section className="page-heading">
          <div><div className="eyebrow"><span /> THE DATA-DRIVEN SIDE OF FORMULA 1</div><h1>{page === "dashboard" ? "Race intelligence." : page === "explorer" ? "Every circuit. Every story." : page === "drivers" ? "Meet the grid." : page === "podiums" ? "The podium archive." : "Decades of racing history."}</h1><p>{page === "dashboard" ? "The season at a glance. Performance, points and the details behind every result." : page === "explorer" ? "Explore the calendar, discover legendary circuits and dive into each race weekend." : page === "drivers" ? "Every 2026 race driver, their permanent number and team — all in one place." : page === "podiums" ? "Grand Prix top-three finishes across the 2024, 2025 and 2026 seasons." : "Explore 30 landmark moments that shaped the Formula One World Championship."}</p></div>
          <div className="heading-season"><span>SEASON</span><strong>{season}</strong><small>FIA FORMULA ONE WORLD CHAMPIONSHIP</small></div>
        </section>

        {error && <div className="notice">ⓘ {error}</div>}

        {page === "dashboard" ? (
          <>
            <section className="metric-grid">
              <Metric label="CHAMPIONSHIP LEADER" value={leader ? `${leader.Driver.givenName} ${leader.Driver.familyName}` : "—"} detail={leader ? `${leader.points} points · P1` : "Standings not available"} accent="red" />
              <Metric label="ROUNDS IN CALENDAR" value={String(races.length).padStart(2, "0")} detail="Scheduled race weekends" />
              <Metric label="ROUNDS COMPLETED" value={String(completedRaces).padStart(2, "0")} detail="Based on race dates" />
              <Metric label="CONSTRUCTORS TRACKED" value={String(constructors.length).padStart(2, "0")} detail="Teams in championship table" />
            </section>

            <section className="content-grid">
              <div className="panel standings-panel">
                <div className="panel-heading"><div><span className="eyebrow">THE GRID</span><h2>Driver standings</h2></div><span className="panel-tag">{season} SEASON</span></div>
                <div className="table-wrap"><table><thead><tr><th>POS</th><th>DRIVER</th><th>TEAM</th><th>WINS</th><th>POINTS</th></tr></thead><tbody>
                  {drivers.slice(0, 10).map((driver) => <tr key={driver.Driver.driverId}><td className="position">{String(driver.position).padStart(2, "0")}</td><td><strong>{driver.Driver.givenName} {driver.Driver.familyName}</strong><small className="driver-code">{driver.Driver.code ?? driver.Driver.nationality ?? "F1"}</small></td><td className="team-name">{driver.Constructors?.[0]?.name ?? "—"}</td><td>{driver.wins}</td><td className="points">{driver.points}</td></tr>)}
                </tbody></table>{drivers.length === 0 && <div className="empty-state">No driver standings have been published for this season yet.</div>}</div>
                <div className="panel-foot">Official championship order · Jolpica-compatible F1 data</div>
              </div>
              <div className="panel performance-panel">
                <div className="panel-heading"><div><span className="eyebrow">POINTS BATTLE</span><h2>Top driver form</h2></div><span className="chart-unit">PTS</span></div>
                <div className="bar-chart">{drivers.slice(0, 6).map((driver, i) => <div className="bar-row" key={driver.Driver.driverId}><span className="bar-name">{driver.Driver.code ?? driver.Driver.familyName.slice(0, 3).toUpperCase()}</span><div className="bar-track"><div className={`bar-fill ${i === 0 ? "leader" : ""}`} style={{ width: `${Math.max(3, Number(driver.points) / maxPoints * 100)}%` }} /></div><strong>{driver.points}</strong></div>)}</div>
                <div className="chart-caption">Championship points · top six drivers</div>
                <div className="constructor-mini"><div className="mini-heading"><span className="eyebrow">TEAM CHAMPIONSHIP</span><span>TOP 5</span></div>{constructors.slice(0, 5).map((team) => <div className="team-row" key={team.Constructor.constructorId}><span>{team.position.padStart(2, "0")}</span><strong>{team.Constructor.name}</strong><b>{team.points}<small> PTS</small></b></div>)}</div>
              </div>
            </section>
            <section className="panel upcoming-panel">
              <div className="panel-heading"><div><span className="eyebrow">THE CALENDAR</span><h2>Race weekend radar</h2></div><button className="text-button" onClick={() => setPage("explorer")}>EXPLORE ALL RACES ↗</button></div>
              <div className="race-strip">{races.slice(0, 4).map((race) => <button className="race-tile" key={race.round} onClick={() => { setSelectedRace(race); setPage("explorer"); }}><span className="round">ROUND {race.round.padStart(2, "0")}</span><strong>{race.raceName}</strong><span>{race.Circuit.Location.locality}, {race.Circuit.Location.country}</span><small>{new Date(race.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</small></button>)}</div>
            </section>
          </>
        ) : page === "explorer" ? (
          <section className="explorer-layout">
            <div className="explorer-toolbar"><div><span className="eyebrow">RACE DIRECTORY</span><h2>{races.length} race weekends</h2></div><div className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search race, circuit or country…" /></div></div>
            <div className="explorer-grid">
              <div className="race-list">{filteredRaces.map((race) => <button key={race.round} className={`explorer-race ${selectedRace?.round === race.round ? "selected" : ""}`} onClick={() => setSelectedRace(race)}><span className="race-round">R{race.round.padStart(2, "0")}</span><span className="race-info"><strong>{race.raceName}</strong><small>{race.Circuit.circuitName}</small><small>{race.Circuit.Location.locality}, {race.Circuit.Location.country}</small></span><span className="race-date">{new Date(race.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></button>)}{filteredRaces.length === 0 && <div className="empty-state">No races match that search. Try another circuit or country.</div>}</div>
              <div className="panel circuit-detail">
                {selectedRace ? <>
                  <div className="detail-top"><span className="eyebrow">ROUND {selectedRace.round.padStart(2, "0")} · {season} SEASON</span><span className="detail-date">{new Date(selectedRace.date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span></div>
                  <h2>{selectedRace.raceName}</h2><p className="detail-location">{selectedRace.Circuit.Location.locality}, {selectedRace.Circuit.Location.country}</p>
                  <div className="track-art">{circuitLayouts[selectedRace.Circuit.circuitId] ? <img src={`https://raw.githubusercontent.com/f1db/f1db/main/src/assets/circuits/white/${circuitLayouts[selectedRace.Circuit.circuitId]}.svg`} alt={`Authentic track layout for ${selectedRace.Circuit.circuitName}`} loading="lazy" /> : <div className="track-unavailable">Track layout not available yet</div>}<span className="track-caption">TRACK LAYOUTS BY <a href="https://github.com/f1db/f1db" target="_blank" rel="noreferrer">F1DB / JULES ROY</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></span></div>
                  <div className="detail-stats"><div><span>VENUE</span><strong>{selectedRace.Circuit.circuitName}</strong></div><div><span>LOCATION</span><strong>{selectedRace.Circuit.Location.locality}</strong></div><div><span>COUNTRY</span><strong>{selectedRace.Circuit.Location.country}</strong></div></div>
                  {(() => { const facts = circuitFacts[selectedRace.Circuit.circuitId]; return facts ? (
                    <section className="circuit-facts">
                      <div className="facts-heading"><span className="eyebrow">CIRCUIT QUICK FACTS</span><span className="facts-source">TRACK PROFILE</span></div>
                      <div className="facts-grid">
                        <div className="fact-card"><span>TRACK LENGTH</span><strong>{facts.length}</strong></div>
                        <div className="fact-card"><span>NUMBER OF TURNS</span><strong>{facts.turns}</strong></div>
                        <div className="fact-card"><span>FIRST F1 GRAND PRIX</span><strong>{facts.first}</strong></div>
                      </div>
                      <div className="circuit-highlight"><span>WHAT MAKES IT SPECIAL</span><p>{facts.fact}</p></div>
                    </section>
                  ) : (
                    <section className="circuit-facts">
                      <div className="facts-heading"><span className="eyebrow">CIRCUIT NOTES</span><span className="facts-source">PROFILE</span></div>
                      <div className="circuit-highlight"><span>ABOUT THIS VENUE</span><p>{selectedRace.Circuit.circuitName} is located in {selectedRace.Circuit.Location.locality}, {selectedRace.Circuit.Location.country}. Detailed track statistics and historical highlights will be added to this circuit profile.</p></div>
                    </section>
                  ); })()}
                </> : <div className="select-prompt"><span>◎</span><h3>Select a race weekend</h3><p>Choose a round from the calendar to inspect its circuit and event details.</p></div>}
              </div>
            </div>
          </section>
        ) : page === "drivers" ? (
          <section className="driver-directory">
            <div className="explorer-toolbar">
              <div><span className="eyebrow">2026 RACE ENTRY LIST</span><h2>{currentGrid.filter((driver) => `${driver.name} ${driver.team} ${driver.number} ${driver.nationality}`.toLowerCase().includes(search.toLowerCase())).length} drivers on the grid</h2></div>
              <div className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search driver, number or team…" /></div>
            </div>
            <div className="driver-table panel"><div className="table-wrap"><table><thead><tr><th>CAR NO.</th><th>DRIVER</th><th>TEAM</th><th>NATIONALITY</th><th>CODE</th></tr></thead><tbody>
              {currentGrid.filter((driver) => `${driver.name} ${driver.team} ${driver.number} ${driver.nationality}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => a.number - b.number).map((driver) => <tr key={driver.number}><td><span className="driver-number">{driver.number}</span></td><td><strong>{driver.name}</strong></td><td><span className={`team-symbol team-${teamMark(driver.team).toLowerCase()}`}>{teamMark(driver.team)}</span><span className="team-name">{driver.team}</span></td><td><span className="nationality-flag" role="img" aria-label={`${driver.nationality} flag`}>{nationalityFlag(driver.nationality)}</span><span className="nationality-name">{driver.nationality}</span></td><td className="driver-code-cell">{driver.code}</td></tr>)}
            </tbody></table>{currentGrid.filter((driver) => `${driver.name} ${driver.team} ${driver.number} ${driver.nationality}`.toLowerCase().includes(search.toLowerCase())).length === 0 && <div className="empty-state">No drivers match your search.</div>}</div>
              <div className="panel-foot">2026 FIA Formula One race entry list · 22 drivers · latest confirmed race entries</div>
            </div>
          </section>
        ) : page === "history" ? (
          <section className="history-workspace">
            <div className="history-overview">
              <div><span className="eyebrow">THE SPORT THROUGH THE YEARS</span><h2>30 defining moments</h2><p>From the first World Championship race at Silverstone to the modern era, revisit the milestones, rivalries and unforgettable victories of Formula 1.</p></div>
              <div className="history-count"><strong>1950—2024</strong><span>74 YEARS OF F1 HISTORY</span></div>
            </div>
            <div className="history-timeline">
              {f1History.map((event, index) => <article className="history-event" key={event.year + "-" + index}>
                <div className="history-year"><span>{event.year}</span><i /></div>
                <div className="history-card"><div className="history-card-meta"><span>{event.era.toUpperCase()}</span><span>MOMENT {String(index + 1).padStart(2, "0")}</span></div><h3>{event.title}</h3><p>{event.description}</p></div>
              </article>)}
            </div>
            <div className="panel-foot history-foot">A fan-curated timeline of notable Formula 1 moments · 30 entries</div>
          </section>
        ) : (
          <section className="podium-directory">
            <div className="explorer-toolbar">
              <div><span className="eyebrow">DRIVER HISTORY · 2024–2026</span><h2>{podiumDrivers.length} drivers with recorded podiums</h2></div>
              <span className="panel-tag">TOP 3 · GRAND PRIX RACES</span>
            </div>
            <div className="metric-grid podium-metrics">
              <Metric label="MOST PODIUMS" value={podiumDrivers[0].driver} detail={podiumDrivers[0].total + " across three seasons"} accent="red" />
              <Metric label="2024 PODIUMS" value={String(podiumDrivers.reduce((sum, driver) => sum + driver[2024], 0))} detail="Combined driver total" />
              <Metric label="2025 PODIUMS" value={String(podiumDrivers.reduce((sum, driver) => sum + driver[2025], 0))} detail="Combined driver total" />
              <Metric label="2026 PODIUMS" value={String(podiumDrivers.reduce((sum, driver) => sum + driver[2026], 0))} detail="Figures supplied for 2026" />
            </div>
            <div className="driver-table panel">
              <div className="panel-heading"><div><span className="eyebrow">PODIUM FINISHES</span><h2>Driver podium standings</h2></div><span className="panel-tag">3-SEASON TOTAL</span></div>
              <div className="table-wrap"><table><thead><tr><th>POS</th><th>DRIVER</th><th>2024</th><th>2025</th><th>2026*</th><th>TOTAL</th></tr></thead><tbody>
                {podiumDrivers.map((driver, index) => <tr key={driver.driver}><td className="position">{String(index + 1).padStart(2, "0")}</td><td><strong>{driver.driver}</strong></td><td>{driver[2024]}</td><td>{driver[2025]}</td><td>{driver[2026]}</td><td className="points">{driver.total}</td></tr>)}
              </tbody></table></div>
              <div className="panel-foot">A podium is a Grand Prix race finish in 1st, 2nd or 3rd place · *2026 values as supplied</div>
            </div>
          </section>
        )}
        <footer><span>APEXREPLAY F1</span><span>BUILT FOR THE DATA BEHIND THE RACING.</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH FORMULA 1</span></footer>
      </main>
      </div>
    </>
  );
}

function F1IntroAnimation() {
  return (
    <div className="f1-intro" aria-hidden="true">
      <div className="intro-track-line" />
      <div className="intro-car">
        <span className="intro-message">Its Hammer Time</span>
        <svg viewBox="0 0 160 64" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 39h19l10-13h25l12-9h23l15 9h17l18 8 7 5v8h-18a13 13 0 0 0-25 0H57a13 13 0 0 0-25 0H8z" fill="#ed3543"/>
          <path d="M59 26l12-8h22l12 8z" fill="#252a35"/>
          <path d="M70 18l5-7h16l6 7z" fill="#ed3543"/>
          <path d="M10 35h29l-6 6H8zM111 28h20l15 8h-23z" fill="#f7f7f7"/>
          <path d="M43 28h16l-7 11H35z" fill="#b91f2c"/>
          <path d="M119 24h19v4h-19zM4 45h26v4H4z" fill="#ed3543"/>
          <circle cx="44" cy="47" r="10" fill="#090b10" stroke="#8d96a4" strokeWidth="3"/>
          <circle cx="123" cy="47" r="10" fill="#090b10" stroke="#8d96a4" strokeWidth="3"/>
          <circle cx="44" cy="47" r="3" fill="#7c8491"/><circle cx="123" cy="47" r="3" fill="#7c8491"/>
          <path d="M64 39h37" stroke="#ffb3b7" strokeWidth="2" opacity=".75"/>
        </svg>
      </div>
    </div>
  );
}

function Metric({ label, value, detail, accent }: { label: string; value: string; detail: string; accent?: string }) {
  return <div className="metric-card"><span className="metric-label">{label}</span><strong className={accent === "red" ? "metric-highlight" : ""}>{value}</strong><small>{detail}</small><span className="metric-corner" /></div>;
}

export default App;
