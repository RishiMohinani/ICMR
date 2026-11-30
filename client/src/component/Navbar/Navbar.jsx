import './Navbar.css'
import ICMRLogo from "../../assets/ICMR_Logo.png";
import PUIcon from "../../assets/PU_Icon.png";
import secondLogo from "../../assets/secondLogo.png"
import thirdLogo from "../../assets/thirdLogo.png"
import fourthLogo from "../../assets/fourthLogo.png"
import fifthLogo from "../../assets/fifthLogo.png"
import { useUserInfo } from '../../contexts/User';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import FillFormMenu from './FillFormMenu';
import DeleteAccount from './DeleteAccount';

export default function Navbar() {

    const [menuState, setMenuState] = useState(false);

    const handleClick = () => {
        setMenuState(!menuState)
    }

    const { setUser, loggedIn, setloggedIn } = useUserInfo();
    const navigate = useNavigate();
    const location = useLocation();

    // Login is just a token in the browser, so logging out means forgetting it.
    const handleLogOut = () => {
        localStorage.removeItem("token");
        setUser({});
        setloggedIn(false);
        setMenuState(false);
        navigate("/");
    }

    // Jump to a section of the home page, going to the home page first if needed.
    const scrollToSection = (id) => {
        const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (location.pathname === "/") {
            scroll();
        } else {
            navigate("/");
            setTimeout(scroll, 300);
        }
    }

    return (
        <>
            <div id='navigation' style={loggedIn ? { boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px" } : { boxShadow: 'none' }} className='navbar'>

                <div className='ICMRLogo  nav-img'>
                    <Link to="/"><img src={ICMRLogo} alt="ICMR logo" /></Link>
                </div>

                <div className='secondLogo nav-img'>
                    <img src={secondLogo} alt="JIPMER logo" />
                </div>

                <div className='secondLogo nav-img'>
                    <img src={thirdLogo} alt="Partner institute logo" />
                </div>

                <div className='secondLogo nav-img'>
                    <img src={fourthLogo} alt="CMC Ludhiana logo" />
                </div>

                <div className='secondLogo nav-img'>
                    <img src={fifthLogo} alt="Partner institute logo" />
                </div>

                <div className={'PUIcon nav-img'}>
                    <img src={PUIcon} className='ICMRIcon' alt="Parul University logo" />
                </div>

            </div>
            {loggedIn && <> 
             <div id='nav-buttons' className='buttons-grid' data-aos="fade-down">
                <div className='nav-btn'>
                <button id='but' onClick={() => scrollToSection("aim-section")}><p>Aim</p></button>
                <button onClick={() => scrollToSection("objective-section")}><p>Objective</p></button>
                <button onClick={() => scrollToSection("outcome-section")}><p>Outcome</p></button>
                <button onClick={() => scrollToSection("goal-section")}><p>Goals</p></button>
                <button onClick={handleClick}><p>Data Collection</p></button>
                </div>
                <div className='account-actions'>
                <DeleteAccount onDeleted={() => setMenuState(false)} />
                <button className='logout' onClick={handleLogOut}><p>Logout</p></button>
                </div>
            </div>


                <FillFormMenu menuState={menuState} setMenuState={setMenuState} />

            </>

            }
        </>
    )
}
