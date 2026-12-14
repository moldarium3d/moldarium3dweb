import { Link } from 'react-router-dom';
import type { MouseEventHandler } from 'react';
import '../../App.css';
import logoMoldarium3D from '../svgs/logo_moldarium3d.svg';

interface LinkHomeProps {
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export default function LinkHome({ onClick }: LinkHomeProps) {
  return (
    <Link
      className="brand"
      to="/"
      aria-label="Moldarium 3D, início"
      onClick={onClick}
    >
      <span className="brand-logo" aria-hidden="true">
        <img src={logoMoldarium3D} className="logo" alt="Moldarium 3D" />
      </span>
      <span className="brand-copy">
        <strong>
          MOLDARIUM<span>3D</span>
        </strong>
        <small>IMPRESSÃO EM RESINA</small>
      </span>
    </Link>
  );
}
