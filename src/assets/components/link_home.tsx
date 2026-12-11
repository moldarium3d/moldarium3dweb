import logoMoldarium3D from '../svgs/logo_moldarium3d.svg';

export default function LinkHome() {
  const siteHome = 'https://moldarium3d.github.io/moldarium3dweb/';
  return (
    <a className="brand" href={siteHome} aria-label="Moldarium 3D, início">
      <span className="brand-logo" aria-hidden="true">
        <img src={logoMoldarium3D} className="logo" alt="Moldarium 3D" />
      </span>
      <span className="brand-copy">
        <strong>
          MOLDARIUM<span>3D</span>
        </strong>
        <small>IMPRESSÃO EM RESINA</small>
      </span>
    </a>
  );
}
