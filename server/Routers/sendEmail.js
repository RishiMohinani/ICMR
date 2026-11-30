import express, { response } from "express";
import nodemailer from "nodemailer"
const router = express.Router();
import otpGenerator from "otp-generator";
import { Otp } from "../Database/otp.js"

router.get("/getotp", (req, res) => {
    // console.log(req.query.email);
    const OTP = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
    const sendEmail = async () => {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
            port: Number(process.env.SMTP_PORT) || 587,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });


        async function main() {
            // const src = ""
            const info = await transporter.sendMail({
                from: process.env.EMAIL_FROM || `ICMR <${process.env.SMTP_USER}>`, // sender address
                to: `${req.query.email}`, // list of receivers
                subject: "Here's the otp you requested", // Subject line
                html: `<h1>${OTP}</h1><br/> <br/> <p>If you did not request it kindly ignore.</>`, // html body
            });

            // console.log("Message sent: %s", info.messageId);

        }
        main().then((result) => {
            Otp.findOneAndDelete({ email: req.query.email }).then((response) => {
                if (response) {           // if response then it means some data was already present with this eamil hence deleted it 
                    const otp = new Otp({         // creating new data as old data got deleted.
                        email: req.query.email,
                        otp: OTP
                    })
                    otp.save().then((response) => {
                        // console.log("response");
                        res.json({
                            success: "otp sent successfully"
                        })
                    }).catch((err) => {
                        // console.log(err);
                        res.json({
                            error: "Error occurred in sending OTP"
                        })

                    })
                } else {                          // this means no data was present with this email 
                    const otp = new Otp({          // hence, create new data
                        email: req.query.email,
                        otp: OTP
                    })
                    otp.save().then((response) => {
                        res.json({
                            success: "otp sent successfully"
                        })
                        console.log("response");
                    }).catch((err) => {
                        res.json({
                            error: "Error occurred in sending OTP"
                        })
                        console.log(err);
                    })
                }
            }).catch((err) => {
                console.log(err);
            })
        }).catch((err) => {
            console.error("Failed to send OTP email:", err);
            res.json({
                error: "Could not send the OTP email. Please try again later."
            })
        })
    }
    sendEmail().then(() => {
        console.log("Done");
    }).catch((err) => {
        console.log(err);
    })
})

export default router;