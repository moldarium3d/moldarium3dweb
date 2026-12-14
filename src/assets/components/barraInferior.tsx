import '../../App.css';
import logoMoldarium3D from '../svgs/logo_moldarium3d.svg';
export default function Rodape() {
  return (
    <footer className="site-footer">
      <a className="footer-brand" href="#inicio">
        <img src={logoMoldarium3D} className="logo" alt="Moldarium 3D" />
        MOLDARIUM<span>3D</span>
      </a>
      <span>Peças personalizadas, impressas em resina.</span>
      <a
        href="#inicio"
        className="back-to-top"
        onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        Voltar ao topo ↑
      </a>
    </footer>
  );
}
