import { LOGO_URL } from '../config.js';
export default function Logo({ height = 28 }) {
  return <img src={LOGO_URL} alt="LearnIN" style={{ height, display: 'block' }} />;
}
