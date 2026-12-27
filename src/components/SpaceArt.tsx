import boy from '../assets/boy.webp';
import dish from '../assets/dish.webp';
import girlArt from '../assets/girl.webp';
import logo from '../assets/logo.webp';
import meteor from '../assets/meteor.webp';
import rocket from '../assets/rocket.webp';
import space from '../assets/space.webp';
import { COLORS } from '../data';

const crew = import.meta.glob<string>('../assets/crew/*.webp', { eager: true, import: 'default' });

/** head: potret berkostum putih dengan aksen warna. Tanpa head: pion seluruh badan. */
export function Astronaut({ color = 0, girl = false, size = 80, className = '', head = false }: { color?: number; girl?: boolean; size?: number; className?: string; head?: boolean }) {
  const index = color % COLORS.length;
  const src = crew[`../assets/crew/${head ? 'face' : 'token'}-${girl ? 'girl' : 'boy'}-${index}.webp`];
  return <img className={`astronaut ${className}`} src={src} alt={`Astronaut ${COLORS[index].name}`} draggable={false} style={{ height: size, width: 'auto', maxWidth: 'none' }}/>;
}
function Picture({ src, alt, size, className = '' }: { src: string; alt: string; size: number; className?: string }) {
  return <img className={className} src={src} alt={alt} draggable={false} style={{ height: size, width: 'auto', maxWidth: 'none' }}/>;
}
export function Rocket({ size = 64, className = '' }: { size?: number; className?: string }) { return <Picture src={rocket} alt="Roket" size={size} className={className}/>; }
export function Meteor({ size = 64, className = '' }: { size?: number; className?: string }) { return <Picture src={meteor} alt="Meteor" size={size} className={className}/>; }
export const Dish = ({ size }: { size: number }) => <Picture src={dish} alt="" size={size}/>;
export const Logo = () => <img className="logo-art" src={logo} alt="Rocket & Meteor – Integer Adventure" draggable={false}/>;
export const MascotBoy = () => <img className="mascot-boy" src={boy} alt="" draggable={false}/>;
export const MascotGirl = () => <img className="mascot-girl" src={girlArt} alt="" draggable={false}/>;
export function SpaceBackdrop() { return <div className="space-backdrop" aria-hidden="true" style={{ backgroundImage: `url(${space})` }}/>; }
