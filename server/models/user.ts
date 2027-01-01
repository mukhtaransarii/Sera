import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  name: {type: String},
  email: {type: String, required: true, unique: true},
  password: {type: String, required: true}

}, {
  timestamps: true,
  versionKey: false,
  // never send the password hash to the browser
  toJSON: { transform: (_doc, ret: any) => { delete ret.password; return ret } }
})

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// hot reload: remove the old model first, otherwise new fields are not saved
if (mongoose.models.user) mongoose.deleteModel('user')

const User = mongoose.model('user', userSchema);
export default User;
