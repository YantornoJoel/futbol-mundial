import type { GroupTeam } from '../types';

const groups: Record<string, GroupTeam[]> = {
  'Grupo A': [
    { name: 'Mexico', flag: '🇲🇽' },
    { name: 'South Africa', flag: '🇿🇦' },
    { name: 'Korea Republic', flag: '🇰🇷' },
    { name: 'Czechia', flag: '🇨🇿' },
  ],
  'Grupo B': [
    { name: 'Canada', flag: '🇨🇦' },
    { name: 'Bosnia-Herzegovina', flag: '🇧🇦' },
    { name: 'Qatar', flag: '🇶🇦' },
    { name: 'Switzerland', flag: '🇨🇭' },
  ],
  'Grupo C': [
    { name: 'Brazil', flag: '🇧🇷' },
    { name: 'Morocco', flag: '🇲🇦' },
    { name: 'Haiti', flag: '🇭🇹' },
    { name: 'Scotland', flag: '🏴' },
  ],
  'Grupo D': [
    { name: 'USA', flag: '🇺🇸' },
    { name: 'Paraguay', flag: '🇵🇾' },
    { name: 'Australia', flag: '🇦🇺' },
    { name: 'Türkiye', flag: '🇹🇷' },
  ],
  'Grupo E': [
    { name: 'Germany', flag: '🇩🇪' },
    { name: 'Curaçao', flag: '🇨🇼' },
    { name: "Côte d'Ivoire", flag: '🇨🇮' },
    { name: 'Ecuador', flag: '🇪🇨' },
  ],
  'Grupo F': [
    { name: 'Netherlands', flag: '🇳🇱' },
    { name: 'Japan', flag: '🇯🇵' },
    { name: 'Sweden', flag: '🇸🇪' },
    { name: 'Tunisia', flag: '🇹🇳' },
  ],
  'Grupo G': [
    { name: 'Belgium', flag: '🇧🇪' },
    { name: 'Egypt', flag: '🇪🇬' },
    { name: 'IR Iran', flag: '🇮🇷' },
    { name: 'New Zealand', flag: '🇳🇿' },
  ],
  'Grupo H': [
    { name: 'Spain', flag: '🇪🇸' },
    { name: 'Cabo Verde', flag: '🇨🇻' },
    { name: 'Saudi Arabia', flag: '🇸🇦' },
    { name: 'Uruguay', flag: '🇺🇾' },
  ],
  'Grupo I': [
    { name: 'France', flag: '🇫🇷' },
    { name: 'Senegal', flag: '🇸🇳' },
    { name: 'Iraq', flag: '🇮🇶' },
    { name: 'Norway', flag: '🇳🇴' },
  ],
  'Grupo J': [
    { name: 'Argentina', flag: '🇦🇷' },
    { name: 'Algeria', flag: '🇩🇿' },
    { name: 'Austria', flag: '🇦🇹' },
    { name: 'Jordan', flag: '🇯🇴' },
  ],
  'Grupo K': [
    { name: 'Portugal', flag: '🇵🇹' },
    { name: 'Congo DR', flag: '🇨🇩' },
    { name: 'Uzbekistan', flag: '🇺🇿' },
    { name: 'Colombia', flag: '🇨🇴' },
  ],
  'Grupo L': [
    { name: 'England', flag: '🏴' },
    { name: 'Croatia', flag: '🇭🇷' },
    { name: 'Ghana', flag: '🇬🇭' },
    { name: 'Panama', flag: '🇵🇦' },
  ],
};

export default groups;
