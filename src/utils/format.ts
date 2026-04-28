// Translates English team names to Spanish display names
const ES_NAMES: Record<string, string> = {
  Mexico: 'México',
  'South Africa': 'Sudáfrica',
  'Korea Republic': 'Corea del Sur',
  Czechia: 'República Checa',
  Canada: 'Canadá',
  'Bosnia-Herzegovina': 'Bosnia-Herzegovina',
  Qatar: 'Catar',
  Switzerland: 'Suiza',
  Brazil: 'Brasil',
  Morocco: 'Marruecos',
  Haiti: 'Haití',
  Scotland: 'Escocia',
  USA: 'Estados Unidos',
  Paraguay: 'Paraguay',
  Australia: 'Australia',
  Türkiye: 'Turquía',
  Germany: 'Alemania',
  Curaçao: 'Curazao',
  "Côte d'Ivoire": 'Costa de Marfil',
  Ecuador: 'Ecuador',
  Netherlands: 'Países Bajos',
  Japan: 'Japón',
  Sweden: 'Suecia',
  Tunisia: 'Túnez',
  Belgium: 'Bélgica',
  Egypt: 'Egipto',
  'IR Iran': 'Irán',
  'New Zealand': 'Nueva Zelanda',
  Spain: 'España',
  'Cabo Verde': 'Cabo Verde',
  'Saudi Arabia': 'Arabia Saudita',
  Uruguay: 'Uruguay',
  France: 'Francia',
  Senegal: 'Senegal',
  Iraq: 'Irak',
  Norway: 'Noruega',
  Argentina: 'Argentina',
  Algeria: 'Argelia',
  Austria: 'Austria',
  Jordan: 'Jordania',
  Portugal: 'Portugal',
  'Congo DR': 'RD del Congo',
  Uzbekistan: 'Uzbekistán',
  Colombia: 'Colombia',
  England: 'Inglaterra',
  Croatia: 'Croacia',
  Ghana: 'Ghana',
  Panama: 'Panamá',
};

export function teamEs(name: string): string {
  return ES_NAMES[name] ?? name;
}

// Map team name -> 2/3 letter code derived from flag URL
export function teamCode(name: string, flag: string | null): string {
  if (flag) {
    const m = flag.match(/\/([a-z-]+)\.svg/i);
    if (m) {
      const slug = m[1].toLowerCase();
      if (slug === 'gb-eng') return 'ENG';
      if (slug === 'gb-sct') return 'SCT';
      return slug.toUpperCase();
    }
  }
  // Fallback for placeholder labels (e.g., "1A", "Ganador M73")
  return name.length <= 6 ? name : name.slice(0, 3).toUpperCase();
}

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatLong(iso: string): string {
  const d = parseDate(iso);
  return `${DAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}

export function formatShortDay(iso: string): string {
  const d = parseDate(iso);
  return DAYS_SHORT[d.getDay()];
}

export function formatShortDate(iso: string): string {
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}
