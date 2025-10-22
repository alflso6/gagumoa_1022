import './MainPage.css';
import HamburgerMenu from './Hamburger/HamburgerMenu';
import BodyContent from './Body/Body';
import Icons from '../../components/IconButton/Icons'; 

function MainPage() {
  return (
    <div className="main-page">
      <HamburgerMenu />
      <BodyContent />
      <Icons />
    </div>
  );
}

export default MainPage;