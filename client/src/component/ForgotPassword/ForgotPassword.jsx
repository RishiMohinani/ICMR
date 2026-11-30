import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ForgotPassword.css';

const url = import.meta.env.VITE_SERVER;

// Step 1: enter email -> a 6-digit code is emailed.
// Step 2: enter the code and a new password.
export default function ForgotPassword() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    const sendCode = async (event) => {
        event.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setMessage({ type: "error", text: "Please enter a valid email address." });
            return;
        }
        setBusy(true);
        setMessage({ type: "", text: "" });
        try {
            const { data } = await axios.get(`${url}/getotp?email=${encodeURIComponent(email.trim())}`);
            if (data.success) {
                setStep(2);
                setMessage({ type: "info", text: "We emailed you a 6-digit code. It expires in 3 minutes." });
            } else {
                setMessage({ type: "error", text: data.error });
            }
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.error || "Could not send the code. Please try again." });
        } finally {
            setBusy(false);
        }
    };

    const resetPassword = async (event) => {
        event.preventDefault();
        if (password.length < 8) {
            setMessage({ type: "error", text: "Password must be at least 8 characters long." });
            return;
        }
        if (password !== confirm) {
            setMessage({ type: "error", text: "The two passwords do not match." });
            return;
        }
        setBusy(true);
        setMessage({ type: "", text: "" });
        try {
            const { data } = await axios.post(`${url}/reset-password`, { username: email.trim(), otp: otp.trim(), password });
            alert(data.success);
            navigate("/sign-in");
        } catch (error) {
            const text = error.response?.data?.error || "Could not reset the password. Please try again.";
            setMessage({ type: "error", text });
            // An expired or locked code needs a new one.
            if (/expired|new code/i.test(text)) setStep(1);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className='forgot-page'>
            <form className='forgot-card' onSubmit={step === 1 ? sendCode : resetPassword}>
                <h2>Reset your password</h2>

                <label htmlFor='forgot-email'>Email</label>
                <input
                    id='forgot-email'
                    type='email'
                    autoComplete='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={step === 2}
                    required
                />

                {step === 2 && (
                    <>
                        <label htmlFor='forgot-otp'>Code from the email</label>
                        <input
                            id='forgot-otp'
                            inputMode='numeric'
                            autoComplete='one-time-code'
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            required
                        />

                        <label htmlFor='forgot-password'>New password (at least 8 characters)</label>
                        <input
                            id='forgot-password'
                            type='password'
                            autoComplete='new-password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <label htmlFor='forgot-confirm'>Confirm new password</label>
                        <input
                            id='forgot-confirm'
                            type='password'
                            autoComplete='new-password'
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            required
                        />
                    </>
                )}

                {message.text && <p className={`forgot-message ${message.type}`}>{message.text}</p>}

                <button type='submit' disabled={busy}>
                    {busy ? "Please wait..." : step === 1 ? "Send code" : "Change password"}
                </button>

                {step === 2 && (
                    <button type='button' className='forgot-secondary' onClick={() => { setStep(1); setOtp(""); setMessage({ type: "", text: "" }); }} disabled={busy}>
                        Use a different email / send a new code
                    </button>
                )}

                <p className='forgot-footer'>Remembered it? <Link to='/sign-in'>Sign in</Link></p>
            </form>
        </div>
    );
}
