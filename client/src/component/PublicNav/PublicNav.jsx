import { Link } from 'react-router-dom'
import { useUserInfo } from '../../contexts/User';
import '../FirstPage/FirstPage.css'

// Menu shown to visitors on the public pages (home, project sites).
export default function PublicNav() {
    const { loggedIn } = useUserInfo();
    return (
        <div className='fpage_navbar'>
            <div className='morepage'>
                <Link to='/'><button className='morepage-buttons'>Home</button></Link>
                <Link to='/aboutus'><button className='morepage-buttons'>About Project</button></Link>
                <Link to="/project-sites"><button className='morepage-buttons'>Project Sites</button></Link>
                <Link to="/contact-us"><button className='morepage-buttons'>Contact Us</button></Link>
            </div>

            {!loggedIn && (
                <div className='signin-up'>
                    <Link to="/sign-in"><button className='signin-up-buttons'>Sign In</button></Link>
                    <Link to="/sign-up"><button className='signin-up-buttons xyz'>Sign Up</button></Link>
                </div>
            )}
        </div>
    )
}
