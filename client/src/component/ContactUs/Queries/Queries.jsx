import { useState } from 'react';
import axios from 'axios';
import './Queries.css'
import ContactImg from '../../../assets/contact_us.png'

export default function Queries() {
    let [QueriesForm, setQueriesForm] = useState({
        Name: "",
        Email: "",
        Phone: "",
        Message: "",
    })

    let handleQuerieForm = ((Event) => {
        // console.log(QueriesForm)
        setQueriesForm((crrdata) => {
            return { ...crrdata, [Event.target.name]: Event.target.value}
        })
    })

    const [sending, setSending] = useState(false);

    let SubmitQuerieForm = (async (Event) => {
        Event.preventDefault();
        if (!QueriesForm.Name.trim() || !QueriesForm.Email.trim() || !QueriesForm.Message.trim()) {
            alert("Please fill in your name, email and message.");
            return;
        }
        setSending(true);
        try {
            const { data } = await axios.post(`${import.meta.env.VITE_SERVER}/contact`, {
                name: QueriesForm.Name,
                email: QueriesForm.Email,
                phone: QueriesForm.Phone,
                message: QueriesForm.Message,
            });
            alert(data.success);
            setQueriesForm({
                Name: "",
                Email: "",
                Phone: "",
                Message: ""
            })
        } catch (error) {
            alert(error.response?.data?.error || "Could not send your message. Please try again later.");
        } finally {
            setSending(false);
        }
    })

    return (
        <div className='contactus_first_page'>
            <div className='contactus_img'>
                <div>
                    <img src={ContactImg} alt="ContactUs" />
                </div>
            </div>
            <div className="contactus_content">
                <div className='con_title'>
                    <h6>contact us</h6>
                </div>
                <div className='con_querise'>
                    <h2>LET&apos;S ANSWER YOUR QUERIES</h2>
                </div>
                <div>
                    <div className='contextus_form'>
                        <form>
                            <div>
                                <div>
                                    <label htmlFor='your name'>Your name</label>
                                </div>
                                <div>
                                    <input
                                        type='text'
                                        placeholder='Your Full Name'
                                        id='your name'
                                        onChange={handleQuerieForm}
                                        // defaultValue={QueriesForm.Name}
                                        value={QueriesForm.Name}
                                        name='Name'
                                        
                                    />
                                </div>
                            </div>
                            <div>
                                <div>
                                    <label htmlFor='your email'>Your Email</label>
                                </div>
                                <div>
                                    <input
                                        type='email'
                                        placeholder='Your email'
                                        id='your email'
                                        onChange={handleQuerieForm}
                                        value={QueriesForm.Email}
                                        name='Email'
                                        
                                    />
                                </div>
                            </div>
                            <div>
                                <div>
                                    <label htmlFor='your phonenum'>Your Phone Number</label>
                                </div>
                                <div>
                                    <input
                                        type='tel'
                                        placeholder='your phone Number'
                                        id='your phonenum'
                                        onChange={handleQuerieForm}
                                        value={QueriesForm.Phone}
                                        name='Phone'
                                        
                                    />
                                </div>
                            </div>
                            <div>
                                <div>
                                    <label htmlFor='your Messages'>Messages</label>
                                </div>
                                <div>
                                    <textarea
                                        id='your Messages'
                                        placeholder='About What do you want to Talk?'
                                        rows={8}
                                        value={QueriesForm.Message}
                                        name='Message'
                                        onChange={handleQuerieForm}
                                    />
                                </div>
                            </div>
                            <div className='con_button'>
                                <button onClick={SubmitQuerieForm} disabled={sending}>{sending ? "Sending..." : "send the Message"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}