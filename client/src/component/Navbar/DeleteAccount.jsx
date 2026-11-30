import { useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useUserInfo } from '../../contexts/User';

const server = import.meta.env.VITE_SERVER;

// "Delete account" button with a confirmation box. Email/password accounts
// must re-enter their password; Google accounts just confirm.
export default function DeleteAccount({ onDeleted }) {
    const { user, setUser, setloggedIn } = useUserInfo();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);
    const needsPassword = user?.hasPassword !== false;

    const close = () => {
        setOpen(false);
        setPassword("");
        setError("");
    };

    const handleDelete = async (event) => {
        event.preventDefault();
        if (needsPassword && !password) {
            setError("Please enter your password.");
            return;
        }
        setDeleting(true);
        setError("");
        try {
            await axios.delete(`${server}/account`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                    ...(needsPassword ? { password } : {}),
                },
            });
            localStorage.removeItem("token");
            setUser({});
            setloggedIn(false);
            close();
            onDeleted?.();
            navigate("/");
            alert("Your account has been deleted.");
        } catch (err) {
            setError(err.response?.data?.error || "Could not delete the account. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <button className='delete-account' onClick={() => setOpen(true)}><p>Delete account</p></button>

            {/* Rendered into <body> so the menu bar's animation can't trap or clip it. */}
            {open && createPortal(
                <div className='delete-account-backdrop' onClick={close}>
                    <form
                        className='delete-account-box'
                        role='dialog'
                        aria-modal='true'
                        aria-labelledby='delete-account-title'
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={handleDelete}
                    >
                        <h3 id='delete-account-title'>Delete your account?</h3>
                        <p>
                            This permanently deletes your account
                            {user?.username ? <> (<b>{user.username}</b>)</> : null}.
                            Survey forms you already submitted are kept. This cannot be undone.
                        </p>
                        {needsPassword && (
                            <label>
                                Enter your password to confirm
                                <input
                                    type='password'
                                    autoComplete='current-password'
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoFocus
                                />
                            </label>
                        )}
                        {error && <p className='delete-account-error'>{error}</p>}
                        <div className='delete-account-actions'>
                            <button type='button' onClick={close} disabled={deleting}>Cancel</button>
                            <button type='submit' className='danger' disabled={deleting}>
                                {deleting ? "Deleting..." : "Delete account"}
                            </button>
                        </div>
                    </form>
                </div>,
                document.body
            )}
        </>
    );
}
