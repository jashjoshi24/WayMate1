import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: function () {
      return this.authProvider === 'email';
    }
  },
  googleId: {
    type: String,
    sparse: true, // Allows multiple null values
    unique: true
  },
  authProvider: {
    type: String,
    enum: ['google', 'email'],
    default: 'email'
  },
  role: {
    type: String,
    enum: ['rider', 'driver', 'pending'], // Role selection happens after login
    default: 'pending'
  },
  phone: {
    type: String,
    default: null
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', null],
    default: null
  },
  dob: {
    type: Date,
    default: null
  },
  license: {
    number: { type: String, default: null },
    expiryDate: { type: Date, default: null },
    status: { type: String, enum: ['verified', 'pending', 'not-uploaded'], default: 'not-uploaded' }
  },
  bank: {
    accountNumber: { type: String, default: null },
    ifsc: { type: String, default: null }
  },
  emergencyContact: {
    type: String,
    default: ''
  },
  homeAddress: {
    type: String,
    default: ''
  },
  workAddress: {
    type: String,
    default: ''
  },
  vehicles: [{
    id: { type: String },
    name: { type: String },
    model: { type: String },
    type: { type: String },
    regNumber: { type: String },
    color: { type: String },
    seats: { type: Number },
    ac: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    image: { type: String, default: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=400' }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);
export default User;
