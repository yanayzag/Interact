import { LOGO_URL } from '../config.js';
// The logo is dark-on-light, so it always sits on a white "paper" plate.
export default function Logo({ height = 28, plate = true }) {
  const img = <img src={LOGO_URL} alt="LearnIN · Israel L&D Hub" style={{ height, display: 'block' }} />;
  return plate ? <span className="logo-plate">{img}</span> : img;
}
