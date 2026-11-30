import { useEffect, useState } from 'react';
import './Signup.css';
import SignUpImg from '../../assets/SignUp_Img.png';
import Google from './Google';
import { useUserInfo } from '../../contexts/User.jsx';
import axios from 'axios';
import { Navigate, Link } from 'react-router-dom';
// import React, {useEffect} from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
const url = import.meta.env.VITE_SERVER;





export default function SignUp() {
    useEffect(()=> {
        AOS.init({duration:2000})
    }, []);
    useEffect(()=>{
        document.getElementById("navigation").style.position = "sticky";
        document.getElementById("navigation").style.top = "0";
        document.getElementById("navigation").style.backgroundColor = "white";
    })
    document.title = "Sign Up ICMR"


    const [getOTP, setgetOTP] = useState(false);
    const [verifyOTP, setverifyOTP] = useState(false);
    const [signUp, setsignUp] = useState(false)
    const [selectSite, setselectSite] = useState({
        siteName: "",
        status: false  // false means user has not selected the site yet.
    })

    const { user, setUser, loggedIn, setloggedIn } = useUserInfo();

    let handleSelectSite = (event) => {
        setselectSite({
            siteName: event.target.value,
            status: true
        })
    }

    let [SignupData, setSignupData] = useState({
        Name: "",
        Username: "",
        Password: "",
        confirmPassword: ""
    })
    const [otp, setotp] = useState("");

    let handleSignup = ((Event) => {
        setSignupData((crrdata) => {
            return { ...crrdata, [Event.target.name]: Event.target.value }
        })

    })

    let SubmitsignupData = (async (Event) => {
        Event.preventDefault();
        if (SignupData.Password !== SignupData.confirmPassword) {
            alert("Password & Confirm Password does not match");

        } else if (SignupData.Password.length < 6) {
            alert("Password must be at least 6 characters long");

        } else if (!selectSite.status) {
            alert("Select site first")
        } else {
            try {
                const response = await axios.post(`${url}/register`, {}, {
                    headers: {
                        "Username": SignupData.Username,
                        "Name": SignupData.Name,
                        "Password": SignupData.Password,
                        "siteName" : selectSite.siteName
                    }
                })
                if (response.data.error) {
                    alert(response.data.error)
                    setgetOTP(false);
                    setverifyOTP(false)
                }
                console.log(response.data);
                if (response.data.success) {
                    localStorage.setItem("token", response.data.token);
                    setsignUp(true);
                    setUser(response.data.user)
                    setloggedIn(true)
                }

            } catch (error) {
                alert(error.response?.data?.error || "Sign up failed. Please try again.");
                if (error.response?.status === 400) {
                    setgetOTP(false);
                    setverifyOTP(false);
                }
            }
            setSignupData({
                Name: "",
                Username: "",
                Password: "",
                confirmPassword: ""
            })
        }
    })

    const handleGetOTP = (async (event) => {
        event.preventDefault();

        function ValidateName(name) {
            if (!name) {
                return false;
            }

            // Letters, plus spaces, dots, hyphens and apostrophes between them (e.g. "Rishi Mohinani").
            return /^\p{L}+(?:[ .'-]+\p{L}+)*\.?$/u.test(name.trim());
        }

        function ValidateEmail(input) {
            var validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
            if (input.match(validRegex)) {
                return true;
            } else {
                return false;
            }
        }

        const isEmailValid = ValidateEmail(SignupData.Username);
        const isNameValid = ValidateName(SignupData.Name)


        if (!getOTP && isEmailValid && isNameValid) {
            console.log("clicked");
            try {
                const response = await axios.get(`${url}/getotp?email=${encodeURIComponent(SignupData.Username)}`);
                console.log(response.data);
                if (response.data.success) {
                    alert("otp sent successfully")
                    setgetOTP(true);
                } else {
                    alert(response.data.error)
                }
            } catch (error) {
                alert(error.response?.data?.error || "Could not send the OTP. Please try again.");
            }

        } else if (!isEmailValid) {
            alert("Invalid email address!");
        } else if (!isNameValid) {
            alert("Invalid Name!");
        }
    })

    const handleOTPchange = ((event) => {
        setotp(event.target.value);
    })

    const submitOTP = async (event) => {
        event.preventDefault();
        try {
            const response = await axios.post(`${url}/submitotp?otp=${encodeURIComponent(otp)}&email=${encodeURIComponent(SignupData.Username)}`);
            if (response.data.success) {
                setverifyOTP(true)
                alert(response.data.success)
            } else if (response.data.error) {
                setverifyOTP(false);
                // A wrong code can be retried; an expired or locked one needs a new OTP.
                if (response.data.error !== "OTP did not match") setgetOTP(false);
                alert(response.data.error)
            }
        } catch (error) {
            alert(error.response?.data?.error || "Could not verify the OTP. Please try again.");
        }

    }

    return (
        <>
            {/* <Navbar /> */}

            <div className='main-signup-div'>
                <section id='signup-form' data-aos="fade-right">
                    <form>

                        <div className='heading-signup'>
                            <h2>Sign up</h2>
                        </div>


                        <div className='oauth-div'>
                            <Google setsignUp={setsignUp} signUp={signUp} />
                        </div>


                        <div className='hr-signup'>
                            <hr />
                        </div>


                        <div className='parent-name-field  form-inputs'>
                            <div>
                                <label htmlFor='name'>Name</label>
                            </div>
                            <div>
                                <input
                                    type='text'
                                    id='name'
                                    pattern="[A-Za-z]{1,32}"
                                    name='Name'
                                    value={SignupData.Name}
                                    onChange={handleSignup}
                                    spellCheck={false}
                                />
                            </div>
                        </div>


                        <div className='parent-username-field form-inputs'>
                            <div>
                                <label htmlFor='username'>Username</label>
                            </div>
                            <div>
                                <input
                                    type='email'
                                    id='username'
                                    name='Username'
                                    value={SignupData.Username}
                                    onChange={handleSignup}
                                    spellCheck={false}
                                />
                            </div>
                        </div>


                        {!getOTP && <div className='get-otp-btn sign-up-btns'>
                            <button onClick={handleGetOTP}>Get OTP</button>
                        </div>}


                        {(!verifyOTP && getOTP) &&
                            <>
                                <div className='parent-otp-field form-inputs'>
                                    <div>
                                        <label htmlFor='username'>Enter OTP</label>
                                    </div>
                                    <div>
                                        <input
                                            type='text'
                                            id='otp'
                                            name='otp'
                                            value={otp}
                                            onChange={handleOTPchange}
                                            maxLength={6}
                                            spellCheck={false}
                                        />
                                    </div>
                                </div>


                                <div className='submit-otp-btn sign-up-btns'>
                                    <button onClick={submitOTP}>Submit OTP</button>
                                </div>
                            </>
                        }



                        {verifyOTP &&
                            <>
                                <div className='parent-password-field form-inputs'>
                                    <div>
                                        <label htmlFor='password'>Password</label>
                                    </div>
                                    <div>
                                        <input
                                            type='password'
                                            id='password'
                                            name='Password'
                                            value={SignupData.Password}
                                            onChange={handleSignup}
                                        />
                                    </div>
                                </div>


                                <div className='parent-confirmPassword-field form-inputs'>
                                    <div>
                                        <label htmlFor='confirmPassword'>Confirm Password</label>
                                    </div>
                                    <div>
                                        <input
                                            type='password'
                                            id='confirmPassword'
                                            name='confirmPassword'
                                            value={SignupData.confirmPassword}
                                            onChange={handleSignup}
                                        />
                                    </div>
                                </div>

                                <div className='form-inputs'>
                                    <div>
                                        <label className='site-label' htmlFor='cities'>Select site</label>
                                    </div>
                                    <div>
                                        <select onChange={handleSelectSite} value={selectSite.siteName} name="cities" id="cities">
                                            <option value="" disabled>Select your site</option>
                                            <option value="Ludhiana, Punjab">Ludhiana, Punjab</option>
                                            <option value="Vadodara, Gujarat">Vadodara, Gujarat</option>
                                            <option value="Vidisha, Madhya Pradesh">Vidisha, Madhya Pradesh</option>
                                            <option value="Puri, Odisha">Puri, Odisha</option>
                                            <option value="Puducherry">Puducherry</option>
                                        </select>
                                    </div>
                                </div>


                                <div className='terms-conditions-field'>
                                    <div>
                                        <input type='checkbox' />
                                    </div>
                                    <div>
                                        <p> I agree with <a href='#'>Terms</a> and <a href='#'>Privacy</a> </p>
                                    </div>
                                </div>


                                <div className='signup-btn  sign-up-btns' onClick={SubmitsignupData}>
                                    <button>Sign Up</button>
                                </div>
                            </>
                        }

                        <div className='hr-signup'>
                            <hr />
                        </div>

                        <div className='sign-in-link'>
                            <div><p>Already have an account?</p></div>
                            <div><p><Link to="/sign-in">Log In</Link></p></div>
                        </div>

                    </form>
                </section>
                <section id='signup-rightside-img' data-aos="fade-left">
                    <div>
                        <img src={SignUpImg} alt="SignUp" />
                    </div>
                </section>
            </div>

            {
                signUp && <Navigate to="/" replace={true} />
            }
        </>
    )
}