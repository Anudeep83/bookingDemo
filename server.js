// server.js
const express = require('express');
const cors = require('cors');

const {MongoClient} = require('mongodb')
const mongoose = require('mongoose')
const bodyParser = require('body-parser')
const dotEnv = require('dotenv')
const nodemailer = require('nodemailer');
const twilio = require('twilio');

dotEnv.config()

const app = express();
const PORT = process.env.PORT || 8080;
let bookings = [];
app.use(cors());
app.use(express.json());

/* DataBase connection with mongoDB
MongoClient.connect(process.env.mongo_uri)
.then(() => {
  console.log('MongoDB connected Sucessfully')
})
.catch(() => {
  console.log('error')
})
*/

/*DataBase Connection with mongoose*/
mongoose.connect(process.env.mongo_uri)
.then(() => {
    console.log('MongoDB Mongoose Connection Successful')
})
.catch((e) => {
    console.log(e.message)
})


const transporter = nodemailer.createTransport({
  service: 'gmail', // you can use other services like Outlook, SendGrid
  auth: {
    user: process.env.EMAIL_USER,   // your email
    pass: process.env.EMAIL_PASS // your email password or app password
  }
});

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);



/*Schema*/
const bookingSchema = new mongoose.Schema({
  full_name:    { type: String, required: true },
  email:        { type: String, required: true },
  phone_number: { type: String },
  check_in_date:{ type: Date, required: true },
  check_out_date:{ type: Date, required: true },
  number_of_guests: { type: Number, required: true, min: 1, max: 10 },
  room_type:    { type: String },
  non_smoking:  { type: Boolean, default: false },
  late_checkout:{ type: Boolean, default: false },
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

//app.post('/', (req, res) => {
//  console.log('Booking received:', req.body);
//  bookings.push(req.body)
//  res.json({ message: 'Booking saved successfully!' });
//});
//app.get('/', (req, res) => {
//  console.log('Booking details:', req.body);
//  res.json(bookings)
//});

app.post('/', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    const saved = await booking.save();
    // Email content
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: saved.email,
        subject: 'Booking Confirmation - Hotel',
        html: `
          <h2>Booking Confirmed!</h2>
          <p>Dear ${saved.full_name},</p>
          <p>Thank you for booking with us. Here are your details:</p>
          <ul>
            <li>Check-in: ${new Date(saved.check_in_date).toLocaleDateString()}</li>
            <li>Check-out: ${new Date(saved.check_out_date).toLocaleDateString()}</li>
            <li>Guests: ${saved.number_of_guests}</li>
            <li>Room Type: ${saved.room_type}</li>
            <li>Requests: ${saved.non_smoking ? "Non-smoking" : ""} ${saved.late_checkout ? "Late checkout" : ""}</li>
          </ul>
          <p>We look forward to your stay!</p>
        `
      };

      transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.error('Email error:', err);
        else console.log('Email sent:', info.response);
      });

      if (saved.phone_number) { // only send if phone number exists
        client.messages.create({
          body: `Hello ${saved.full_name}, your booking from ${new Date(saved.check_in_date).toLocaleDateString()} to ${new Date(saved.check_out_date).toLocaleDateString()} is confirmed!`,
          from: process.env.TWILIO_PHONE,   // your Twilio number
          to: '+91' + saved.phone_number
        })
        .then(message => console.log('SMS sent:', message.sid))
        .catch(err => console.error('SMS error:', err));
      }

      res.json({ message: 'Booking saved and email sent!', booking: saved });
  } catch (err) {
    console.error('Save error:', err);
    res.status(400).json({ error: err.message });
  }
});

// 4) GET route: list bookings
app.get('/', async (req, res) => {
  try {
    const all = await Booking.find().sort({ createdAt: -1 });
    res.json(all);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});



app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

