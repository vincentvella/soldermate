import { Circle, G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

// The 40-pin header as it lies on the board, pin 1 at the left of the inner row and pin 2 above it. Blank pins are spare
// grounds and supplies, and the two reserved for add-on boards.
const OUTER = ['5V', '', 'GND', '14', '15', '18', '', '23', '24', '', '25', '8', '7', '', '', '12', '', '16', '20', '21'];
const INNER = ['3V3', '2', '3', '4', '', '17', '27', '22', '', '10', '9', '11', '', '', '5', '6', '13', '19', '26', ''];
const x = (i: number) => 8.4 + i * 2.54;

/** The real layout and size. The names nearest the header are the inner row's. */
export const raspberryPi: DeviceDefinition = {
  pads: [OUTER, INNER].flatMap((names, r) => names.flatMap((name, i) => (name ? [{ name: /^\d+$/.test(name) ? `GPIO${name}` : name, x: x(i), y: 2.2 + r * 2.54, drop: r ? 0 : 5.8 }] : []))),
  size: [85, 56],
  names: 6.4,
  sideways: true,
  ink: '#ffffff',
  about: 'A Raspberry Pi 3 or 4. Its pins are 3.3V only: 5V on a GPIO damages it. GPIO2 is SDA and GPIO3 is SCL, and it has no analog inputs. Give every ground wire the one GND pad, or run one wire to a ground rail or strip.',
  Art: () => (
    <>
      <Rect width={85} height={56} rx={3} fill="#1f7a4a" {...rim} />
      {[3.5, 61.5].flatMap((cx) => [3.5, 52.5].map((cy) => <Circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={1.4} fill="#d9c98f" />))}
      <Rect x={7.1} y={0.9} width={50.8} height={5.1} fill="#1b1c1e" />
      {OUTER.map((_, i) => (
        <G key={i}>
          <Circle cx={x(i)} cy={2.2} r={0.5} fill="#8f8a78" />
          <Circle cx={x(i)} cy={4.74} r={0.5} fill="#8f8a78" />
        </G>
      ))}
      <Rect x={24} y={24} width={14} height={14} rx={0.6} fill="#b9bcc0" {...rim} />
      {[2, 20].map((y) => <Rect key={y} x={70} y={y} width={17.5} height={14.5} rx={0.6} fill="#c3c7cc" {...rim} />)}
      <Rect x={66} y={38} width={21} height={15.5} rx={0.6} fill="#c3c7cc" {...rim} />
      <Rect x={7} y={51.5} width={7.5} height={5.5} fill="#c3c7cc" {...rim} />
      <Rect x={24.5} y={46.5} width={15} height={10.5} fill="#c3c7cc" {...rim} />
    </>
  ),
};
